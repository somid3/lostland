#!/usr/bin/env python3
"""The music analyzer: measures songs from audio files the owner supplies, and writes what it measured into the song catalog.

It never downloads audio and never contacts YouTube or any other music site; the only network use of the whole tool is the one-off
fetch-models.sh the owner runs for Essentia. Put .wav / .mp3 / .m4a / .flac files in the inbox (default ~/Lostland/music-inbox) and run

  python3 scripts/music-analyzer/analyzer.py ids        write ids.csv: every record id, title, artist and page, and which still lack audio
  python3 scripts/music-analyzer/analyzer.py run        match each file to a record, measure it, update the catalog, move it to done/
  python3 scripts/music-analyzer/analyzer.py apply      apply the stored measurements again (after changing measurement-rules.json)
  python3 scripts/music-analyzer/analyzer.py doctor     what is installed, what is missing

A file is matched by its name (the record id), else by a YouTube id or address in its name or tags, else by title and artist with the
same care: only a clear match is taken, the rest is listed in REPORT.md for the owner to rename (matching.py). Measured: tempo with a
confidence, tempo class, duration, loudness (librosa); optionally genre, instruments, mood, voice and who sings (Essentia, via a
separate environment or Docker). What is stored is described in src/data/song-catalog/README.md ("Measured from audio"). The audio is
never kept or committed: the catalog gets the SHA-256 of the file and the record's own page. A song already measured from the same file
is skipped. Nothing is committed or pushed: the owner reviews `git diff` and commits.

  run options: --inbox DIR  --after move|delete|keep  --essentia auto|native|docker|off  --models DIR  --dry-run  --force  --min-age S
"""
import argparse, contextlib, csv, datetime, fcntl, hashlib, io, json, os, shutil, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'scripts', 'song-catalog'))
import matching, measured  # noqa: E402

DEFAULT_INBOX = os.path.expanduser('~/Lostland/music-inbox')
LOCK = '.analyzer.lock'


def sha256_of(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def inbox_dir(arg=None):
    return os.path.abspath(os.path.expanduser(arg or os.environ.get('LOSTLAND_MUSIC_INBOX') or DEFAULT_INBOX))


# ---------- the files ----------
def scan(inbox, min_age=0, now=None):
    """(ready, too_new): the audio files at the top of the inbox, by name. A file touched less than min_age seconds ago may still be
    being written or downloaded and is left for the next run."""
    now = time.time() if now is None else now
    ready, too_new = [], []
    for name in sorted(os.listdir(inbox)):
        p = os.path.join(inbox, name)
        if name.startswith('.') or not os.path.isfile(p) or not name.lower().endswith(matching.AUDIO_EXT):
            continue
        (too_new if now - os.path.getmtime(p) < min_age else ready).append(p)
    return ready, too_new


def settle(path, inbox, after, sha):
    """What happens to a file that was handled: move it to done/ (a name that is taken gets the start of its hash), delete it, or leave it."""
    if after == 'keep':
        return 'left in the inbox'
    if after == 'delete':
        os.remove(path)
        return 'deleted'
    done = os.path.join(inbox, 'done')
    os.makedirs(done, exist_ok=True)
    dest = os.path.join(done, os.path.basename(path))
    if os.path.exists(dest):
        stem, ext = os.path.splitext(os.path.basename(path))
        dest = os.path.join(done, f'{stem}-{sha[:8]}{ext}')
    shutil.move(path, dest)
    return 'moved to done/'


class Lock:
    """One run at a time: a second run (a nightly job started while a long one is still going) does nothing."""

    def __init__(self, inbox):
        self.path = os.path.join(inbox, LOCK)
        self.fd = None

    def __enter__(self):
        self.fd = os.open(self.path, os.O_CREAT | os.O_RDWR, 0o644)
        try:
            fcntl.flock(self.fd, fcntl.LOCK_EX | fcntl.LOCK_NB)
            return True
        except OSError:
            os.close(self.fd)
            self.fd = None
            return False

    def __exit__(self, *a):
        if self.fd is not None:
            fcntl.flock(self.fd, fcntl.LOCK_UN)
            os.close(self.fd)


# ---------- one run ----------
def process(inbox, catalog, rules, store, *, measure_fn, essentia_fn=None, today=None, force=False, min_age=60, now=None,
            tags_fn=matching.read_tags, dry_run=False, limit=None):
    """Match and measure every file of the inbox. Returns {'files': [...], 'unmapped': [...], 'touched': [ids]}; the store is changed
    in memory (and only there): the caller writes it. A file entry: {name, path, status, id, how, score, candidates, sha256, error}.
    status: measured | skipped (the same file was measured before) | uncertain | unmatched | duplicate | failed | too-new | planned.
    measure_fn(path) -> {'audio': {...}, 'tempo': {...} or None};  essentia_fn(path) -> (block, unmapped) or None when it is off."""
    today = today or datetime.date.today().isoformat()
    ready, too_new = scan(inbox, min_age, now)
    out = {'files': [], 'unmapped': [], 'touched': []}
    for p in too_new:
        out['files'].append({'name': os.path.basename(p), 'path': p, 'status': 'too-new'})
    seen = {}
    for p in ready[:limit] if limit else ready:
        f = {'name': os.path.basename(p), 'path': p}
        out['files'].append(f)
        m = matching.match(p, catalog, tags_fn(p))
        f.update({k: m[k] for k in ('id', 'how', 'score', 'candidates')})
        if m['status'] != 'matched':
            f['status'] = 'uncertain' if m['status'] == 'uncertain' else 'unmatched'
            continue
        if m['id'] in seen:
            f['status'] = 'duplicate'
            f['of'] = seen[m['id']]
            continue
        seen[m['id']] = f['name']
        try:
            f['sha256'] = sha = sha256_of(p)
            entry = store['records'].get(m['id'])
            same = bool(entry) and entry.get('sha256') == sha
            need_audio = force or not same or 'audio' not in entry
            need_essentia = essentia_fn is not None and (force or not same or 'essentia' not in entry)
            if not need_audio and not need_essentia:
                f['status'] = 'skipped'
                continue
            if dry_run:
                f['status'] = 'planned'
                f['plan'] = ('measure' if need_audio else 'add Essentia') + (', replacing a different file measured before' if entry and not same else '')
                continue
            new = dict(entry) if same else {'sha256': sha, 'measuredOn': today, 'url': catalog.own_url(m['id'], measured_hint(m))}
            f['replaced'] = bool(entry) and not same
            if need_audio:
                got = measure_fn(p)
                new['audio'] = got['audio']
                if got.get('tempo'):
                    new['tempo'] = got['tempo']
                else:
                    new.pop('tempo', None)
            if need_essentia:
                block, unmapped = essentia_fn(p)
                new['essentia'] = block
                out['unmapped'] += [{'id': m['id'], **u} for u in unmapped]
            store['records'][m['id']] = {k: new[k] for k in ('sha256', 'measuredOn', 'url', 'audio', 'tempo', 'essentia') if k in new}
            out['touched'].append(m['id'])
            f['status'] = 'measured'
        except Exception as e:                      # one bad file must not stop the others; it stays in the inbox and is reported
            f['status'] = 'failed'
            f['error'] = f'{type(e).__name__}: {e}'
    return out


def measured_hint(m):
    return m.get('hint') or ''


# ---------- outputs ----------
def ids_rows(catalog, store, files=()):
    """The checklist: every record, the most heard first, with whether it has been measured and which inbox file is its audio."""
    in_inbox = {f['id']: f['name'] for f in files if f.get('id') and f.get('status') in ('measured', 'planned', 'skipped')}
    rows = []
    for r in sorted(catalog.records.values(), key=lambda r: (-(r.get('popularity') or 0), r['id'])):
        e = store['records'].get(r['id'])
        rows.append({'id': r['id'], 'title': r['title'], 'artist': r['artist'], 'lang': r.get('lang', ''),
                     'url': (r.get('links') or [{}])[0].get('url', ''), 'heard': r.get('popularity') if r.get('popularity') is not None else '',
                     'measured': e['measuredOn'] if e else '', 'inbox file': in_inbox.get(r['id'], '')})
    return rows


def ids_csv(rows, bom=False):
    """The checklist as CSV text. For a file, with a byte-order mark, so that Excel shows Persian and Arabic titles right."""
    buf = io.StringIO()
    if bom:
        buf.write('\ufeff')
    w = csv.DictWriter(buf, fieldnames=list(rows[0]) if rows else ['id'], lineterminator='\n')
    w.writeheader()
    w.writerows(rows)
    return buf.getvalue()


def render_report(result, notes, catalog, store, *, when, essentia_note, librosa_version, after, dry_run):
    files = result['files']
    by = lambda s: [f for f in files if f['status'] == s]
    touched = set(result['touched'])
    L = [f"# Music analyzer report, {when}", '']
    if dry_run:
        L += ['**Dry run: nothing was measured, written, moved or deleted.**', '']
    L += [f"librosa {librosa_version or 'not available'}; Essentia: {essentia_note}. After a file is handled: {after}.", '',
          '## Summary', '']
    count = {s: len(by(s)) for s in ('measured', 'skipped', 'uncertain', 'unmatched', 'duplicate', 'failed', 'too-new', 'planned')}
    L += [f"- {len(files)} audio file(s) in the inbox: {count['measured']} measured, {count['skipped']} already measured from the same file, "
          f"{count['uncertain'] + count['unmatched']} need a name, {count['duplicate']} duplicate, {count['failed']} failed, {count['too-new']} still being written"
          + (f", {count['planned']} planned" if dry_run else ''), '']
    done = sum(1 for r in catalog.records if r in store['records'])
    L += [f"- {done} of {len(catalog.records)} songs have been measured; the others are in ids.csv without a date.", '']

    def table(head, rows):
        return [head[0], head[1]] + rows + ['']
    ok = by('measured') + by('skipped') + by('planned')
    if ok:
        rows = []
        for f in ok:
            e = store['records'].get(f['id']) or {}
            t = e.get('tempo') or {}
            tempo = '-' if f['status'] == 'planned' else (f"{t['bpm']:g} BPM ({t['confidence']:.2f})" if t else 'no steady tempo')
            what = {'measured': 'measured' + (' (replaces a different file measured before)' if f.get('replaced') else ''),
                    'skipped': 'skipped: this file was measured before', 'planned': 'would ' + f.get('plan', 'measure')}[f['status']]
            rows.append(f"| {f['name']} | {f['id']} | {f['how']} {f['score']} | {tempo} | {what} |")
        L += ['## Matched', ''] + table(('| file | record | matched by | tempo (confidence) | |', '|---|---|---|---|---|'), rows)
    need = by('uncertain') + by('unmatched')
    if need:
        L += ['## Needs a name', '', 'Rename each file to the record id (or "Artist - Title" as written in ids.csv); it was not guessed and is still in the inbox.', '']
        rows = [f"| {f['name']} | {', '.join(f'{c} ({s})' for c, s in f.get('candidates', [])) or 'no close record'} |" for f in need]
        L += table(('| file | closest records (score) |', '|---|---|'), rows)
    if by('duplicate'):
        L += ['## Duplicates', ''] + [f"- {f['name']} is another file for {f['id']} (also {f['of']}); left in the inbox" for f in by('duplicate')] + ['']
    if by('failed'):
        L += ['## Failed', ''] + [f"- {f['name']} ({f.get('id') or 'not matched'}): {f['error']}" for f in by('failed')] + ['']
    if by('too-new'):
        L += ['## Still being written', ''] + [f"- {f['name']}: changed in the last minutes; next run" for f in by('too-new')] + ['']
    mine = [n for n in notes if n['id'] in touched]
    for kind, title, blurb in (('disagrees', 'Disagrees with a stated value', 'The stated value is kept; the measurement is a suggestion in the record. Both are listed.'),
                               ('adopted', 'Adopted into the catalog', 'Measured at or above the minimum confidence of its field (measurement-rules.json).'),
                               ('suggested', 'Kept as suggestions', 'Measured below the minimum confidence, or beside a stated value; a person decides.')):
        rows = [f"| {n['id']} | {n['field']} | {n['text']} |" for n in mine if n['kind'] == kind]
        if rows:
            L += [f'## {title}', '', blurb, ''] + table(('| record | field | |', '|---|---|---|'), rows)
    if result['unmapped']:
        L += ['## Model labels with no word in vocabulary.json (not stored)', '',
              'Add a line to labelMap in measurement-rules.json to give a label a word (or null to say it has none), then run `analyzer.py apply`.', '']
        rows = [f"| {u['id']} | {u['field']} | {u['label']} | {u['confidence']:.2f} |" for u in result['unmapped']]
        L += table(('| record | field | label | activation |', '|---|---|---|---|'), rows)
    return '\n'.join(L).rstrip() + '\n'


# ---------- commands ----------
def cmd_ids(a):
    inbox = inbox_dir(a.inbox)
    catalog = matching.Catalog.load(CATALOG)
    store = measured.load_store(CATALOG)
    files = []
    if os.path.isdir(inbox):
        ready, _ = scan(inbox, 0)
        for p in ready:
            m = matching.match(p, catalog, matching.read_tags(p))
            if m['status'] == 'matched':
                files.append({'name': os.path.basename(p), 'id': m['id'], 'status': 'planned'})
    rows = ids_rows(catalog, store, files)
    if a.out == '-':
        sys.stdout.write(ids_csv(rows))
        return 0
    text = ids_csv(rows, bom=True)
    out = a.out or os.path.join(inbox, 'ids.csv')
    os.makedirs(os.path.dirname(out), exist_ok=True)
    measured.write_text_atomic(out, text)
    lacking = sum(1 for r in rows if not r['measured'] and not r['inbox file'])
    print(f'{out}: {len(rows)} songs, {len(rows) - lacking} measured or in the inbox, {lacking} still without audio')
    return 0


def cmd_apply(a):
    files, notes, orphans = measured.apply_all(CATALOG, dry_run=a.dry_run)
    for n in notes:
        if n['kind'] != 'agrees':
            print(f"{n['id']:44} {n['field']:11} {n['kind']:10} {n['text']}")
    print(f"\n{len(files)} file(s) {'would change' if a.dry_run else 'changed'}: {', '.join(os.path.basename(p) for p in files) or 'none'}")
    if orphans:
        print('in the store but in no recordings file:', ', '.join(orphans))
        return 1
    return 0


def run_inbox(inbox, catalog_dir, *, measure_fn, essentia_fn=None, essentia_note='off', librosa_version=None, after='move', dry_run=False,
              force=False, min_age=60, limit=None, today=None, now=None, tags_fn=matching.read_tags):
    """The whole run on one inbox, against the catalog in catalog_dir. Returns (result, report text), or (None, None) when another run
    holds the inbox. In this order: match and measure every file; write measurements.json; apply it to recordings/*.json; and only then
    move or delete the audio files that were handled (so a crash leaves the audio where it was, and the next run finishes the job)."""
    rules, catalog, store = measured.load_rules(catalog_dir), matching.Catalog.load(catalog_dir), measured.load_store(catalog_dir)
    with (contextlib.nullcontext(True) if dry_run else Lock(inbox)) as got:      # a dry run leaves no trace, not even the lock file
        if not got:
            return None, None
        result = process(inbox, catalog, rules, store, measure_fn=measure_fn, essentia_fn=essentia_fn, today=today, force=force, min_age=min_age,
                         now=now, tags_fn=tags_fn, dry_run=dry_run, limit=limit)
        notes = []
        if not dry_run:
            if result['touched']:
                measured.write_text_atomic(os.path.join(catalog_dir, 'measurements.json'), measured.dump_store(store))
            _, notes, _ = measured.apply_all(catalog_dir)        # always: it only writes what differs, and finishes what an interrupted run left
        if not dry_run:
            for f in result['files']:
                if f['status'] in ('measured', 'skipped'):
                    f['settled'] = settle(f['path'], inbox, after, f['sha256'])
        when = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
        report = render_report(result, notes, catalog, store, when=when, essentia_note=essentia_note, librosa_version=librosa_version,
                               after={'move': 'moved to done/', 'delete': 'deleted', 'keep': 'left in the inbox'}[after], dry_run=dry_run)
        if not dry_run:
            measured.write_text_atomic(os.path.join(inbox, 'REPORT.md'), report)
            os.makedirs(os.path.join(inbox, 'reports'), exist_ok=True)
            measured.write_text_atomic(os.path.join(inbox, 'reports', 'REPORT-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S') + '.md'), report)
            measured.write_text_atomic(os.path.join(inbox, 'ids.csv'), ids_csv(ids_rows(catalog, store, result['files']), bom=True))
    return result, report


def cmd_run(a):
    inbox = inbox_dir(a.inbox)
    if not os.path.isdir(inbox):
        os.makedirs(inbox)
        print(f'made the inbox {inbox}: put .wav / .mp3 / .m4a / .flac files in it and run again')
    try:
        import measure_librosa as ML
        import librosa
        librosa_version = librosa.__version__
    except ImportError as e:
        if not a.dry_run:
            print(f'cannot run: {e}\nSetup is in scripts/music-analyzer/SETUP-MAC.md (run `analyzer.py doctor` to see what is missing)', file=sys.stderr)
            return 2
        ML, librosa_version = None, None                     # a dry run only matches the files: it needs no audio library
    import measure_essentia as ME
    rules = measured.load_rules(CATALOG)
    cfg = ME.settings(mode=a.essentia, models=os.path.expanduser(a.models) if a.models else None)
    mode, why = (ME.pick(cfg) if not a.dry_run else (None, 'dry run'))
    today = datetime.date.today().isoformat()
    essentia_fn = None
    if mode:
        def essentia_fn(p):
            return ME.to_store(ME.listen(cfg, mode, p, work_dir=inbox), rules, today)
    result, report = run_inbox(inbox, CATALOG, measure_fn=(lambda p: ML.measure(p, today=today)) if ML else None, essentia_fn=essentia_fn,
                               essentia_note=f'{mode}' if mode else f'off ({why})', librosa_version=librosa_version, after=a.after,
                               dry_run=a.dry_run, force=a.force, min_age=a.min_age, limit=a.limit, today=today)
    if result is None:
        print('another run is in progress; nothing done')
        return 0
    if a.dry_run:
        print(report)
        return 0
    c = lambda s: sum(1 for f in result['files'] if f['status'] == s)
    print(f"{len(result['files'])} file(s): {c('measured')} measured, {c('skipped')} already measured, {c('uncertain') + c('unmatched')} need a name, "
          f"{c('duplicate')} duplicate, {c('failed')} failed, {c('too-new')} still being written. Report: {os.path.join(inbox, 'REPORT.md')}")
    if result['touched']:
        print('The catalog changed (git diff src/data/song-catalog); nothing was committed.')
    return 1 if c('failed') else 0


def cmd_doctor(a):
    import platform
    from importlib import util
    ok = True

    def line(good, what, how=''):
        nonlocal ok
        print(f"  [{'ok' if good else '!!'}] {what}" + (f'  -> {how}' if not good and how else ''))
        ok = ok and good
    print('required')
    v = sys.version_info
    line((3, 9) <= v[:2] <= (3, 12), f'Python {v.major}.{v.minor}.{v.micro} ({platform.machine()})', 'use Python 3.12: brew install python@3.12, then python3.12 -m venv (SETUP-MAC.md)')
    for tool in ('ffmpeg', 'ffprobe'):
        line(bool(shutil.which(tool)), f'{tool}: {shutil.which(tool) or "not found"}', 'brew install ffmpeg')
    for mod in ('numpy', 'librosa'):
        found = util.find_spec(mod) is not None
        ver = ''
        if found:
            try:
                ver = ' ' + __import__(mod).__version__
            except Exception as e:                                   # noqa: BLE001
                found, ver = False, f' (cannot be imported: {e})'
        line(found, f'{mod}{ver}', 'pip install -r scripts/music-analyzer/requirements.txt in the venv')
    inbox = inbox_dir(a.inbox)
    line(os.path.isdir(inbox) and os.access(inbox, os.W_OK), f'inbox {inbox}', 'mkdir -p it (analyzer.py run makes it)')
    n = len(matching.Catalog.load(CATALOG).records)
    line(n > 0, f'{n} recordings in the catalog', 'run it from a checkout of the repository')
    print('optional: Essentia (genre, instruments, mood, voice, who sings)')
    import measure_essentia as ME
    cfg = ME.settings(mode=a.essentia, models=os.path.expanduser(a.models) if a.models else None)
    missing = [f for f in ('discogs-effnet-bs64-1.pb',) if not os.path.exists(os.path.join(cfg['models'], f))]
    print(f"  models folder {cfg['models']}: " + ('models are there' if not missing else 'no models yet (fetch-models.sh)'))
    for name, fn in (('native', ME.native_ready), ('docker', ME.docker_ready)):
        good, why = fn(cfg)
        print(f"  [{'ok' if good else '--'}] {name}" + ('' if good else f'  -> {why}'))
    print('\nready to measure tempo and loudness' if ok else '\nsomething required is missing (see !! above)')
    return 0 if ok else 2


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split('\n')[0], formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)

    def common(p):
        p.add_argument('--inbox', help=f'folder of audio files (default $LOSTLAND_MUSIC_INBOX or {DEFAULT_INBOX})')
    p = sub.add_parser('ids', help='write the checklist of record ids (ids.csv)')
    common(p)
    p.add_argument('--out', help='file to write (default: ids.csv in the inbox); - prints it')
    p.set_defaults(fn=cmd_ids)
    p = sub.add_parser('run', help='measure the files of the inbox')
    common(p)
    p.add_argument('--after', choices=('move', 'delete', 'keep'), default='move', help='what to do with a file once handled (default: move to done/)')
    p.add_argument('--essentia', choices=('auto', 'native', 'docker', 'off'), default=None, help='how to run Essentia (default auto: if it is set up)')
    p.add_argument('--models', help='folder of the Essentia models (default ~/Lostland/essentia-models)')
    p.add_argument('--dry-run', action='store_true', help='say what would happen; change nothing')
    p.add_argument('--force', action='store_true', help='measure again even if this file was measured before')
    p.add_argument('--min-age', type=int, default=60, help='skip files changed in the last N seconds (default 60)')
    p.add_argument('--limit', type=int, help='handle at most N files')
    p.set_defaults(fn=cmd_run)
    p = sub.add_parser('apply', help='apply the stored measurements to the recordings again (no audio needed)')
    p.add_argument('--dry-run', action='store_true')
    p.set_defaults(fn=cmd_apply)
    p = sub.add_parser('doctor', help='check what is installed')
    common(p)
    p.add_argument('--essentia', choices=('auto', 'native', 'docker', 'off'), default=None)
    p.add_argument('--models')
    p.set_defaults(fn=cmd_doctor)
    a = ap.parse_args(argv)
    return a.fn(a)


if __name__ == '__main__':
    sys.exit(main())
