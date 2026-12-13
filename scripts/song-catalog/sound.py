"""What a recording sounds like (genres, voices, instruments, tempo, mood), taken only from what is written about it.

We do not listen to the audio and never download it. A value comes from the page's title, channel, tags, genre field and the
short credit lines of its description; each field says how it is known:
  stated    a page says it ("Ali Youssefi - Vocals, Guitar", the tag "Folk", "Chanted by ...")
  inferred  judged from what is written (an artist field that names three people is a group); the cue is kept in `shows`
  unknown   nothing written says it. Left for a person who listens: nothing is guessed, and bpm is never guessed.
The words used are the ones in src/data/song-catalog/vocabulary.json.

  python3 scripts/song-catalog/sound.py            coverage of the catalog, and a table of what each record got
  python3 scripts/song-catalog/sound.py --coverage coverage only"""
import json, os, re, sys, html

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
with open(os.path.join(ROOT, 'src/data/song-catalog/vocabulary.json')) as _f:
    VOCAB = json.load(_f)

FIELDS = ('genres', 'voices', 'instruments', 'tempo', 'mood')

# which parts of a page can state what: the title, the channel (who uploaded it), the tags the uploader chose, the genre field
# (SoundCloud), hashtag-only lines of the description, and its short credit lines. Prose is not read for a genre or a mood.
GENRE_FROM = ('title', 'channel', 'tag', 'genre field', 'hashtags')
INSTRUMENT_FROM = ('tag', 'genre field', 'hashtags', 'credit line', 'title')
MOOD_FROM = ('title', 'tag', 'genre field', 'hashtags')
TEMPO_FROM = ('title', 'tag', 'genre field', 'hashtags')
ENSEMBLE_FROM = ('title', 'channel', 'tag', 'hashtags', 'credit line', 'genre field')
# a title names an instrument only when the word cannot be something else ("Heart Strings", "Keys of ...", a surname)
TITLE_INSTRUMENTS = {'guitar', 'piano', 'violin', 'cello', 'ukulele', 'flute', 'saxophone', 'trumpet', 'accordion', 'sitar', 'tabla',
                     'santur', 'setar', 'kamancheh', 'daf/tombak', 'mandolin', 'banjo', 'harmonium', 'orchestra', 'none'}

# instrument -> words that state it (matched on whole words)
INSTRUMENTS = [
    ('guitar', r'\bguitars?\b'), ('bass', r'\bbass\b'), ('piano', r'\bpiano\b'),
    ('keyboard', r'\bkeyboards?\b|\bkeys\b|\brhodes\b'), ('organ', r'\borgan\b'), ('synth', r'\bsynths?\b|\bsynthesi[sz]ers?\b'),
    ('strings', r'\bstrings\b|\bstring (?:quartet|section)\b'), ('violin', r'\bviolins?\b'), ('viola', r'\bviola\b'),
    ('cello', r'\bcellos?\b'), ('orchestra', r'\borchestra\b|\borchestral\b'), ('ukulele', r'\bukulele\b|\buke\b'),
    ('mandolin', r'\bmandolin\b'), ('banjo', r'\bbanjo\b'), ('harp', r'\bharp\b'), ('flute', r'\bflute\b'),
    ('trumpet', r'\btrumpet\b'), ('saxophone', r'\bsaxophone\b|\bsax\b'), ('accordion', r'\baccordion\b'),
    ('harmonium', r'\bharmonium\b'), ('oud', r'\boud\b'), ('santur', r'\bsantoor\b|\bsantur\b|\bsantour\b'),
    ('tar', r'\btar\b'), ('setar', r'\bsetar\b'), ('ney', r'\bney\b'), ('kamancheh', r'\bkamancheh\b|\bkamanche\b'),
    ('daf/tombak', r'\bdaf\b|\btombak\b|\bzarb\b'), ('tabla', r'\btabla\b'), ('sitar', r'\bsitar\b'),
    ('percussion', r'\bpercussion\b'), ('drums', r'\bdrums?\b|\bdrum kit\b'), ('steel drum', r'\bsteel drums?\b'),
    ('mbira', r'\bmbira\b'), ('djembe', r'\bdjembe\b'),
    ('none', r'\ba[ -]?capp?ella\b|\bacapella\b'),
]
GENRES = [
    ('a cappella', r'\ba[ -]?capp?ella\b|\bacapella\b'), ('chant', r'\bchant(?:s|ed|ing)?\b'),
    ("children's", r"\bchildren'?s? (?:song|songs|prayer|prayers|music|class|classes)\b|\bsongs? for (?:the )?(?:children|kids)\b|\bkids'? songs?\b"),
    ('classical/choral', r'\bclassical\b(?! guitar)|\bchoral\b'), ('country', r'\bcountry (?:music|song|style)\b'),
    ('electronic/techno', r'\btechno\b|\belectronic\b|\bedm\b'), ('folk', r'\bfolk\b'), ('gospel', r'\bgospel\b'),
    ('jazz', r'\bjazz\b'), ('persian classical', r'\bpersian classical\b|\bradif\b|\bdastgah\b|\bavaz\b|\btasnif\b'),
    ('pop', r'\bpop\b'), ('r&b', r'\br&b\b|\brnb\b|\brhythm and blues\b'), ('rap/hip-hop', r'\brap\b|\bhip[- ]?hop\b'),
    ('reggae', r'\breggae\b'), ('rock', r'\brock\b'), ('world', r'\bworld music\b'),
]
ENSEMBLE = [  # in the order they win when a page names more than one
    ('choir', r'\bchoir\b|\bchorale\b'), ('group', r'\btrio\b|\bquartet\b|\bquintet\b|\bband\b|\bensemble\b'),
    ('duet', r'\bduet\b|\bduo\b'), ('solo', r'\bsolo\b'), ('instrumental', r'\binstrumental\b'),
]
VOICE = [
    ('female', r'\bfemale (?:lead )?(?:vocals?|voice|singer)\b'), ('male', r'\bmale (?:lead )?(?:vocals?|voice|singer)\b'),
    ('children', r"\bchildren'?s? (?:choir|chorus|voices?)\b|\bkids'? (?:choir|chorus|voices?)\b|\bsung by (?:the )?(?:children|kids)\b"),
]
TEMPO = [('slow', r'\bslow\b|\bballad\b'), ('fast', r'\bfast\b|\bupbeat\b|\bup-?tempo\b'), ('medium', r'\bmid-?tempo\b|\bmedium tempo\b')]
MOOD = [('meditative', r'\bmeditative\b'), ('joyful', r'\bjoyful\b|\bjoyous\b'), ('solemn', r'\bsolemn\b|\bsomber\b|\bsombre\b')]
BPM = re.compile(r'\b(\d{2,3})\s?bpm\b', re.I)
NOT_A_CREDIT = re.compile(r'chords?\b|\btabs?\b|tablature|\bcapo\b|sequence of|\bhttps?://', re.I)   # lines about how to play it, and links
BACKING = re.compile(r'(?:,\s*)?(?:and\s+)?(?:backing|background)\s+(?:vocals?|voices?|singers?)')
PART_ONLY = re.compile(r'backing|background|harmon|bridge|chorus|verse', re.I)                      # a voice heard in one part only
GROUP_WORDS = re.compile(r'choir|voices|band|trio|quartet|group|youth|project|ensemble|orchestra|friends|collection|studio|team|singers|chorale|music|films|radio|blog|inspired|tribute|point|heaven|branch|hearts|family|kids|children|bahaiism|bahá.?í|baha.?i', re.I)
# artist fields that look like a name but that nobody can say is one person (read and judged by hand)
NOT_A_PERSON = {'rowshan', 'payam-ï badí', 'payam-i badi', 'turning point'}


def _clean(s):
    t = html.unescape(str(s or ''))
    return re.sub(r'#(?:virtual)?(?=choir)|#', ' ', t)        # a hashtag is a word: "#virtualchoir" states a choir, "#meditative" a mood


TRACK_NUMBERS = re.compile(r'\(\s*(?:tracks?\s*)?\d{1,2}(?:\s*(?:,|&|and|-|–)\s*\d{1,2})*\s*\)|in order of appearance', re.I)


def album_credits(page):
    """The credits of this page are the credits of an album: a line names the tracks a musician plays on ("Drums (1, 2, 5)"), so
    nothing in them says what is heard in this one song."""
    return bool(TRACK_NUMBERS.search(str(page.get('description') or '')))


HASHTAGS = re.compile(r'(?:#[\w\-]+[ \t]*)+')


def _desc_lines(page):
    """[(kind, line)] of a description: 'hashtags' for a line made only of hashtags, 'credit line' for a short line that may be a
    credit (lines about chords, tabs and links are left out)."""
    out = []
    for raw in html.unescape(str(page.get('description') or '')).replace('\r', '').split('\n'):
        raw = raw.strip(' \t-–—•*')
        if HASHTAGS.fullmatch(raw):
            out.append(('hashtags', _clean(raw).strip()))
            continue
        line = _clean(raw).strip()
        if 2 < len(line) <= 140 and not NOT_A_CREDIT.search(line):
            out.append(('credit line', line))
    return out


def _lines(page):
    """The short lines of a description that can be credits."""
    return [line for kind, line in _desc_lines(page) if kind == 'credit line']


def _fields(page, lyric_words=None):
    """[(where, text)] of a page that may state something about the sound. A description line that carries words of the text
    (a line of lyrics) is left out: the Writings are not credits."""
    parts = [('title', _clean(page.get('title')))]
    by = page.get('author') or page.get('user')
    if by:
        parts.append(('channel', _clean(by)))
    kw = page.get('keywords')
    for k in (kw if isinstance(kw, list) else [kw] if kw else []):
        parts.append(('tag', _clean(k)))
    for k in ('genre', 'tags'):
        if page.get(k) and str(page.get(k)) != 'None':
            parts.append(('genre field' if k == 'genre' else 'tag', _clean(page[k])))
    album = album_credits(page)
    for kind, line in _desc_lines(page):
        if kind == 'credit line' and ((lyric_words and _is_lyric(line, lyric_words)) or album):
            continue
        parts.append((kind, line))
    return parts


def _is_lyric(line, lyric_words):
    from catalog_lib import tokens, words_only
    w = words_only(tokens(line))
    if len(w) < 3:
        return False
    return sum(1 for i in range(len(w) - 2) if tuple(w[i:i + 3]) in lyric_words) >= 1


def lyric_triples(paragraphs):
    from catalog_lib import tokens, words_only
    out = set()
    for p in paragraphs:
        w = words_only(tokens(p or ''))
        out.update(tuple(w[i:i + 3]) for i in range(len(w) - 2))
    return out


def _cues(pages, artist, lyric_words):
    """Every cue found: (field, value, basis, url, shows)."""
    cues = []
    for page in pages:
        url = page.get('url')
        for where, text in _fields(page, lyric_words):
            low = text.lower()
            def snip(rx, low=low, text=text, where=where):
                m = re.search(rx, low)
                if not m or len(text) <= 110:
                    return f'{where}: "{text[:110]}"'
                a = max(0, m.start() - 40)
                return f'{where}: "…{text[a:m.end() + 40]}…"'
            if 'bass guitar' in low:
                low = low.replace('bass guitar', 'bass')
            low = re.sub(r'\bsteel[ -]?drums?\b', 'steeldrum', low)
            low = re.sub(r'\bbass (?:vocals?|voice|singer|baritone)\b', 'bassvoice', low)        # a bass voice is not a bass guitar
            if where in INSTRUMENT_FROM:
                for v, rx in INSTRUMENTS:
                    rx2 = rx if v != 'steel drum' else r'\bsteeldrum\b'
                    if where == 'title' and v not in TITLE_INSTRUMENTS:
                        continue
                    if re.search(rx2, low):
                        cues.append(('instruments', v, 'stated', url, snip(rx2)))
            for v, rx in GENRES:
                if where == 'credit line':
                    if v not in ('chant', 'a cappella') or not re.search(r'\b(?:chanted|sung|performed)\b|^chant', low):
                        continue            # a genre is named in the title, channel, tags and genre field (or "chanted by" in a credit)
                elif where not in GENRE_FROM:
                    continue
                if re.search(rx, low):
                    cues.append(('genres', v, 'stated', url, snip(rx)))
            if where in ENSEMBLE_FROM and not PART_ONLY.search(BACKING.sub('', low)):
                for v, rx in ENSEMBLE:
                    if re.search(rx, low):
                        cues.append(('voices', v, 'stated', url, snip(rx)))
                if where != 'credit line':             # "Female vocal" in a credit names one singer, not the voice of the song
                    for v, rx in VOICE:
                        if re.search(rx, low):
                            cues.append(('voices', v, 'stated', url, snip(rx)))
            if where in TEMPO_FROM:
                for v, rx in TEMPO:
                    if re.search(rx, low):
                        cues.append(('tempo', v, 'stated' if v != 'slow' or 'ballad' not in low else 'inferred', url, snip(rx)))
                m = BPM.search(text)
                if m:
                    cues.append(('bpm', int(m.group(1)), 'stated', url, f'{where}: "{text[:110]}"'))
            if where in MOOD_FROM:
                for v, rx in MOOD:
                    if re.search(rx, low):
                        cues.append(('mood', v, 'stated', url, snip(rx)))
    for v, rx in ENSEMBLE:
        if pages and re.search(rx, _clean(artist).lower()):
            cues.append(('voices', v, 'stated', pages[0].get('url'), f'artist credit: "{artist[:90]}"'))
    # who sings: the credit lines name the singers ("Name - Vocals, Guitar"; "Vocals: Name and Name"), else the artist field does
    singers = _singers(pages, lyric_words)
    names = _names(artist)
    if pages and singers:
        n = len(singers[1])
        v = 'solo' if n == 1 else 'duet' if n == 2 else 'group'
        cues.append(('voices', v, 'inferred', singers[0], f'credits name {n} {"singer" if n == 1 else "singers"} (not counting backing vocals): ' + ', '.join(singers[1])[:150]))
    elif names and pages:
        n = len(names)
        v = 'solo' if n == 1 else 'duet' if n == 2 else 'group'
        cues.append(('voices', v, 'inferred', pages[0].get('url'),
                     f'artist field names {n} {"person" if n == 1 else "people"}: "{artist[:90]}" (a lead singer with backing singers is still counted as one)'))
    return cues


def _person(p):
    """p reads like a person's name: one to four words, each capitalised (or a small joining word: de, van, bin)."""
    w = p.split()
    return 1 <= len(w) <= 4 and all(re.fullmatch(r"[A-ZÀ-Ý][\w'’.\-]*|(?:de|da|di|van|von|bin|ibn|al|el|le|la)", x, re.I) and (x[0].isupper() or x.lower() in ('de', 'da', 'di', 'van', 'von', 'bin', 'ibn', 'al', 'el', 'le', 'la')) for x in w)


def _names(artist):
    """The people an artist field names, when it is a plain list of personal names; None when it may be a band or a project."""
    note = ' '.join(re.findall(r'\((.*?)\)', artist or ''))
    if re.search(r'\bwith\b|friends|\bfeat|\band\b|&|choir|band|group|cover|\d', note, re.I):
        return None                      # "(with 86 friends from 10 countries)", "(cover of a song by ...)": more than the names say
    a = re.sub(r'\(.*?\)', '', artist or '').strip()
    if not a or GROUP_WORDS.search(a) or a.lower() in NOT_A_PERSON:
        return None
    parts = [p.strip() for p in re.split(r',|&|\band\b|\bfeat\.?|\bft\.?|\bwith\b', a, flags=re.I) if p.strip()]
    if not parts or len(parts) > 8:
        return None
    if len(parts) == 1 and len(parts[0].split()) < 2:
        return None                      # one word is a first name, a stage name or a band: not enough to say one person sings
    for p in parts:
        w = p.split()
        if not (1 <= len(w) <= 3) or not all(re.fullmatch(r"[A-ZÀ-Ý][\w'’.\-]*|[a-zà-ÿ]{1,3}", x) for x in w):
            return None
    return parts


def _singers(pages, lyric_words):
    """(url, [names]) of the people the credit lines give a plain "Vocals" credit; None when no line does."""
    for page in pages:
        if album_credits(page):
            continue
        names = []
        for line in _lines(page):
            if lyric_words and _is_lyric(line, lyric_words):
                continue
            low = BACKING.sub('', line.lower())
            if re.search(r'backing|background|harmon|guest|choir', low):
                continue
            if not re.search(r'vocal|voice|singer', low):
                continue
            m = re.match(r"^([^:–—\-\[]{2,40}?)\s*[–—-]\s*(.+)$", line)
            if m and re.search(r'\bvocals?\b|\bvoice\b|\bsinger\b', m.group(2), re.I):
                if _person(m.group(1).strip()):
                    names.append(m.group(1).strip())
                continue
            m = re.match(r"^(?:artists?\s*)?\[?vocals?\]?\s*(?:by)?\s*[:\-]?\s*([^,;]+?)\s*(?:,|;|$)", line, re.I)
            if m and m.group(1).strip() and not re.match(r'(?:by|\w+ by)\b', m.group(1), re.I):
                for n in re.split(r'\s*(?:&|\band\b)\s*', m.group(1).strip(' .-')):
                    if _person(n.strip()):
                        names.append(n.strip())
        names = list(dict.fromkeys(names))
        if names:
            return page.get('url'), names
    return None


def _basis_of(bases):
    return 'inferred' if 'inferred' in bases else 'stated'


def sound_of(entry, pages, lyric_words=None):
    """The five sound fields of a recording: {genres, voices, instruments, tempo, mood}, each {values|value, basis, url?, shows?}.
    entry['sound'] (by hand, after reading the pages) replaces a computed field."""
    cues = _cues(pages, entry.get('artist', ''), lyric_words)
    out = {}
    for field in ('genres', 'instruments', 'mood'):
        vals, seen = [], {}
        for f, v, b, u, s in cues:
            if f == field:
                if v not in seen:
                    seen[v] = []
                    vals.append(v)
                seen[v].append((b, u, s))
        if field == 'instruments' and 'none' in vals and len(vals) > 1:
            vals.remove('none')                    # "a cappella" in one place and a guitar in another: the guitar is what is written down
        order = VOCAB[field]
        vals.sort(key=order.index)                 # the order of vocabulary.json, whatever the order of the page
        if vals:
            first = [seen[v][0] for v in vals]
            out[field] = {'values': vals, 'basis': _basis_of([x[0] for x in first]), 'url': first[0][1],
                          'shows': '; '.join(dict.fromkeys(x[2] for x in first))[:260]}
        else:
            out[field] = {'values': [], 'basis': 'unknown'}
    # voices: one ensemble word (the strongest that is written), then male/female/mixed and children where written
    ens = [c for c in cues if c[0] == 'voices' and c[1] in VOCAB['voices']['ensemble']]
    voice = [c for c in cues if c[0] == 'voices' and c[1] in VOCAB['voices']['voice']]
    vals, shows, bases, url = [], [], [], None
    if ens:
        order = [w for w, _ in ENSEMBLE]
        stated = [c for c in ens if c[2] == 'stated']
        pick = min(stated or ens, key=lambda c: order.index(c[1]) if c[1] in order else 9)
        vals.append(pick[1]); shows.append(pick[4]); bases.append(pick[2]); url = pick[3]
    if voice and 'instrumental' not in vals:
        g = {c[1] for c in voice}
        pick = [x for x in ('female', 'male') if x in g]
        if len(pick) == 2:
            vals.append('mixed')
        elif pick:
            vals.append(pick[0])
        if 'children' in g:
            vals.append('children')
        shows += [c[4] for c in voice][:2]; bases += ['stated'] * 1; url = url or voice[0][3]
    out['voices'] = {'values': vals, 'basis': _basis_of(bases), 'url': url, 'shows': '; '.join(dict.fromkeys(shows))[:260]} if vals else {'values': [], 'basis': 'unknown'}
    # tempo: a word a page writes, or a bpm it states
    tv = [c for c in cues if c[0] == 'tempo']
    bpm = [c for c in cues if c[0] == 'bpm']
    if tv or bpm:
        c = tv[0] if tv else bpm[0]
        d = {'basis': c[2], 'url': c[3], 'shows': c[4]}
        if tv:
            d = {'value': tv[0][1], **d}
        if bpm:
            d['bpm'] = bpm[0][1]
        out['tempo'] = d
    else:
        out['tempo'] = {'basis': 'unknown'}
    for f, d in (entry.get('sound') or {}).items():
        out[f] = d
    return out


def coverage(records):
    """{field: {stated, inferred, unknown}} over a list of records."""
    c = {f: {'stated': 0, 'inferred': 0, 'unknown': 0} for f in FIELDS}
    for r in records:
        for f in FIELDS:
            b = (r.get(f) or {}).get('basis', 'unknown')
            c[f][b if b in c[f] else 'unknown'] += 1
    return c


def _brief(r):
    def v(f):
        d = r.get(f) or {}
        x = d.get('values') if f != 'tempo' else ([d['value']] if d.get('value') else [])
        return (','.join(x) + f"[{d.get('basis','unknown')[0]}]") if x else '-'
    return f"{r['id'][:42]:42} g={v('genres'):24} v={v('voices'):20} i={v('instruments'):34} t={v('tempo')} m={v('mood')}"


if __name__ == '__main__':
    recs = []
    d = os.path.join(ROOT, 'src/data/song-catalog/recordings')
    for fn in sorted(os.listdir(d)):
        if fn.endswith('.json'):
            with open(os.path.join(d, fn)) as f:
                recs += json.load(f)
    if '--coverage' not in sys.argv:
        for r in recs:
            print(_brief(r))
    cv = coverage(recs)
    print(f'\nsound fields of {len(recs)} recordings (stated / inferred / unknown):')
    for f in FIELDS:
        print(f"  {f:12} {cv[f]['stated']:4} {cv[f]['inferred']:4} {cv[f]['unknown']:4}")
