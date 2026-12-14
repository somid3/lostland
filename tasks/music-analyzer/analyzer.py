#!/usr/bin/env python3
"""The music analyzer: measures songs from audio files the owner supplies, and writes what it measured into the song catalog.

Only `fetch` goes near the network (it starts yt-dlp, a separate program, for the YouTube links the owner gives it); `ids`, `run`, `apply`
and `doctor` read local files and nothing else, apart from the one-off fetch-models.sh the owner runs for Essentia. Put .wav / .mp3 / .m4a /
.flac files in the inbox (default ~/Lostland/music-inbox), or have `fetch` save them there, and run

  python3 tasks/music-analyzer/analyzer.py ids        write ids.csv: every record id, title, artist and page, and which still lack audio
  python3 tasks/music-analyzer/analyzer.py fetch ...  save the audio of YouTube videos (links, or song ids) as MP3 files in the inbox
  python3 tasks/music-analyzer/analyzer.py run        match each file to a record, measure it, update the catalog, move it to done/
  python3 tasks/music-analyzer/analyzer.py apply      apply the stored measurements again (after changing measurement-rules.json)
  python3 tasks/music-analyzer/analyzer.py doctor     what is installed, what is missing

A file is matched by its name (the record id), else by a YouTube id or address in its name or tags, else by title and artist with the
same care: only a clear match is taken, the rest is listed in REPORT.md for the owner to rename (matching.py). Measured: tempo with a
confidence, tempo class, duration, loudness (librosa); optionally genre, instruments, mood, voice and who sings (Essentia, via a
separate environment or Docker). What is stored is described in src/data/song-catalog/README.md ("Measured from audio"). The audio is
never kept or committed: the catalog gets the SHA-256 of the file and the record's own page (and, for a file `fetch` saved, the address it
was fetched from and the day). A song already measured from the same file is skipped. Nothing is committed or pushed: the owner reviews
`git diff` and commits.

  run options:   --inbox DIR  --after move|delete|keep  --essentia auto|native|docker|off  --models DIR  --dry-run  --force  --min-age S
  fetch options: --inbox DIR  --file FILE  --delay S  --limit N  --max-minutes M  --dry-run  --force  --verbose
"""
import argparse, contextlib, csv, datetime, fcntl, hashlib, io, json, os, shlex, shutil, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tasks', 'song-catalog'))
import matching, measured  # noqa: E402
import fetch_youtube as FY  # noqa: E402

DEFAULT_INBOX = os.path.expanduser('~/Lostland/music-inbox')
LOCK = '.analyzer.lock'
STORE_KEYS = ('sha256', 'measuredOn', 'url', 'fetched', 'audio', 'loudness', 'tempo', 'key', 'essentia', 'language', 'lyrics')   # the order of an entry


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
    """One run at a time: a second run (a nightly job started while a long one is still going) does nothing. `fetch` has a lock of its own
    (FY.LOCK), so a fetch and a run can go on side by side."""

    def __init__(self, inbox, name=LOCK):
        self.path = os.path.join(inbox, name)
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
def process(inbox, catalog, rules, store, *, measure_fn, essentia_fn=None, extras=None, measure_blocks=('audio',), today=None, force=False,
            min_age=60, now=None, tags_fn=matching.read_tags, dry_run=False, limit=None, fetched=None):
    """Match and measure every file of the inbox. Returns {'files': [...], 'unmapped': [...], 'touched': [ids]}; the store is changed
    in memory (and only there): the caller writes it. A file entry: {name, path, status, id, how, score, candidates, sha256, error, source}.
    status: measured | skipped (the same file was measured before) | uncertain | unmatched | duplicate | failed | too-new | planned.
    measure_fn(path, here) -> {'audio': {...}, 'tempo': {...} or None, and any other of `measure_blocks`: 'loudness', 'key'}: what is measured
    in this process, without a worker; `here` lists the blocks to make (a file measured before is measured only for the blocks its entry
    lacks, so a backfill of loudness does not run the beat tracker again).
    essentia_fn(path) -> {'essentia': block, 'unmapped': [...], 'key': block or None, 'warnings': [...]} (or the pair (block, unmapped)), or
    None when it is off: one listening that makes the `essentia` block and the `key` block together (asked for when `essentia` is lacking,
    and made again with it);  extras: the slower listeners that run in a worker of their own.
    {block name: fn(path, record) -> block or None}, or for one listening that makes several blocks {(name, name): fn(path, record, need) ->
    {name: block or None}} where `need` are the names this file still lacks. They fail one by one: a block that could not be made is left out and
    named in f['partial'] (the file stays in the inbox, the other blocks are stored, the next run makes the missing one).
    `fetched` is the manifest of `fetch` (fetch_youtube.load_manifest): a file that fetch saved gets its `source` (where it came from)."""
    today = today or datetime.date.today().isoformat()
    out = {'files': [], 'unmapped': [], 'touched': [], 'warnings': []}

    def essentia_listener(path, rec, need):
        got = essentia_fn(path)
        if isinstance(got, tuple):                                 # (block, unmapped): an essentia_fn that makes no key
            got = {'essentia': got[0], 'unmapped': got[1]}
        if 'essentia' in need:
            out['unmapped'] += [{'id': rec['id'], **u} for u in got.get('unmapped') or []]
        out['warnings'] += [w for w in got.get('warnings') or [] if w not in out['warnings']]
        return {'essentia': got.get('essentia'), 'key': got.get('key')}
    # (names, fn, together): the blocks one listening makes; `together` listeners are all-or-nothing, asked when their first block is lacking
    listeners = [(('essentia', 'key'), essentia_listener, True)] if essentia_fn is not None else []
    for names, fn in (extras or {}).items():
        listeners.append(((names,), lambda path, rec, need, fn=fn, name=names: {name: fn(path, rec)}, False) if isinstance(names, str) else (tuple(names), fn, False))
    ready, too_new = scan(inbox, min_age, now)
    for p in too_new:
        out['files'].append({'name': os.path.basename(p), 'path': p, 'status': 'too-new'})
    seen = {}
    for p in ready[:limit] if limit else ready:
        f = {'name': os.path.basename(p), 'path': p}
        out['files'].append(f)
        src = FY.find_entry(fetched, f['name'])              # by name, to say where a file that needs a name came from
        if src:
            f['source'] = src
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
            src = FY.find_entry(fetched, f['name'], sha)       # exactly this file (a renamed one is found by its hash)
            if src:
                f['source'] = src
            else:
                f.pop('source', None)
            entry = store['records'].get(m['id'])
            same = bool(entry) and entry.get('sha256') == sha
            lacking = lambda b: force or not same or b not in entry
            here = [b for b in measure_blocks if lacking(b)]
            asked = [(names, fn, (list(names) if lacking(names[0]) else []) if together else [n for n in names if lacking(n)]) for names, fn, together in listeners]
            asked = [a for a in asked if a[2]]
            if not here and not asked:
                f['status'] = 'skipped'
                continue
            if dry_run:
                f['status'] = 'planned'
                f['plan'] = ('measure' if lacking('audio') else 'add ' + ', '.join(here + [n for _, _, need in asked for n in need])) + (
                    ', replacing a different file measured before' if entry and not same else '')
                continue
            if same:
                new = dict(entry)
            else:
                # the page of the recording this audio belongs to: for a file `fetch` saved, the link of the record that carries the video fetched
                new = {'sha256': sha, 'measuredOn': today, 'url': catalog.own_url(m['id'], measured_hint(m) + (' ' + src['url'] if src else ''))}
                if src:
                    new['fetched'] = {'url': src['url'], 'on': src['fetched'], 'by': src['by']}
            f['replaced'] = bool(entry) and not same
            if here:
                got = measure_fn(p, here)
                for b in here:
                    if got.get(b):
                        new[b] = got[b]
                    else:
                        new.pop(b, None)
                if lacking('audio'):                               # the tempo is part of the audio measurement (it may be none: no steady beat)
                    if got.get('tempo'):
                        new['tempo'] = got['tempo']
                    else:
                        new.pop('tempo', None)
            for names, fn, need in asked:
                try:
                    got = fn(p, catalog.records[m['id']], need)
                except Exception as e:                            # noqa: BLE001  a listener that fails must not cost the other measurements
                    f.setdefault('partial', []).append(f"{', '.join(need)}: {type(e).__name__}: {e}")
                    for n in need:
                        new.pop(n, None)
                    continue
                for n in need:
                    block = (got or {}).get(n)
                    if block:
                        new[n] = block
                    else:
                        new.pop(n, None)
            store['records'][m['id']] = {k: new[k] for k in STORE_KEYS if k in new}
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


def source_text(src):
    """Where a file that `fetch` saved came from, for a cell of the report: the video's title and channel, its address and the day."""
    who = ' '.join(x for x in ((f'"{src["title"]}"' if src.get('title') else ''), (f'by {src["uploader"]}' if src.get('uploader') else '')) if x)
    return (who + ', ' if who else '').replace('|', '/') + f"{src['url']}, fetched {src['fetched']}"


def ready_line(ok, essentia, whisper):
    """The last line of `doctor`: what the analyzer can measure on this machine."""
    if not ok:
        return 'something required is missing (see !! above)'
    more = (['genre, instruments, mood, voice and key (Essentia)'] if essentia else []) + (['the language sung (Whisper)'] if whisper else [])
    return 'ready to measure tempo and loudness' + ''.join('; also ' + m for m in more)


def relative_key_text(k):
    """'G major or E minor (0.36)': a key whose profiles named a major key and its relative minor (key.agreement relative)."""
    names = sorted({(p['mode'] != 'major', f"{p['tonic']} {p['mode']}") for p in (k.get('profiles') or {}).values()})
    return ' or '.join(n for _, n in names) + f" ({k['confidence']:.2f})"


def language_missing_text(g):
    """What the report says of a language block with no winner: no stretch held a voice the speech model could use (singing without words, or an
    instrumental, or a voice it takes for something else), or the voices it heard are of languages the catalog does not use."""
    if not g.get('voiced'):
        return 'no sung words found'
    o = g.get('open') or {}
    return f"outside the catalog's languages ({o['detected']} {o['confidence']:.2f})" if o.get('detected') else 'no language voted'


def heard(entry, rec):
    """The cells of the 'What was heard' table for one measured record: loudness, key, the scores of Essentia (acoustic, danceability, arousal,
    valence), the language sung, and the words sung against the texts."""
    l, k, g, y = (entry.get(b) or {} for b in ('loudness', 'key', 'language', 'lyrics'))
    loud = f"{l['lufs']:.1f} LUFS" + (f", range {l['lra']:.1f} LU" if l.get('lra') is not None else '') if l else '-'
    key = '-' if not k else (relative_key_text(k) if k.get('agreement') == 'relative' else 'no clear key' if not k.get('tonic') else
                             f"{k['tonic']} {k['mode']} ({k['confidence']:.2f})" if k.get('mode') else f"{k['tonic']}, mode unclear ({k['confidence']:.2f})")
    sc = (entry.get('essentia') or {}).get('scores') or {}
    scores = ', '.join(f"{name} {round(v['value'], 2):g}" for name, v in sc.items()) or '-'
    if g:
        lang = (f"{g['detected']} {g['confidence']:.2f}" if g.get('detected') else language_missing_text(g)) + (f" (stated {rec['lang']})" if rec and rec.get('lang') else '')
    else:
        lang = '-'
    words = f"{y['verdict']}" + (f" (best {y['closest'][0]['text']} {y['closest'][0]['score']:.2f})" if y.get('closest') else '') if y else '-'
    return loud, key, scores, lang, words


def render_report(result, notes, catalog, store, *, when, essentia_note, librosa_version, after, dry_run, listening=()):
    files = result['files']
    by = lambda s: [f for f in files if f['status'] == s]
    touched = set(result['touched'])
    L = [f"# Music analyzer report, {when}", '']
    if dry_run:
        L += ['**Dry run: nothing was measured, written, moved or deleted.**', '']
    L += [f"librosa {librosa_version or 'not available'}; Essentia: {essentia_note}" + ''.join(f'; {x}' for x in listening) + f". After a file is handled: {after}.", '',
          '## Summary', '']
    count = {s: len(by(s)) for s in ('measured', 'skipped', 'uncertain', 'unmatched', 'duplicate', 'failed', 'too-new', 'planned')}
    partly = [f for f in files if f.get('partial')]
    L += [f"- {len(files)} audio file(s) in the inbox: {count['measured']} measured" + (f" ({len(partly)} of them with a measurement missing)" if partly else '')
          + f", {count['skipped']} already measured from the same file, "
          f"{count['uncertain'] + count['unmatched']} need a name, {count['duplicate']} duplicate, {count['failed']} failed, {count['too-new']} still being written"
          + (f", {count['planned']} planned" if dry_run else ''), '']
    done = sum(1 for r in catalog.records if r in store['records'])
    L += [f"- {done} of {len(catalog.records)} songs have been measured; the others are in ids.csv without a date.", '']
    if result.get('warnings'):
        L += ['## Warnings', ''] + [f'- {w}' for w in result['warnings']] + ['']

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
            if f.get('source'):
                what += f" (audio fetched from {f['source']['url']} on {f['source']['fetched']})"
            rows.append(f"| {f['name']} | {f['id']} | {f['how']} {f['score']} | {tempo} | {what} |")
        L += ['## Matched', ''] + table(('| file | record | matched by | tempo (confidence) | |', '|---|---|---|---|---|'), rows)
    rows = []
    for f in by('measured'):
        e = store['records'].get(f['id']) or {}
        if any(b in e for b in ('loudness', 'key', 'language', 'lyrics')) or (e.get('essentia') or {}).get('scores'):
            rows.append(f"| {f['id']} | " + ' | '.join(heard(e, catalog.records.get(f['id']))) + ' |')
    if rows:
        L += ['## What was heard', '', 'Stored in measurements.json; only the genre, instrument, voice, mood and tempo words reach a record. '
              'A language or a text that disagrees with the record is listed again below, and the record is not changed.', '']
        L += table(('| record | loudness | key | scores | language sung | words sung |', '|---|---|---|---|---|---|'), rows)
    need = by('uncertain') + by('unmatched')
    if need:
        fetched_here = any(f.get('source') for f in need)
        L += ['## Needs a name', '', 'Rename each file to the record id (or "Artist - Title" as written in ids.csv); it was not guessed and is still in the inbox.']
        if fetched_here:
            L += ['A file that `fetch` saved says in the last column where it came from. Renaming it does not lose that: once it is matched, `run` finds it again by its contents (fetched.json).']
        L += ['']
        rows = [f"| {f['name']} | {', '.join(f'{c} ({s})' for c, s in f.get('candidates', [])) or 'no close record'} |"
                + (f" {source_text(f['source']) if f.get('source') else ''} |" if fetched_here else '') for f in need]
        L += table(('| file | closest records (score) |' + (' fetched from |' if fetched_here else ''), '|---|---|' + ('---|' if fetched_here else '')), rows)
    if by('duplicate'):
        L += ['## Duplicates', ''] + [f"- {f['name']} is another file for {f['id']} (also {f['of']}); left in the inbox" for f in by('duplicate')] + ['']
    if by('failed'):
        L += ['## Failed', ''] + [f"- {f['name']} ({f.get('id') or 'not matched'}): {f['error']}" for f in by('failed')] + ['']
    if partly:
        L += ['## Measured in part', '', 'What was measured is stored. These files stay in the inbox: the next run makes only what is missing.', '']
        L += [f"- {f['name']} ({f['id']}): {'; '.join(f['partial'])}" for f in partly] + ['']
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


def shell_path(path, rel=True):
    """A path as the owner can paste it into a terminal: relative to the folder they are in when it lies inside it, else ~/... or absolute."""
    path = os.path.abspath(path)
    cwd, home = os.getcwd(), os.path.expanduser('~')
    if rel and path.startswith(cwd + os.sep):
        return shlex.quote(os.path.relpath(path, cwd))
    if path.startswith(home + os.sep):
        return '~/' + shlex.quote(path[len(home) + 1:])
    return shlex.quote(path)


def run_command(inbox):
    """The command that measures what `fetch` saved: the same Python and script as this one, and --inbox when it is not the default.
    --min-age 0 because fetch moves a file into the inbox only when it is complete (run would otherwise wait a minute for it)."""
    cmd = f'{shell_path(sys.executable, rel=False)} {shell_path(os.path.abspath(__file__))} run --min-age 0'
    return cmd + ('' if os.path.abspath(inbox) == os.path.abspath(DEFAULT_INBOX) else f' --inbox {shell_path(inbox, rel=False)}')


FETCH_HELP = """Save the audio of YouTube videos as MP3 files in the inbox, to be measured by `run`.

Give video links, or song ids of the catalog (the first YouTube link of the song is used), on the command line and/or one per line in a
file (blank lines are ignored, # starts a comment):
  analyzer.py fetch 'https://www.youtube.com/watch?v=ID' some-song-id        (in Terminal, quote a link: it has a ?)
  analyzer.py fetch --file urls.txt
Each video is fetched by yt-dlp, one at a time with a pause between, with no cookies and no sign-in. It needs yt-dlp (with its default extra),
ffmpeg and a JavaScript runtime (Deno, or Node 22 or newer); analyzer.py doctor says what is missing and how to install it. If YouTube asks for a sign-in or limits the requests the command stops: nothing is done to get around it.
What was fetched before, what is in the inbox or done/, and what is measured already are skipped (--force fetches again).

YouTube's terms of service do not allow downloading except through its own features, and most recordings are protected by copyright. Fetch
only recordings whose artists allow it, or that you have the right to use; the choice is yours (tasks/music-analyzer/README.md)."""


def cmd_fetch(a):
    inbox = inbox_dir(a.inbox)
    catalog = matching.Catalog.load(CATALOG)
    store = measured.load_store(CATALOG)
    tokens, problems = [(f'argument {i}', t) for i, t in enumerate(a.items, 1)], []
    for path in a.file:
        try:
            if path == '-':
                text = sys.stdin.read()
            else:
                with open(os.path.expanduser(path), encoding='utf-8-sig') as fh:
                    text = fh.read()
        except (OSError, UnicodeDecodeError) as e:
            print(f'cannot read {path}: {e}', file=sys.stderr)
            return 2
        got, bad = FY.parse_list(text, source='the standard input' if path == '-' else os.path.basename(path))
        tokens += got
        problems += bad
    if not tokens and not problems:
        print('nothing to fetch: give video links or song ids, or --file FILE (analyzer.py fetch --help)', file=sys.stderr)
        return 2
    items, bad, dupes = FY.resolve(tokens, catalog)
    problems += bad
    for p in problems:
        print(f"  not taken  {p['where']}: {p['token']}: {p['why']}")
    for d in dupes:
        print(f"  twice      {FY.label(d)} ({d['where']}): once is enough")
    if a.limit < 0 or a.max_minutes < 1:
        print('--limit must be 0 or more and --max-minutes 1 or more', file=sys.stderr)
        return 2
    delay = a.delay if a.delay >= FY.MIN_DELAY else FY.MIN_DELAY         # (a number that is not a number fails the comparison too)
    if delay != a.delay:
        print(f'  --delay is at least {FY.MIN_DELAY:g} seconds')
    if not items:
        return 1
    tools = {n: FY.find_tool(n) for n in ('yt-dlp', 'ffmpeg', 'ffprobe')}
    js = None if a.dry_run else FY.find_js_runtime()
    try:
        if not a.dry_run:
            os.makedirs(inbox, exist_ok=True)
        with (contextlib.nullcontext(True) if a.dry_run else Lock(inbox, FY.LOCK)) as got:
            if not got:
                print('another fetch is in progress; nothing done')
                return 0
            res = FY.run_fetch(items, inbox=inbox, store=store, ytdlp=tools['yt-dlp'], ffmpeg=tools['ffmpeg'], ffprobe=tools['ffprobe'], delay=delay,
                               limit=a.limit, max_minutes=a.max_minutes, force=a.force, dry_run=a.dry_run, verbose=a.verbose, js_runtime=js)
    except (FY.ToolMissing, FY.ManifestError) as e:
        print(f'cannot fetch: {e}', file=sys.stderr)
        return 2
    print(FY.summary_text(res, run_command(inbox), a.limit))
    return 1 if (res['failed'] or res['stopped'] or problems) else 0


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


def run_inbox(inbox, catalog_dir, *, measure_fn, essentia_fn=None, extras=None, measure_blocks=('audio',), essentia_note='off', librosa_version=None,
              after='move', dry_run=False, force=False, min_age=60, limit=None, today=None, now=None, tags_fn=matching.read_tags, listening=()):
    """The whole run on one inbox, against the catalog in catalog_dir. Returns (result, report text), or (None, None) when another run
    holds the inbox. In this order: match and measure every file; write measurements.json; apply it to recordings/*.json; and only then
    move or delete the audio files that were handled (so a crash leaves the audio where it was, and the next run finishes the job)."""
    rules, catalog, store = measured.load_rules(catalog_dir), matching.Catalog.load(catalog_dir), measured.load_store(catalog_dir)
    warnings = []
    try:
        fetched = FY.load_manifest(inbox)                  # where the files that `fetch` saved came from
    except FY.ManifestError as e:
        fetched = None
        warnings.append(f'{e}. Where fetched files came from is not recorded this time.')
    with (contextlib.nullcontext(True) if dry_run else Lock(inbox)) as got:      # a dry run leaves no trace, not even the lock file
        if not got:
            return None, None
        result = process(inbox, catalog, rules, store, measure_fn=measure_fn, essentia_fn=essentia_fn, extras=extras, measure_blocks=measure_blocks,
                         today=today, force=force, min_age=min_age, now=now, tags_fn=tags_fn, dry_run=dry_run, limit=limit, fetched=fetched)
        result['warnings'] = warnings + result.get('warnings', [])
        notes = []
        if not dry_run:
            if result['touched']:
                measured.write_text_atomic(os.path.join(catalog_dir, 'measurements.json'), measured.dump_store(store))
            _, notes, _ = measured.apply_all(catalog_dir)        # always: it only writes what differs, and finishes what an interrupted run left
        if not dry_run:
            for f in result['files']:
                if f['status'] in ('measured', 'skipped'):
                    # a file that lacks a measurement stays where it is: the next run makes the missing block (what is stored is kept)
                    f['settled'] = 'left in the inbox: a measurement is missing' if f.get('partial') else settle(f['path'], inbox, after, f['sha256'])
        when = datetime.datetime.now().strftime('%Y-%m-%d %H:%M')
        report = render_report(result, notes, catalog, store, when=when, essentia_note=essentia_note, librosa_version=librosa_version, listening=listening,
                               after={'move': 'moved to done/', 'delete': 'deleted', 'keep': 'left in the inbox'}[after], dry_run=dry_run)
        if not dry_run:
            measured.write_text_atomic(os.path.join(inbox, 'REPORT.md'), report)
            os.makedirs(os.path.join(inbox, 'reports'), exist_ok=True)
            measured.write_text_atomic(os.path.join(inbox, 'reports', 'REPORT-' + datetime.datetime.now().strftime('%Y%m%d-%H%M%S') + '.md'), report)
            measured.write_text_atomic(os.path.join(inbox, 'ids.csv'), ids_csv(ids_rows(catalog, store, result['files']), bom=True))
    return result, report


def whisper_listener(cfg, rules, today, *, lyrics, corpus, work_dir=None, listen=None, languages=None):
    """(names, fn) for run_inbox(extras=...): one listening with the speech model makes the `language` block and, with `lyrics`, the `lyrics`
    block. `corpus()` gives the lyrics_match.Corpus (built when first needed). The record's stated language is only a hint for the language
    to write the words down in, and only when the model can name it. `languages()` gives the language codes the catalog uses: the vote is
    restricted to those the model can name (rules `language.restrictToCatalog`), which makes it much surer. Raises whatever the listening
    raises: process() reports it as a measurement that is missing, and the next run makes it."""
    import measure_whisper as MW
    listen = listen or MW.listen
    names = ('language', 'lyrics') if lyrics else ('language',)
    lang_rules = rules.get('language') or {}
    known = next((e['languages'] for e in lang_rules.get('engines') or [] if 'whisper' in e['match'].lower()), None)
    chosen = []

    def candidates():
        if not chosen:
            codes = sorted({c for c in (languages() if languages and lang_rules.get('restrictToCatalog', True) else []) if known is None or c in known})
            chosen.append(codes or None)
        return chosen[0]

    def fn(path, record, need):
        want_words = lyrics and 'lyrics' in need
        stated = record.get('lang')
        cands = candidates()
        raw = listen(cfg, path, lyrics=want_words, hint=stated if stated and (known is None or stated in known) else None, work_dir=work_dir,
                     **({'candidates': cands} if cands else {}))
        got = {}
        if 'language' in need:
            got['language'] = MW.language_block(raw, today, candidates=cands, min_share=lang_rules.get('minCandidateShare', MW.LV.MIN_SHARE))
        if want_words:
            got['lyrics'] = MW.lyrics_block(raw, record, corpus(), rules, today)
        return got
    return names, fn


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
            print(f'cannot run: {e}\nSetup is in tasks/music-analyzer/SETUP-MAC.md (run `analyzer.py doctor` to see what is missing)', file=sys.stderr)
            return 2
        ML, librosa_version = None, None                     # a dry run only matches the files: it needs no audio library
    import measure_essentia as ME
    import measure_loudness as MLD
    import measure_whisper as MW
    rules = measured.load_rules(CATALOG)
    cfg = ME.settings(mode=a.essentia, models=os.path.expanduser(a.models) if a.models else None)
    mode, why = (ME.pick(cfg) if not a.dry_run else (None, 'dry run'))
    today = datetime.date.today().isoformat()
    essentia_fn = None
    if mode:
        def essentia_fn(p):
            return ME.to_blocks(ME.listen(cfg, mode, p, work_dir=inbox), rules, today)
    wcfg = MW.settings(mode=a.whisper, models=os.path.expanduser(a.whisper_models) if a.whisper_models else None, model=a.whisper_model)
    w_ok, w_why = (MW.ready(wcfg) if not a.dry_run else (False, 'dry run'))
    if a.lyrics and not w_ok and not a.dry_run:
        print(f'--lyrics needs Whisper, which is not ready: {w_why}. The run goes on without the language and the words.', file=sys.stderr)
    extras, listening = {}, [f'loudness: ffmpeg {MLD.ffmpeg_version() or "?"}']
    if w_ok:
        import lyrics_match
        names, fn = whisper_listener(wcfg, rules, today, lyrics=a.lyrics, corpus=lambda: lyrics_match.load_corpus(CATALOG), work_dir=inbox,
                                     languages=lambda: [r['lang'] for r in matching.Catalog.load(CATALOG).records.values() if r.get('lang')])
        extras[names] = fn
        listening.append(f"language{' and words' if a.lyrics else ''}: Whisper {wcfg['model']}")
    else:
        listening.append(f'language: off ({w_why})')

    def measure_all(p, here):
        got = ML.measure(p, today=today) if 'audio' in here else {}
        if 'loudness' in here:
            try:
                got['loudness'] = MLD.measure(p, today=today)
            except MLD.LoudnessError as e:
                print(f'{os.path.basename(p)}: loudness not measured: {e}', file=sys.stderr)
        return got
    result, report = run_inbox(inbox, CATALOG, measure_fn=measure_all if ML else None, essentia_fn=essentia_fn, extras=extras, measure_blocks=('audio', 'loudness'),
                               essentia_note=f'{mode}' if mode else f'off ({why})', listening=listening, librosa_version=librosa_version, after=a.after,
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
    import measure_loudness as MLD
    line(MLD.has_filter(), 'ffmpeg has the ebur128 filter (loudness in LUFS, EBU R128)', 'brew reinstall ffmpeg (the Homebrew build has it)')
    for mod in ('numpy', 'librosa'):
        found = util.find_spec(mod) is not None
        ver = ''
        if found:
            try:
                ver = ' ' + __import__(mod).__version__
            except Exception as e:                                   # noqa: BLE001
                found, ver = False, f' (cannot be imported: {e})'
        line(found, f'{mod}{ver}', 'pip install -r tasks/music-analyzer/requirements.txt in the venv')
    inbox = inbox_dir(a.inbox)
    line(os.path.isdir(inbox) and os.access(inbox, os.W_OK), f'inbox {inbox}', 'mkdir -p it (analyzer.py run makes it)')
    n = len(matching.Catalog.load(CATALOG).records)
    line(n > 0, f'{n} recordings in the catalog', 'run it from a checkout of the repository')
    print('optional: Essentia (genre, instruments, mood, voice, who sings; with the extra models also acoustic, danceability, calm or lively, sad or happy; the key)')
    import measure_essentia as ME
    cfg = ME.settings(mode=a.essentia, models=os.path.expanduser(a.models) if a.models else None)
    missing = [f for f in ('discogs-effnet-bs64-1.pb',) if not os.path.exists(os.path.join(cfg['models'], f))]
    print(f"  models folder {cfg['models']}: " + ('models are there' if not missing else 'no models yet (fetch-models.sh)'))
    answers, native_python = [], True
    for name, fn in (('native', ME.native_check), ('docker', ME.docker_check)):
        got, why = fn(cfg)
        good = bool(got and got.get('ok'))
        print(f"  [{'ok' if good else '--'}] {name}" + ('' if good else f"  -> {why or '; '.join(got.get('problems') or ['not ready'])}"))
        if good:
            answers.append(got)
        elif name == 'native' and got is None:
            native_python = False                     # no environment that answers: the install line is needed, and not only the models
    if not answers and cfg['mode'] != 'off':
        if not native_python:
            print(f"      {ME.install_line()}   (needs your OK: downloads packages from PyPI, about 108 MB)")
        if missing or not native_python:
            print(f"      {ME.models_line()}   (needs your OK: downloads the models from essentia.upf.edu, about 31 MB)")
    if answers:
        got = answers[0]
        names = {'acoustic': 'acoustic', 'danceability': 'danceability', 'arousal_valence': 'arousal and valence'}
        have = got.get('extras') or []
        print(f"  [{'ok' if have else '--'}] extra models: " + (', '.join(names.get(k, k) for k in have) or 'none'))
        for k, files in sorted((got.get('extrasMissing') or {}).items()):
            print(f"  [--] {names.get(k, k)} is not ready (missing {', '.join(files)})  -> bash tasks/music-analyzer/fetch-models.sh   (needs your OK: a download of a few MB)")
        print(f"  [{'ok' if got.get('key') else '--'}] key (KeyExtractor): " + ('in this Essentia' if got.get('key') else 'this Essentia has no KeyExtractor'))
    print('optional: Whisper (the language that is sung; with --lyrics also a comparison of the words with the texts of the catalog)')
    import measure_whisper as MW
    wcfg = MW.settings(mode=a.whisper, models=os.path.expanduser(a.whisper_models) if a.whisper_models else None, model=a.whisper_model)
    print(f"  models folder {wcfg['models']}, model {wcfg['model']}")
    got, why = MW.check(wcfg)
    good = whisper_ready = bool(got and got.get('ok'))
    print(f"  [{'ok' if good else '--'}] faster-whisper" + (f" {got['faster-whisper']}" if got and got.get('faster-whisper') else '')
          + ('' if good else f"  -> {why or '; '.join(got.get('problems') or ['not ready'])}"))
    if not good and wcfg['mode'] != 'off':
        print(f"      {MW.install_line()}   (needs your OK: downloads packages from PyPI)")
        print(f"      {MW.model_line(wcfg['model'])}   (needs your OK: downloads the model from Hugging Face, {MW.MODEL_SIZES.get(wcfg['model'], 'about 3 GB')})")
    print('optional: fetch (saves the audio of YouTube videos into the inbox; needs yt-dlp, ffmpeg and a JavaScript runtime)')
    yt = FY.find_tool('yt-dlp')
    ver = FY.tool_version(yt) if yt else None
    print(f"  [{'ok' if ver else '--'}] yt-dlp: " + (f'{ver} ({yt})' if ver else f'{"found but does not run" if yt else "not found"}  -> {FY.pip_line()}   (needs your OK: a download from PyPI)'))
    ejs = FY.ejs_state(yt) if yt else None
    if ejs is not None:
        print(f"  [{'ok' if ejs else '--'}] yt-dlp-ejs (the add-on YouTube needs): " + (ejs if ejs else f'not found  -> {FY.pip_line(upgrade=True)}   (needs your OK)'))
    ffm, ffp = FY.find_tool('ffmpeg'), FY.find_tool('ffprobe')
    print(f"  [{'ok' if ffm and ffp else '--'}] ffmpeg and ffprobe: " + (ffm if ffm and ffp else 'not found  -> brew install ffmpeg'))
    js = FY.find_js_runtime()
    if js and js['ok']:
        print(f"  [ok] JavaScript runtime: {js['name']} {js['version']} ({js['path']})")
    else:
        why = (f"{js['name']} {js['version'] or '(version unknown)'} at {js['path']} is older than the {'.'.join(map(str, FY.JS_MINIMUM[js['name']]))} yt-dlp wants" if js
               else 'none found')
        print(f'  [--] JavaScript runtime: {why}  -> brew install deno (needs your OK), or Node 22 or newer')
    print('\n' + ready_line(ok, bool(answers), whisper_ready))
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
    p.add_argument('--whisper', choices=('auto', 'off'), default=None, help='listen for the language that is sung with Whisper (default auto: if it is set up)')
    p.add_argument('--whisper-models', help='folder of the Whisper model (default ~/Lostland/whisper-models)')
    p.add_argument('--whisper-model', help='which Whisper model (default large-v3; turbo is the faster one for --lyrics)')
    p.add_argument('--lyrics', action='store_true', help='also write the words down with Whisper and compare them with the texts of the catalog (slow; the words are never kept)')
    p.add_argument('--dry-run', action='store_true', help='say what would happen; change nothing')
    p.add_argument('--force', action='store_true', help='measure again even if this file was measured before')
    p.add_argument('--min-age', type=int, default=60, help='skip files changed in the last N seconds (default 60)')
    p.add_argument('--limit', type=int, help='handle at most N files')
    p.set_defaults(fn=cmd_run)
    p = sub.add_parser('fetch', help='save the audio of YouTube videos as MP3 files in the inbox (needs yt-dlp)', description=FETCH_HELP,
                       formatter_class=argparse.RawDescriptionHelpFormatter)
    common(p)
    p.add_argument('items', nargs='*', metavar='LINK_OR_SONG_ID', help='the link of one YouTube video, or the id of a song of the catalog')
    p.add_argument('--file', '-f', action='append', default=[], metavar='FILE', help='a text file with one link or song id per line (- reads the standard input)')
    p.add_argument('--delay', type=float, default=FY.DEFAULT_DELAY, help=f'seconds to wait between videos (default {FY.DEFAULT_DELAY:g}, at least {FY.MIN_DELAY:g})')
    p.add_argument('--limit', type=int, default=FY.DEFAULT_LIMIT, help=f'fetch at most N videos in one run (default {FY.DEFAULT_LIMIT}; 0 = no limit)')
    p.add_argument('--max-minutes', type=int, default=FY.DEFAULT_MAX_MINUTES, help=f'do not fetch a longer video, or a live stream (default {FY.DEFAULT_MAX_MINUTES})')
    p.add_argument('--force', action='store_true', help='fetch again even if it was fetched, is in the inbox or is measured')
    p.add_argument('--dry-run', action='store_true', help='say what would be fetched and what skipped; contact nothing and write nothing')
    p.add_argument('--verbose', '-v', action='store_true', help='show the yt-dlp command and what it says')
    p.set_defaults(fn=cmd_fetch)
    p = sub.add_parser('apply', help='apply the stored measurements to the recordings again (no audio needed)')
    p.add_argument('--dry-run', action='store_true')
    p.set_defaults(fn=cmd_apply)
    p = sub.add_parser('doctor', help='check what is installed')
    common(p)
    p.add_argument('--essentia', choices=('auto', 'native', 'docker', 'off'), default=None)
    p.add_argument('--models')
    p.add_argument('--whisper', choices=('auto', 'off'), default=None)
    p.add_argument('--whisper-models')
    p.add_argument('--whisper-model')
    p.set_defaults(fn=cmd_doctor)
    a = ap.parse_args(argv)
    return a.fn(a)


if __name__ == '__main__':
    sys.exit(main())
