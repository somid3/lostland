"""fetch: save the audio of YouTube videos as MP3 files in the inbox, ready for `analyzer.py run`.

This is the only part of the analyzer that goes near the network, and it does so only by starting yt-dlp, a separate program the owner
installs (analyzer.py doctor says how; it needs ffmpeg, and to read YouTube a JavaScript runtime and the yt-dlp-ejs add-on). Nothing else of
the analyzer downloads anything: `run`, `apply`, `ids` and `doctor` read local files.

What it does, for each link or song id it is given (analyzer.py fetch --help):
  * accepts only the address of one YouTube video, and rebuilds the address itself (https://www.youtube.com/watch?v=ID), so a playlist, a
    channel or any other address never reaches yt-dlp; a song id of the catalog stands for its first YouTube link;
  * skips what was fetched before (fetched.json), what is in the inbox or in done/, and what the catalog has measured already;
  * starts yt-dlp for one video at a time, with no cookies, no custom user agent and none of the owner's yt-dlp configuration, extracting
    the audio to MP3 with ffmpeg in a staging folder of the inbox; a video that is a live stream or longer than --max-minutes is not taken;
  * moves the finished file into the inbox in one step (so `run` never sees half a file), named after the song's id when the catalog knows
    the video (the name `run` matches first), else "Title [videoId].mp3" (a name `run` can tie to a song by the id in brackets);
  * writes down where each file came from in fetched.json (address, video id, day, tool, SHA-256): `run` reads it and puts the address
    into what it stores, and the report names it;
  * waits between videos, reports a private or unavailable video and goes on, and stops when YouTube asks for a sign-in or limits the
    requests (it never tries to get around either).
YouTube's terms of service do not allow downloading outside its own features; tasks/music-analyzer/README.md says what that means here."""
import datetime, difflib, hashlib, json, os, re, shlex, shutil, subprocess, sys, time, unicodedata
from urllib.parse import parse_qs, urlsplit

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import matching  # noqa: E402

MANIFEST = 'fetched.json'
STAGING = '.fetching'
LOCK = '.fetch.lock'
MANIFEST_ABOUT = ('What `analyzer.py fetch` saved in this inbox: one entry per YouTube video, with the address it was fetched from, the day, '
                  'the tool and the SHA-256 of the MP3. `analyzer.py run` reads it to record where the audio of a measurement came from. '
                  'The audio is not part of the repository. If this file is deleted, fetch no longer knows what it fetched before.')
ID_RE = re.compile(r'^[A-Za-z0-9_-]{11}$')
HOSTS = {'youtube.com', 'www.youtube.com', 'm.youtube.com', 'music.youtube.com', 'youtu.be', 'www.youtu.be',
         'youtube-nocookie.com', 'www.youtube-nocookie.com'}
SAFE_ID = re.compile(r'^[a-z0-9][a-z0-9._-]{0,120}$')
DEFAULT_DELAY, MIN_DELAY, DEFAULT_LIMIT, DEFAULT_MAX_MINUTES, TIMEOUT = 10.0, 3.0, 40, 60, 1800
MIN_BYTES = 20_000                       # anything smaller is not a song
STOP_NOW = ('bot', 'rate', 'tool', 'ffmpeg')               # the same would happen to every other video
STOP_AFTER_THREE = ('network', 'broken', 'timeout', 'nofile', 'unknown')    # three in a row: something is wrong
PIP_PACKAGE = '"yt-dlp[default]"'        # the `default` extra brings yt-dlp-ejs, which YouTube needs; quoted because zsh reads [ ] as a pattern
PIP_LINE = f'~/Lostland/analyzer-venv/bin/pip install {PIP_PACKAGE}'
JS_MINIMUM = {'deno': (2, 3, 0), 'node': (22, 0, 0)}     # the oldest versions yt-dlp's EJS page lists for the runtimes it can use


class ManifestError(Exception):
    pass


class ToolMissing(Exception):
    pass


# ---------- what the owner gives: addresses and song ids ----------
def parse_youtube_url(text):
    """(video id, the address rebuilt from it) for a link to one YouTube video; ValueError, saying why, for anything else.
    Accepted: watch?v=, youtu.be/, /shorts/, /embed/, /live/, on youtube.com, m., music. and youtube-nocookie.com, with or without https://.
    Whatever else the link carries (a playlist, a start time, tracking) is dropped."""
    s = str(text or '').strip()
    if not s:
        raise ValueError('empty')
    if not re.match(r'^[A-Za-z][A-Za-z0-9+.\-]*://', s):
        s = 'https://' + s
    try:
        u = urlsplit(s)
        host = (u.hostname or '').lower()
        port = u.port
    except ValueError as e:
        raise ValueError(f'not a valid address ({e})')
    if u.scheme not in ('http', 'https'):
        raise ValueError(f'only http and https links are taken ("{u.scheme}:" is not)')
    if u.username is not None or u.password is not None:
        raise ValueError('a link with a user name or password is not taken')
    if host not in HOSTS or port not in (None, 80, 443):
        raise ValueError(f'not a YouTube address ({host or s})')
    q = parse_qs(u.query)
    vid = None
    if host.endswith('youtu.be'):
        vid = u.path.strip('/').split('/')[0] or None
    elif u.path.rstrip('/') == '/watch':
        vid = (q.get('v') or [None])[0]
    else:
        m = re.match(r'^/(?:shorts|embed|live|v)/([^/?#]+)', u.path)
        vid = m.group(1) if m else None
    if vid is None:
        if u.path.startswith('/playlist') or q.get('list'):
            raise ValueError('a playlist, not one video: give the link of each video')
        raise ValueError('not the address of one video (a watch, youtu.be, shorts or embed link is)')
    if not ID_RE.match(vid):
        raise ValueError(f'"{vid}" is not a YouTube video id (11 letters, digits, - and _)')
    return vid, f'https://www.youtube.com/watch?v={vid}'


def parse_list(text, source='the list'):
    """(tokens, problems) of a text with one link or song id per line: blank lines are ignored, `#` starts a comment (at the start of a
    line or after a space; a # inside a link is part of it). tokens: [(where, text)]; problems: [{'where', 'token', 'why'}]."""
    tokens, problems = [], []
    for n, line in enumerate(str(text or '').lstrip('\ufeff').splitlines(), 1):
        line = re.sub(r'(^|\s)#.*$', '', line).strip()
        if not line:
            continue
        where = f'{source}, line {n}'
        parts = line.split()
        if len(parts) > 1:
            problems.append({'where': where, 'token': line, 'why': 'one link or song id per line (a note goes after #)'})
        else:
            tokens.append((where, parts[0]))
    return tokens, problems


def _looks_like_link(t):
    return bool(re.search(r'[/.:?]', t))


def _resolve_one(t, catalog):
    low = t.lower()
    if catalog is not None and low in catalog.records:
        links = catalog.records[low].get('links') or []
        for l in links:
            try:
                vid, url = parse_youtube_url(l.get('url'))
            except ValueError:
                continue
            return {'token': t, 'videoId': vid, 'url': url, 'id': low, 'note': ''}
        names = sorted({str(l.get('platform') or urlsplit(str(l.get('url'))).hostname or '?') for l in links})
        raise ValueError(f'the song {low} has no YouTube link' + (f' (its links: {", ".join(names)})' if names else ''))
    if _looks_like_link(t):
        vid, url = parse_youtube_url(t)
        ids = sorted(catalog.by_video.get(vid, ())) if catalog is not None else []
        if len(ids) == 1:
            return {'token': t, 'videoId': vid, 'url': url, 'id': ids[0], 'note': ''}
        note = f'linked from {len(ids)} songs of the catalog ({", ".join(ids)}), so it is not tied to one' if ids else 'not in the catalog'
        return {'token': t, 'videoId': vid, 'url': url, 'id': None, 'note': note}
    close = difflib.get_close_matches(low, list(catalog.records), n=3, cutoff=0.6) if catalog is not None else []
    raise ValueError('not a YouTube link and not a song id of the catalog' + (f'; did you mean {", ".join(close)}?' if close else ''))


def resolve(tokens, catalog):
    """(items, problems, duplicates) from [(where, text)]. An item: {where, token, videoId, url, id (the catalog's song or None), note}.
    One item per video, in the order given."""
    items, problems, dupes, seen = [], [], [], set()
    for where, text in tokens:
        t = str(text).strip()
        try:
            item = _resolve_one(t, catalog)
        except ValueError as e:
            problems.append({'where': where, 'token': t, 'why': str(e)})
            continue
        item['where'] = where
        if item['videoId'] in seen:
            dupes.append(item)
            continue
        seen.add(item['videoId'])
        items.append(item)
    return items, problems, dupes


def label(item):
    return f"{item['id']} ({item['url']})" if item.get('id') else item['url']


# ---------- file names ----------
def safe_title(title, limit=100):
    """A title as a file name: no path separators, brackets (the only brackets of a name are the video id's), control characters or
    leading dots; at most `limit` characters and 150 bytes."""
    s = unicodedata.normalize('NFC', str(title or ''))
    s = ''.join(' ' if unicodedata.category(c).startswith('C') or c in '/\\:*?"<>|[]' else c for c in s)
    s = re.sub(r'\s+', ' ', s).strip(' .')[:limit]
    while len(s.encode('utf-8')) > 150:
        s = s[:-1]
    return s.strip(' .-') or 'video'


def target_name(item, info=None):
    """The name of the file in the inbox: <song id>.mp3 when the catalog knows the video (run matches that name first), else
    "<title> [<video id>].mp3" (run ties the id in brackets to the song whose link has it, or lists the file for a person to name)."""
    cid = item.get('id')
    if cid and SAFE_ID.match(cid) and '..' not in cid:
        return f'{cid}.mp3'
    return f"{safe_title((info or {}).get('title'))} [{item['videoId']}].mp3"


# ---------- the manifest ----------
def sha256_of(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        for chunk in iter(lambda: f.read(1 << 20), b''):
            h.update(chunk)
    return h.hexdigest()


def manifest_path(inbox):
    return os.path.join(inbox, MANIFEST)


def load_manifest(inbox):
    """{'about', 'videos': {video id: entry}}; empty when there is none. ManifestError when the file cannot be read."""
    p = manifest_path(inbox)
    if not os.path.exists(p):
        return {'about': MANIFEST_ABOUT, 'videos': {}}
    try:
        with open(p, encoding='utf-8') as f:
            m = json.load(f)
        if not isinstance(m, dict) or not isinstance(m.get('videos', {}), dict):
            raise ValueError('"videos" must be an object keyed by video id')
    except (OSError, ValueError) as e:
        raise ManifestError(f'{p} cannot be read ({e}); fix it, or move it away to start a new one')
    m.setdefault('about', MANIFEST_ABOUT)
    m.setdefault('videos', {})
    return m


def save_manifest(inbox, manifest):
    p = manifest_path(inbox)
    text = json.dumps({'about': manifest.get('about', MANIFEST_ABOUT), 'videos': dict(sorted(manifest['videos'].items()))},
                      ensure_ascii=False, indent=1) + '\n'
    tmp = p + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, p)


def find_entry(manifest, name, sha=None):
    """The manifest entry of the file `name` (by its name; and, when `sha` is given, only if the file is the one that was fetched; a file
    that was renamed is still found by its SHA-256). None for a file this command did not fetch."""
    videos = (manifest or {}).get('videos') or {}
    if sha:
        for e in videos.values():
            if e.get('sha256') == sha:
                return e
        return None
    named = [e for e in videos.values() if e.get('file') == name]
    return max(named, key=lambda e: str(e.get('fetched', ''))) if named else None     # the latest, if a name was used more than once


def _clip(x, n):
    return x[:n] if isinstance(x, str) else None


def read_info(path):
    """What yt-dlp wrote about the video, reduced to what is kept: title, uploader, duration."""
    try:
        with open(path, encoding='utf-8') as f:
            d = json.load(f)
    except (OSError, ValueError):
        return {}
    dur = d.get('duration')
    return {'title': _clip(d.get('title'), 300), 'uploader': _clip(d.get('uploader') or d.get('channel'), 200),
            'duration': int(dur) if isinstance(dur, (int, float)) and dur > 0 else None}


# ---------- yt-dlp and ffmpeg ----------
def find_tool(name, before=None, after=None, which=shutil.which):
    """The path of a tool: in the folder of the Python that runs this (a venv's bin), else on PATH, else where Homebrew puts it. None if
    missing. `before` and `after` are the folders looked in before and after PATH."""
    before = [os.path.dirname(sys.executable)] if before is None else before
    after = ['/opt/homebrew/bin', '/usr/local/bin', os.path.expanduser('~/.deno/bin')] if after is None else after
    for d in before:
        p = os.path.join(d, name)
        if os.path.isfile(p) and os.access(p, os.X_OK):
            return p
    found = which(name)
    if found:
        return found
    for d in after:
        p = os.path.join(d, name)
        if os.path.isfile(p) and os.access(p, os.X_OK):
            return p
    return None


def tool_version(path, run=None):
    try:
        r = (run or subprocess.run)([path, '--version'], capture_output=True, text=True, timeout=60, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return None
    lines = [l.strip() for l in (r.stdout or '').splitlines() if l.strip()]
    return lines[0] if r.returncode == 0 and lines else None


def pip_line(upgrade=False):
    """How to install (or, with upgrade, update) yt-dlp and its default extra into the environment that runs this."""
    pip = '~/Lostland/analyzer-venv/bin/pip'
    if sys.prefix != getattr(sys, 'base_prefix', sys.prefix):
        home = os.path.expanduser('~')
        p = os.path.join(sys.prefix, 'bin', 'pip')
        pip = '~' + p[len(home):] if p.startswith(home + os.sep) else p
    return f"{pip} install{' -U' if upgrade else ''} {PIP_PACKAGE}"


def runtime_version(path, run=None):
    """(major, minor, patch) printed by `deno --version` or `node --version`, or None."""
    try:
        r = (run or subprocess.run)([path, '--version'], capture_output=True, text=True, timeout=30, stdin=subprocess.DEVNULL)
    except (OSError, subprocess.SubprocessError):
        return None
    m = re.search(r'(\d+)\.(\d+)\.(\d+)', (r.stdout or '').strip().splitlines()[0] if r.returncode == 0 and (r.stdout or '').strip() else '')
    return tuple(int(x) for x in m.groups()) if m else None


def find_js_runtime(find=None, run=None):
    """The JavaScript runtime yt-dlp uses to read YouTube: Deno if installed, else Node. {'name', 'path', 'version', 'ok'} ('ok': new enough
    for yt-dlp), or None when neither is installed. A runtime that is too old is returned with ok False, so `doctor` can say so."""
    find = find or find_tool
    seen = []
    for name in ('deno', 'node'):
        path = find(name)
        if not path:
            continue
        v = runtime_version(path, run)
        found = {'name': name, 'path': path, 'version': '.'.join(map(str, v)) if v else None, 'ok': bool(v) and v >= JS_MINIMUM[name]}
        if found['ok']:
            return found
        seen.append(found)
    return seen[0] if seen else None


def ejs_state(ytdlp):
    """The version of the yt-dlp-ejs add-on when yt-dlp is installed in the virtual environment that runs this; False when it is not there;
    None when it cannot be told (yt-dlp is installed elsewhere, such as by Homebrew, and the standalone yt-dlp programs carry the add-on inside)."""
    if not ytdlp or sys.prefix == getattr(sys, 'base_prefix', sys.prefix):
        return None
    if os.path.dirname(os.path.abspath(ytdlp)) != os.path.join(os.path.abspath(sys.prefix), 'bin'):
        return None
    try:
        from importlib import metadata
        return metadata.version('yt-dlp-ejs')
    except Exception:                                               # noqa: BLE001  (not installed)
        return False


# ---------- running yt-dlp ----------
def build_command(ytdlp, url, *, max_minutes=DEFAULT_MAX_MINUTES, ffmpeg_dir=None, js_runtime=None):
    """The command that saves one video's audio as <video id>.mp3 (and <video id>.info.json) in the folder it runs in. No cookies, no user
    agent or impersonation, no proxy, and none of the owner's yt-dlp configuration (--ignore-config); never a playlist. `js_runtime` is
    what find_js_runtime returned: yt-dlp is told where that runtime is (with --ignore-config nothing else would tell it)."""
    cmd = [ytdlp, '--ignore-config', '--no-playlist', '--no-progress', '--socket-timeout', '30', '--retries', '3', '--extractor-retries', '2',
           '--match-filters', f'!is_live & duration<=?{int(max_minutes) * 60}',
           '-f', 'bestaudio/best', '-x', '--audio-format', 'mp3', '--write-info-json', '-o', '%(id)s.%(ext)s']
    if ffmpeg_dir:
        cmd += ['--ffmpeg-location', ffmpeg_dir]
    if js_runtime and js_runtime.get('ok'):
        cmd += ['--js-runtimes', f"{js_runtime['name']}:{js_runtime['path']}"]
    return cmd + ['--', url]


def classify_error(text, max_minutes=DEFAULT_MAX_MINUTES):
    """(kind, what to tell the owner) for what yt-dlp printed when it failed."""
    low = str(text or '').lower()
    rules = (
        ('bot', ('not a bot',), 'YouTube asks for a sign-in to prove this is not a bot. Stopped: nothing is done to get around it. '
                                'Try again in some hours, with fewer videos at a time.'),
        ('rate', ('http error 429', 'too many requests', 'rate-limited', 'rate limited', 'available, try again later'),
         'YouTube is limiting the requests from this computer. Stopped. Wait some hours and run the same command again: what was fetched is skipped.'),
        ('private', ('private video', 'video is private'), 'a private video (only its owner can open it)'),
        ('age', ('confirm your age', 'age-restricted', 'age restricted', 'inappropriate for some users'),
         'age-restricted: it can only be opened when signed in, which this command never is'),
        ('members', ('members-only', 'members only', "channel's members", 'join this channel'), 'a members-only video'),
        ('region', ('in your country', 'blocked it on copyright', 'who has blocked it'), 'blocked in this country, or on copyright grounds'),
        ('filtered', ('does not pass filter',), f'not fetched: a live stream, or longer than {max_minutes} minutes (--max-minutes)'),
        ('live', ('live event will begin', 'premieres in', 'this live event'), 'a live stream or premiere that has not finished'),
        ('unavailable', ('video unavailable', 'this video is unavailable', 'this video is not available', 'has been removed', 'no longer available',
                         'account associated with this video has been terminated'), 'unavailable (removed, or not public)'),
        ('tool', ('no such option', 'unrecognized arguments', 'unknown option'),
         f'this yt-dlp does not know an option fetch uses: update it ({pip_line(upgrade=True)}), which needs your OK'),
        ('ffmpeg', ('ffmpeg not found', 'ffprobe not found', 'ffprobe and ffmpeg not found', 'ffmpeg is not installed'), 'ffmpeg is missing: brew install ffmpeg'),
        ('broken', ('unable to extract', 'nsig extraction', 'requested format is not available', 'only images are available', 'http error 403',
                    'please report this issue', 'signature extraction', 'challenge solving failed', 'javascript runtime', 'js runtime', 'yt-dlp-ejs'),
         'yt-dlp could not read this video, because YouTube changed something or because yt-dlp lacks the JavaScript runtime or the yt-dlp-ejs '
         f'add-on it needs (analyzer.py doctor shows both): update yt-dlp ({pip_line(upgrade=True)}), which needs your OK, and try again'),
        ('network', ('unable to download', 'getaddrinfo', 'name resolution', 'network is unreachable', 'timed out', 'connection reset',
                     'connection refused', 'ssl:', 'unable to connect'), 'could not reach YouTube (a network problem?)'),
    )
    for kind, needles, message in rules:
        if any(n in low for n in needles):
            return kind, message
    errors = [l.strip() for l in str(text or '').splitlines() if 'error' in l.lower()]
    last = errors[-1] if errors else (str(text or '').strip().splitlines() or ['yt-dlp failed without saying why'])[-1]
    return 'unknown', last[:300]


def download(item, inbox, *, ytdlp, ffmpeg_dir=None, max_minutes=DEFAULT_MAX_MINUTES, timeout=TIMEOUT, run=None, verbose=False, out=print, js_runtime=None):
    """Save one video's audio in a staging folder of the inbox. Returns {'ok': True, 'mp3', 'info', 'dir'} or {'ok': False, 'kind', 'why', 'dir'}.
    The staging folder is the caller's to remove."""
    work = os.path.join(inbox, STAGING, item['videoId'])
    shutil.rmtree(work, ignore_errors=True)
    os.makedirs(work)
    cmd = build_command(ytdlp, item['url'], max_minutes=max_minutes, ffmpeg_dir=ffmpeg_dir, js_runtime=js_runtime)
    if verbose:
        out('      ' + shlex.join(cmd))
    try:
        r = (run or subprocess.run)(cmd, cwd=work, capture_output=True, text=True, timeout=timeout, stdin=subprocess.DEVNULL)
    except subprocess.TimeoutExpired:
        took = f'{timeout // 60} minutes' if timeout >= 120 else f'{timeout:g} seconds'
        return {'ok': False, 'kind': 'timeout', 'why': f'yt-dlp took more than {took} and was stopped', 'dir': work}
    except OSError as e:
        return {'ok': False, 'kind': 'tool', 'why': f'yt-dlp could not be started ({e})', 'dir': work}
    text = (r.stderr or '') + '\n' + (r.stdout or '')
    if verbose and text.strip():
        out('\n'.join('      | ' + l for l in text.strip().splitlines()))
    mp3 = os.path.join(work, item['videoId'] + '.mp3')
    if r.returncode != 0:
        kind, why = classify_error(text, max_minutes)
        return {'ok': False, 'kind': kind, 'why': why, 'dir': work}
    if not os.path.isfile(mp3):
        kind, why = classify_error(text, max_minutes)
        if kind == 'unknown':
            kind, why = 'nofile', (f'yt-dlp finished but saved no MP3 (a video longer than {max_minutes} minutes or a live stream ends like this; '
                                   '--verbose shows what yt-dlp said)')
        return {'ok': False, 'kind': kind, 'why': why, 'dir': work}
    if os.path.getsize(mp3) < MIN_BYTES:
        return {'ok': False, 'kind': 'nofile', 'why': f'the file is only {os.path.getsize(mp3)} bytes: not a song', 'dir': work}
    return {'ok': True, 'mp3': mp3, 'info': read_info(os.path.join(work, item['videoId'] + '.info.json')), 'dir': work}


# ---------- what is already there ----------
def known_files(inbox):
    """{'inbox': [audio file names at the top of the inbox], 'done': [... in done/]}."""
    out = {}
    for key, d in (('inbox', inbox), ('done', os.path.join(inbox, 'done'))):
        try:
            out[key] = sorted(n for n in os.listdir(d) if n.lower().endswith(matching.AUDIO_EXT) and not n.startswith('.')
                              and os.path.isfile(os.path.join(d, n)))
        except OSError:
            out[key] = []
    return out


def _present(files, cid, vid):
    """(name, 'the inbox' | 'done/') of a file that is this song's audio or carries the video id in brackets, else None."""
    for key, where in (('inbox', 'the inbox'), ('done', 'done/')):
        for n in files[key]:
            if (cid and os.path.splitext(n)[0].lower() == cid) or f'[{vid}]' in n:
                return n, where
    return None


def plan_item(item, *, inbox, manifest, store, files, force=False):
    """('fetch' | 'skip', why)."""
    vid, cid = item['videoId'], item.get('id')
    if force:
        return 'fetch', ''
    e = manifest['videos'].get(vid)
    if e:
        name = e.get('file') or '?'
        now = ('in the inbox' if os.path.exists(os.path.join(inbox, name)) else 'in done/' if os.path.exists(os.path.join(inbox, 'done', name))
               else 'no longer in the inbox')
        return 'skip', f"already fetched on {e.get('fetched', '?')} as {name} ({now}); --force fetches it again"
    hit = _present(files, cid, vid)
    if hit:
        return 'skip', f'{hit[0]} is already in {hit[1]}; --force fetches it again'
    m = (store.get('records') or {}).get(cid) if cid else None
    if m:
        return 'skip', f"{cid} was measured on {m.get('measuredOn', '?')}; --force fetches it again"
    return 'fetch', ''


# ---------- settling a download ----------
def settle(item, got, *, inbox, manifest, today, by, force):
    """Move the finished MP3 into the inbox and write it into the manifest. Returns (entry, None) or (None, why)."""
    name = target_name(item, got['info'])
    dest = os.path.join(inbox, name)
    if os.path.dirname(os.path.abspath(dest)) != os.path.abspath(inbox):
        return None, f'the name {name} would leave the inbox'
    sha = sha256_of(got['mp3'])
    if os.path.exists(dest):
        there = sha256_of(dest)
        if there == sha:
            os.remove(got['mp3'])                                    # the same bytes are already there
        elif force and find_entry(manifest, name, there) is not None:
            os.replace(got['mp3'], dest)                             # a file this command fetched, replaced on request
        else:
            return None, (f'a different file named {name} is already in the inbox and was not fetched by this command; it is not replaced '
                          '(move it away and run again)')
    else:
        os.replace(got['mp3'], dest)
    info = got['info']
    entry = {'url': item['url'], 'id': item.get('id'), 'file': name, 'title': info.get('title'), 'uploader': info.get('uploader'),
             'duration': info.get('duration'), 'fetched': today, 'by': by, 'sha256': sha, 'bytes': os.path.getsize(dest)}
    manifest['videos'][item['videoId']] = entry
    return entry, None


def size_text(n):
    return f'{n / 1e6:.1f} MB' if n >= 1e6 else f'{n / 1e3:.0f} kB'


def clock(seconds):
    return f'{int(seconds) // 60}:{int(seconds) % 60:02d}' if seconds else '?'


# ---------- the whole fetch ----------
def run_fetch(items, *, inbox, store, ytdlp=None, ffmpeg=None, ffprobe=None, delay=DEFAULT_DELAY, limit=DEFAULT_LIMIT,
              max_minutes=DEFAULT_MAX_MINUTES, force=False, dry_run=False, verbose=False, out=print, run=None, sleep=None,
              today=None, timeout=TIMEOUT, js_runtime=None):
    """Fetch the videos of `items` (resolve() makes them). Returns {'fetched': [entry], 'skipped': [(item, why)], 'failed': [(item, kind, why)],
    'left': [item] (not tried: past the limit, or after a stop), 'stopped': why or None, 'planned': [item] (a dry run)}. `ytdlp`, `ffmpeg` and
    `ffprobe` are the paths of the tools (None when missing: ToolMissing is raised when something has to be fetched). `out` gets one line at a
    time; `run` and `sleep` stand in for subprocess.run and time.sleep in tests. `js_runtime` is what find_js_runtime returned (None: none found)."""
    today = today or datetime.date.today().isoformat()
    run, sleep = run or subprocess.run, sleep or time.sleep
    manifest = load_manifest(inbox)
    files = known_files(inbox)
    res = {'fetched': [], 'skipped': [], 'failed': [], 'left': [], 'stopped': None, 'planned': []}
    todo = []
    for item in items:
        action, why = plan_item(item, inbox=inbox, manifest=manifest, store=store, files=files, force=force)
        if action == 'skip':
            res['skipped'].append((item, why))
            out(f'  skip   {label(item)}: {why}')
        else:
            todo.append(item)
    if limit and len(todo) > limit:
        res['left'], todo = todo[limit:], todo[:limit]
    if dry_run:
        for item in todo:
            name = f"{item['id']}.mp3" if item.get('id') else f"(the video's title) [{item['videoId']}].mp3"
            out(f"  would fetch {label(item)} as {name}" + (f"  ({item['note']})" if item.get('note') else ''))
        res['planned'] = todo
        return res
    if not todo:
        return res
    if not ytdlp:
        raise ToolMissing(f'yt-dlp is not installed. Install it with: {pip_line()}   (a download from PyPI: only with the owner\'s OK; '
                          'analyzer.py doctor shows what is missing)')
    if not (ffmpeg and ffprobe):
        raise ToolMissing('ffmpeg (and ffprobe) is not installed: brew install ffmpeg')
    version = tool_version(ytdlp, run)
    if not version:
        raise ToolMissing(f'yt-dlp at {ytdlp} does not run (analyzer.py doctor)')
    by = f'yt-dlp {version}'
    if js_runtime is None:
        out('note: no JavaScript runtime found (Deno, or Node 22 or newer). yt-dlp needs one to read YouTube, so some videos may fail; analyzer.py doctor says how to get one')
    elif not js_runtime['ok']:
        out(f"note: {js_runtime['name']} {js_runtime['version'] or '(version unknown)'} is older than yt-dlp wants "
            f"({'.'.join(map(str, JS_MINIMUM[js_runtime['name']]))}); some videos may fail; analyzer.py doctor says how to get a newer one")
    same_dir = os.path.dirname(ffmpeg) == os.path.dirname(ffprobe)
    ffmpeg_dir = os.path.dirname(ffmpeg) if same_dir else None
    os.makedirs(inbox, exist_ok=True)
    streak = 0
    try:
        for n, item in enumerate(todo, 1):
            if n > 1:
                sleep(delay)
            out(f"[{n}/{len(todo)}] {label(item)}" + (f"  ({item['note']})" if item.get('note') else ''))
            got = download(item, inbox, ytdlp=ytdlp, ffmpeg_dir=ffmpeg_dir, max_minutes=max_minutes, timeout=timeout, run=run, verbose=verbose, out=out,
                           js_runtime=js_runtime)
            try:
                if got['ok']:
                    entry, why = settle(item, got, inbox=inbox, manifest=manifest, today=today, by=by, force=force)
                    if entry is None:
                        res['failed'].append((item, 'settle', why))
                        out(f'      failed: {why}')
                        continue
                    save_manifest(inbox, manifest)
                    res['fetched'].append(entry)
                    streak = 0
                    out(f"      saved {entry['file']} ({size_text(entry['bytes'])}, {clock(entry['duration'])})"
                        + (f" \"{entry['title']}\"" if entry.get('title') else '') + (f" by {entry['uploader']}" if entry.get('uploader') else ''))
                else:
                    res['failed'].append((item, got['kind'], got['why']))
                    out(f"      failed: {got['why']}")
                    if got['kind'] in STOP_NOW:
                        res['stopped'] = got['why']
                        break
                    streak = streak + 1 if got['kind'] in STOP_AFTER_THREE else streak
                    if streak >= 3:
                        res['stopped'] = 'three videos in a row failed for a reason that is not about the video: something is wrong (see above)'
                        out(f"      stopped: {res['stopped']}")
                        break
            finally:
                shutil.rmtree(got['dir'], ignore_errors=True)
    except KeyboardInterrupt:
        res['stopped'] = 'stopped by you'
    finally:
        shutil.rmtree(os.path.join(inbox, STAGING), ignore_errors=True)
    done = len(res['fetched']) + len(res['failed'])
    res['left'] += todo[done:] if res['stopped'] else []
    return res


def summary_text(res, run_command=None, limit=DEFAULT_LIMIT):
    """The lines that end a fetch: what was saved, skipped and failed, what is left, and the command to run next."""
    L = ['']
    L.append(f"fetched {len(res['fetched'])}, skipped {len(res['skipped'])}, failed {len(res['failed'])}"
             + (f", {len(res['planned'])} would be fetched" if res['planned'] else ''))
    for item, kind, why in res['failed']:
        L.append(f'  failed  {label(item)}: {why}')
    if res['stopped']:
        L.append(f"stopped early: {res['stopped']}")
    if res['left']:
        L.append(f"{len(res['left'])} more not fetched this time" + (f' (--limit {limit})' if not res['stopped'] and limit else '')
                 + ': run the same command again; what was fetched is skipped')
    if res['fetched'] and run_command:
        L += ['', 'next: measure what is in the inbox (tempo and loudness; this step downloads nothing):', f'  {run_command}',
              '  (add --dry-run to look first, or --after delete to remove each file once it is measured)']
    return '\n'.join(L)
