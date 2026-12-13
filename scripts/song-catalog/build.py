"""Build a batch of the song catalog from an entries file and the cached pages:
  python3 scripts/song-catalog/build.py scripts/song-catalog/entries/sample.json sample
writes src/data/song-catalog/recordings/<name>.json and adds the texts used to texts.json.

An entry names a recording by hand (id, title, artist, lang, links, texts, origin ...); everything about the words
is computed from the pages: the lyrics or text found on them are aligned to the official text (align.py)."""
import json, sys, os, re, hashlib, copy, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harvest import norm
from align import analyse_description
from catalog_lib import tokens, words_only

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
DAILY = os.environ.get('SONG_CATALOG_DAILY', ROOT)           # the checkout whose Daily texts are used
CACHE = os.environ.get('SONG_CATALOG_CACHE', os.path.join(ROOT, '.cache', 'song-catalog'))
ALIGN = json.load(open(os.path.join(DAILY, 'src/data/daily-alignment.json')))
CORPUS = json.load(open(os.path.join(CACHE, 'corpus.json')))
RETRIEVED_FALLBACK = '2026-12-12'


def passage_of(own):
    """Daily's name -> (the passage's one name, paragraph positions or None). Same as passageOf in daily-texts.ts."""
    part = ALIGN['parts'].get(own)
    if part:
        return part['id'], part['p']
    return ALIGN['same'].get(own, own), None


# Where Daily names a text differently from the passage's one name (checked by hand; basis kept in texts.json).
EQUIV = {
    ('hi', 'selections-bab/7.25'): (['selections-bab/hi:7.25'],
        'The Hindi text Daily names selections-bab/hi:7.25 is the Báb\'s prayer that English calls 7.25: the recording page prints the English words of 7.25 beside this Hindi.'),
}


# The same passage under another name in another language (checked by reading both texts)
SAMEAS = {
    ('es', 'oraciones-bahais/149'): ['en:bahai-prayers/general-14'],
}


def held_text(lang, pid):
    """The paragraphs of passage `pid` that Daily holds in `lang`: list with None for paragraphs not held."""
    found = []
    for key, v in CORPUS.items():
        if not key.startswith(lang + ':'):
            continue
        own = key.split(':', 1)[1]
        cid, p = passage_of(own)
        if cid == pid:
            found.append((own, p, v))
    basis = None
    if (lang, pid) in EQUIV:
        refs, basis = EQUIV[(lang, pid)]
        for own in refs:
            found.append((own, None, CORPUS[f'{lang}:{own}']))
    if not found:
        return None
    # the copy that carries the passage's own name is the one we keep; other copies only fill gaps
    found.sort(key=lambda f: (f[0] != pid, f[0]))
    n = 0
    for own, p, v in found:
        n = max(n, (max(p) + 1) if p else len(v['paras']))
    paras = [None] * n
    for own, p, v in found:
        pos = p if p else list(range(len(v['paras'])))
        for k, idx in enumerate(pos):
            if paras[idx] is None:
                paras[idx] = v['paras'][k]
            elif words_only(tokens(paras[idx])) != words_only(tokens(v['paras'][k])):
                raise SystemExit(f'copies of {pid} para {idx} in {lang} differ in words: {own}')
    v0 = found[0][2]
    return {'paras': paras, 'daily': sorted({o for o, _, _ in found}), 'author': v0.get('author'), 'source': v0.get('source'),
            'credit': v0.get('cr'), **({'equivalence': basis} if basis else {}),
            **({'sameAs': SAMEAS[(lang, pid)]} if (lang, pid) in SAMEAS else {})}


def page(url):
    key = hashlib.sha1(norm(url).encode()).hexdigest()[:16]
    fp = os.path.join(CACHE, 'pages', key + '.json')
    if not os.path.exists(fp):
        return None
    d = json.load(open(fp))
    return None if 'error' in d else d


def year_of(pages):
    ys = []
    for d in pages:
        s = d.get('publishDate') or d.get('uploadDate') or d.get('display_date') or d.get('created') or d.get('release_date') or ''
        m = re.match(r'(\d{4})', s)
        if m:
            ys.append((int(m.group(1)), d['platform']))
    return min(ys) if ys else None


def recorded_year(pages):
    for d in pages:
        m = re.search(r'(?:filmed and recorded|recorded and filmed|recorded|filmed)[^.\n]{0,80}?\b((?:19|20)\d{2})\b', d.get('description') or '', re.I)
        if m:
            return int(m.group(1))
    return None


def author_of(d):
    return d.get('author') or d.get('user')


PLATFORMS = {'youtube.com': 'youtube', 'youtu.be': 'youtube', 'soundcloud.com': 'soundcloud', 'spotify.com': 'spotify',
             'bahaiblog.net': 'bahaiblog', 'music.apple.com': 'applemusic', 'bandcamp.com': 'bandcamp'}


def platform_of(url):
    for k, v in PLATFORMS.items():
        if k in url:
            return v
    return 'other'


def clean_url(url):
    u = norm(url)
    if 'youtube.com/watch' in u:
        return u
    return u


def build(entry, texts_out):
    # texts
    held = []
    trefs = []
    for (lang, pid, paras) in entry['texts']:
        pid, pp = passage_of(pid)
        if paras is None:
            paras = pp
        h = held_text(lang, pid)
        if h is None:
            held.append(None)
        else:
            held.append(h)
            texts_out[f'{lang}:{pid}'] = {'passage': pid, 'lang': lang, **{k: v for k, v in h.items()}}
        w, s = pid.split('/', 1)
        tr = {'lang': lang, 'work': w, 'section': s}
        if paras is not None:
            tr['paras'] = paras
        trefs.append(tr)
    links = []
    pages = []
    for l in entry['links']:
        plat, url, by = l if len(l) == 3 else (*l, None)
        d = page(url)
        item = {'platform': plat, 'url': clean_url(url)}
        if d:
            item['by'] = author_of(d)
            pages.append(d)
        elif by:
            item['by'] = by
        if not d:
            item['read'] = False
        links.append(item)
    # analysis
    best = None
    ev = []
    if all(h is not None for h in held):
        tx = []
        for h, tr in zip(held, trefs):
            keep = tr.get('paras')
            tx.append({'paras': [p if (keep is None or i in keep) else None for i, p in enumerate(h['paras'])]})
        results = []
        for d in pages:
            desc = d.get('description') or ''
            if not desc.strip():
                continue
            if entry.get('lyric_markers'):
                from align import align_sung_lines, text_coverage
                a, b = entry['lyric_markers']
                dl = [x.strip() for x in desc.replace('\r', '').split('\n')]
                i0 = next(i for i, x in enumerate(dl) if x.startswith(a))
                i1 = next(i for i, x in enumerate(dl) if x.startswith(b))
                lines = [(None, x) for x in dl[i0:i1 + 1] if x]
                ra = align_sung_lines(lines, tx)
                r = {'kind': 'lyrics', 'flags': {}, 'shape': 'sung-lines', 'spans': ra['spans'], 'lines': ra['lines'],
                     'aligned': ra['aligned'], 'extra': ra['extra'], 'unmatched': ra['unmatched'], 'coverage': text_coverage(ra['spans'], tx)}
            else:
                r = analyse_description(desc, tx)
            results.append((d, r))
        def rank(x):
            d, r = x
            if r['shape'] == 'sung-lines':
                return (2, r['aligned'])
            return (1, r['coverage'])
        results.sort(key=rank, reverse=True)
        if results:
            best = results[0]
    rec = {
        'id': entry['id'], 'title': entry['title'], 'artist': entry['artist'], 'lang': entry['lang'],
    }
    if entry.get('form'):
        rec['form'] = entry['form']
    y = year_of(pages)
    ry = recorded_year(pages)
    if ry:
        rec['year'] = ry
        rec['yearBasis'] = 'recorded, as the page says'
    elif y:
        rec['year'] = y[0]
        rec['yearBasis'] = {'youtube': 'first upload on YouTube', 'soundcloud': 'first upload on SoundCloud', 'spotify': 'on Spotify'}.get(y[1], y[1])
    rec['links'] = links
    rec['texts'] = trefs
    if entry.get('news'):
        rec['news'] = entry['news']
    verification = 'not-verified'
    confidence = entry.get('confidence', 'medium')
    spans = []
    flags = list(entry.get('flags', []))
    if best and not entry.get('force_not_verified'):
        d, r = best
        retrieved = d.get('fetched') or RETRIEVED_FALLBACK
        if r['shape'] == 'sung-lines':
            verification = 'verified'
            spans = r['spans']
            frac = r['aligned'] / max(1, r['lines'])
            confidence = 'high' if frac >= 0.85 else 'medium'
            kind = 'chart' if r['kind'] == 'chart' else 'lyrics'
            nrep = r['lines'] - len({tuple(words_only(tokens(s.get('q') or s.get('extra') or ''))) for s in spans})
            shows = (f"Lyrics {'with chords ' if kind == 'chart' else ''}in the page description: {r['lines']} sung lines in order, "
                     f"{r['aligned']} found in the text, {r['extra']} not in the text.")
            if entry.get('lyric_note'):
                shows += ' ' + entry['lyric_note']
            ev.append({'kind': kind, 'url': norm(d['url']), 'shows': shows, 'retrieved': retrieved})
            if r['flags'].get('repeat_marks'):
                flags.append('repeat-marks')
                confidence = 'medium'
                ev[-1]['shows'] += ' The chart has repeat marks (||: :||, x2, x4, REPEAT) that are not expanded: each line is listed once as printed.'
        elif r['coverage'] >= 0.3:
            verification = 'text-only'
            spans = r['spans']
            confidence = 'high' if r['coverage'] >= 0.8 else 'medium'
            ev.append({'kind': 'quoted-text', 'url': norm(d['url']), 'retrieved': retrieved,
                       'shows': f"The page prints {round(r['coverage'] * 100)}% of the words of the text; it does not give the order or repeats of the singing."})
    else:
        for d in pages[:1]:
            ev.append({'kind': 'no-lyrics', 'url': norm(d['url']), 'retrieved': d.get('fetched') or RETRIEVED_FALLBACK,
                       'shows': entry.get('why_not') or 'The page has no lyrics or text.'})
    for x in entry.get('evidence_extra', []):
        ev.append({**x, 'retrieved': x.get('retrieved') or (pages[0].get('fetched') if pages else RETRIEVED_FALLBACK)})
    if entry.get('verification'):
        verification = entry['verification']
    if entry.get('confidence'):
        confidence = entry['confidence']
    for sp in spans:
        for start, kind in (entry.get('fix_extra') or {}).items():
            if 'extra' in sp and sp['extra'].startswith(start):
                sp['kind'] = kind
    rec['verification'] = verification
    rec['confidence'] = confidence
    rec['spans'] = spans if verification != 'not-verified' else []
    rec['evidence'] = ev
    if flags:
        rec['flags'] = sorted(set(flags))
    if entry.get('inDaily'):
        rec['inDaily'] = True
    rec['origin'] = entry['origin']
    if entry.get('notes'):
        rec['notes'] = entry['notes']
    rec['review'] = {'status': 'pending'}
    return rec, best


ORDER = ['id', 'title', 'artist', 'year', 'yearBasis', 'lang', 'form', 'links', 'texts', 'news', 'verification', 'confidence',
         'spans', 'evidence', 'flags', 'inDaily', 'origin', 'notes', 'review']


def j(x):
    return json.dumps(x, ensure_ascii=False)


def dump_records(recs):
    """One record per block; links, texts, spans, evidence one per line, so a diff shows what changed."""
    out = ['[']
    for ri, r in enumerate(recs):
        keys = [k for k in ORDER if k in r] + [k for k in r if k not in ORDER]
        out.append('  {')
        for ki, k in enumerate(keys):
            v = r[k]
            comma = ',' if ki < len(keys) - 1 else ''
            if isinstance(v, list) and v and isinstance(v[0], dict):
                out.append(f'    {j(k)}: [')
                for ii, it in enumerate(v):
                    out.append('      ' + j(it) + (',' if ii < len(v) - 1 else ''))
                out.append('    ]' + comma)
            else:
                out.append(f'    {j(k)}: {j(v)}{comma}')
        out.append('  }' + (',' if ri < len(recs) - 1 else ''))
    out.append(']')
    return '\n'.join(out) + '\n'


def dump_texts(texts):
    out = ['{']
    keys = sorted(texts)
    for ki, k in enumerate(keys):
        t = texts[k]
        out.append(f'  {j(k)}: {{')
        names = ['lang', 'passage', 'daily', 'sameAs', 'author', 'source', 'credit', 'equivalence']
        for n in names:
            if n in t and t[n] is not None:
                out.append(f'    {j(n)}: {j(t[n])},')
        out.append('    "paras": [')
        for pi, p in enumerate(t['paras']):
            out.append('      ' + j(p) + (',' if pi < len(t['paras']) - 1 else ''))
        out.append('    ]')
        out.append('  }' + (',' if ki < len(keys) - 1 else ''))
    out.append('}')
    return '\n'.join(out) + '\n'


def main(entries_path, name):
    out = os.path.join(ROOT, 'src/data/song-catalog')
    sample = json.load(open(entries_path))
    texts = {}
    recs = []
    for e in sample:
        e = dict(e)
        e['texts'] = [tuple(t) for t in e['texts']]
        e['links'] = [tuple(l) for l in e['links']]
        rec, best = build(e, texts)
        recs.append(rec)
        sp = rec['spans']
        nt = sum(1 for s in sp if 'q' in s)
        ne = sum(1 for s in sp if 'extra' in s)
        print(f"{rec['id']:34} {rec['lang']} {rec['verification']:12} {rec['confidence']:6} spans {len(sp):3} (text {nt}, extra {ne})",
              f"cov={best[1]['coverage']:.2f}" if best else '')
    os.makedirs(os.path.join(out, 'recordings'), exist_ok=True)
    tp = os.path.join(out, 'texts.json')
    allt = json.load(open(tp)) if os.path.exists(tp) else {}
    allt.update(texts)
    open(tp, 'w').write(dump_texts(allt))
    open(os.path.join(out, 'recordings', name + '.json'), 'w').write(dump_records(recs))
    print(len(texts), 'texts;', len(recs), 'recordings written to recordings/' + name + '.json')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
