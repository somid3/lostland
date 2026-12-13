"""Read again how often each recording has been heard, and update the counts in recordings/*.json.

  python3 scripts/song-catalog/refresh_counts.py --dry-run          # show what would change, write nothing
  python3 scripts/song-catalog/refresh_counts.py                    # update every file in src/data/song-catalog/recordings
  python3 scripts/song-catalog/refresh_counts.py --platform soundcloud --limit 5 --delay 3
  python3 scripts/song-catalog/refresh_counts.py src/data/song-catalog/recordings/sample.json

What it does, per link that shows a count (YouTube: views, SoundCloud: plays):
  1. reads the public page again (text only; no audio or video), one page at a time, with a pause between pages;
  2. puts the number the page shows in the link's `count`, with today's date;
  3. adds up every recording's counts again (`popularity`, the number the site sorts by);
  4. prints each change (old -> new) and writes the files.

A page that cannot be read this time, or no longer shows a count, keeps its old count and old date: nothing is guessed
and nothing is erased. If YouTube answers with its CAPTCHA page ("unusual traffic") the run stops there, does not try to get
past it, and still saves what it already read; run again in an hour or more. Links on Spotify and other platforms that
show no count are left alone. The page cache (.cache/song-catalog/pages) is updated too, so build.py gives the same numbers.

Exit status: 0 done, 2 stopped by the CAPTCHA page (the counts read so far are saved), 1 nothing to read or a bad file."""
import argparse, json, os, sys, time

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
from catalog_lib import count_of, popularity_of, dump_records  # noqa: E402

RECORDINGS_DIR = os.path.join(ROOT, 'src', 'data', 'song-catalog', 'recordings')
PLATFORMS = ('youtube', 'soundcloud')    # the platforms whose public page shows a count
DEFAULT_DELAY = 12.0                     # seconds between two page reads (YouTube blocks bursts)


def refresh(data, read_page, platforms=PLATFORMS, limit=None, delay=DEFAULT_DELAY, sleep=time.sleep):
    """Update the counts in `data` ({file: [records]}) in place.
    read_page(url) -> the page's data as harvest.fetch gives it ({'error': ...} when it cannot be read).
    Returns (changes, notes, blocked): changes = [(record id, platform, old count or None, new count)],
    notes = [(record id, platform, what happened)] for links left as they were, blocked = True when stopped by the CAPTCHA page."""
    jobs = {}   # url -> [(record, link)], in the order the files list them
    for records in data.values():
        for r in records:
            for l in r['links']:
                if l['platform'] in platforms and l.get('read') is not False:
                    jobs.setdefault(l['url'], []).append((r, l))
    changes, notes, blocked = [], [], False
    for k, (url, owners) in enumerate(jobs.items()):
        if limit is not None and k >= limit:
            break
        if k:
            sleep(delay)
        page = read_page(url)
        if page.get('error') == 'blocked':
            blocked = True
            break
        c = None if 'error' in page else count_of(page)
        for r, l in owners:
            if c is None:
                notes.append((r['id'], l['platform'], 'page could not be read' if 'error' in page else 'page shows no count'))
                continue
            changes.append((r['id'], l['platform'], l.get('count'), c))
            l['count'] = c
    for records in data.values():
        for r in records:
            r['popularity'] = popularity_of(r['links'])
    return changes, notes, blocked


def main(argv):
    ap = argparse.ArgumentParser(description=__doc__.split('\n\n')[0], epilog='See the top of this file for what it does and when it stops.')
    ap.add_argument('files', nargs='*', help='recordings files (default: every file in src/data/song-catalog/recordings)')
    ap.add_argument('--dry-run', action='store_true', help='show the changes, write nothing (the page cache is left as it is too)')
    ap.add_argument('--platform', choices=PLATFORMS, help='only links on this platform')
    ap.add_argument('--limit', type=int, help='read at most this many pages')
    ap.add_argument('--delay', type=float, default=DEFAULT_DELAY, help=f'seconds between two page reads (default {DEFAULT_DELAY:g})')
    a = ap.parse_args(argv)
    files = a.files or sorted(os.path.join(RECORDINGS_DIR, f) for f in os.listdir(RECORDINGS_DIR) if f.endswith('.json'))
    if not files:
        print('no recordings files found')
        return 1
    data = {f: json.load(open(f, encoding='utf8')) for f in files}
    before = {r['id']: r.get('popularity') for rs in data.values() for r in rs}

    from harvest import fetch   # imported here so that the unit tests need no cache folder
    changes, notes, blocked = refresh(
        data, lambda u: fetch(u, refresh=True, save=not a.dry_run),
        platforms=(a.platform,) if a.platform else PLATFORMS, limit=a.limit, delay=a.delay)

    for rid, plat, old, new in changes:
        was = f"{old['n']:,}" if old else '-'
        diff = ''
        if old and old['n']:
            diff = f"  ({new['n'] - old['n']:+,}, {(new['n'] / old['n'] - 1) * 100:+.1f}%)"
        print(f"{rid[:44]:44} {plat:10} {was:>9} -> {new['n']:>9,}{diff}")
    for rid, plat, why in notes:
        print(f"{rid[:44]:44} {plat:10} kept as it was: {why}")
    moved = sum(1 for rs in data.values() for r in rs if r.get('popularity') != before[r['id']])
    print(f"{len(changes)} link(s) read, {len(notes)} left as they were, popularity changed on {moved} recording(s).")
    if blocked:
        print('Stopped: YouTube asked for a CAPTCHA ("unusual traffic"). Not bypassed. The counts read so far are kept; run again in an hour or more.')
    if a.dry_run:
        print('Dry run: nothing written.')
    else:
        for f, records in data.items():
            open(f, 'w', encoding='utf8').write(dump_records(records))
    return 2 if blocked else 0


if __name__ == '__main__':
    sys.exit(main(sys.argv[1:]))
