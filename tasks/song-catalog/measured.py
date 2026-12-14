"""What a recording measured from its audio adds to the catalog: the store, the rules and the merge (standard library only).

The music analyzer (tasks/music-analyzer) listens to audio the owner supplies and writes what it measured to
src/data/song-catalog/measurements.json, one entry per recording (the SHA-256 of the file, never the file). This module turns
that store into the sound fields of the records, with the rules of src/data/song-catalog/measurement-rules.json. build.py
calls it too, so that rebuilding a batch keeps what was measured.

A field a measurement touched says so. basis "measured": every value rests on a measurement. `measured` lists those
measurements (tool, version, model, date, sha256, the record's own source url, a confidence per word); `suggested` lists what
was measured but not adopted, with the reason; `was` keeps the field as it was before, so that applying again starts from it.
The rules, in one place:
  stated is never overwritten. A measurement that differs from a stated field is kept as a suggestion and reported, both values.
  inferred and unknown give way to a measured word only at or above the minimum confidence of the field; below it (down to
  `suggestFrom`) the word is a suggestion.
  every stored word is a word of vocabulary.json; a model label with no word is never stored (the analyzer's report lists it).
  applying twice gives the same as applying once; a rebuilt record with nothing measured is exactly what it was.

  python3 tasks/song-catalog/measured.py            apply the stored measurements to recordings/*.json (no audio needed)
  python3 tasks/song-catalog/measured.py --dry-run  say what would change"""
import copy, json, os, sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
sys.path.insert(0, HERE)
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
FIELDS = ('genres', 'voices', 'instruments', 'tempo', 'mood')
WORD_FIELDS = ('genres', 'instruments', 'mood')
STORE_ABOUT = ('What was measured from the audio of each recording (tasks/music-analyzer): the SHA-256 of the file that was '
               'listened to (the audio itself is never kept), the record\'s own page, and the measurements. When `analyzer.py fetch` '
               'saved the audio, `fetched` says where from (a YouTube address), on which day and with which tool. Only labels that map '
               'to a word of vocabulary.json are kept. The sound fields of recordings/*.json are made from this by '
               'tasks/song-catalog/measured.py with measurement-rules.json; run it again after changing the rules.')
KEEP_LABELS_FROM = 0.05      # a mapped label below this activation is noise and is not kept


# ---------- files ----------
def load_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def load_vocab(catalog=CATALOG):
    return load_json(os.path.join(catalog, 'vocabulary.json'))


def load_rules(catalog=CATALOG):
    return load_json(os.path.join(catalog, 'measurement-rules.json'))


def load_store(catalog=CATALOG):
    p = os.path.join(catalog, 'measurements.json')
    if not os.path.exists(p):
        return {'about': STORE_ABOUT, 'records': {}}
    s = load_json(p)
    s.setdefault('records', {})
    return s


def dump_store(store):
    """One recording per line, in the order of its id, so that a diff shows which recordings changed."""
    j = lambda x: json.dumps(x, ensure_ascii=False)
    recs = store.get('records', {})
    out = ['{', f'  "about": {j(store.get("about", STORE_ABOUT))},', '  "records": {']
    ids = sorted(recs)
    for i, k in enumerate(ids):
        out.append(f'    {j(k)}: {j(recs[k])}' + (',' if i < len(ids) - 1 else ''))
    out += ['  }', '}']
    return '\n'.join(out) + '\n'


def write_text_atomic(path, text):
    tmp = path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        f.write(text)
    os.replace(tmp, path)


# ---------- labels, words, classes ----------
def label_word(label, table):
    """(word, decided): the word of vocabulary.json a model label stands for. An exact entry (any capitals) wins over its group
    ("Rock---*"). decided is False when the table says nothing about the label (the report lists it); a null entry is a decision
    that the label has no word."""
    low = {k.lower(): v for k, v in table.items()}
    l = str(label).strip().lower()
    if l in low:
        return low[l], True
    if '---' in l:
        g = l.split('---', 1)[0] + '---*'
        if g in low:
            return low[g], True
    return None, False


def map_labels(field, labels, rules):
    """labels {model label: activation} -> (words {word: confidence}, kept {label: activation}, unmapped {label: activation}).
    The confidence of a word is the highest activation among the labels that stand for it. Only `kept` is stored."""
    table = rules['labelMap'][field]
    words, kept, unmapped = {}, {}, {}
    for label, p in labels.items():
        w, decided = label_word(label, table)
        if w is not None:
            words[w] = max(words.get(w, 0.0), p)
            if p >= KEEP_LABELS_FROM:
                kept[label] = round(p, 4)
        elif not decided:
            unmapped[label] = p
    return words, kept, unmapped


def tempo_class(bpm, rules):
    c = rules['tempoClasses']
    return 'slow' if bpm < c['slowBelow'] else 'fast' if bpm >= c['fastFrom'] else 'medium'


def _order(field, vocab):
    return vocab['voices']['ensemble'] + vocab['voices']['voice'] if field == 'voices' else vocab[field]


def _sorted(values, field, vocab):
    o = _order(field, vocab)
    return sorted(set(values), key=o.index)


# ---------- from the store to candidates ----------
def derive(entry, rules):
    """The measured words of a store entry: {field: [candidate]}. A candidate is
    {tool, version, model?, date, words: {word: confidence}} (tempo: {…, bpm, confidence, value}); every word is in vocabulary.json
    because the label map only has such words (the checker tests this)."""
    out = {f: [] for f in FIELDS}
    t = entry.get('tempo')
    if t and t.get('bpm') is not None and t.get('confidence') is not None:
        bpm = round(float(t['bpm']), 1)                 # the class is taken from the number that is written down
        out['tempo'].append({'tool': t['tool'], 'version': t['version'], 'model': t.get('model'), 'date': t['date'],
                             'bpm': bpm, 'confidence': float(t['confidence']), 'value': tempo_class(bpm, rules)})
    e = entry.get('essentia')
    if e:
        base = {'tool': 'essentia', 'version': e['version'], 'date': e['date']}
        for field, key in (('genres', 'genres'), ('instruments', 'instruments'), ('mood', 'mood')):
            m = (e.get('models') or {}).get(key)
            if m:
                words, _, _ = map_labels(field, m.get('labels') or {}, rules)
                if words:
                    out[field].append({**base, 'model': m.get('model'), 'words': words})
        models = e.get('models') or {}
        voice, gender = models.get('voice'), models.get('gender')
        p_instr = None
        if voice:
            words, _, _ = map_labels('voices', voice.get('labels') or {}, rules)
            if 'instrumental' in words:
                p_instr = words['instrumental']
                out['voices'].append({**base, 'model': voice.get('model'), 'words': {'instrumental': p_instr}})
        # who sings is only asked of a recording the voice model hears as sung (the gender model is trained on singing)
        if gender and p_instr is not None and p_instr < 0.5:
            words, _, _ = map_labels('voices', gender.get('labels') or {}, rules)
            words = {w: p for w, p in words.items() if w in ('male', 'female')}
            if words:
                out['voices'].append({**base, 'model': gender.get('model'), 'words': words})
    return out


# ---------- the merge ----------
def undo(field):
    """The field as it was before any measurement was applied to it."""
    if field is None:
        return None
    if 'was' in field:
        return copy.deepcopy(field['was'])
    return {k: copy.deepcopy(v) for k, v in field.items() if k not in ('measured', 'suggested')}


def _entry(c, words, ctx, why=None):
    e = {'tool': c['tool'], 'version': c['version']}
    if c.get('model'):
        e['model'] = c['model']
    e.update({'date': c['date'], 'sha256': ctx['sha256'], 'url': ctx['url']})
    e['confidences'] = {w: round(p, 3) for w, p in sorted(words.items(), key=lambda kv: (-kv[1], kv[0]))}
    if why:
        e['why'] = why
    return e


def _tempo_entry(c, ctx, why=None):
    e = {'tool': c['tool'], 'version': c['version']}
    if c.get('model'):
        e['model'] = c['model']
    e.update({'date': c['date'], 'sha256': ctx['sha256'], 'url': ctx['url'], 'bpm': round(c['bpm'], 1),
              'confidence': round(c['confidence'], 3), 'value': c['value']})
    if why:
        e['why'] = why
    return e


def _shows(entries):
    parts = []
    for e in entries:
        who = f"{e['tool']} {e['version']}" + (f", {e['model']}" if e.get('model') else '')
        what = (f"{e['bpm']:g} BPM, confidence {e['confidence']:.2f}" if 'bpm' in e
                else ', '.join(f'{w} {p:.2f}' for w, p in e['confidences'].items()))
        parts.append(f"{what} ({who}, {e['date']})")
    return 'measured from the audio, not read from a page: ' + '; '.join(parts)


def _note(ctx, field, kind, text):
    return {'id': ctx['id'], 'field': field, 'kind': kind, 'text': text}


def _finish(base, values, measured, suggested, ctx, field, vocab):
    """The field after the merge: base unchanged when nothing was adopted; else the adopted words with their measurements."""
    out = copy.deepcopy(base)
    if measured:
        keep = [w for w in (base.get('values') or []) if base['basis'] != 'unknown']
        allv = _sorted(list(keep) + values, field, vocab)
        all_measured = not keep
        out['values'] = allv
        out['basis'] = 'measured' if all_measured else base['basis']
        shows = _shows(measured)
        if all_measured:
            out['url'] = ctx['url']
            out['shows'] = shows
        else:
            out['shows'] = (base.get('shows') or '') + '; plus ' + shows
        out['measured'] = measured
    if suggested:
        out['suggested'] = suggested
    if measured:
        out['was'] = copy.deepcopy(base)
    return out


def _merge_words(field, base, cands, rules, vocab, ctx):
    thr, floor = rules['minConfidence'][field], rules['suggestFrom']
    stated = base['basis'] == 'stated'
    have = set(base.get('values') or [])
    adopted, adopted_words, suggested, notes = [], [], [], []
    for c in cands:
        take, sug, why_sug = {}, {}, None
        for w, p in c['words'].items():
            if p >= thr:
                if stated:
                    if w in have:
                        notes.append(_note(ctx, field, 'agrees', f'{w} {p:.2f} agrees with the stated {field}'))
                    else:
                        sug[w] = p
                        why_sug = 'the audio also sounds like this; the stated value is kept'
                elif w in have:
                    pass
                else:
                    take[w] = p
            elif p >= floor and not stated:
                sug[w] = p
                why_sug = why_sug or f'below the minimum confidence {thr:g}'
        if take:
            adopted.append(_entry(c, take, ctx))
            adopted_words += list(take)
            notes.append(_note(ctx, field, 'adopted', ', '.join(f'{w} {p:.2f}' for w, p in take.items()) + f' ({c["tool"]})'))
        if sug:
            hi = {w: p for w, p in sug.items() if p >= thr}
            lo = {w: p for w, p in sug.items() if p < thr}
            if hi:
                suggested.append(_entry(c, hi, ctx, 'differs from the stated value, which is kept'))
                stated_txt = ', '.join(sorted(have)) or 'nothing'
                confident = {w for w, p in c['words'].items() if p >= thr}
                notes.append(_note(ctx, field, 'suggested' if have & confident else 'disagrees',
                                   f'stated {stated_txt}; measured ' + ', '.join(f'{w} {p:.2f}' for w, p in hi.items()) + f' ({c["tool"]})'))
            if lo:
                suggested.append(_entry(c, lo, ctx, why_sug))
                notes.append(_note(ctx, field, 'suggested', ', '.join(f'{w} {p:.2f}' for w, p in lo.items()) + f' (below {thr:g}, kept as a suggestion)'))
    return _finish(base, adopted_words, adopted, suggested, ctx, field, vocab), notes


def _merge_voices(base, cands, rules, vocab, ctx):
    thr = rules['minConfidence']['voices']
    floor = max(rules['suggestFrom'], 0.5)      # two-class heads: the other class is not a suggestion
    ens_words, voice_words = vocab['voices']['ensemble'], vocab['voices']['voice']
    values = list(base.get('values') or [])
    stated = base['basis'] == 'stated'
    ens = [w for w in values if w in ens_words]
    vox = [w for w in values if w in voice_words]
    p_instr = None
    gender = {}
    c_instr = c_gender = None
    for c in cands:
        if 'instrumental' in c['words']:
            p_instr, c_instr = c['words']['instrumental'], c
        else:
            gender, c_gender = c['words'], c
    adopted, suggested, notes = [], [], []
    new_ens, new_vox, adopted_words = list(ens), list(vox), []

    def suggest(c, words, why):
        suggested.append(_entry(c, words, ctx, why))

    if c_instr is not None:
        p_voice = 1.0 - p_instr
        if p_instr >= thr:
            if 'instrumental' in ens:
                notes.append(_note(ctx, 'voices', 'agrees', f'instrumental {p_instr:.2f} agrees with the stated voices'))
            elif stated or vox:
                suggest(c_instr, {'instrumental': p_instr}, 'differs from the stated voices, which are kept')
                notes.append(_note(ctx, 'voices', 'disagrees', f'stated {", ".join(values) or "nothing"}; measured instrumental {p_instr:.2f} ({c_instr["tool"]})'))
            else:
                new_ens, new_vox = ['instrumental'], []
                adopted.append(_entry(c_instr, {'instrumental': p_instr}, ctx))
                adopted_words.append('instrumental')
                notes.append(_note(ctx, 'voices', 'adopted', f'instrumental {p_instr:.2f} ({c_instr["tool"]})'))
        elif p_voice >= thr and 'instrumental' in ens and stated:
            notes.append(_note(ctx, 'voices', 'disagrees', f'stated instrumental; the audio sounds sung (instrumental {p_instr:.2f}, {c_instr["tool"]})'))
        elif floor <= p_instr < thr:
            suggest(c_instr, {'instrumental': p_instr}, f'below the minimum confidence {thr:g}')
            notes.append(_note(ctx, 'voices', 'suggested', f'instrumental {p_instr:.2f} (below {thr:g}, kept as a suggestion)'))
    if c_gender is not None and 'instrumental' not in new_ens:
        hi = {w: p for w, p in gender.items() if p >= thr}
        lo = {w: p for w, p in gender.items() if floor <= p < thr}
        have_g = [w for w in vox if w in ('male', 'female', 'mixed')]
        if hi:
            w, p = max(hi.items(), key=lambda kv: kv[1])
            if have_g == [w]:
                notes.append(_note(ctx, 'voices', 'agrees', f'{w} {p:.2f} agrees with the stated voices'))
            elif have_g:
                suggest(c_gender, {w: p}, 'differs from the stated voices, which are kept')
                notes.append(_note(ctx, 'voices', 'disagrees', f'stated {have_g[0]}; measured {w} {p:.2f} ({c_gender["tool"]})'))
            elif stated:
                suggest(c_gender, {w: p}, 'the audio also sounds like this; the stated value is kept')
                notes.append(_note(ctx, 'voices', 'suggested', f'{w} {p:.2f}, the voices are stated without it'))
            else:
                new_vox.append(w)
                adopted.append(_entry(c_gender, {w: p}, ctx))
                adopted_words.append(w)
                notes.append(_note(ctx, 'voices', 'adopted', f'{w} {p:.2f} ({c_gender["tool"]})'))
        elif lo and not have_g:
            suggest(c_gender, lo, f'below the minimum confidence {thr:g}')
            notes.append(_note(ctx, 'voices', 'suggested', ', '.join(f'{w} {p:.2f}' for w, p in lo.items()) + f' (below {thr:g}, kept as a suggestion)'))
    if not adopted:
        return _finish(base, [], [], suggested, ctx, 'voices', vocab), notes
    # a measured "instrumental" replaces an inferred ensemble word; a measured gender is added to what is there
    out = copy.deepcopy(base)
    final = _sorted(new_ens + new_vox, 'voices', vocab)
    non_measured = [w for w in final if w not in adopted_words]
    out['values'] = final
    out['basis'] = 'measured' if not non_measured else base['basis']
    shows = _shows(adopted)
    if not non_measured:
        out['url'], out['shows'] = ctx['url'], shows
    else:
        out['shows'] = (base.get('shows') or '') + '; plus ' + shows
    out['measured'] = adopted
    if suggested:
        out['suggested'] = suggested
    out['was'] = copy.deepcopy(base)
    return out, notes


def _merge_tempo(base, cands, rules, vocab, ctx):
    thr, floor = rules['minConfidence']['tempo'], rules['suggestFrom']
    tol = rules['tempoAgreement']
    notes = []
    if not cands:
        return copy.deepcopy(base), notes
    c = cands[0]
    c_txt = f'{c["bpm"]:.1f} BPM ({c["value"]}), confidence {c["confidence"]:.2f}'
    if base['basis'] == 'stated':
        out = copy.deepcopy(base)
        if c['confidence'] >= thr:
            differs = base.get('value') and base['value'] != c['value']
            bpm_differs = base.get('bpm') and abs(c['bpm'] - base['bpm']) / base['bpm'] > tol
            if differs or bpm_differs:
                out['suggested'] = [_tempo_entry(c, ctx, 'differs from the stated tempo, which is kept')]
                stated_txt = ' '.join(x for x in (base.get('value'), f"{base['bpm']} BPM" if base.get('bpm') else None) if x)
                notes.append(_note(ctx, 'tempo', 'disagrees', f'stated {stated_txt}; measured {c_txt}'))
            else:
                notes.append(_note(ctx, 'tempo', 'agrees', f'{c_txt} agrees with the stated tempo'))
        return out, notes
    if c['confidence'] >= thr:
        entry = _tempo_entry(c, ctx)
        out = {'value': c['value'], 'bpm': int(round(c['bpm'])), 'basis': 'measured', 'url': ctx['url'], 'shows': _shows([entry]),
               'measured': [entry], 'was': copy.deepcopy(base)}
        notes.append(_note(ctx, 'tempo', 'adopted', c_txt))
        return out, notes
    out = copy.deepcopy(base)
    if c['confidence'] >= floor:
        out['suggested'] = [_tempo_entry(c, ctx, f'below the minimum confidence {thr:g}')]
        notes.append(_note(ctx, 'tempo', 'suggested', f'{c_txt} (below {thr:g}, kept as a suggestion)'))
    return out, notes


def merge_field(field, base, cands, rules, vocab, ctx):
    """(new field or None, notes). `base` is the field before any measurement (None when the record has none)."""
    b = base if base is not None else ({'basis': 'unknown'} if field == 'tempo' else {'values': [], 'basis': 'unknown'})
    if field == 'tempo':
        new, notes = _merge_tempo(b, cands, rules, vocab, ctx)
    elif field == 'voices':
        new, notes = _merge_voices(b, cands, rules, vocab, ctx)
    else:
        new, notes = _merge_words(field, b, cands, rules, vocab, ctx)
    if base is None and new == b:
        return None, notes
    return new, notes


def apply_to_record(rec, entry, rules, vocab):
    """Make the sound fields of `rec` what its store `entry` says, starting from the fields as they were before any measurement.
    Returns the notes (adopted, suggested, disagrees, agrees). The record's own page gains the use "sound"."""
    from provenance import add_source
    ctx = {'id': rec['id'], 'url': entry['url'], 'sha256': entry['sha256']}
    cands = derive(entry, rules)
    notes, touched = [], False
    for f in FIELDS:
        base = undo(rec.get(f))
        new, n = merge_field(f, base, cands[f], rules, vocab, ctx)
        notes += n
        if new is None:
            rec.pop(f, None)
        else:
            rec[f] = new
            touched = touched or bool(new.get('measured') or new.get('suggested'))
    if touched:
        add_source(rec.setdefault('sources', []), 'sound', url=entry['url'], read=entry.get('measuredOn'))
    return notes


_CACHE = {}


def apply_store(rec, catalog=CATALOG):
    """For build.py: apply what is stored for rec['id'] (nothing when the recording was never measured)."""
    if catalog not in _CACHE:
        _CACHE[catalog] = (load_store(catalog), load_rules(catalog), load_vocab(catalog))
    store, rules, vocab = _CACHE[catalog]
    entry = store['records'].get(rec['id'])
    return apply_to_record(rec, entry, rules, vocab) if entry else []


# ---------- all records ----------
def recordings_files(catalog=CATALOG):
    d = os.path.join(catalog, 'recordings')
    return [os.path.join(d, f) for f in sorted(os.listdir(d)) if f.endswith('.json')]


def apply_all(catalog=CATALOG, dry_run=False):
    """Apply the whole store to recordings/*.json. Returns (files that changed, notes, ids the store has that no record has)."""
    from catalog_lib import dump_records
    store, rules, vocab = load_store(catalog), load_rules(catalog), load_vocab(catalog)
    left = set(store['records'])
    changed, notes = [], []
    for path in recordings_files(catalog):
        with open(path, encoding='utf-8') as f:
            old = f.read()
        recs = json.loads(old)
        for r in recs:
            e = store['records'].get(r['id'])
            if e:
                left.discard(r['id'])
                notes += apply_to_record(r, e, rules, vocab)
        new = dump_records(recs)
        if new != old:
            changed.append(path)
            if not dry_run:
                write_text_atomic(path, new)
    return changed, notes, sorted(left)


if __name__ == '__main__':
    dry = '--dry-run' in sys.argv
    files, notes, orphans = apply_all(dry_run=dry)
    for n in notes:
        if n['kind'] != 'agrees':
            print(f"{n['id']:44} {n['field']:11} {n['kind']:10} {n['text']}")
    print(f"\n{len(files)} file(s) {'would change' if dry else 'changed'}: {', '.join(os.path.basename(p) for p in files) or 'none'}")
    if orphans:
        print('in the store but in no recordings file:', ', '.join(orphans))
