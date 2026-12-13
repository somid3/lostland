"""Which recording of the catalog is an audio file? Careful: a file is matched only when the answer is clear, and everything else is
listed for the owner to rename. Nothing is ever guessed silently, and no file is touched when it is not matched.

In this order:
  1. the file name is the record id            luke-slott-tablet-of-ahmad.mp3                       how = filename
  2. a YouTube address or video id of exactly one record is in the name or the tags (a download named "Title [2TCObW_jL24].mp3",
     or one that kept the page in its comment)                                                       how = youtube-id / tag-url
  3. title and artist: the embedded tags (read with ffprobe) and the file name are compared with the title and artist of every
     record; accepted only when the best score is at least ACCEPT and clears the runner-up by MARGIN   how = tags / name
     The artist has to agree: a file named only by a title can be any recording of that song (three records of the catalog are
     called "Blessed Is the Spot", and a cover is another recording), and one named only by an artist is no song at all. Such names
     only make candidates.
A score between MAYBE and ACCEPT, or a close runner-up, is `uncertain`: the report lists up to three candidates.
"""
import difflib, glob, json, os, re, shutil, subprocess, unicodedata
from urllib.parse import urlparse, parse_qs

AUDIO_EXT = ('.wav', '.mp3', '.m4a', '.flac')
ACCEPT = 0.85
MARGIN = 0.10
MAYBE = 0.55
TITLE_ALONE = 0.80      # the most a name with no artist in it can score: below ACCEPT, so a title alone is never a match
YOUTUBE_ID = re.compile(r'(?<![A-Za-z0-9_-])([A-Za-z0-9_-]{11})(?![A-Za-z0-9_-])')
URL = re.compile(r'https?://[^\s<>"\')\]]+')
NOISE = re.compile(r'\b(?:official|lyric|lyrics|audio|video|music video|hd|hq|remaster(?:ed)?|live|version|feat|ft|featuring|topic)\b', re.I)


def fold(s):
    """Lowercase letters and digits of a string, accents removed, everything else a space."""
    s = unicodedata.normalize('NFKD', str(s or '')).replace('’', "'").replace("'", '')
    s = ''.join(c for c in s if not unicodedata.combining(c)).lower()
    return re.sub(r'[^\w]+', ' ', s, flags=re.UNICODE).replace('_', ' ').strip()


def similarity(a, b):
    """0..1: the closer of two measures of two strings: letter-by-letter, and the share of words they have in common."""
    a, b = fold(a), fold(b)
    if not a or not b:
        return 0.0
    ratio = difflib.SequenceMatcher(None, a, b).ratio()
    wa, wb = set(a.split()), set(b.split())
    dice = 2 * len(wa & wb) / (len(wa) + len(wb))
    return max(ratio, dice)


def artist_similarity(a, b):
    """similarity() for artists, which pages credit with more words than a file name has ("Ali Youssefi featuring Armin ...").
    The words of the shorter name all being in the longer one counts as 0.9 when the shorter has two words or more."""
    s = similarity(a, b)
    wa, wb = set(fold(a).split()), set(fold(b).split())
    short, long_ = (wa, wb) if len(wa) <= len(wb) else (wb, wa)
    return max(s, 0.9) if len(short) >= 2 and short <= long_ else s


def youtube_id(url):
    """The video id in a YouTube address, or None."""
    try:
        u = urlparse(url)
    except ValueError:
        return None
    host = (u.hostname or '').lower().removeprefix('www.').removeprefix('m.')
    if host == 'youtu.be':
        return u.path.strip('/').split('/')[0] or None
    if host.endswith('youtube.com'):
        v = parse_qs(u.query).get('v')
        if v:
            return v[0]
        m = re.match(r'^/(?:shorts|embed|live)/([A-Za-z0-9_-]{11})', u.path)
        return m.group(1) if m else None
    return None


class Catalog:
    """The recordings of src/data/song-catalog/recordings/*.json, with what is needed to match and to attribute a file."""

    def __init__(self, records):
        self.records = {r['id']: r for r in records}
        self.by_video = {}
        self.by_url = {}
        for r in records:
            for l in r.get('links', []):
                self.by_url.setdefault(l['url'], set()).add(r['id'])
                v = youtube_id(l['url'])
                if v:
                    self.by_video.setdefault(v, set()).add(r['id'])

    @classmethod
    def load(cls, catalog_dir):
        recs = []
        for p in sorted(glob.glob(os.path.join(catalog_dir, 'recordings', '*.json'))):
            with open(p, encoding='utf-8') as f:
                recs += json.load(f)
        return cls(recs)

    def own_url(self, rec_id, hint_text=''):
        """The page of the recording the audio belongs to: the link whose YouTube id is in `hint_text` (the file name, the tags),
        else the first link."""
        links = self.records[rec_id].get('links') or []
        for l in links:
            v = youtube_id(l['url'])
            if v and v in hint_text:
                return l['url']
        return links[0]['url'] if links else None


def read_tags(path, ffprobe='ffprobe'):
    """{'title', 'artist', 'text'}: the embedded title and artist, and all the tag text (for addresses). {} when ffprobe is missing or finds none."""
    if not shutil.which(ffprobe):
        return {}
    try:
        r = subprocess.run([ffprobe, '-v', 'error', '-show_entries', 'format_tags', '-of', 'json', path], capture_output=True, text=True, timeout=60)
        tags = (json.loads(r.stdout or '{}').get('format') or {}).get('tags') or {}
    except (subprocess.TimeoutExpired, ValueError, OSError):
        return {}
    low = {str(k).lower(): str(v) for k, v in tags.items()}
    return {'title': low.get('title', ''), 'artist': low.get('artist') or low.get('album_artist') or '', 'text': ' '.join(low.values())}


def _clean_title(s):
    s = re.sub(r'\[[^\]]*\]|\([^)]*\)', ' ', str(s or ''))
    s = NOISE.sub(' ', s)
    return _no_track_number(s).strip()


def _no_track_number(s):
    return re.sub(r'^\s*\d{1,3}[\s.\-_)]+', '', str(s or ''))


def _split(text):
    """[(title, artist)] from a name or a title tag: "Artist - Title" read both ways round, and the whole of it as a title."""
    s = str(text or '').replace('_', ' ')
    parts = [p.strip() for p in re.split(r'\s[-–—]\s', s) if p.strip() and not re.fullmatch(r'\d{1,3}', p.strip())]
    q = []
    if len(parts) >= 2:
        first, last = _no_track_number(parts[0]), parts[-1]
        q += [(_clean_title(last), first), (_clean_title(first), last)]
    q.append((_clean_title(s), None))
    return q


def _queries(stem, tags):
    """[(title, artist)] to compare with the records, from the tags and from the file name."""
    q = []
    if tags.get('title'):
        q.append((_clean_title(tags['title']), tags.get('artist') or None))
        if not tags.get('artist'):
            q += _split(tags['title'])                     # "Artist - Title" written into the title tag
    return q + _split(stem)


def _score(query, rec):
    title, artist = query
    bare = re.sub(r'\([^)]*\)', ' ', rec['title'])
    ts = max(similarity(title, rec['title']), similarity(title, bare))
    if artist:
        return 0.6 * ts + 0.4 * artist_similarity(artist, rec['artist'])
    # No artist apart from the title. Alone, a title only makes a candidate (TITLE_ALONE is below ACCEPT). The whole name against
    # "artist title" ("Gamma Trio The Fire Tablet") can make a match, but only when the title's own words are in the name, which
    # a name that is only the artist ("Gamma Trio") does not have.
    words = set(fold(bare).split())
    covered = len(words & set(fold(title).split())) / len(words) if words else 0.0
    whole = similarity(title, f"{rec['artist']} {rec['title']}") if covered >= 0.8 else 0.0
    return max(TITLE_ALONE * ts, whole)


def match(path, catalog, tags=None):
    """{'status': matched|uncertain|none, 'id', 'how', 'score', 'candidates': [(id, score)], 'hint'}: see the top of this file.
    `tags` is what read_tags returns (given by the caller so that tests need no ffprobe)."""
    name = os.path.basename(path)
    stem = os.path.splitext(name)[0]
    tags = tags or {}
    hint = f'{stem} {tags.get("text", "")}'
    out = {'status': 'none', 'id': None, 'how': None, 'score': 0.0, 'candidates': [], 'hint': hint}
    if stem.lower() in catalog.records:
        return {**out, 'status': 'matched', 'id': stem.lower(), 'how': 'filename', 'score': 1.0}
    # an address or video id of exactly one record
    found = set()
    for m in YOUTUBE_ID.finditer(hint):
        found |= catalog.by_video.get(m.group(1), set())
    for u in URL.findall(tags.get('text', '')):
        found |= catalog.by_url.get(u.rstrip('.,;'), set())
    if len(found) == 1:
        return {**out, 'status': 'matched', 'id': next(iter(found)), 'how': 'youtube-id' if YOUTUBE_ID.search(stem) else 'tag-url', 'score': 1.0}
    if len(found) > 1:
        return {**out, 'status': 'uncertain', 'how': 'youtube-id', 'candidates': [(i, 1.0) for i in sorted(found)][:3]}
    # title and artist
    queries = _queries(stem, tags)
    scores = sorted(((max(_score(q, r) for q in queries), rid) for rid, r in catalog.records.items()), reverse=True)
    top = [(rid, round(s, 3)) for s, rid in scores[:3] if s >= MAYBE]
    if not top:
        return out
    best, second = scores[0][0], (scores[1][0] if len(scores) > 1 else 0.0)
    how = 'tags' if tags.get('title') else 'name'
    if best >= ACCEPT and best - second >= MARGIN:
        return {**out, 'status': 'matched', 'id': scores[0][1], 'how': how, 'score': round(best, 3), 'candidates': top}
    return {**out, 'status': 'uncertain', 'how': how, 'score': round(best, 3), 'candidates': top}
