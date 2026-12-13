"""Turn candidates.py output plus per-video decisions into an entries file for build.py.

  python3 scripts/song-catalog/make_entries.py cand.json decisions.json entries/playlist.json [--list "name of the source list"]
      [--list-url "address of the list"] [--found-ref "who chose it"] [--list-read YYYY-MM-DD] [--md PLAYLIST.md]
  --list-url   the page the videos were listed on; every record keeps it (with the video's position) as where it was found
  --found-ref  for videos the owner chose one by one there is no list page: say who chose them instead
  --list-read  the day the list and the videos were read

decisions.json is {video id: decision}; a video with no decision and a strong lyric match (bucket A) is taken as it is:
the best matching text, the language of that text. A decision is one of
  {"skip": "<why>", "kind": "faith-song" | "not-bahai" | "unmatched" | "instrumental" | "duplicate"}   -> not a record; listed in the results
  {"sung": ["xh", "isiXhosa"]}      a song in a language the catalog holds no text for whose page prints the English translation: the record
                                     gets that language, the English passage, the flag text-not-held and no spans (like the Chinese sample)
  {"texts": [["en", "bahai-prayers/general-42", null]], "lang": "en", "title": "...", "artist": "...",
   "flags": [...], "confidence": "...", "notes": "...", "force_not_verified": true, "why_not": "..."}            -> a record (any field is optional
   except texts; fields that build.py understands are passed through; "id" sets the record id when the title leaves nothing to slug)
Videos already in a recording of src/data/song-catalog/recordings/ are skipped. Writes the entries file and, next to it,
<entries>.results.json (every video with what became of it); --md also writes that as a sheet for the owner."""
import json, os, re, sys, glob, unicodedata, collections
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)

PASS = ('lang', 'title', 'artist', 'flags', 'confidence', 'notes', 'force_not_verified', 'why_not', 'form', 'inDaily', 'news',
        'lyric_markers', 'lyric_note', 'evidence_extra', 'fix_extra', 'verification', 'min_coverage')


def slug(s, words=6):
    s = unicodedata.normalize('NFKD', s or '').encode('ascii', 'ignore').decode().lower()
    s = re.sub(r"[’'`]", '', s)
    return '-'.join(re.findall(r'[a-z0-9]+', s)[:words])


def split_title(title, author):
    """(artist, title) from a YouTube title; the channel name stands in when the title names no artist."""
    t = (title or '').strip()
    q = r'[“"«]([^”"»]+)[”"»]'
    m = re.match(q + r'\s*(?:by|-|–|—|\|)\s*(.+)$', t, re.I)
    if m:
        return m.group(2).strip(), m.group(1).strip()
    m = re.match(r'(.+?)\s*(?:-|–|—|\|)\s*' + q + r'\s*$', t)
    if m:
        return m.group(1).strip(), m.group(2).strip()
    m = re.match(r'(.+?)\s+by\s+(.+)$', t, re.I)
    if m and len(m.group(2)) < 60:
        return m.group(2).strip(), m.group(1).strip()
    for sep in (' - ', ' – ', ' — ', ' | '):
        if sep in t:
            a, b = [x.strip() for x in t.split(sep, 1)]
            if author and slug(author) and slug(author) in slug(b):   # "Title - Channel"
                return b, a
            return a, b
    return (author or '').strip(), t


def clean_title(t):
    t = re.sub(r'\s*[\[(](?:official|lyric|lyrics|audio|video|hd|music)[^\])]*[\])]', '', t, flags=re.I)
    t = re.sub(r'\s*#\w+', '', t)
    return t.strip(' -–—|')


def existing_ids(batch=None):
    """video id -> record id for every recording of the catalog, except those of the batch being rebuilt
    (recordings/<batch>.json is this script's own earlier output, not an earlier batch)."""
    seen = {}
    for f in glob.glob(os.path.join(ROOT, 'src/data/song-catalog/recordings/*.json')):
        if batch and os.path.basename(f) == f'{batch}.json':
            continue
        with open(f) as fh:
            recordings = json.load(fh)
        for r in recordings:
            for l in r['links']:
                m = re.search(r'[?&]v=([\w-]{11})', l['url'])
                if m:
                    seen[m.group(1)] = r['id']
    return seen


SECTIONS = [
    ('record', 'Added to the catalog', "The recording sings a text the catalog holds (one Daily shows, or one cut from the official library); the record points at the passage."),
    ('already-in-catalog', 'Already in the catalog', 'A record from an earlier batch has this video.'),
    ('text-not-held', "Sing the Writings, but no official text is held", 'No passage to point at yet. Adding the official text (cut from the library, as library.py does, or shown by Daily) would let these be added.'),
    ('faith-song', 'About the Faith, no passage', 'Original words (or only based on the Writings): there is no passage to highlight.'),
    ('original-other', 'Original songs, not clearly about the Faith', ''),
    ('not-bahai', 'Not Bahá\'í songs', ''),
    ('instrumental', 'Instrumental', ''),
    ('unmatched', 'Could not be matched', 'The page does not say which text is sung (no lyrics, no usable title).'),
    ('undecided', 'Not looked at yet', ''),
]


def write_sheet(path, results, cand, source, from_list=True, read=None):
    by = collections.defaultdict(list)
    for x in results:
        by[x['outcome']].append(x)
    total = len(results)
    out = [f'# {source}: what became of each video', '',
           f"Generated by `scripts/song-catalog/make_entries.py`; view counts are those the pages showed when they were read{f' ({read})' if read else ''}. "
           + (f'{total} videos could be read from the list.' if from_list else f'{total} video{"" if total == 1 else "s"} read.'), '',
           '| What became of it | Videos |', '|---|---:|']
    for key, title, _ in SECTIONS:
        if by.get(key):
            out.append(f'| {title} | {len(by[key])} |')
    out.append('')
    for key, title, note in SECTIONS:
        rows = by.get(key)
        if not rows:
            continue
        out += [f'## {title} ({len(rows)})', '']
        if note:
            out += [note, '']
        last = 'Record' if key in ('record', 'already-in-catalog') else 'Why'
        out += [f'| # | Video | Views | {last} |', '|---:|---|---:|---|']
        for x in sorted(rows, key=lambda x: x['n']):
            title_ = (x['title'] or '').replace('|', '/')
            tail = x.get('record') or x.get('why') or ''
            if key == 'record' and x.get('texts'):
                tail += ' → ' + ', '.join(x['texts'])
            out.append(f"| {x['n']} | [{title_}]({x['url']}) | {x['views']:,} | {tail.replace('|', '/')} |")
        out.append('')
    open(path, 'w').write('\n'.join(out))


if __name__ == '__main__':
    args = sys.argv[1:]
    source = "the owner's YouTube playlist"
    md_path = None
    list_url = None
    list_read = None
    found_ref = None
    for name in ('--list', '--md', '--list-url', '--list-read', '--found-ref'):
        if name in args:
            i = args.index(name)
            if name == '--list':
                source = args[i + 1]
            elif name == '--list-url':
                list_url = args[i + 1]
            elif name == '--found-ref':
                found_ref = args[i + 1]
            elif name == '--list-read':
                list_read = args[i + 1]
            else:
                md_path = args[i + 1]
            del args[i:i + 2]
    cand = json.load(open(args[0]))
    dec = json.load(open(args[1])) if os.path.exists(args[1]) else {}
    have = existing_ids(os.path.basename(args[2]).replace('.json', ''))
    entries, results, used = [], [], collections.Counter()
    for r in cand['rows']:
        d = dec.get(r['id'])
        res = {'n': r['n'], 'id': r['id'], 'title': r['title'], 'views': r['views'], 'bucket': r['bucket'], 'url': r['url']}
        if r['id'] in have:
            res.update(outcome='already-in-catalog', record=have[r['id']])
        elif d and d.get('skip'):
            res.update(outcome=d.get('kind', 'unmatched'), why=d['skip'])
        elif d and d.get('texts') is None and r['bucket'] != 'A':
            res.update(outcome='undecided')
        elif not d and r['bucket'] != 'A':
            res.update(outcome='undecided')
        else:
            d = d or {}
            top = r['lyrics'][0] if r['lyrics'] else None
            texts = d.get('texts') or [[top['key'].split(':')[0], top['key'].split(':', 1)[1], top.get('paras')]]
            artist, title = split_title(clean_title(r['title']), r['author'])
            e = {'title': title, 'artist': artist, 'lang': texts[0][0]}
            e.update({k: d[k] for k in PASS if k in d})
            base = d.get('id') or f"{slug(e['artist'], 3)}-{slug(e['title'], 6)}".strip('-')
            if not re.fullmatch(r'[a-z0-9]+(-[a-z0-9]+)*', base or ''):   # a title in another script leaves nothing to slug
                base = f"{slug(e['artist'], 3) or 'playlist'}-position-{r['n']}"
            if used[base] and not d.get('id'):          # the same artist and title start: a longer title tells them apart
                longer = f"{slug(e['artist'], 3)}-{slug(e['title'], 12)}".strip('-')
                if longer != base and not used[longer]:
                    base = longer
            used[base] += 1
            if d.get('sung'):
                code, name = d['sung']
                matched = [f'{a}:{b}' for a, b, _ in texts]
                texts = [[code, b, c] for _, b, c in texts]
                e['lang'] = code
                e['flags'] = sorted(set(e.get('flags', [])) | {'text-not-held'})
                e['force_not_verified'] = True
                e.setdefault('confidence', 'high')
                e.setdefault('why_not', f'Sung in {name}; the page prints the {name} words and an English translation, but no official {name} text is held yet.')
                e['evidence_extra'] = e.get('evidence_extra', []) + [{'kind': 'quoted-text', 'url': r['url'], 'shows':
                    f"The page prints an English translation of the words; it matches the English text of {', '.join(matched)}, so the passage is certain. "
                    f"The {name} words on the page are not from an official source and are not checked."}]
            e = {'id': base if used[base] == 1 else f'{base}-{used[base]}', **e, 'links': [['youtube', r['url']]], 'texts': texts,
                 'origin': f"{source}, position {r['n']}",
                 'foundIn': [{'url': list_url, 'at': f"position {r['n']}", 'read': list_read} if list_url
                             else {'ref': found_ref, **({'read': list_read} if list_read else {})} if found_ref
                             else {'unknown': True, 'ref': source}]}
            entries.append(e)
            res.update(outcome='record', record=e['id'], texts=[f'{a}:{b}' for a, b, _ in texts])
        results.append(res)
    json.dump(entries, open(args[2], 'w'), ensure_ascii=False, indent=1)
    json.dump(results, open(args[2].replace('.json', '') + '.results.json', 'w'), ensure_ascii=False, indent=1)
    c = collections.Counter(x['outcome'] for x in results)
    print(len(entries), 'entries written;', dict(c))
    if md_path:
        write_sheet(md_path, results, cand, source, bool(list_url), list_read)
