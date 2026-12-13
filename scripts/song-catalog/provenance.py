"""Where each fact in the catalog came from. Shared by build.py, by-source.py and the tests.

A record keeps `sources`: every page it was learned from, with the date it was read and what it was used for
  found-in   where the recording was found (a playlist, a list, a search)
  recording  its own page (title, artist, year, how often it was heard)
  lyrics     the page the words were read from
  sound      the page a genre, voice, instrument, tempo or mood was read from
and each of its texts keeps the URL of the official page of the passage the words were compared with.
Something the owner supplied (a list, a shortlist) has no page: it carries `ref` instead of `url`. A source that cannot be
recovered is written `unknown`, never left out. A link that was never opened is listed with `unread: true` instead of `read`
(it is still an address on that site).

excluded-sources.json lists sources struck off (by-source.py --remove): a later build leaves out what came only from them."""
import json, os, re
from urllib.parse import urlparse

HERE = os.path.dirname(os.path.abspath(__file__))
EXCLUDED = os.path.join(HERE, 'excluded-sources.json')
USES = ('found-in', 'recording', 'lyrics', 'sound')


def host_of(url):
    """The domain of a web address without a leading www., or None when it is not a web address."""
    if not isinstance(url, str) or not re.match(r'https?://', url):
        return None
    return (urlparse(url).hostname or '').lower().removeprefix('www.') or None


def matches(url, match):
    """url is inside `match`: an address (the page itself, or pages below it) when match starts with http, otherwise a domain
    and its subdomains."""
    h = host_of(url)
    if h is None or not match:
        return False
    if re.match(r'https?://', match):
        return url == match or (url.startswith(match) and (match[-1] in '/?&#' or url[len(match)] in '/?&#'))
    m = match.lower().removeprefix('www.')
    return h == m or h.endswith('.' + m)


def add_source(sources, use, url=None, read=None, at=None, ref=None, unknown=False, unread=False):
    """Add one use of one page to a list of sources: a page already listed gains the use instead of a second line."""
    if url:
        for s in sources:
            if s.get('url') == url:
                if use not in s['for']:
                    s['for'].append(use)
                    s['for'].sort(key=USES.index)
                if at and not s.get('at'):
                    s['at'] = at
                return s
    s = {'for': [use]}
    if url:
        s['url'] = url
    if read:
        s['read'] = read
    if unread and not read:
        s['unread'] = True
    if at:
        s['at'] = at
    if ref:
        s['ref'] = ref
    if unknown:
        s['unknown'] = True
    sources.append(s)
    return s


def only_from(rec, match):
    """The recording came only from `match`: it has pages, and every page it was learned from is inside `match`. A source that is
    not a page (the owner's own list, written as `ref`) does not make it partly from elsewhere, but one marked unknown does:
    nobody can say it came only from `match`."""
    srcs = rec.get('sources') or []
    pages = [s for s in srcs if s.get('url')]
    if not pages or any(s.get('unknown') for s in srcs):
        return False
    return all(matches(s['url'], match) for s in pages)


def partly_from(rec, match):
    srcs = rec.get('sources') or []
    hit = [s for s in srcs if matches(s.get('url'), match)]
    return bool(hit) and len(hit) < len(srcs)


def texts_from(rec, match):
    """The texts of a recording whose official page is inside `match`."""
    return [t for t in rec.get('texts', []) if matches(t.get('url'), match)]


def parts_on(rec, match):
    """What in one recording rests on `match`: [(what, address, detail)] from its sources and its texts."""
    out = []
    for s in rec.get('sources') or []:
        if matches(s.get('url'), match):
            out.append(('source', s['url'], ', '.join(s.get('for', []))))
    for t in rec.get('texts', []):
        if matches(t.get('url'), match):
            out.append(('text', t['url'], f"{t['lang']}:{t['work']}/{t['section']}"))
    return out


def classify(files, texts, match):
    """Sort everything in the catalog by how it depends on `match`.
    files: {file name: [records]}, texts: the texts.json dict.
    -> {'only': [(file, record, why)], 'partly': [(file, record, parts)], 'texts': [key]}
    'only': would be removed (every source is inside match, or it sings a text whose page is inside match);
    'partly': some of what it rests on is inside match, other sources stand: never changed by a script."""
    only, partly = [], []
    for name, recs in files.items():
        for r in recs:
            if only_from(r, match):
                only.append((name, r, 'every source is on it'))
            elif texts_from(r, match):
                only.append((name, r, 'sings a text from it'))
            else:
                parts = parts_on(r, match)
                if parts:
                    partly.append((name, r, parts))
    keys = sorted(k for k, t in texts.items() if matches(t.get('url'), match))
    return {'only': only, 'partly': partly, 'texts': keys}


def load_excluded(path=EXCLUDED):
    if not os.path.exists(path):
        return []
    with open(path) as f:
        return json.load(f)


def is_excluded(rec, excluded):
    """A record is left out of a build when it came only from a struck-off source, or sings a text whose page is struck off."""
    for e in excluded:
        if only_from(rec, e['match']) or texts_from(rec, e['match']):
            return e
    return None
