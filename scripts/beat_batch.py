#!/Users/omid/Lostland/analyzer-venv/bin/python
"""beat_batch.py — download one catalog video's audio at a time, measure it, delete it.

Reuses the repo's music analyzer read-only (tasks/music-analyzer: fetch_youtube.download, measure_librosa.measure,
measure_loudness.measure); nothing in the repo is changed. Results go to ../measurements.jsonl (one line per video,
append-only, with source URL, fetch date, tool versions, SHA-256 and size of the audio that was measured); failures to
../measurements_errors.tsv. The audio is deleted right after measuring, so disk use stays at one song.

Usage:
  beat_batch.py --dry-run [--limit N]     what would be fetched, in order (no network)
  beat_batch.py [--limit N] [--delay S]   fetch + measure (default delay 10 s, floor 5 s)
  beat_batch.py --ids FILE                only these video ids (one per line)
Stops at the first bot check or rate limit (writes ../HALT_BEAT) and does nothing to get around it.
Refuses to start while the metadata fetcher (fetch_meta.py) runs, unless --force.  Stop any time: touch ../STOP_BEAT.
Selection: catalog.tsv rows with is_music=yes, kind not compilation/performance/talk, 20 s <= duration <= --max-minutes (15).
"""
import sys, os, csv, json, time, hashlib, shutil, subprocess, argparse, datetime
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
REPO_ANALYZER = os.environ.get('LOSTLAND_ANALYZER', os.path.expanduser('~/Code/lostland/tasks/music-analyzer'))
sys.path.insert(0, REPO_ANALYZER)
import fetch_youtube as fy          # noqa: E402
import measure_librosa as ml        # noqa: E402
import measure_loudness as mlu      # noqa: E402

STAGING = os.path.expanduser('~/Lostland/youtube-beat-staging')
OUT = os.path.join(ROOT, 'measurements.jsonl')
ERR = os.path.join(ROOT, 'measurements_errors.tsv')
SKIP_KINDS = {'compilation', 'performance', 'talk', 'recitation'}


def done_ids():
    s = set()
    for p in (OUT, ERR):
        if os.path.exists(p):
            for l in open(p, encoding='utf8'):
                v = l[14:25] if l.startswith('{"video_id": ') else l.split('\t')[0]
                s.add(v)
    return s


def selection(max_minutes, ids=None):
    csv.field_size_limit(10 ** 9)
    rows = list(csv.DictReader(open(os.path.join(ROOT, 'catalog.tsv'), encoding='utf8'), delimiter='\t'))
    out = []
    for r in rows:
        if ids is not None:
            if r['video_id'] in ids:
                out.append(r)
            continue
        d = float(r['duration_s'] or 0)
        if r['is_music'] != 'yes' or r['kind'] in SKIP_KINDS or not (20 <= d <= max_minutes * 60):
            continue
        out.append(r)
    return out


def analyzer_commit():
    try:
        return subprocess.run(['git', '-C', REPO_ANALYZER, 'log', '-1', '--format=%h', '--', '.'], capture_output=True, text=True).stdout.strip()
    except Exception:
        return ''


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--dry-run', action='store_true')
    ap.add_argument('--limit', type=int, default=0)
    ap.add_argument('--delay', type=float, default=10.0)
    ap.add_argument('--max-minutes', type=int, default=15)
    ap.add_argument('--ids')
    ap.add_argument('--force', action='store_true')
    a = ap.parse_args()
    delay = max(5.0, a.delay)
    ids = set(l.strip() for l in open(a.ids) if l.strip()) if a.ids else None
    todo = [r for r in selection(a.max_minutes, ids) if r['video_id'] not in done_ids()]
    if a.limit:
        todo = todo[:a.limit]
    hours = sum(float(r['duration_s'] or 0) for r in todo) / 3600
    print(f'{len(todo)} videos to fetch and measure ({hours:.0f} hours of audio); est. {len(todo) * (delay + 12) / 3600:.1f} h at {delay:g} s apart')
    if a.dry_run:
        for r in todo[:30]:
            print(f"  {r['video_id']}  {float(r['duration_s'] or 0) / 60:5.1f} min  {r['title'][:70]}")
        return
    if os.path.exists(os.path.join(ROOT, 'HALT_BEAT')):
        sys.exit('HALT_BEAT exists (an earlier bot check / rate limit). Read it, wait some hours, delete it, run again.')
    if not a.force and subprocess.run(['pgrep', '-f', 'fetch_meta.py'], capture_output=True).returncode == 0:
        sys.exit('The metadata fetcher is still running; start after it finishes (or --force).')
    ytdlp = os.path.join(os.path.dirname(sys.executable), 'yt-dlp')
    ffmpeg = shutil.which('ffmpeg')
    js = fy.find_js_runtime()
    commit = analyzer_commit()
    tools = {'yt-dlp': fy.tool_version(ytdlp), 'ffmpeg': mlu.ffmpeg_version(ffmpeg) if hasattr(mlu, 'ffmpeg_version') else '',
             'analyzer': f'lostland tasks/music-analyzer @ {commit}'}
    os.makedirs(STAGING, exist_ok=True)
    n_ok = n_fail = 0
    for k, r in enumerate(todo, 1):
        if os.path.exists(os.path.join(ROOT, 'STOP_BEAT')):
            print('STOP_BEAT found: stopping.'); break
        vid = r['video_id']; url = 'https://www.youtube.com/watch?v=' + vid
        got = fy.download({'videoId': vid, 'url': url}, STAGING, ytdlp=ytdlp, ffmpeg_dir=os.path.dirname(ffmpeg),
                          max_minutes=a.max_minutes, js_runtime=js)
        today = datetime.date.today().isoformat()
        try:
            if not got['ok']:
                if got['kind'] in ('bot', 'rate'):
                    open(os.path.join(ROOT, 'HALT_BEAT'), 'w').write(f"{today} {vid} {got['kind']}: {got['why']}\n")
                    print('STOPPED:', got['why']); break
                with open(ERR, 'a', encoding='utf8') as o:
                    o.write(f"{vid}\t{got['kind']}\t{got['why']}\t{today}\n")
                n_fail += 1
                print(f'[{k}/{len(todo)}] {vid} failed: {got["kind"]}')
                continue
            mp3 = got['mp3']
            h = hashlib.sha256(open(mp3, 'rb').read()).hexdigest()
            m = ml.measure(mp3, ffmpeg=ffmpeg, today=today)
            try:
                lu = mlu.measure(mp3, ffmpeg=ffmpeg, today=today)
            except Exception as e:
                lu = {'error': str(e)[:200]}
            rec = {'video_id': vid, 'url': url, 'title': r['title'], 'channel': r['channel'],
                   'fetched': {'on': today, 'by': 'yt-dlp (bestaudio -> mp3), audio deleted after measuring', 'tools': tools},
                   'sha256': h, 'bytes': os.path.getsize(mp3), **m, 'loudness': lu}
            with open(OUT, 'a', encoding='utf8') as o:
                o.write(json.dumps(rec, ensure_ascii=False) + '\n')
            n_ok += 1
            t = m.get('tempo') or {}
            print(f"[{k}/{len(todo)}] {vid} {t.get('bpm', '-')} BPM (conf {t.get('confidence', '-')})  {r['title'][:50]}")
        except Exception as e:
            with open(ERR, 'a', encoding='utf8') as o:
                o.write(f"{vid}\tmeasure\t{str(e)[:200]}\t{today}\n")
            n_fail += 1
        finally:
            shutil.rmtree(got.get('dir') or os.path.join(STAGING, vid), ignore_errors=True)
        time.sleep(delay)
    print(f'done: {n_ok} measured, {n_fail} failed')


if __name__ == '__main__':
    main()
