"""The official library, read for the catalog.

Songs sing passages that Daily does not show (it shows a quote and three prayers a day). To keep what such a song sings, the
catalog holds the passage itself, cut from the official page it is printed on. Pages of bahai.org are downloaded politely (one at
a time, robots.txt obeyed for every agent and for Claude's crawlers, as Daily does), kept in .cache/song-catalog/library/, searched
for the words a song sings, and the passages named in library-passages.json are cut out into library-texts.json.

  python3 scripts/song-catalog/library.py fetch PATH...      PATH: under https://www.bahai.org/library/authoritative-texts/, or a full https://www.bahai.org/ address
  python3 scripts/song-catalog/library.py find "words" ...   every paragraph, of every page downloaded, that holds the words (letters only, any case)
  python3 scripts/song-catalog/library.py list FILE          the prayers or numbered sections of a downloaded page, numbered the way Daily numbers them
  python3 scripts/song-catalog/library.py where "words" ...  the passage (under its Daily-style name) and paragraph that holds the words
  python3 scripts/song-catalog/library.py build              cut the passages of library-passages.json into library-texts.json

The words are the page's, not changed: markup, footnote marks and the closing "—Author" line are removed, spaces collapsed (the rules
of scripts/daily/README.md; the cutting follows scripts/daily/en.mjs and lib.mjs of the multilingual branch, so a passage keeps the
name Daily would give it: `bahai-prayers/general-33` is the 33rd prayer of the General Prayers, those Daily leaves out counted too).
corpus.py reads library-texts.json after Daily's texts; a text Daily shows by the same name is never replaced."""
import json, os, re, sys, time, datetime, urllib.request, urllib.parse, urllib.error, collections

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CACHE = os.path.join(os.environ.get('SONG_CATALOG_CACHE', os.path.join(ROOT, '.cache', 'song-catalog')), 'library')
INDEX = os.path.join(CACHE, 'index.json')
PASSAGES = os.path.join(HERE, 'library-passages.json')
TEXTS = os.path.join(HERE, 'library-texts.json')
LIB = 'https://www.bahai.org/library/authoritative-texts/'
UA = {'User-Agent': "SongCatalogReader/1.0 (reads official Baha'i texts for a non-commercial catalog)"}
AGENTS = {'*', 'songcatalogreader', 'claudebot', 'claude-user', 'claude-searchbot', 'claude-web', 'anthropic-ai'}
TODAY = os.environ.get('SONG_CATALOG_TODAY') or datetime.date.today().isoformat()

# ---------------------------------------------------------------- polite download
_robots = {}
_last = {}


def robots_for(origin):
    if origin in _robots:
        return _robots[origin]
    rules, delay = [], 0.0
    try:
        with urllib.request.urlopen(urllib.request.Request(origin + '/robots.txt', headers=UA), timeout=30) as r:
            text = r.read().decode('utf8', 'replace') if r.status == 200 else ''
            if 'html' in (r.headers.get('content-type') or '') and '<html' in text[:400].lower():
                text = ''                       # a "page not found" page, not a robots file
    except urllib.error.HTTPError as e:
        if e.code >= 500:
            raise SystemExit(f'{origin}/robots.txt: HTTP {e.code}; not downloading from a site whose rules cannot be read')
        text = ''
    agents, in_rules = [], False
    for raw in text.splitlines():
        line = re.sub(r'#.*', '', raw).strip()
        m = re.match(r'^([A-Za-z-]+)\s*:\s*(.*)$', line)
        if not m:
            continue
        key, value = m.group(1).lower(), m.group(2).strip()
        if key == 'user-agent':
            if in_rules:
                agents = []
            in_rules = False
            agents.append(value.lower())
            continue
        in_rules = True
        if not any(a in AGENTS for a in agents):
            continue
        if key in ('allow', 'disallow') and value:
            rules.append((key == 'allow', value, ','.join(agents)))
        if key == 'crawl-delay':
            try:
                delay = max(delay, float(value))
            except ValueError:
                pass
    _robots[origin] = (rules, delay)
    return _robots[origin]


def pattern_re(p):
    """A robots.txt pattern: * matches anything, a trailing $ ends the path."""
    end = p.endswith('$')
    body = re.escape(p[:-1] if end else p).replace(r'\*', '.*')
    return re.compile('^' + body + ('$' if end else ''))


def polite_get(url):
    u = urllib.parse.urlparse(url)
    origin = f'{u.scheme}://{u.netloc}'
    rules, delay = robots_for(origin)
    path_q = u.path + (('?' + u.query) if u.query else '')
    by_agent = collections.defaultdict(list)
    for allow, pat, agent in rules:
        by_agent[agent].append((allow, pat))
    for agent, group in by_agent.items():
        hits = sorted([(a, p) for a, p in group if pattern_re(p).match(path_q)], key=lambda x: (-len(x[1]), not x[0]))
        if hits and not hits[0][0]:
            raise SystemExit(f'{url}: robots.txt disallows it for {agent} ({hits[0][1]}); not downloaded')
    wait = _last.get(origin, 0) + max(delay, 1.5) - time.time()
    if wait > 0:
        time.sleep(wait)
    _last[origin] = time.time()
    with urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=60) as r:
        if r.status != 200:
            raise SystemExit(f'{url}: HTTP {r.status}')
        return r.read(), r.geturl()


def address(p):
    return p if p.startswith('http') else LIB + p.lstrip('/')


def file_of(url):
    """The cache file name of a page: its path under the library, slashes as underscores."""
    u = urllib.parse.urlparse(url)
    path = re.sub(r'^/(?:[a-z]{2}/)?library/authoritative-texts/', lambda m: m.group(0)[1:3] + '--' if m.group(0)[1:4] != 'lib' else '', u.path)
    return re.sub(r'[^A-Za-z0-9._-]+', '_', (u.netloc.replace('www.', '') + '--' if u.netloc != 'www.bahai.org' else '') + path.strip('/'))


def index():
    return json.load(open(INDEX)) if os.path.exists(INDEX) else {}


def fetch(url):
    """Download a page once (never rewritten: its day is the day it was downloaded). Returns the cache file name."""
    os.makedirs(CACHE, exist_ok=True)
    name = file_of(url)
    idx = index()
    if name in idx and os.path.exists(os.path.join(CACHE, name)):
        return name
    body, final = polite_get(url)
    if urllib.parse.urlparse(final).netloc != urllib.parse.urlparse(url).netloc:
        raise SystemExit(f'{url} redirected to {final}: not an official page; not kept')
    open(os.path.join(CACHE, name), 'wb').write(body)
    idx[name] = {'url': url, 'fetched': TODAY, 'bytes': len(body)}
    json.dump(idx, open(INDEX, 'w'), indent=1, ensure_ascii=False)
    print(f'downloaded {url} ({len(body):,} bytes) -> {name}')
    return name


# ---------------------------------------------------------------- reading a page (as scripts/daily/lib.mjs does)
ENT = {'&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"'}


def html_text(h):
    h = re.sub(r'<sup[\s\S]*?</sup>', '', h)
    h = re.sub(r'<a\b[^>]*href[^>]*>[\s\S]*?</a>', '', h)
    h = re.sub(r'<[^>]+>', '', h)
    h = re.sub(r'&(nbsp|amp|lt|gt|quot);', lambda m: ENT[m.group(0)], h)
    h = re.sub(r'&#(\d+);', lambda m: chr(int(m.group(1))), h)
    h = re.sub(r'&#x([0-9a-f]+);', lambda m: chr(int(m.group(1), 16)), h, flags=re.I)
    return re.sub(r'\s+', ' ', h).strip()


def paragraphs(h):
    """Every <p>: class, plain text, offset, the library's number for the paragraph (`id`, as in https://www.bahai.org/r/<id>) and raw markup.
    A printed paragraph number (<a class="td">80</a>) is not part of the words and is left out."""
    out = []
    for m in re.finditer(r'<p([^>]*)>([\s\S]*?)</p>', h):
        c = re.search(r'class="([^"]*)"', m.group(1))
        pid = re.search(r'<a class="sf" id="(\d+)"', m.group(2))
        out.append({'cls': c.group(1) if c else '', 't': html_text(re.sub(r'<a class="td">[^<]*</a>', '', m.group(2))), 'at': m.start(),
                    'id': pid.group(1) if pid else None, 'raw': m.group(2)})
    return out


def load(name):
    """The page's body without the library's footer (download notice, "Last modified")."""
    html = open(os.path.join(CACHE, name), encoding='utf8').read()
    body = html[html.index('<body'):]
    foot = body.find('<div class="wf">')
    return body if foot < 0 else body[:foot]


def roman(s):
    v = {'I': 1, 'V': 5, 'X': 10, 'L': 50, 'C': 100, 'D': 500, 'M': 1000}
    n = 0
    for i, c in enumerate(s):
        a = v[c]
        b = v.get(s[i + 1], 0) if i + 1 < len(s) else 0
        n += -a if a < b else a
    return n


SKIP_TOPICS = {'The Departed', 'Marriage'}


def book_prayers(html, from_heading, to_heading, part):
    """Every prayer of the prayer book between two part headings, counted as Daily counts them (the ones it leaves out too):
    [{n, topic, paras, author, rubric}]."""
    a = re.search(r'<h2[^>]*>[\s\S]{0,80}' + from_heading, html)
    b = re.search(r'<h2[^>]*>[\s\S]{0,80}' + to_heading, html) if to_heading else None
    ps = paragraphs(html[a.start():(b.start() if b else len(html))])
    freq = {}
    for p in ps:
        if not p['t'].startswith('—'):
            freq[p['cls']] = freq.get(p['cls'], 0) + 1
    body = {c for c, _ in sorted(freq.items(), key=lambda kv: -kv[1])[:2]}
    out, topic, cur, rubric, n = [], '', [], False, 0
    for p in ps:
        if p['t'].startswith('—'):
            if cur:
                n += 1
                out.append({'part': part, 'n': n, 'topic': topic, 'paras': cur, 'author': p['t'][1:], 'rubric': rubric,
                            'left_out': rubric or topic in SKIP_TOPICS})
            cur, rubric = [], False
        elif p['cls'] in body:
            if not re.fullmatch(r'\(.*\)', p['t']):
                cur.append(p['t'])
        elif not cur and len(p['t'].split(' ')) <= 6 and not re.search(r'[.!?”)]$', p['t']):
            topic, rubric = p['t'], False
        else:
            rubric = True
    return out


SECTION_MARK = re.compile(r'^– ([IVXLC]+|\d+) –$')


def numbered_sections(html):
    """Works laid out as "– I –" sections: [{no, id, paras, plain, cls, pids}]; `cls` and `pids` run with `paras`."""
    out, cur = [], None
    for p in paragraphs(html):
        m = SECTION_MARK.match(p['t'])
        if m:
            no = p['t'].replace('–', '').replace(' ', '')
            cur = {'no': no, 'id': no if no.isdigit() else str(roman(no)), 'paras': [], 'cls': [], 'pids': [], 'plain': True, 'first': None}
            out.append(cur)
        elif cur is not None:
            if p['cls'] != '' and p['cls'] != cur['first'] and cur['paras']:
                cur['plain'] = False
            if not cur['paras']:
                cur['first'] = p['cls']
            cur['paras'].append(p['t'])
            cur['cls'].append(p['cls'])
            cur['pids'].append(p['id'])
    return out


def bab_units(html):
    """Selections from the Writings of the Báb, cut as scripts/daily/en.mjs babSelections() cuts it: {key: paras} for every prayer
    and every excerpt, key `selections-bab/<chapter>.<n>`."""
    chapters = [m.start() for m in re.finditer(r'<h2[^>]*>', html)]

    def chapter_at(offset):
        return len([c for c in chapters if c <= offset])

    def cut(a, b):
        i = re.search(a, html).start()
        return html[i:re.search(b, html).start()], i

    def units(region_base):
        region, base = region_base
        ps = paragraphs(region)
        freq = {}
        for p in ps:
            if p['cls']:
                freq[p['cls']] = freq.get(p['cls'], 0) + 1
        first = sorted(freq.items(), key=lambda kv: -kv[1])[0][0]
        out, lead, seen = {}, [], {}
        last = None
        for p in ps:
            if p['cls'] == first:
                ch = chapter_at(base + p['at'])
                seen[ch] = seen.get(ch, 0) + 1
                last = f'selections-bab/{ch}.{seen[ch]}'
                out[last] = lead + [p['t']]
                lead = []
            elif p['cls'] == '':
                if last:
                    out[last].append(p['t'])
            else:
                lead = [] if re.fullmatch(r'\d+', p['t']) else [p['t']]
        return out

    prayers = units(cut(r'<h2[^>]*>[\s\S]{0,80}Prayers and Meditations', r'<h2[^>]*>[\s\S]{0,80}Key to Passages'))
    quotes = units(cut(r'<h2[^>]*>[\s\S]{0,80}Excerpts from the Persian Bay', r'<h2[^>]*>[\s\S]{0,80}Prayers and Meditations'))
    # chapters 1 and 2 (Tablets and Addresses; Qayyúmu'l-Asmá'), which Daily does not read yet: the same rule, the same chapter numbers
    early = units(cut(r'<h2[^>]*>[\s\S]{0,80}Tablets and Addresses', r'<h2[^>]*>[\s\S]{0,80}Excerpts from the Persian Bay'))
    return {**early, **quotes, **prayers}


ARABIC_SCRIPT_MARKS = re.compile('[ؐ-ًؚ-ٰٟۖ-ۭـ‌-‏]')   # vowel signs, Quranic marks, tatweel, joiners
ARABIC_SCRIPT_FORMS = str.maketrans({'ي': 'ی', 'ك': 'ک', 'ى': 'ی', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ۀ': 'ه', 'ؤ': 'و', 'ئ': 'ی'})


def letters(s):
    """The letters of a string alone, lower case, so two spellings of the same words compare equal. Latin text: a-z and 0-9 only, as it
    always was. Arabic script (Persian, Arabic): the letters and digits too, with the vowel signs, tatweel and joiners dropped and the
    variant forms of a letter (ي ك ى, hamza and madda on alif, ة ۀ) folded to one, as catalog_lib.fold does."""
    s = re.sub(r'[’‘ʼ`]', "'", s).lower().replace("'", '')
    s = ARABIC_SCRIPT_MARKS.sub('', s).translate(ARABIC_SCRIPT_FORMS)
    return re.sub('[^a-z0-9ء-ؿف-يٮ-ۓەۺ-ۿ٠-٩۰-۹]', '', s)


def attributed_prayers(html):
    """Collections laid out as prayer ... "—Author" ... "* * *" (the additional prayers): [{n, paras, author}]."""
    out, cur = [], []
    for p in paragraphs(html):
        if p['t'].startswith('—'):
            if cur:
                out.append({'n': len(out) + 1, 'paras': cur, 'author': p['t'][1:]})
            cur = []
        elif re.fullmatch(r'[*\s]+', p['t']):
            cur = []
        else:
            cur.append(p['t'])
    return out


def front_matter(html):
    """The passages printed before the first part of the prayer book (its two opening words of Bahá'u'lláh): [{n, paras, author}]."""
    end = re.search(r'<h2[^>]*>[\s\S]{0,80}General Prayers', html).start()
    out, cur = [], []
    for p in paragraphs(html[:end]):
        if p['t'].startswith('—') and cur and len(out) < 2:
            out.append({'n': len(out) + 1, 'paras': cur, 'author': p['t'][1:]})
            cur = []
        elif p['cls'] in ('', 'zd rd') and p['t'] and not p['t'].startswith('“') and len(out) < 2:
            cur.append(p['t'])
    return out


WORK_OF = {
    'prayers_bahai-prayers_': 'bahai-prayers', 'bahaullah_prayers-meditations_': 'prayers-meditations', 'bahaullah_gleanings-': 'gleanings',
    'abdul-baha_selections-writings-abdul-baha_': 'selections-abdul-baha', 'the-bab_selections-writings-bab_': 'selections-bab',
    'bahaullah_additional-prayers-': 'additional-prayers-bahaullah', 'abdul-baha_additional-prayers-': 'additional-prayers-abdul-baha',
    'abdul-baha_paris-talks_': 'paris-talks', 'abdul-baha_promulgation-': 'promulgation-universal-peace',
}


def work_of(name):
    return next((w for pre, w in WORK_OF.items() if name.startswith(pre)), None) or re.sub(r'\.xhtml$', '', name.split('_')[-1])


def structure(name):
    """Every passage of a downloaded page, under the name Daily gives (or would give) it: {'work/section': {paras, author, kind}}."""
    html = load(name)
    w = work_of(name)
    out = {}
    if w == 'bahai-prayers':
        for f in front_matter(html):
            out[f'{w}/front-{f["n"]}'] = {'paras': f['paras'], 'author': f['author'], 'kind': 'front'}
        for part, a, b in (('general', 'General Prayers', 'Occasional Prayers'), ('occasional', 'Occasional Prayers', 'Special Tablets'), ('special', 'Special Tablets', None)):
            for pr in book_prayers(html, a, b, part):
                out[f'{w}/{part}-{pr["n"]}'] = {'paras': pr['paras'], 'author': pr['author'], 'kind': 'prayer', 'topic': pr['topic']}
    elif w.startswith('additional-prayers'):
        for pr in attributed_prayers(html):
            out[f'{w}/{pr["n"]}'] = {'paras': pr['paras'], 'author': pr['author'], 'kind': 'prayer'}
    elif w == 'selections-bab':
        for k, v in bab_units(html).items():
            out[k] = {'paras': v, 'author': 'The Báb', 'kind': 'excerpt'}
    else:
        for sec in numbered_sections(html):
            out[f'{w}/{sec["id"]}'] = {'paras': sec['paras'], 'author': None, 'kind': 'section', 'no': sec['no']}
    return out


def cmd_where(phrases):
    for ph in phrases:
        want = letters(ph)
        print(f'== {ph!r}')
        n = 0
        for name in sorted(index()):
            if not name.endswith('.xhtml') or 'fa--' in name:
                continue
            for key, v in structure(name).items():
                hits = [i for i, t in enumerate(v['paras']) if want in letters(t)]
                if hits:
                    n += 1
                    words = sum(len(t.split()) for t in v['paras'])
                    print(f"  {key}  para {hits}  of {len(v['paras'])}  ({words} words, {v['kind']})  {v['paras'][hits[0]][:100]}")
        if not n:
            print('  (nothing)')


# ---------------------------------------------------------------- commands
def cmd_find(phrases):
    idx = index()
    for ph in phrases:
        want = letters(ph)
        print(f'== {ph!r}')
        found = 0
        for name in sorted(idx):
            if not name.endswith(('.xhtml', '.html')):
                continue
            for i, p in enumerate(paragraphs(load(name))):
                if want in letters(p['t']):
                    found += 1
                    print(f'  {name} p{i}: {p["t"][:170]}')
        if not found:
            print('  (nothing)')


def cmd_list(name):
    html = load(name)
    if 'bahai-prayers' in name:
        for part, a, b in (('general', 'General Prayers', 'Occasional Prayers'), ('occasional', 'Occasional Prayers', 'Special Tablets'), ('special', 'Special Tablets', None)):
            try:
                for pr in book_prayers(html, a, b, part):
                    print(f"{pr['part']}-{pr['n']:<3} [{pr['topic'][:22]:22}] {'(left out) ' if pr['left_out'] else ''}{pr['author'][:20]:20} {' '.join(pr['paras'])[:110]}")
            except AttributeError:
                print(f'(no part "{a}")')
    else:
        for s in numbered_sections(html):
            print(f"{s['id']:>4} {s['no']:>7} {'plain' if s['plain'] else 'not-plain'} {' '.join(s['paras'])[:120]}")


AUTH_B, AUTH_A, AUTH_BAB = 'Bahá’u’lláh', '‘Abdu’l‑Bahá', 'The Báb'
# work -> (author, source line with {no} for the section's printed number), as scripts/daily/en.mjs words them
WORKS = {
    'bahai-prayers': (None, 'Bahá’í Prayers'),
    'prayers-meditations': (AUTH_B, 'Prayers and Meditations, {no}'),
    'gleanings': (AUTH_B, 'Gleanings from the Writings of Bahá’u’lláh, {no}'),
    'selections-abdul-baha': (AUTH_A, 'Selections from the Writings of ‘Abdu’l‑Bahá, no. {no}'),
    'selections-bab': (AUTH_BAB, 'Selections from the Writings of the Báb'),
    'paris-talks': (AUTH_A, 'Paris Talks, no. {no}'),
    'promulgation-universal-peace': (AUTH_A, 'The Promulgation of Universal Peace, no. {no}'),
}


def cmd_build():
    """library-passages.json -> library-texts.json. Each passage is cut from the downloaded page it names, checked against the words
    it must begin and end with, and keeps the library's own number of its first paragraph (`src.at`; https://www.bahai.org/r/<at>)."""
    spec = json.load(open(PASSAGES))
    idx = index()
    out = {}
    for e in spec:
        name = file_of(e['page'])
        if name not in idx:
            raise SystemExit(f"{e['key']}: page {e['page']} not downloaded (run: library.py fetch)")
        html = load(name)
        ps = paragraphs(html)
        idmap = {}
        for p in ps:
            idmap.setdefault(p['t'], p['id'])
        lang, rest = e['key'].split(':', 1)
        w, s = rest.split('/', 1)
        by = e.get('by', 'structure')
        no = topic = None
        if by == 'structure':
            if name == file_of(LIB + 'prayers/bahai-prayers/bahai-prayers.xhtml') or w == 'selections-bab':
                unit = structure(name).get(rest)
                if unit is None:
                    raise SystemExit(f"{e['key']}: no such passage in {name}")
                paras, author, topic = unit['paras'], unit['author'], unit.get('topic')
            else:
                sec = next((x for x in numbered_sections(html) if x['id'] == s), None)
                if sec is None:
                    raise SystemExit(f"{e['key']}: no such section in {name}")
                body = e.get('body')
                keep = [i for i, c in enumerate(sec['cls']) if not body or c in (body if isinstance(body, list) else ['', 'zd'])]
                paras, no, author = [sec['paras'][i] for i in keep], sec['no'], None
        elif by == 'paras':
            ts = [(i, p) for i, p in enumerate(ps) if p['t']]
            i0 = [i for i, p in ts if letters(p['t']).startswith(letters(e['from']))]
            if len(i0) <= e.get('nth', 1) - 1 or (len(i0) != 1 and 'nth' not in e):
                raise SystemExit(f"{e['key']}: `from` found {len(i0)} times")
            a = i0[e.get('nth', 1) - 1]
            b = next((i for i, p in ts if i >= a and letters(p['t']).endswith(letters(e['to']))), None) if e.get('to') else a
            if b is None:
                raise SystemExit(f"{e['key']}: no paragraph ends with {e['to']!r}")
            paras = [p['t'] for i, p in ts if a <= i <= b]
            author = None
            if s == '@':
                s = ps[a]['id']
                e = {**e, 'key': f'{lang}:{w}/{s}'}
        else:
            raise SystemExit(f"{e['key']}: unknown way to cut: {by}")
        for d in sorted(e.get('drop', []), reverse=True):
            del paras[d]
        if not paras or not letters(paras[0]).startswith(letters(e['starts'])):
            raise SystemExit(f"{e['key']}: starts with {(paras or [''])[0][:70]!r}, not {e['starts']!r}")
        if e.get('ends') and not letters(paras[-1]).endswith(letters(e['ends'])):
            raise SystemExit(f"{e['key']}: ends with {paras[-1][-70:]!r}, not {e['ends']!r}")
        for must in e.get('contains', []):
            if not any(letters(must) in letters(x) for x in paras):
                raise SystemExit(f"{e['key']}: the words {must!r} are not in it")
        wa, wsrc = WORKS.get(w, (None, e.get('source')))
        author = e.get('author') or author or wa
        source = e.get('source') or (wsrc or '').format(no=no)
        if not author or not source:
            raise SystemExit(f"{e['key']}: needs author and source")
        at = idmap.get(paras[0])
        if not at:
            raise SystemExit(f"{e['key']}: the library's number of its first paragraph was not found")
        out[e['key']] = {'paras': paras, 'author': author, 'source': source, 'ref': {'w': w, 's': e['key'].split('/', 1)[1]},
                         'kind': 'library', 'yearLang': lang, 'src': {'url': e['page'], 'fetched': idx[name]['fetched'], 'at': at},
                         **({'topic': topic} if topic else {}), 'why': e['why']}
    json.dump(out, open(TEXTS, 'w'), ensure_ascii=False, indent=1)
    words = sum(len(x.split()) for v in out.values() for x in v['paras'])
    print(f'{len(out)} passages, {words:,} words -> {os.path.relpath(TEXTS, ROOT)}')


if __name__ == '__main__':
    a = sys.argv[1:]
    if not a:
        print(__doc__)
    elif a[0] == 'fetch':
        for p in a[1:]:
            try:
                fetch(address(p))
            except urllib.error.HTTPError as e:      # a page that is not there: say so and go on
                print(f'{address(p)}: HTTP {e.code}')
    elif a[0] == 'find':
        cmd_find(a[1:])
    elif a[0] == 'list':
        cmd_list(a[1])
    elif a[0] == 'where':
        cmd_where(a[1:])
    elif a[0] == 'build':
        cmd_build()
    else:
        print(__doc__)
