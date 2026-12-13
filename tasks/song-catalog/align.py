"""Turn published lyric lines into spans of an official text."""
import re, copy
import difflib
from catalog_lib import bridge_fuzzy, tokens, words_only, locate, bridge, description_blocks, fold, split_ellipsis, split_periodic, exact_windows


def _span(ti, pi, i, j, ttoks, texts, line_text=None, part=None):
    para = texts[ti]['paras'][pi]
    tk = ttoks[ti][pi]
    q = para[tk[i][1]:tk[j - 1][2]]
    s = {'para': pi, 'q': q}
    if len(texts) > 1:
        s['t'] = ti
    # which occurrence of q in the paragraph is this? (counted as written, and by words alone: the check warns when
    # either count is more than one and nth is missing)
    occ = [m.start() for m in re.finditer(re.escape(q), para)]
    qw = [t[0] for t in tk[i:j]]
    by_words = sum(1 for k in range(len(tk) - len(qw) + 1) if [t[0] for t in tk[k:k + len(qw)]] == qw)
    if len(occ) > 1 or by_words > 1:
        s['nth'] = occ.index(tk[i][1]) + 1 if tk[i][1] in occ else 1
    if line_text is not None:
        a = words_only(tokens(line_text))
        b = [t[0] for t in tk[i:j]]
        if a != b:
            s['sung'] = line_text
    if part:
        s['part'] = part
    return s


def prepare(texts):
    return [[tokens(p) if p else [] for p in t['paras']] for t in texts]


def decompose(lt, ttoks, cursor, maxpieces=4):
    """A sung line that is not one stretch of the text (a word or phrase sung twice, a phrase from elsewhere
    sung in the middle): cut it into the fewest pieces that are each exact stretches of the text.
    Returns [(ti, pi, i, j)] or None. A one-word piece must repeat the word before it."""
    words = words_only(lt)
    pos, pieces, cur = 0, [], cursor
    while pos < len(words):
        got = None
        for L in range(len(words) - pos, 0, -1):
            seg = words[pos:pos + L]
            hits = [(ti, pi, i) for ti, tt in enumerate(ttoks) for pi, pt in enumerate(tt) for i in exact_windows(seg, pt)]
            if hits:
                hits.sort(key=lambda h: (0 if h >= cur else 1, abs(h[1] - cur[1]) * 1000 + abs(h[2] - cur[2])))
                got = (L, hits[0])
                break
        if not got:
            return None
        L, (ti, pi, i) = got
        if L == 1:
            prev = ttoks[pieces[-1][0]][pieces[-1][1]][pieces[-1][3] - 1][0] if pieces else None
            if words[pos] != prev:
                return None
        pieces.append((ti, pi, i, i + L))
        cur = (ti, pi, i + L)
        pos += L
        if len(pieces) > maxpieces:
            return None
    if len(pieces) < 2 or len(words) / len(pieces) < 3:
        return None
    return pieces


def align_sung_lines(lines, texts, thr=0.78):
    """lines: [(part, line)]. Returns dict(spans, stats). Lines that repeat an earlier line repeat its spans."""
    ttoks = prepare(texts)
    spans = []
    seen = {}
    cursor = (0, 0, 0)
    n_lines = n_aligned = n_extra = 0
    unmatched = []
    pieces = []
    for part, line in lines:
        for chunk in split_ellipsis(line) if line else []:
            for unit in split_periodic(chunk):
                pieces.append((part, unit))
    for part, line in pieces:
        if not line:
            continue
        lt = tokens(line)
        if not lt:
            continue
        n_lines += 1
        key = ' '.join(words_only(lt))
        if key in seen:
            for s in seen[key]:
                s2 = copy.deepcopy(s)
                if part:
                    s2['part'] = part
                else:
                    s2.pop('part', None)
                spans.append(s2)
            if seen[key] and 'q' in seen[key][0]:
                n_aligned += 1
            else:
                n_extra += 1
            continue
        cands = []
        for ti, pt in enumerate(ttoks):
            for sc, pi, i, j in locate(lt, pt, thr):
                cands.append((sc, ti, pi, i, j))
        got = None
        if cands:
            top = max(c[0] for c in cands)
            good = [c for c in cands if c[0] >= top - 0.02]

            def dist(c):
                pos = (c[1], c[2], c[3])
                fwd = pos >= cursor
                return (0 if fwd else 1, abs(pos[0] - cursor[0]) * 10000 + abs(pos[1] - cursor[1]) * 100 + abs(pos[2] - cursor[2]))
            c = sorted(good, key=dist)[0]
            sc, ti, pi, i, j = c
            if sc < 1.0:
                # trim the window to the words that really match
                sm = difflib.SequenceMatcher(None, words_only(lt), [t[0] for t in ttoks[ti][pi][i:j]], autojunk=False)
                blocks = [b for b in sm.get_matching_blocks() if b.size]
                if blocks:
                    i, j = i + blocks[0].b, i + blocks[-1].b + blocks[-1].size
            got = [_span(ti, pi, i, j, ttoks, texts, line, part)]
            if 'sung' in got[0]:
                pieces = decompose(lt, ttoks, cursor)
                if pieces:
                    got = [_span(a, b, x, y, ttoks, texts, None, part) for a, b, x, y in pieces]
                    c = (0, pieces[-1][0], pieces[-1][1], pieces[-1][2], pieces[-1][3])
                    ti, pi, i, j = c[1], c[2], c[3], c[4]
            cursor = (ti, pi, j)
        else:
            for ti, pt in enumerate(ttoks):
                b = bridge(lt, pt) or bridge_fuzzy(lt, pt)
                if b:
                    got = [_span(ti, pi, i, j, ttoks, texts, None, part) for pi, i, j in b]
                    cursor = (ti, b[-1][0], b[-1][2])
                    break
            if not got:
                pieces = decompose(lt, ttoks, cursor)
                if pieces:
                    got = [_span(a, b, x, y, ttoks, texts, None, part) for a, b, x, y in pieces]
                    cursor = (pieces[-1][0], pieces[-1][1], pieces[-1][3])
        if got:
            n_aligned += 1
            seen[key] = got
            spans.extend(got)
        else:
            words = len(lt)
            ex = {'extra': line, 'kind': 'addition'}
            if part:
                ex['part'] = part
            seen[key] = [ex]
            spans.append(ex)
            n_extra += 1
            unmatched.append(line)
    # sung words outside the text: sung more than once = a refrain; only syllables = a vocalise; otherwise an addition
    counts = {}
    for sp in spans:
        if 'extra' in sp:
            counts[sp['extra']] = counts.get(sp['extra'], 0) + 1
    for sp in spans:
        if 'extra' in sp:
            ws = [fold(w) for w in sp['extra'].split()]
            if ws and all(w in VOCALISE for w in ws):
                sp['kind'] = 'vocalise'
            elif counts[sp['extra']] >= 2:
                sp['kind'] = 'refrain'
    return {'spans': spans, 'lines': n_lines, 'aligned': n_aligned, 'extra': n_extra, 'unmatched': unmatched}


VOCALISE = {'la', 'na', 'oh', 'ooh', 'ah', 'aah', 'hey', 'yeah', 'hmm', 'mmm', 'mm', 'da', 'doo', 'dum', 'ha', 'ho', 'woah', 'whoa', 'ay', 'ayy', 'o', 'lala', 'nana', 'ooo', 'aa'}


def coverage_ranges(lines, texts, thr=0.9):
    """The words of the texts that a page quotes: union of the windows of every line that matches.
    Returns spans in text order (one per contiguous run), and the fraction of the text's words covered."""
    ttoks = prepare(texts)
    hit = {}  # (ti, pi) -> set of token indexes
    for part, line in lines:
        lt = tokens(line)
        if len(lt) < 2:
            continue
        for ti, pt in enumerate(ttoks):
            found = locate(lt, pt, thr)
            if not found:
                b = bridge(lt, pt) or bridge_fuzzy(lt, pt)
                if b:
                    for pi, i, j in b:
                        hit.setdefault((ti, pi), set()).update(range(i, j))
                continue
            top = max(f[0] for f in found)
            for sc, pi, i, j in found:
                if sc >= top - 0.02:
                    hit.setdefault((ti, pi), set()).update(range(i, j))
                    break   # first place is enough for a text quote
    spans = []
    total = sum(len(pt) for tt in ttoks for pt in tt)
    got = 0
    for ti in range(len(texts)):
        for pi in range(len(ttoks[ti])):
            idx = sorted(hit.get((ti, pi), []))
            got += len(idx)
            run = []
            for k in idx:
                if run and k == run[-1] + 1:
                    run.append(k)
                else:
                    if run:
                        spans.append(_span(ti, pi, run[0], run[-1] + 1, ttoks, texts))
                    run = [k]
            if run:
                spans.append(_span(ti, pi, run[0], run[-1] + 1, ttoks, texts))
    return {'spans': spans, 'coverage': (got / total if total else 0.0)}


def text_coverage(spans, texts):
    ttoks = prepare(texts)
    seen = set()
    for s in spans:
        if 'q' not in s:
            continue
        ti = s.get('t', 0)
        para = texts[ti]['paras'][s['para']]
        occ = [m.start() for m in re.finditer(re.escape(s['q']), para)]
        if not occ:
            continue
        st = occ[min(s.get('nth', 1), len(occ)) - 1]
        en = st + len(s['q'])
        for k, (f, a, b) in enumerate(ttoks[ti][s['para']]):
            if a >= st and b <= en:
                seen.add((ti, s['para'], k))
    total = sum(len(pt) for tt in ttoks for pt in tt)
    return len(seen) / total if total else 0.0


def analyse_description(desc, texts):
    """Decide what a page's description gives. Returns dict(shape, spans, stats...)."""
    kind, lines, flags = description_blocks(desc or '')
    out = {'kind': kind, 'flags': flags}
    if kind in ('chart', 'labelled'):
        # labelled blocks are split by blank lines into excerpts: keep order
        lyric = [(p, l) for p, l in lines]
        r = align_sung_lines(lyric, texts)
        ok = r['lines'] >= 2 and r['aligned'] >= 2 and r['aligned'] / max(1, r['lines']) >= 0.6
        if ok:
            out.update(shape='sung-lines', spans=r['spans'], lines=r['lines'], aligned=r['aligned'], extra=r['extra'], unmatched=r['unmatched'])
            out['coverage'] = text_coverage(r['spans'], texts)
            return out
    # text as printed: lines of any kind that quote the text
    allines = [(None, l) for l in (desc or '').replace('\r', '').split('\n') if l.strip()]
    c = coverage_ranges(allines, texts)
    out.update(shape='text-only', spans=c['spans'], coverage=c['coverage'])
    return out
