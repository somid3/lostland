"""Shared helpers for the song catalog tools: fold words, tokenize with offsets,
find a lyric line in a text, read lyric lines out of a page description; the listening counts of a
recording's links; the writer of recordings/*.json."""
import re, json, unicodedata, difflib

# ---------- words ----------
ARA = str.maketrans({'ي': 'ی', 'ك': 'ک', 'ى': 'ی', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ۀ': 'ه', 'ؤ': 'و', 'ئ': 'ی'})
CJK = re.compile(r'[㐀-鿿豈-﫿぀-ヿ가-힯]')


def fold(w):
    w = unicodedata.normalize('NFKD', w)
    w = ''.join(c for c in w if not unicodedata.combining(c))
    w = w.lower().translate(ARA)
    w = w.replace('’', "'").replace('‘', "'").replace('ʼ', "'").replace('ʻ', "'").replace('`', "'")
    w = w.replace('‌', '').replace('‍', '').replace('ـ', '')
    w = re.sub(r"[^\w']+", '', w, flags=re.UNICODE).strip("'_")
    return w


def tokens(s):
    """[(folded, start, end)] over s. Whitespace and dashes separate words; CJK counts a character as a word."""
    out = []
    for m in re.finditer(r'[^\s—–]+', s):
        chunk = m.group()
        if CJK.search(chunk):
            for k, ch in enumerate(chunk):
                f = fold(ch)
                if f:
                    out.append((f, m.start() + k, m.start() + k + 1))
        else:
            f = fold(chunk)
            if f:
                out.append((f, m.start(), m.end()))
    # Arabic script: editions differ on whether "و" (and) is written apart or attached; make it part of the next word
    merged = []
    k = 0
    while k < len(out):
        f, a, b = out[k]
        if f == 'و' and k + 1 < len(out) and not CJK.search(out[k + 1][0]):
            nf, na, nb = out[k + 1]
            merged.append(('و' + nf, a, nb))
            k += 2
        else:
            merged.append(out[k])
            k += 1
    return merged


def words_only(toks):
    return [t[0] for t in toks]


# ---------- locating a lyric line in a text ----------
def exact_windows(line, para):
    n = len(line)
    L = len(para)
    return [i for i in range(0, L - n + 1) if all(para[i + k][0] == line[k] for k in range(n))]


def fuzzy_windows(line, para, thr):
    n = len(line)
    L = len(para)
    best = []
    pw = [t[0] for t in para]
    for size in {max(1, n - 2), max(1, n - 1), n, n + 1, n + 2}:
        for i in range(0, L - size + 1):
            r = difflib.SequenceMatcher(None, line, pw[i:i + size], autojunk=False).ratio()
            if r >= thr:
                best.append((r, i, i + size))
    return best


def locate(line_toks, paras_toks, thr=0.78):
    """All candidate places of the line: [(score, para, i, j)] (j exclusive). Exact matches first."""
    line = words_only(line_toks)
    n = len(line)
    if n == 0:
        return []
    out = []
    for pi, pt in enumerate(paras_toks):
        for i in exact_windows(line, pt):
            out.append((1.0, pi, i, i + n))
    if out:
        return out
    if n >= 3:
        for pi, pt in enumerate(paras_toks):
            for r, i, j in fuzzy_windows(line, pt, thr):
                out.append((r, pi, i, j))
        out.sort(key=lambda x: -x[0])
        if out:
            top = out[0][0]
            out = [o for o in out if o[0] >= top - 0.02]
    return out


def bridge(line_toks, paras_toks):
    """A line that runs from the end of one paragraph into the start of the next
    ("O SON OF SPIRIT! My first counsel ..."): [(pi, i, j), (pi+1, 0, k)] or None."""
    line = words_only(line_toks)
    n = len(line)
    for pi in range(len(paras_toks) - 1):
        a = words_only(paras_toks[pi])
        b = words_only(paras_toks[pi + 1])
        for k in range(1, n):
            head, tail = line[:k], line[k:]
            if len(a) >= k and a[len(a) - k:] == head and len(b) >= len(tail) and b[:len(tail)] == tail:
                return [(pi, len(a) - k, len(a)), (pi + 1, 0, len(tail))]
    return None


def bridge_fuzzy(line_toks, paras_toks, thr=0.9):
    """Like bridge, but the part in the second paragraph may differ by a word or two."""
    line = words_only(line_toks)
    n = len(line)
    for pi in range(len(paras_toks) - 1):
        a = words_only(paras_toks[pi])
        for k in range(1, n - 2):
            if len(a) >= k and a[len(a) - k:] == line[:k]:
                tail = line_toks[k:]
                for sc, qi, i, j in locate(tail, [paras_toks[pi + 1]], thr):
                    if i <= 1:
                        return [(pi, len(a) - k, len(a)), (pi + 1, i, j)]
    return None


# ---------- reading lyric lines out of a description ----------
CHORD = re.compile(r'^(?:[A-G][#b]?(?:(?:maj|min|mi|dim|aug|sus|add|m|M)?\d*)*(?:\([^)]*\))?(?:/[A-G][#b]?)?|N\.?C\.?|[|:%/\-x0-9()]+|\|+:?|:?\|+|[Rr]epeat:?|x\d+|\d+x)$')
HEAD = re.compile(r'^[\s▬=\-_*~#\[(]*(lyrics|chords|lyrics\s*(?:&|and)\s*chords|based on|music|language|links|about.*|credits?)[\s▬=\-_*~#:\])]*$', re.I)
AUTHOR = re.compile(r"^[\s\-–—~•*]*(bah[aá]['’‘]?u['’‘]?ll[aá]h|the b[aá]b|['’‘]?abdu['’‘]?l[-‑ ]?bah[aá]|shoghi effendi)[\s.,]*$", re.I)
MARK = re.compile(r'^\s*[\[(]?\s*(intro|verse\s*\d*|chorus|refrain|bridge|outro|ending|interlude|instrumental|solo|pre-?chorus|coda|tag|vamp)\s*\d*\s*[\])]?\s*:?\s*$', re.I)
NONLYRIC = re.compile(r'(https?://|www\.|©|\bplease note\b|\bguitar\b|\btuning\b|\bcapo\b|\bmetre\b|\bmeter\b|\bkey of\b|\btempo\b|\bbpm\b|^key\s*:|^chords?\b|^strum|^subscribe|follow us|you can also|listen to|filmed|recorded|produced|thank|support|download|available|stream|patreon|bandcamp|instagram|facebook|spotify|itunes|amazon)', re.I)


LABELLED = re.compile(r'^\s*((?:verse|chorus|refrain|bridge|intro|outro|pre-?chorus|tag|coda|hook)\s*\d*)\s*[:\-–]\s*(\S.*)$', re.I)


def split_label(s):
    """"Verse 1: words" -> ("Verse 1", "words"); lines without a label -> (None, s). Chord lists after a label are not words."""
    m = LABELLED.match(s)
    if m and not is_chord_line(m.group(2)):
        return m.group(1).strip().title(), m.group(2).strip()
    return None, s


DIRECTIVE = re.compile(r'^(intro|outro|verse|chorus|bridge|interlude|instrumental|solo|repeat|capo|play|then|tacet|riff|ending|coda|key|tuning)\b[\s:.\-]*$', re.I)


def is_chord_line(line):
    toks = [t for t in re.split(r'[\s,]+', line.strip()) if t]
    if not toks:
        return False
    if DIRECTIVE.match(toks[0].rstrip(':')) or DIRECTIVE.match(toks[0]):
        toks = toks[1:]
        toks = [t for t in toks if not re.match(r'^[\d:]+$', t)]
        if not toks:
            return True
    return all(CHORD.match(t) for t in toks) and not (len(toks) == 1 and toks[0] == 'A')


def strip_edge_chords(line):
    toks = line.split()
    while toks and CHORD.match(toks[-1]) and (len(toks[-1]) > 1 or toks[-1] in 'BCDEFG') and len(toks) > 1 and not re.match(r'^[A-Za-z]{2,}$', toks[-1]) :
        toks.pop()
    while toks and CHORD.match(toks[0]) and any(c.isdigit() or c in '#/' for c in toks[0]) and len(toks) > 1:
        toks.pop(0)
    return ' '.join(toks)


def clean_lyric(line):
    line = re.sub(r'^\s*\|*:?\|*\s*', '', line)       # repeat bars at the start
    line = re.sub(r'\s*:?\|+:?\s*$', '', line)         # ... and at the end
    line = re.sub(r'\(\s*x?\d+x?\s*\)|\bx\d+\b|\(repeat[^)]*\)', ' ', line, flags=re.I)
    line = strip_edge_chords(line)
    line = re.sub(r'\s+', ' ', line).strip(' \t–—-')
    return line


def split_ellipsis(line):
    """"A … B" (omitted words) is two sung pieces."""
    parts = [x.strip() for x in re.split(r'\s*(?:…|\.{3,})\s*', line) if x.strip()]
    return parts or [line]


def split_periodic(line):
    """"O my God, O my God" is the unit "O my God" sung twice."""
    words = line.split()
    n = len(words)
    f = [fold(w) for w in words]
    for p in range(1, n // 2 + 1):
        if n % p == 0 and f[:p] == f[p:2 * p] and all(f[k] == f[k % p] for k in range(n)):
            return [' '.join(words[k:k + p]) for k in range(0, n, p)]
    return [line]


def is_heading(s):
    return bool(re.match(r'^[▬=\-_*~]{1,}\s*[^\W\d_][^▬=_*~]*?\s*[▬=\-_*~]{2,}$', s))


def description_blocks(desc):
    """Return (kind, [(part, line)]): kind is 'chart' (chords with lyric lines), 'labelled' (a Lyrics: label)
    or 'plain'. Lyric lines come in order; part is the section marker last seen."""
    raw = [l.rstrip() for l in desc.replace('\r', '').split('\n')]
    idx = [i for i, l in enumerate(raw) if is_chord_line(l.strip())]
    chart_start = None
    for i, l in enumerate(raw):
        if re.search(r'^[\s▬=\-_*~#\[(]*lyrics\s*(&|and)\s*chords[\s▬=\-_*~#\])]*:?\s*$|^\W*chords\W*:?\s*$|\[lyrics\]|\[intro\]|\[verse', l, re.I):
            chart_start = i + 1
            break
    if chart_start is None and idx:
        chart_start = idx[0]
    out = []
    REPEATMARK = re.compile(r'\(\s*repeat|\|\|:|:\|\||\(\s*x\s?\d|\bx\s?[2-9]\b|\bbis\b', re.I)
    if chart_start is not None and len(idx) >= 2:
        part = None
        flags = {'repeat_marks': any(REPEATMARK.search(l) for l in raw[chart_start:])}
        for l in raw[chart_start:]:
            s = l.strip()
            if not s:
                continue
            if is_heading(s) and any(x[1] for x in out):
                break
            if re.match(r'^\W*lyrics\W*$', s, re.I):
                part = None
                continue
            m = MARK.match(s)
            if m:
                part = m.group(1).strip().title()
                continue
            lab, rest = split_label(s)
            if lab:
                part, s = lab, rest
                if is_chord_line(s):
                    continue
            if is_heading(s) or HEAD.match(s) or re.match(r'^[▬\-=_*~]{3,}$', s) or is_chord_line(s) or AUTHOR.match(s):
                continue
            if NONLYRIC.search(s):
                continue
            out.append((part, clean_lyric(s)))
        out = [(p, l) for p, l in out if l]
        if out:
            return 'chart', out, flags
    for i, l in enumerate(raw):
        if re.match(r'^\W*(?:[►▶•*\-]\s*)?lyrics\W*$', l.strip(), re.I) and not re.search(r'quote', l, re.I):
            for l2 in raw[i + 1:]:
                s = l2.strip()
                if not s:
                    out.append((None, ''))
                    continue
                if is_heading(s) or (NONLYRIC.search(s) and len(s.split()) < 25):
                    if any(x[1] for x in out):
                        break
                    continue
                if AUTHOR.match(s):
                    continue
                out.append((None, clean_lyric(s)))
            return 'labelled', out, {'repeat_marks': False}
    return 'plain', [(None, l.strip()) for l in raw if l.strip()], {}


# ---------- how often a recording was heard ----------
COUNTED = ('views', 'plays')   # metrics that are counts and can be added; 'index' (a 0-100 score) is kept but never added


def count_of(page):
    """The platform's own count as a page that was read shows it: YouTube views, SoundCloud plays.
    {'metric', 'n', 'read'} or None when the page shows none (Spotify shows none; a SoundCloud track can hide its plays)."""
    if page.get('platform') == 'youtube':
        raw, metric = page.get('views'), 'views'
    elif page.get('platform') == 'soundcloud':
        raw, metric = page.get('playback_count'), 'plays'
    else:
        return None
    try:
        n = int(raw)
    except (TypeError, ValueError):
        return None
    if n < 0 or not page.get('fetched'):
        return None
    return {'metric': metric, 'n': n, 'read': page['fetched']}


def popularity_of(links):
    """The one number a recording is sorted by: the views and plays of all its links added together
    (the same performance heard on YouTube and on SoundCloud was heard on both). None when no link has a public count."""
    ns = [l['count']['n'] for l in links if l.get('count') and l['count']['metric'] in COUNTED]
    return sum(ns) if ns else None


# ---------- writing recordings/*.json ----------
ORDER = ['id', 'title', 'artist', 'year', 'yearBasis', 'lang', 'form', 'links', 'popularity', 'texts', 'news', 'verification',
         'confidence', 'spans', 'evidence', 'genres', 'voices', 'instruments', 'tempo', 'mood', 'flags', 'inDaily', 'origin', 'sources',
         'notes', 'review']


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


def text_keys_of(recordings):
    """The keys ("lang:work/section") of the texts that these recordings rest on: the text a record names when it holds it,
    else the text its `via` names (the held text of the same passage that the sung words were compared with)."""
    return {t['via'] if t.get('via') else f"{t['lang']}:{t['work']}/{t['section']}" for r in recordings for t in r['texts']}


def letters_only(s):
    """A paragraph as its letters alone, lower case: two copies of a paragraph hold the same words when these are equal."""
    return ''.join(c for c in s.lower() if c.isalpha())


def holds(h, paras):
    """Does the held text `h` (a dict with `paras`, None for a paragraph not held) have every one of `paras`, the paragraph numbers
    a recording sings (all of its paragraphs when `paras` is None)?"""
    return all(p is not None for p in h['paras']) if paras is None else all(i < len(h['paras']) and h['paras'][i] is not None for i in paras)


def merge_library(corpus, lib):
    """Add the passages cut from the official library (library-texts.json) to `corpus`, Daily's texts, in place; returns
    (passages added, sections completed). A passage Daily does not show becomes a library text: `libraryFrom` 0, all of it read from
    the library. A passage Daily shows under the same name keeps Daily's words. Only when Daily holds the first paragraphs of a long
    section and these are, letter for letter, the start of the library's section is the rest added (`libraryFrom` = how many
    paragraphs are Daily's); a text that differs in any word is left as Daily has it."""
    added = extended = 0
    for key, v in lib.items():
        if key in corpus:
            d = corpus[key]
            n = len(d['paras'])
            if len(v['paras']) > n and all(letters_only(a) == letters_only(b) for a, b in zip(d['paras'], v['paras'])):
                corpus[key] = {**d, 'paras': v['paras'], 'src': v['src'], 'libraryFrom': n}
                extended += 1
            continue
        corpus[key] = {'paras': v['paras'], 'author': v['author'], 'source': v['source'], 'ref': v['ref'], 'kind': 'library', 'cr': None,
                       'yearLang': key.split(':', 1)[0], 'src': v['src'], 'libraryFrom': 0}
        added += 1
    return added, extended


def prune_texts(texts, keep):
    """texts.json holds only the texts a record names: drop the others (an earlier run of a batch may have used them)."""
    return {k: v for k, v in texts.items() if k in keep}


def dump_texts(texts):
    """texts.json: one text per block, one paragraph per line."""
    out = ['{']
    keys = sorted(texts)
    for ki, k in enumerate(keys):
        t = texts[k]
        out.append(f'  {j(k)}: {{')
        names = ['lang', 'passage', 'daily', 'libraryFrom', 'sameAs', 'author', 'source', 'url', 'fetched', 'at', 'credit', 'equivalence']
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
