"""Build a batch of the song catalog from an entries file and the cached pages:
  python3 tasks/song-catalog/build.py tasks/song-catalog/entries/sample.json sample
writes src/data/song-catalog/recordings/<name>.json and adds the texts used to texts.json.

An entry names a recording by hand (id, title, artist, lang, links, texts, origin ...); everything about the words
is computed from the pages: the lyrics or text found on them are aligned to the official text (align.py)."""
import json, sys, os, re, hashlib, copy, collections
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from harvest import norm
from align import analyse_description
from catalog_lib import tokens, words_only, count_of, popularity_of, dump_records, dump_texts, j, text_keys_of, prune_texts, holds
from provenance import add_source, load_excluded, is_excluded
from sound import sound_of, lyric_triples
from measured import apply_store

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
DAILY = os.environ.get('SONG_CATALOG_DAILY', ROOT)           # the checkout whose Daily texts are used
CACHE = os.environ.get('SONG_CATALOG_CACHE', os.path.join(HERE, '.cache'))                  # git-ignored: pages and texts read from the web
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
    # the copy that carries the passage's own name is the one we keep; other copies only fill gaps (library copies last)
    found.sort(key=lambda f: (f[2].get('libraryFrom') == 0, f[0] != pid, f[0]))
    n = 0
    for own, p, v in found:
        n = max(n, (max(p) + 1) if p else len(v['paras']))
    paras = [None] * n
    from_library = [False] * n          # paragraph idx came from the official library, not from Daily's data
    for own, p, v in found:
        pos = p if p else list(range(len(v['paras'])))
        lf = v.get('libraryFrom')
        for k, idx in enumerate(pos):
            if paras[idx] is None:
                paras[idx] = v['paras'][k]
                from_library[idx] = lf is not None and k >= lf
            elif words_only(tokens(paras[idx])) != words_only(tokens(v['paras'][k])):
                raise SystemExit(f'copies of {pid} para {idx} in {lang} differ in words: {own}')
    lib_idx = [i for i in range(n) if from_library[i]]
    if lib_idx and lib_idx != list(range(lib_idx[0], n)):
        raise SystemExit(f'{lang}:{pid}: the paragraphs read from the library are not the end of the text: {lib_idx}')
    v0 = found[0][2]
    src = v0.get('src') or {}
    return {'paras': paras, 'daily': sorted({o for o, _, v in found if v.get('libraryFrom') != 0}), 'author': v0.get('author'), 'source': v0.get('source'),
            'url': src.get('url'), 'fetched': src.get('fetched'), 'at': src.get('at'),
            'credit': v0.get('cr'), **({'equivalence': basis} if basis else {}),
            **({'libraryFrom': lib_idx[0]} if lib_idx else {}),
            **({'sameAs': SAMEAS[(lang, pid)]} if (lang, pid) in SAMEAS else {})}


def ident_text(pid, paras=None):
    """The held text the words of a song in a language Daily does not hold were compared with: the English one when Daily has it,
    else the first language that has it (and has the paragraphs the song sings). {'key', 'paras', 'url', 'fetched', 'at'} or None."""
    langs = ['en'] + sorted({k.split(':', 1)[0] for k in CORPUS} - {'en'})
    for lang in langs:
        h = held_text(lang, pid)
        if h and holds(h, paras):
            return {'key': f'{lang}:{pid}', **h}
    return None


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
    idents = []
    sources = []
    for f in entry.get('foundIn', []):
        add_source(sources, 'found-in', url=f.get('url'), read=f.get('read'), at=f.get('at'), ref=f.get('ref'), unknown=bool(f.get('unknown')))
    for (lang, pid, paras) in entry['texts']:
        pid, pp = passage_of(pid)
        if paras is None:
            paras = pp
        h = held_text(lang, pid)
        if h is not None and paras is not None and not holds(h, paras):
            h = None        # Daily holds the passage in this language only in part, and not the paragraphs this recording sings
        if h is None:
            held.append(None)
        else:
            held.append(h)
            texts_out[f'{lang}:{pid}'] = {'passage': pid, 'lang': lang, **{k: v for k, v in h.items()}}
        w, s = pid.split('/', 1)
        tr = {'lang': lang, 'work': w, 'section': s}
        if paras is not None:
            tr['paras'] = paras
        official = h if h is not None else ident_text(pid, paras)      # the official page the words were compared with
        if h is None and official:      # a text the words were identified with is kept too: the record names it in `via`
            texts_out[official['key']] = {'passage': pid, 'lang': official['key'].split(':', 1)[0], **{k: v for k, v in official.items() if k != 'key'}}
        if official and official.get('url'):
            tr['url'] = official['url']
            tr['fetched'] = official['fetched']
            if official.get('at'):
                tr['at'] = official['at']
            if h is None:
                tr['via'] = official['key']
        idents.append(official)
        trefs.append(tr)
    links = []
    pages = []
    for l in entry['links']:
        plat, url, by = l if len(l) == 3 else (*l, None)
        d = page(url)
        item = {'platform': plat, 'url': clean_url(url)}
        if d:
            item['by'] = author_of(d)
            c = count_of(d)
            if c:
                item['count'] = c
            pages.append(d)
            add_source(sources, 'recording', url=item['url'], read=d.get('fetched') or RETRIEVED_FALLBACK)
        elif by:
            item['by'] = by
        if not d:
            item['read'] = False
            add_source(sources, 'recording', url=item['url'], unread=True)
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
    rec['popularity'] = popularity_of(links)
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
        elif r['coverage'] >= entry.get('min_coverage', 0.3):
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
    for e in ev:
        add_source(sources, 'recording' if e['kind'] == 'no-lyrics' else 'lyrics', url=e['url'], read=e['retrieved'])
    lw = set()
    for h, o in zip(held, idents):
        t = h or o
        if t:
            lw |= lyric_triples(t['paras'])
    snd = sound_of(entry, pages, lw or None)
    read_of = {norm(d['url']): d.get('fetched') or RETRIEVED_FALLBACK for d in pages}
    for f, v in snd.items():
        if v.get('url'):
            add_source(sources, 'sound', url=v['url'], read=read_of.get(norm(v['url'])) or RETRIEVED_FALLBACK)
    rec.update(snd)
    if flags:
        rec['flags'] = sorted(set(flags))
    if entry.get('inDaily'):
        rec['inDaily'] = True
    rec['origin'] = entry['origin']
    rec['sources'] = sources
    apply_store(rec)                          # what was measured from the audio (tasks/music-analyzer) survives a rebuild
    if entry.get('notes'):
        rec['notes'] = entry['notes']
    rec['review'] = {'status': 'pending'}
    return rec, best


def main(entries_path, name):
    out = os.path.join(ROOT, 'src/data/song-catalog')
    sample = json.load(open(entries_path))
    texts = {}
    recs = []
    excluded = load_excluded()
    for e in sample:
        e = dict(e)
        e['texts'] = [tuple(t) for t in e['texts']]
        e['links'] = [tuple(l) for l in e['links']]
        rec, best = build(e, texts)
        out_by = is_excluded(rec, excluded)
        if out_by:
            print(f"left out {rec['id']}: came only from {out_by['match']} ({out_by.get('reason', '')})")
            continue
        recs.append(rec)
        sp = rec['spans']
        nt = sum(1 for s in sp if 'q' in s)
        ne = sum(1 for s in sp if 'extra' in s)
        print(f"{rec['id']:34} {rec['lang']} {rec['verification']:12} {rec['confidence']:6} spans {len(sp):3} (text {nt}, extra {ne}) heard {rec['popularity'] if rec['popularity'] is not None else '-':>7}",
              f"cov={best[1]['coverage']:.2f}" if best else '')
    os.makedirs(os.path.join(out, 'recordings'), exist_ok=True)
    tp = os.path.join(out, 'texts.json')
    allt = json.load(open(tp)) if os.path.exists(tp) else {}
    allt.update(texts)
    keep = text_keys_of(recs)                                   # the texts of this batch and of every other batch
    for f in os.listdir(os.path.join(out, 'recordings')):
        if f.endswith('.json') and f != name + '.json':
            with open(os.path.join(out, 'recordings', f)) as fh:
                keep |= text_keys_of(json.load(fh))
    pruned = sorted(set(allt) - keep)
    allt = prune_texts(allt, keep)
    open(tp, 'w').write(dump_texts(allt))
    if pruned:
        print(len(pruned), 'texts no record names any more were dropped from texts.json')
    open(os.path.join(out, 'recordings', name + '.json'), 'w').write(dump_records(recs))
    print(len(texts), 'texts;', len(recs), 'recordings written to recordings/' + name + '.json')


if __name__ == '__main__':
    main(sys.argv[1], sys.argv[2])
