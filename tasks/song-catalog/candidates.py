"""For every page in a list of harvested URLs, propose the Daily text it sings, or say that nothing matched.

  python3 tasks/song-catalog/candidates.py urls.txt [--out candidates.json] [--from N] [--to M] [--bucket A|B|C]

Two signals, over every text Daily holds in every language (tasks/song-catalog/.cache/corpus.json):
  lyrics  the word-triples of the page's description (and title) that are found in a text: `hits`, and `cover`, the share
          of the text's own triples that is. A description that prints the words gives many hits.
  title   the cleaned title found word for word inside a text (a first line, or the name Daily gives a prayer).
Buckets:  A  the description quotes a text (hits >= 12): read the line, then build.py checks the words
          B  a few hits or only the title matches: needs a look
          C  nothing matched: not tied to a held text (or the words are not on the page)
Nothing here is a decision. build.py lines up the words of whatever text is chosen and the check script verifies them."""
import json, os, re, sys, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from catalog_lib import tokens, words_only
from find_text import corpus, trigrams
import harvest

LANGS = ['en', 'fa', 'ar', 'es', 'pt', 'hi']
_words = {}


def words_of(key):
    if key not in _words:
        _words[key] = [t for p in corpus[key]['paras'] for t in words_only(tokens(p))]
    return _words[key]


_tri = {}


def tri_index(lang):
    if lang not in _tri:
        _tri[lang] = [(k, trigrams(words_of(k)), len(words_of(k))) for k in corpus if k.startswith(lang + ':') and len(words_of(k)) >= 6]
    return _tri[lang]


def lyric_hits(text, top=3, floor=4):
    """[(hits, cover, key, words)] best texts first, over all languages."""
    dt = trigrams(words_only(tokens(text or '')))
    res = []
    for lang in LANGS:
        for k, tg, n in tri_index(lang):
            h = len(tg & dt)
            if h >= floor:
                res.append((h, round(h / len(tg), 2), k, n))
    return sorted(res, reverse=True)[:top]


NOISE = re.compile(r'\[[^\]]*\]|\([^)]*\)|\b(official|lyric|lyrics|video|audio|music|feat\.?|ft\.?|featuring|hd|live|cover|bahá?\'?í|baha\'?i|bahai)\b|[#|]', re.I)


def title_forms(title):
    """The title as it might name a text: whole, and each side of ' - ' / ' – ' / ' : '."""
    t = re.sub(r'[“”"«»]', '', title or '')
    forms = [t]
    for sep in (' - ', ' – ', ' — ', ' : ', ': ', ' | '):
        if sep in t:
            forms += [x for x in t.split(sep) if x.strip()]
    out = []
    for f in forms:
        w = words_only(tokens(NOISE.sub(' ', f)))
        if w and w not in out:
            out.append(w)
    return out


def title_hits(title, top=3):
    """[(start, key)] texts that contain the cleaned title as a run of words (3+ words; 2 words only at the very start)."""
    res = []
    for tw in title_forms(title):
        n = len(tw)
        if n < 2:
            continue
        for lang in LANGS:
            for k, _tg, _n in tri_index(lang):
                ws = words_of(k)
                for i in range(len(ws) - n + 1):
                    if ws[i:i + n] == tw:
                        if n >= 3 or i == 0:
                            res.append((i, k, ' '.join(tw)))
                        break
    return sorted(res)[:top]


def bucket_of(lh, th):
    if lh and lh[0][0] >= 12:
        return 'A'
    if lh or th:
        return 'B'
    return 'C'


def paras_quoted(key, text, least=2):
    """Indexes of the paragraphs of a held text that the page's words reach (at least `least` shared word-triples),
    or None when that is every paragraph (the whole text) or none."""
    dt = trigrams(words_only(tokens(text or '')))
    got = [i for i, p in enumerate(corpus[key]['paras']) if len(trigrams(words_only(tokens(p))) & dt) >= least]
    return got if 0 < len(got) < len(corpus[key]['paras']) else None


def analyse(u):
    d = harvest.cached(u)
    if d is None:
        return None
    page_text = (d.get('title') or '') + '\n' + (d.get('description') or '')
    lh = lyric_hits(page_text)
    th = title_hits(d.get('title'))
    return {'id': u.split('v=')[-1], 'url': u, 'title': d.get('title'), 'author': d.get('author'), 'views': int(d.get('views') or 0),
            'seconds': int(d.get('lengthSeconds') or 0), 'published': d.get('publishDate'), 'descChars': len(d.get('description') or ''),
            'captions': [c['lang'] for c in d.get('captionTracks') or []],
            'lyrics': [{'hits': h, 'cover': c, 'key': k, 'words': n, 'paras': paras_quoted(k, page_text)} for h, c, k, n in lh],
            'titleMatch': [{'at': i, 'key': k, 'as': t} for i, k, t in th], 'bucket': bucket_of(lh, th)}


def line(n, r):
    m, s = divmod(r['seconds'], 60)
    lyr = ' ; '.join(f"{x['key']} h{x['hits']}/{x['cover']}" for x in r['lyrics'][:2])
    ttl = ' ; '.join(f"{x['key']}@{x['at']}" for x in r['titleMatch'][:2])
    return f"{n:>3} {r['id']} {r['views']:>8,} {m}:{s:02d} {(r['author'] or '')[:16]:16} | {(r['title'] or '')[:58]} | d{r['descChars']} | {lyr}{' || T ' + ttl if ttl else ''}"


def phrase_hits(phrase, langs=None):
    """[(key, position, words in the text, the text around the phrase)] for texts containing the phrase word for word."""
    pw = words_only(tokens(phrase))
    out = []
    for lang in langs or LANGS:
        for k, _tg, _n in tri_index(lang):
            ws = words_of(k)
            for i in range(len(ws) - len(pw) + 1):
                if ws[i:i + len(pw)] == pw:
                    out.append((k, i, len(ws), ' '.join(ws[max(0, i - 3):i + len(pw) + 5])))
                    break
    return out


if __name__ == '__main__':
    args = sys.argv[1:]
    if args and args[0] == '--phrase':          # python3 candidates.py --phrase "Nightingale of Paradise" ["another phrase" ...]
        for ph in args[1:]:
            hits = phrase_hits(ph)
            print(f'{ph!r}: {len(hits)} text(s)')
            for k, i, n, ctx in hits[:6]:
                print(f'    {k}  word {i} of {n}: ...{ctx}')
        sys.exit(0)
    opt = {}
    for name in ('--out', '--from', '--to', '--bucket'):
        if name in args:
            i = args.index(name)
            opt[name] = args[i + 1]
            del args[i:i + 2]
    urls = [l.strip() for l in open(args[0]) if l.strip()]
    rows, unread = [], []
    for n, u in enumerate(urls, 1):
        r = analyse(u)
        if r is None:
            unread.append(n)
            continue
        r['n'] = n
        rows.append(r)
    lo, hi = int(opt.get('--from', 1)), int(opt.get('--to', len(urls)))
    for r in rows:
        if lo <= r['n'] <= hi and opt.get('--bucket', r['bucket']) == r['bucket']:
            print(line(r['n'], r))
    c = collections.Counter(r['bucket'] for r in rows)
    print(f"-- {len(rows)} read, {len(unread)} not read yet; buckets {dict(c)}", file=sys.stderr)
    if '--out' in opt:
        json.dump({'rows': rows, 'unread': unread}, open(opt['--out'], 'w'), ensure_ascii=False, indent=1)
