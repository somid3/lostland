"""List the videos of a public YouTube playlist (page text only; no audio or video):

  python3 scripts/song-catalog/playlist.py <playlist url or id> [--json out.json] [--urls out.txt] [--delay 12]

Prints one line per video (position, id, length, channel, title). The first page of a playlist holds up to 100 videos;
for a longer playlist the next pages are read one at a time with a pause. --json writes the list, --urls writes one
watch URL per line (the input of harvest.py). Stops at YouTube's CAPTCHA page ("unusual traffic"); it is never bypassed."""
import json, re, subprocess, sys, time, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harvest import get, jsonblock, blocked, UA


def walk(o, key):
    """Every value stored under `key` anywhere in a parsed JSON structure."""
    if isinstance(o, dict):
        for k, v in o.items():
            if k == key:
                yield v
            else:
                yield from walk(v, key)
    elif isinstance(o, list):
        for x in o:
            yield from walk(x, key)


def text(t):
    if not t:
        return ''
    return t.get('simpleText') or ''.join(r.get('text', '') for r in t.get('runs', []))


def rounded(s):
    """'1.7M' -> 1700000, '61K' -> 61000, '999' -> 999; None when it is not a count (YouTube rounds to three digits)."""
    m = re.fullmatch(r'([\d.,]+)\s*([KMB]?)', (s or '').strip().replace(' views', ''))
    if not m:
        return None
    return int(float(m.group(1).replace(',', '')) * {'': 1, 'K': 1e3, 'M': 1e6, 'B': 1e9}[m.group(2)])


def videos_of(data):
    """Videos in either layout YouTube serves: playlistVideoRenderer, or the newer lockupViewModel (which also
    carries the list's own rounded view count and age)."""
    out = []
    for r in walk(data, 'playlistVideoRenderer'):
        out.append({'id': r['videoId'], 'title': text(r.get('title')), 'channel': text(r.get('shortBylineText')),
                    'seconds': int(r.get('lengthSeconds') or 0), 'playable': r.get('isPlayable', True)})
    for lk in walk(data, 'lockupViewModel'):
        if lk.get('contentType') != 'LOCKUP_CONTENT_TYPE_VIDEO' or not lk.get('contentId'):
            continue
        meta = (lk.get('metadata') or {}).get('lockupMetadataViewModel') or {}
        rows = [[(p.get('text') or {}).get('content', '') for p in row] for row in walk(meta, 'metadataParts')]
        dur = next((b.get('text') for b in walk(lk.get('contentImage'), 'thumbnailBadgeViewModel') if b.get('text')), '')
        secs = 0
        for part in dur.split(':'):
            secs = secs * 60 + int(part) if part.isdigit() else secs
        out.append({'id': lk['contentId'], 'title': (meta.get('title') or {}).get('content', ''),
                    'channel': rows[0][0] if rows and rows[0] else '', 'seconds': secs, 'playable': True,
                    'viewsShown': rows[1][0] if len(rows) > 1 and rows[1] else '', 'age': rows[1][1] if len(rows) > 1 and len(rows[1]) > 1 else ''})
    return out


def token_of(data):
    for key in ('continuationItemRenderer', 'continuationItemViewModel'):
        for c in walk(data, key):
            for t in walk(c, 'token'):
                return t
    return None


def post(url, body):
    r = subprocess.run(['curl', '-sL', '-m', '30', '-A', UA, '-H', 'Content-Type: application/json', '-H', 'Cookie: CONSENT=YES+1; SOCS=CAI',
                        '--compressed', '--data-binary', '@-', url], input=json.dumps(body).encode(), capture_output=True)
    return r.stdout.decode('utf8', 'replace')


def read_playlist(pid, delay=12.0):
    """(header, videos, stopped): stopped is None, or why the reading stopped early."""
    h = get(f'https://www.youtube.com/playlist?list={pid}')
    if len(h) < 1000 and not blocked(h):   # nothing came back (a timeout): one more try after a pause
        time.sleep(delay)
        h = get(f'https://www.youtube.com/playlist?list={pid}')
    if blocked(h):
        return {}, [], 'blocked'
    b = jsonblock(h, 'var ytInitialData = ') or jsonblock(h, 'ytInitialData = ')
    if not b:
        return {}, [], 'no data on the page (private or missing playlist?)'
    data = json.loads(b)
    head = next(walk(data, 'playlistHeaderRenderer'), {})
    header = {'title': text(head.get('title')), 'count': text(head.get('numVideosText')), 'owner': text(head.get('ownerText'))}
    if not header['title']:   # newer layout: pageHeaderRenderer
        ph = next(walk(data, 'pageHeaderRenderer'), {})
        header['title'] = ph.get('pageTitle', '')
        parts = [(p.get('text') or {}).get('content', '') for row in walk(ph, 'metadataParts') for p in row]
        header['count'] = next((p for p in parts if re.search(r'\bvideos?\b', p)), '')
        header['owner'] = next((c for c in walk(ph, 'content') if isinstance(c, str) and c.startswith('by ')), '')
    videos = videos_of(data)
    token = token_of(data)
    key = re.search(r'"INNERTUBE_API_KEY":"([^"]+)"', h)
    ver = re.search(r'"INNERTUBE_CONTEXT_CLIENT_VERSION":"([^"]+)"', h)
    while token and key and ver:
        time.sleep(delay)
        raw = post(f'https://www.youtube.com/youtubei/v1/browse?key={key.group(1)}&prettyPrint=false',
                   {'context': {'client': {'clientName': 'WEB', 'clientVersion': ver.group(1), 'hl': 'en'}}, 'continuation': token})
        if blocked(raw):
            return header, videos, 'blocked'
        try:
            more = json.loads(raw)
        except ValueError:
            return header, videos, 'a later page could not be read'
        got = videos_of(more)
        videos += got
        token = token_of(more) if got else None
    return header, videos, None


def playlist_id(arg):
    m = re.search(r'[?&]list=([\w-]+)', arg)
    return m.group(1) if m else arg


if __name__ == '__main__':
    args = sys.argv[1:]
    opt = {}
    for name in ('--json', '--urls', '--delay'):
        if name in args:
            i = args.index(name)
            opt[name] = args[i + 1]
            del args[i:i + 2]
    header, videos, stopped = read_playlist(playlist_id(args[0]), float(opt.get('--delay', 12)))
    print(f"{header.get('title') or '(no title)'} | {header.get('owner', '')} | {header.get('count', '')} | {len(videos)} videos read")
    for n, v in enumerate(videos, 1):
        m, s = divmod(v['seconds'], 60)
        print(f"{n:>3} {v['id']} {m:>3}:{s:02d} {v.get('viewsShown', ''):>5} {'' if v['playable'] else '[unavailable] '}{v['channel'][:20]:20} {v['title'][:60]}")
    if stopped == 'blocked':
        print('YouTube asked for a CAPTCHA ("unusual traffic"): stopped, not bypassed. Try again in an hour or more.')
    elif stopped:
        print('Stopped:', stopped)
    if '--json' in opt:
        json.dump({'header': header, 'videos': videos, 'stopped': stopped}, open(opt['--json'], 'w', encoding='utf8'), ensure_ascii=False, indent=1)
    if '--urls' in opt:
        open(opt['--urls'], 'w').write(''.join(f"https://www.youtube.com/watch?v={v['id']}\n" for v in videos))
    sys.exit(2 if stopped == 'blocked' else 0)
