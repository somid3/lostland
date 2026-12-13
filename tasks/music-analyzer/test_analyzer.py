"""Tests of the music analyzer and of the measured basis of the catalog.   python3 -I tasks/music-analyzer/test_analyzer.py

Everything runs without audio models. Tests that need a tool skip when it is missing, and say so: numpy (the audio arithmetic),
ffmpeg and ffprobe (decoding, embedded tags), node (the checker), and librosa (the tempo tests on generated click tracks)."""
import contextlib, copy, csv, importlib.util, io, json, os, shutil, subprocess, sys, tempfile, time, unittest, wave

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tasks', 'song-catalog'))
import analyzer, matching, measured  # noqa: E402
from catalog_lib import dump_records  # noqa: E402

HAVE = {m: importlib.util.find_spec(m) is not None for m in ('numpy', 'librosa')}
HAVE['ffmpeg'] = bool(shutil.which('ffmpeg')) and bool(shutil.which('ffprobe'))
HAVE['node'] = bool(shutil.which('node'))
if HAVE['numpy']:
    import numpy as np
    import measure_librosa as ML

RULES, VOCAB = measured.load_rules(), measured.load_vocab()
SHA, SHA2 = 'a' * 64, 'b' * 64
URL = 'https://www.youtube.com/watch?v=abcdefghijk'
TODAY = '2026-12-14'


# ---------- small builders ----------
def rec(**over):
    r = {'id': 'test-song', 'title': 'Test Song', 'artist': 'Test Artist', 'lang': 'en', 'links': [{'platform': 'youtube', 'url': URL}],
         'popularity': None, 'genres': {'values': [], 'basis': 'unknown'}, 'voices': {'values': [], 'basis': 'unknown'},
         'instruments': {'values': [], 'basis': 'unknown'}, 'tempo': {'basis': 'unknown'},
         'sources': [{'for': ['found-in', 'recording'], 'url': URL, 'read': '2026-12-12'}]}
    r.update(over)
    return r


def stated(values, where='tag: "x"'):
    return {'values': values, 'basis': 'stated', 'url': URL, 'shows': where}


def entry(**blocks):
    return {'sha256': SHA, 'measuredOn': TODAY, 'url': URL, **blocks}


def tempo_block(bpm, conf):
    return {'tool': 'librosa', 'version': '0.10.2.post1', 'model': 'beat_track', 'date': TODAY, 'bpm': bpm, 'confidence': conf}


def ess(**models):
    return {'version': '2.1b6.dev1389', 'date': TODAY, 'models': models}


def genres(labels):
    return {'model': 'genre_discogs400-discogs-effnet-1', 'labels': labels}


def read_json(path):
    with open(path, encoding='utf-8') as f:
        return json.load(f)


def write_json(path, data):
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(data, f)


def apply(r, e):
    notes = measured.apply_to_record(r, e, RULES, VOCAB)
    return notes


def kinds(notes, field=None):
    return [n['kind'] for n in notes if field in (None, n['field'])]


# ---------- the rules ----------
class Rules(unittest.TestCase):
    def test_every_word_a_label_maps_to_is_a_word_of_the_vocabulary(self):
        for field, table in RULES['labelMap'].items():
            words = VOCAB['voices']['ensemble'] + VOCAB['voices']['voice'] if field == 'voices' else VOCAB[field]
            for label, word in table.items():
                self.assertTrue(word is None or word in words, f'{field}: {label} -> {word}')

    def test_a_label_with_no_word_is_reported_and_never_stored(self):
        words, kept, unmapped = measured.map_labels('genres', {'Folk, World, & Country---Folk': 0.6, 'Non-Music---Religious': 0.5, 'Brass & Military---Marches': 0.4}, RULES)
        self.assertEqual(words, {'folk': 0.6})
        self.assertEqual(set(kept), {'Folk, World, & Country---Folk'})
        self.assertEqual(set(unmapped), {'Non-Music---Religious', 'Brass & Military---Marches'})

    def test_an_exact_label_beats_its_group_and_null_means_no_word(self):
        table = {'Rock---*': 'rock', 'Rock---Folk Rock': 'folk', 'Rock---Acoustic': None}
        self.assertEqual(measured.label_word('rock---folk rock', table), ('folk', True))
        self.assertEqual(measured.label_word('Rock---Punk', table), ('rock', True))
        self.assertEqual(measured.label_word('Rock---Acoustic', table), (None, True))      # decided: not reported
        self.assertEqual(measured.label_word('Jazz---Bop', table), (None, False))          # undecided: reported

    def test_the_confidence_of_a_word_is_the_highest_activation_among_its_labels(self):
        words, kept, _ = measured.map_labels('genres', {'Folk, World, & Country---Folk': 0.3, 'Rock---Folk Rock': 0.7}, RULES)
        self.assertEqual(words, {'folk': 0.7})
        self.assertEqual(len(kept), 2)

    def test_tempo_classes_by_the_thresholds_written_down(self):
        c = RULES['tempoClasses']
        self.assertEqual((c['slowBelow'], c['fastFrom']), (76, 120))
        for bpm, cls in ((40, 'slow'), (75.9, 'slow'), (76, 'medium'), (119.9, 'medium'), (120, 'fast'), (200, 'fast')):
            self.assertEqual(measured.tempo_class(bpm, RULES), cls)

    def test_every_field_has_a_minimum_confidence_and_suggestions_start_lower(self):
        for f in measured.FIELDS:
            self.assertGreater(RULES['minConfidence'][f], RULES['suggestFrom'])


# ---------- the merge ----------
class Merge(unittest.TestCase):
    def test_a_high_confidence_word_fills_an_unknown_field_and_keeps_its_provenance(self):
        r = rec()
        notes = apply(r, entry(essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.62}))))
        g = r['genres']
        self.assertEqual((g['values'], g['basis'], g['url']), (['folk'], 'measured', URL))
        m = g['measured'][0]
        self.assertEqual((m['tool'], m['version'], m['model'], m['date'], m['sha256'], m['url']),
                         ('essentia', '2.1b6.dev1389', 'genre_discogs400-discogs-effnet-1', TODAY, SHA, URL))
        self.assertEqual(m['confidences'], {'folk': 0.62})
        self.assertEqual(g['was'], {'values': [], 'basis': 'unknown'})
        self.assertIn('measured from the audio', g['shows'])
        self.assertEqual(kinds(notes, 'genres'), ['adopted'])
        self.assertIn('sound', r['sources'][0]['for'])                       # the record's own page is a source of the sound
        self.assertEqual(len(r['sources']), 1)                               # ... on its existing line

    def test_below_the_minimum_a_word_is_only_a_suggestion_and_below_the_floor_nothing(self):
        r = rec()
        apply(r, entry(essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.3, 'Jazz---Bop': 0.1}))))
        g = r['genres']
        self.assertEqual((g['values'], g['basis']), ([], 'unknown'))
        self.assertEqual(g['suggested'][0]['confidences'], {'folk': 0.3})
        self.assertIn('below the minimum confidence', g['suggested'][0]['why'])
        self.assertNotIn('measured', g)

    def test_a_stated_value_is_never_overwritten_and_both_are_listed(self):
        r = rec(genres=stated(['folk']))
        before = copy.deepcopy(r['genres'])
        notes = apply(r, entry(essentia=ess(genres=genres({'Rock---Punk': 0.9}))))
        g = r['genres']
        self.assertEqual((g['values'], g['basis'], g['url'], g['shows']), (before['values'], 'stated', before['url'], before['shows']))
        self.assertNotIn('measured', g)
        self.assertNotIn('was', g)
        self.assertEqual(g['suggested'][0]['confidences'], {'rock': 0.9})
        n = [x for x in notes if x['kind'] == 'disagrees'][0]
        self.assertIn('folk', n['text'])
        self.assertIn('rock', n['text'])                                      # the stated value and the measured one, both in the report

    def test_a_measurement_that_agrees_with_a_stated_value_changes_nothing(self):
        r = rec(genres=stated(['folk']))
        before = copy.deepcopy(r)
        notes = apply(r, entry(essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.9}))))
        self.assertEqual(r['genres'], before['genres'])
        self.assertEqual(kinds(notes, 'genres'), ['agrees'])

    def test_a_stated_tempo_is_kept_when_the_audio_disagrees(self):
        r = rec(tempo={'value': 'slow', 'basis': 'stated', 'url': URL, 'shows': 'title: "slow"'})
        notes = apply(r, entry(tempo=tempo_block(140.0, 0.9)))
        self.assertEqual((r['tempo']['value'], r['tempo']['basis']), ('slow', 'stated'))
        self.assertNotIn('bpm', r['tempo'])
        self.assertEqual(r['tempo']['suggested'][0]['value'], 'fast')
        self.assertEqual(kinds(notes, 'tempo'), ['disagrees'])

    def test_a_stated_bpm_is_compared_within_the_tolerance(self):
        r = rec(tempo={'value': 'medium', 'bpm': 100, 'basis': 'stated', 'url': URL, 'shows': '100 bpm'})
        self.assertEqual(kinds(apply(r, entry(tempo=tempo_block(103.0, 0.9)))), ['agrees'])
        r = rec(tempo={'value': 'medium', 'bpm': 100, 'basis': 'stated', 'url': URL, 'shows': '100 bpm'})
        self.assertEqual(kinds(apply(r, entry(tempo=tempo_block(115.0, 0.9)))), ['disagrees'])

    def test_a_measured_tempo_replaces_an_inferred_one_above_the_threshold_only(self):
        inferred = {'value': 'slow', 'basis': 'inferred', 'url': URL, 'shows': 'title: "ballad"'}
        r = rec(tempo=copy.deepcopy(inferred))
        apply(r, entry(tempo=tempo_block(130.0, 0.8)))
        t = r['tempo']
        self.assertEqual((t['value'], t['bpm'], t['basis']), ('fast', 130, 'measured'))
        self.assertEqual(t['measured'][0]['bpm'], 130.0)
        self.assertEqual(t['was'], inferred)
        r = rec(tempo=copy.deepcopy(inferred))
        apply(r, entry(tempo=tempo_block(130.0, 0.4)))
        self.assertEqual((r['tempo']['value'], r['tempo']['basis']), ('slow', 'inferred'))
        self.assertEqual(r['tempo']['suggested'][0]['bpm'], 130.0)
        r = rec(tempo=copy.deepcopy(inferred))
        apply(r, entry(tempo=tempo_block(130.0, 0.1)))
        self.assertEqual(r['tempo'], inferred)                                # too weak to be worth a suggestion

    def test_the_bpm_is_a_whole_number_and_the_exact_one_is_kept_in_the_measurement(self):
        r = rec()
        apply(r, entry(tempo=tempo_block(68.43, 0.82)))
        self.assertEqual((r['tempo']['bpm'], r['tempo']['measured'][0]['bpm'], r['tempo']['value']), (68, 68.4, 'slow'))

    def test_who_sings_is_added_to_an_inferred_voice_and_the_inferred_part_stays(self):
        inferred = {'values': ['solo'], 'basis': 'inferred', 'url': URL, 'shows': 'artist field names 1 person'}
        r = rec(voices=copy.deepcopy(inferred))
        apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.04}}, gender={'model': 'g', 'labels': {'male': 0.93, 'female': 0.07}})))
        v = r['voices']
        self.assertEqual((v['values'], v['basis']), (['solo', 'male'], 'inferred'))
        self.assertEqual(v['measured'][0]['confidences'], {'male': 0.93})
        self.assertEqual(v['was'], inferred)

    def test_a_measured_instrumental_replaces_an_inferred_ensemble(self):
        r = rec(voices={'values': ['solo'], 'basis': 'inferred', 'url': URL, 'shows': 'artist field'})
        apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.97}})))
        self.assertEqual((r['voices']['values'], r['voices']['basis']), (['instrumental'], 'measured'))

    def test_a_stated_voice_is_never_replaced_by_instrumental_or_by_the_other_gender(self):
        r = rec(voices=stated(['solo', 'female']))
        notes = apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.97}})))
        self.assertEqual((r['voices']['values'], r['voices']['basis']), (['solo', 'female'], 'stated'))
        self.assertEqual(kinds(notes, 'voices'), ['disagrees'])
        r = rec(voices=stated(['solo', 'female']))
        notes = apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.02}}, gender={'model': 'g', 'labels': {'male': 0.9, 'female': 0.1}})))
        self.assertEqual(r['voices']['values'], ['solo', 'female'])
        self.assertEqual(r['voices']['suggested'][0]['confidences'], {'male': 0.9})
        self.assertEqual(kinds(notes, 'voices'), ['disagrees'])

    def test_gender_is_not_asked_of_a_recording_heard_as_instrumental(self):
        r = rec()
        apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.6}}, gender={'model': 'g', 'labels': {'male': 0.99, 'female': 0.01}})))
        self.assertNotIn('male', json.dumps(r['voices']))

    def test_the_other_class_of_a_two_class_model_is_not_a_suggestion(self):
        r = rec()
        apply(r, entry(essentia=ess(voice={'model': 'v', 'labels': {'instrumental': 0.3}})))
        self.assertEqual(r['voices'], {'values': [], 'basis': 'unknown'})

    def test_applying_twice_is_applying_once_and_undo_gives_the_original_back(self):
        e = entry(tempo=tempo_block(90.0, 0.8), essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.62, 'Pop---Ballad': 0.3}),
                                                           voice={'model': 'v', 'labels': {'instrumental': 0.04}}, gender={'model': 'g', 'labels': {'male': 0.9, 'female': 0.1}}))
        original = rec(voices={'values': ['solo'], 'basis': 'inferred', 'url': URL, 'shows': 'artist'}, instruments=stated(['piano']))
        once = copy.deepcopy(original)
        apply(once, e)
        twice = copy.deepcopy(once)
        apply(twice, e)
        self.assertEqual(json.dumps(once), json.dumps(twice))
        for f in measured.FIELDS:
            if f in original:
                self.assertEqual(json.dumps(measured.undo(once[f])), json.dumps(original[f]))

    def test_a_different_file_replaces_the_earlier_measurement_completely(self):
        r = rec()
        apply(r, entry(tempo=tempo_block(130.0, 0.8)))
        apply(r, entry(sha256=SHA2, tempo=tempo_block(70.0, 0.8)))
        self.assertEqual(r['tempo']['measured'][0]['sha256'], SHA2)
        self.assertEqual((r['tempo']['value'], r['tempo']['bpm']), ('slow', 70))
        self.assertNotIn(SHA, json.dumps(r))

    def test_an_entry_with_nothing_in_it_leaves_the_record_exactly_as_it_was(self):
        r = rec(instruments=stated(['guitar']))
        before = json.dumps(r)
        self.assertEqual(apply(r, entry()), [])
        self.assertEqual(json.dumps(r), before)
        self.assertNotIn('mood', r)                                           # an absent optional field is not added

    def test_every_word_stored_is_in_the_vocabulary_whatever_the_model_says(self):
        labels = {k: 0.9 for table in (RULES['labelMap']['genres'],) for k in table if not k.endswith('*')}
        r = rec()
        apply(r, entry(essentia=ess(genres=genres(labels), instruments={'model': 'i', 'labels': {k: 0.9 for k in RULES['labelMap']['instruments']}},
                                    mood={'model': 'm', 'labels': {'meditative': 0.9, 'happy': 0.9, 'dark': 0.9}})))
        for f in ('genres', 'instruments', 'mood'):
            for w in r[f]['values']:
                self.assertIn(w, VOCAB[f], f)

    def test_a_rebuilt_record_is_what_the_analyzer_would_have_made_of_the_built_one(self):
        # build.py makes the sound fields from the pages and then applies the store; the analyzer applies to what is there
        sys.path.insert(0, os.path.join(ROOT, 'tasks', 'song-catalog'))
        from sound import sound_of
        pages = [{'url': URL, 'title': 'Test Song - Test Artist (piano)', 'platform': 'youtube', 'author': 'Test Artist'}]
        e = entry(tempo=tempo_block(90.0, 0.8), essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.62}),
                                                           voice={'model': 'v', 'labels': {'instrumental': 0.04}}, gender={'model': 'g', 'labels': {'male': 0.9, 'female': 0.1}}))

        def built():
            return rec(**sound_of({'artist': 'Test Artist'}, pages))
        fresh_empty = built()
        self.assertEqual(json.dumps(fresh_empty), json.dumps(built()))         # with nothing measured a rebuild changes nothing
        a = built()
        apply(a, e)                                                            # build.py: base, then the store
        b = built()
        apply(b, e)
        apply(b, e)                                                            # the analyzer, run again on the built record
        self.assertEqual(json.dumps(a), json.dumps(b))
        self.assertIn('piano', a['instruments']['values'])                     # what a page said is still there

    def test_build_py_applies_the_store(self):
        with open(os.path.join(ROOT, 'tasks/song-catalog/build.py'), encoding='utf-8') as f:
            src = f.read()
        self.assertIn('from measured import apply_store', src)
        self.assertIn('apply_store(rec)', src)


# ---------- matching files to records ----------
def small_catalog():
    mk = lambda i, t, a, vid: {'id': i, 'title': t, 'artist': a, 'links': [{'platform': 'youtube', 'url': f'https://www.youtube.com/watch?v={vid}'}]}
    return matching.Catalog([mk('alpha-band-blessed-is-the-spot', 'Blessed Is the Spot', 'Alpha Band', 'AAAAAAAAAAA'),
                             mk('beta-choir-blessed-is-the-spot', 'Blessed Is the Spot', 'Beta Choir', 'BBBBBBBBBBB'),
                             mk('gamma-trio-the-fire-tablet', 'The Fire Tablet', 'Gamma Trio', 'CCCCCCCCCCC'),
                             mk('delta-ali-youssefi-healing-prayer', 'Healing Prayer', 'Ali Youssefi featuring Someone Else', 'DDDDDDDDDDD')])


class Matching(unittest.TestCase):
    def setUp(self):
        self.cat = small_catalog()

    def m(self, name, tags=None):
        return matching.match('/inbox/' + name, self.cat, tags)

    def test_the_file_name_is_the_record_id(self):
        r = self.m('gamma-trio-the-fire-tablet.mp3')
        self.assertEqual((r['status'], r['id'], r['how']), ('matched', 'gamma-trio-the-fire-tablet', 'filename'))

    def test_a_youtube_id_in_the_name_or_an_address_in_the_tags(self):
        r = self.m('Some download [CCCCCCCCCCC].m4a')
        self.assertEqual((r['status'], r['id'], r['how']), ('matched', 'gamma-trio-the-fire-tablet', 'youtube-id'))
        r = self.m('track01.mp3', {'text': 'Fetched from https://www.youtube.com/watch?v=BBBBBBBBBBB today'})
        self.assertEqual((r['status'], r['id'], r['how']), ('matched', 'beta-choir-blessed-is-the-spot', 'tag-url'))

    def test_artist_and_title_in_the_name_or_the_tags(self):
        self.assertEqual(self.m('Gamma Trio - The Fire Tablet (Official Audio).mp3')['id'], 'gamma-trio-the-fire-tablet')
        self.assertEqual(self.m('The Fire Tablet - Gamma Trio.flac')['id'], 'gamma-trio-the-fire-tablet')
        r = self.m('track01.mp3', {'title': 'Blessed Is the Spot', 'artist': 'Beta Choir'})
        self.assertEqual((r['status'], r['id'], r['how']), ('matched', 'beta-choir-blessed-is-the-spot', 'tags'))

    def test_a_shorter_artist_name_inside_the_credited_one_still_matches(self):
        r = self.m('Ali Youssefi - Healing Prayer.wav')
        self.assertEqual((r['status'], r['id']), ('matched', 'delta-ali-youssefi-healing-prayer'))

    def test_a_title_shared_by_two_records_is_never_guessed(self):
        r = self.m('Blessed Is the Spot.mp3')
        self.assertEqual(r['status'], 'uncertain')
        self.assertIsNone(r['id'])
        self.assertEqual({c[0] for c in r['candidates']}, {'alpha-band-blessed-is-the-spot', 'beta-choir-blessed-is-the-spot'})

    def test_an_artist_alone_a_title_alone_or_a_stranger_is_not_a_match(self):
        self.assertNotEqual(self.m('Gamma Trio.mp3')['status'], 'matched')
        r = self.m('The Fire Tablet.mp3')                                      # unique in this catalog, and still any recording of that song
        self.assertEqual((r['status'], r['id'], r['candidates'][0][0]), ('uncertain', None, 'gamma-trio-the-fire-tablet'))
        r = self.m('track01.mp3', {'title': 'The Fire Tablet'})                # a title tag with no artist is the same
        self.assertEqual((r['status'], r['id']), ('uncertain', None))
        r = self.m('something else entirely.mp3')
        self.assertEqual((r['status'], r['candidates']), ('none', []))

    def test_track_numbers_noise_and_separators_do_not_get_in_the_way(self):
        for name in ('01 - Gamma Trio - The Fire Tablet.mp3', '01. The Fire Tablet - Gamma Trio.mp3', 'Gamma Trio – The Fire Tablet [Official Audio].m4a',
                     'Gamma_Trio_-_The_Fire_Tablet.wav', 'Gamma Trio The Fire Tablet.mp3', 'gamma trio - the fire tablet (lyrics).flac'):
            r = self.m(name)
            self.assertEqual((r['status'], r['id']), ('matched', 'gamma-trio-the-fire-tablet'), name)

    def test_artist_and_title_written_into_the_title_tag(self):
        r = self.m('track01.mp3', {'title': 'Gamma Trio - The Fire Tablet'})
        self.assertEqual((r['status'], r['id']), ('matched', 'gamma-trio-the-fire-tablet'))

    def test_the_right_title_by_another_artist_is_not_a_match(self):
        r = self.m('Some Other Singer - The Fire Tablet.mp3')
        self.assertNotEqual(r['status'], 'matched')

    def test_a_video_id_that_two_records_share_is_uncertain(self):
        cat = matching.Catalog([{'id': 'a-one', 'title': 'One', 'artist': 'A', 'links': [{'platform': 'youtube', 'url': 'https://youtu.be/ZZZZZZZZZZZ'}]},
                                {'id': 'b-two', 'title': 'Two', 'artist': 'B', 'links': [{'platform': 'youtube', 'url': 'https://www.youtube.com/watch?v=ZZZZZZZZZZZ'}]}])
        self.assertEqual(matching.match('/x/clip [ZZZZZZZZZZZ].mp3', cat)['status'], 'uncertain')

    def test_the_page_of_a_file_is_the_link_whose_video_id_is_in_its_name(self):
        cat = matching.Catalog([{'id': 'a-one', 'title': 'One', 'artist': 'A', 'links': [{'platform': 'soundcloud', 'url': 'https://soundcloud.com/a/one'},
                                                                                         {'platform': 'youtube', 'url': 'https://www.youtube.com/watch?v=ZZZZZZZZZZZ'}]}])
        self.assertEqual(cat.own_url('a-one', ''), 'https://soundcloud.com/a/one')
        self.assertEqual(cat.own_url('a-one', 'a-one [ZZZZZZZZZZZ]'), 'https://www.youtube.com/watch?v=ZZZZZZZZZZZ')

    def test_the_whole_real_catalog_is_matched_to_itself_and_never_to_another_record(self):
        cat = matching.Catalog.load(CATALOG)
        self.assertGreater(len(cat.records), 100)
        wrong = []
        for rid, r in cat.records.items():
            self.assertEqual(matching.match(f'/x/{rid}.mp3', cat)['id'], rid)
            v = matching.youtube_id(r['links'][0]['url'])
            if v:
                self.assertEqual(matching.match(f'/x/clip [{v}].mp3', cat)['id'], rid)
            for name in (f"{r['artist']} - {r['title']}.mp3", f"{r['title']} - {r['artist']}.m4a", f"{r['title']}.mp3", f"{r['artist']}.mp3"):
                got = matching.match('/x/' + name.replace('/', ' '), cat)
                if got['status'] == 'matched' and got['id'] != rid:
                    wrong.append((name, got['id']))
        self.assertEqual(wrong, [], 'a file was matched to a record it is not')

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg and ffprobe')
    def test_embedded_tags_are_read_with_ffprobe(self):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, 'track01.mp3')
            subprocess.run(['ffmpeg', '-v', 'error', '-f', 'lavfi', '-i', 'sine=frequency=440:duration=1', '-metadata', 'title=The Fire Tablet',
                            '-metadata', 'artist=Gamma Trio', '-metadata', 'comment=https://www.youtube.com/watch?v=CCCCCCCCCCC', p], check=True)
            t = matching.read_tags(p)
            self.assertEqual((t['title'], t['artist']), ('The Fire Tablet', 'Gamma Trio'))
            self.assertIn('CCCCCCCCCCC', t['text'])
            r = matching.match(p, self.cat, t)
            self.assertEqual((r['status'], r['id']), ('matched', 'gamma-trio-the-fire-tablet'))


# ---------- a whole run, with measurers that do not listen ----------
def make_catalog_dir(d):
    """A small catalog in d: three recordings, the real vocabulary and rules."""
    os.makedirs(os.path.join(d, 'recordings'))
    recs = []
    for i, (rid, title, artist, vid) in enumerate((('alpha-band-first-song', 'First Song', 'Alpha Band', 'AAAAAAAAAAA'),
                                                   ('beta-choir-second-song', 'Second Song', 'Beta Choir', 'BBBBBBBBBBB'),
                                                   ('gamma-trio-third-song', 'Third Song', 'Gamma Trio', 'CCCCCCCCCCC'))):
        u = f'https://www.youtube.com/watch?v={vid}'
        recs.append(rec(id=rid, title=title, artist=artist, links=[{'platform': 'youtube', 'url': u}], popularity=1000 - i,
                        sources=[{'for': ['found-in', 'recording'], 'url': u, 'read': '2026-12-12'}]))
    with open(os.path.join(d, 'recordings', 'test.json'), 'w', encoding='utf-8') as f:
        f.write(dump_records(recs))
    for name in ('vocabulary.json', 'measurement-rules.json'):
        shutil.copy(os.path.join(CATALOG, name), os.path.join(d, name))
    with open(os.path.join(d, 'texts.json'), 'w') as f:
        f.write('{}')


def fake_audio(inbox, name, content=b'not really audio', age=3600):
    p = os.path.join(inbox, name)
    with open(p, 'wb') as f:
        f.write(content)
    t = time.time() - age
    os.utime(p, (t, t))
    return p


class Measurers:
    """Stand-ins for librosa and Essentia: they count how often they are asked and listen to nothing."""

    def __init__(self, bpm=68.4, conf=0.82, fail_on=None):
        self.audio_calls, self.essentia_calls, self.bpm, self.conf, self.fail_on = [], [], bpm, conf, fail_on

    def audio(self, path):
        self.audio_calls.append(os.path.basename(path))
        if self.fail_on and self.fail_on in path:
            raise RuntimeError('cannot decode this file')
        return {'audio': {'seconds': 200.0, 'rmsDb': -18.0, 'peakDb': -1.0, 'dynamicRangeDb': 9.0},
                'tempo': {**tempo_block(self.bpm, self.conf), 'details': {'steadiness': 1.0}}}

    def essentia(self, path):
        self.essentia_calls.append(os.path.basename(path))
        return ({'version': '2.1b6.dev1389', 'date': TODAY, 'models': {'genres': genres({'Folk, World, & Country---Folk': 0.7})}},
                [{'field': 'genres', 'model': 'genre_discogs400-discogs-effnet-1', 'label': 'Non-Music---Religious', 'confidence': 0.55}])


class Run(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.cat = os.path.join(self.tmp, 'catalog')
        self.inbox = os.path.join(self.tmp, 'inbox')
        os.makedirs(self.inbox)
        make_catalog_dir(self.cat)
        self.m = Measurers()

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def run_(self, essentia=False, **kw):
        args = dict(measure_fn=self.m.audio, essentia_fn=self.m.essentia if essentia else None, after='move', min_age=0, today=TODAY, tags_fn=lambda p: {})
        args.update(kw)
        return analyzer.run_inbox(self.inbox, self.cat, **args)

    def store(self):
        return measured.load_store(self.cat)['records']

    def record(self, rid):
        with open(os.path.join(self.cat, 'recordings', 'test.json'), encoding='utf-8') as f:
            return [r for r in json.load(f) if r['id'] == rid][0]

    def tree(self):
        out = {}
        for base in (self.inbox, self.cat):
            for dp, _, fs in os.walk(base):
                for f in fs:
                    p = os.path.join(dp, f)
                    with open(p, 'rb') as fh:
                        out[p] = fh.read()
        return out

    def test_a_file_named_by_its_record_is_measured_stored_applied_and_moved(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        result, report = self.run_()
        self.assertEqual([f['status'] for f in result['files']], ['measured'])
        e = self.store()['alpha-band-first-song']
        self.assertEqual(e['sha256'], analyzer.sha256_of(os.path.join(self.inbox, 'done', 'alpha-band-first-song.mp3')))
        self.assertEqual((e['url'], e['measuredOn'], e['tempo']['bpm']), ('https://www.youtube.com/watch?v=AAAAAAAAAAA', TODAY, 68.4))
        self.assertEqual(e['audio']['seconds'], 200.0)
        t = self.record('alpha-band-first-song')['tempo']
        self.assertEqual((t['basis'], t['value'], t['bpm']), ('measured', 'slow', 68))
        self.assertEqual(t['measured'][0]['sha256'], e['sha256'])
        self.assertFalse(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))
        for name in ('REPORT.md', 'ids.csv'):
            self.assertTrue(os.path.exists(os.path.join(self.inbox, name)), name)
        self.assertIn('alpha-band-first-song', report)

    def test_the_audio_itself_is_never_written_into_the_catalog(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'SECRET-AUDIO-BYTES')
        self.run_()
        for dp, _, fs in os.walk(self.cat):
            for f in fs:
                with open(os.path.join(dp, f), 'rb') as fh:
                    self.assertNotIn(b'SECRET-AUDIO-BYTES', fh.read(), f)
                self.assertNotIn(os.path.splitext(f)[1], ('.mp3', '.wav', '.m4a', '.flac'))

    def test_the_same_file_again_is_skipped_and_nothing_changes(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_()
        catalog_before = {k: v for k, v in self.tree().items() if k.startswith(self.cat)}
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        calls = len(self.m.audio_calls)
        result, _ = self.run_()
        self.assertEqual([f['status'] for f in result['files']], ['skipped'])
        self.assertEqual(len(self.m.audio_calls), calls)                       # not listened to again
        self.assertEqual({k: v for k, v in self.tree().items() if k.startswith(self.cat)}, catalog_before)
        self.assertEqual(len(os.listdir(os.path.join(self.inbox, 'done'))), 2)  # moved to done/ under a name that was free

    def test_a_different_file_for_the_same_record_is_measured_again_and_replaces_it(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_()
        self.m.bpm = 130.0
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'two')
        result, report = self.run_()
        self.assertEqual(result['files'][0]['status'], 'measured')
        self.assertTrue(result['files'][0]['replaced'])
        self.assertIn('replaces a different file', report)
        self.assertEqual(self.record('alpha-band-first-song')['tempo']['value'], 'fast')

    def test_after_delete_the_file_is_gone_and_after_keep_it_stays(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_(after='delete')
        self.assertEqual(os.listdir(self.inbox).count('alpha-band-first-song.mp3'), 0)
        self.assertFalse(os.path.exists(os.path.join(self.inbox, 'done')))
        fake_audio(self.inbox, 'beta-choir-second-song.wav', b'two')
        self.run_(after='keep')
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'beta-choir-second-song.wav')))
        self.assertIn('beta-choir-second-song', self.store())

    def test_a_file_that_cannot_be_matched_clearly_stays_and_is_listed_with_its_closest_records(self):
        fake_audio(self.inbox, 'Third Song.mp3', b'x')                          # a title alone, no artist
        fake_audio(self.inbox, 'unrelated recording.mp3', b'y')
        result, report = self.run_()
        self.assertEqual(sorted(f['status'] for f in result['files']), ['uncertain', 'unmatched'])
        self.assertEqual(sorted(os.listdir(self.inbox)).count('Third Song.mp3'), 1)
        self.assertEqual(self.store(), {})
        self.assertIn('## Needs a name', report)
        self.assertIn('gamma-trio-third-song', report)

    def test_a_failing_file_stays_in_the_inbox_and_the_others_are_still_measured(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'bad')
        fake_audio(self.inbox, 'beta-choir-second-song.mp3', b'good')
        self.m.fail_on = 'alpha-band'
        result, report = self.run_()
        self.assertEqual({f['name']: f['status'] for f in result['files']}, {'alpha-band-first-song.mp3': 'failed', 'beta-choir-second-song.mp3': 'measured'})
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))
        self.assertEqual(list(self.store()), ['beta-choir-second-song'])
        self.assertIn('cannot decode this file', report)

    def test_a_dry_run_changes_nothing_at_all(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        before = self.tree()
        result, report = self.run_(dry_run=True)
        self.assertEqual(result['files'][0]['status'], 'planned')
        self.assertEqual(self.tree(), before)                                  # not a file added, changed or taken away, the lock included
        self.assertEqual(self.m.audio_calls, [])
        self.assertIn('Dry run', report)

    def test_a_file_still_being_written_is_left_for_the_next_run(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one', age=5)
        result, _ = self.run_(min_age=60)
        self.assertEqual(result['files'][0]['status'], 'too-new')
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))

    def test_two_files_for_one_record_measure_one_and_leave_the_other(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        fake_audio(self.inbox, 'Alpha Band - First Song.wav', b'two')
        result, _ = self.run_()
        self.assertEqual(sorted(f['status'] for f in result['files']), ['duplicate', 'measured'])
        self.assertEqual(len(os.listdir(os.path.join(self.inbox, 'done'))), 1)

    def test_a_second_run_while_one_is_going_does_nothing(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        with analyzer.Lock(self.inbox) as got:
            self.assertTrue(got)
            result, report = self.run_()
        self.assertEqual((result, report), (None, None))
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))

    def test_essentia_results_are_stored_unmapped_labels_only_reported_and_added_later_without_listening_again(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_()                                                            # librosa only
        self.assertNotIn('essentia', self.store()['alpha-band-first-song'])
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        calls = len(self.m.audio_calls)
        result, report = self.run_(essentia=True)
        self.assertEqual(len(self.m.audio_calls), calls)                       # only Essentia was asked
        self.assertEqual(self.m.essentia_calls, ['alpha-band-first-song.mp3'])
        g = self.record('alpha-band-first-song')['genres']
        self.assertEqual((g['values'], g['basis']), (['folk'], 'measured'))
        self.assertIn('Non-Music---Religious', report)                         # the label with no word is in the report ...
        self.assertNotIn('Non-Music---Religious', json.dumps(self.store()))    # ... and nowhere in what is stored
        self.assertNotIn('Non-Music---Religious', json.dumps(self.record('alpha-band-first-song')))

    def test_a_run_that_stopped_after_writing_the_store_is_finished_by_the_next_one(self):
        p = fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        sha = analyzer.sha256_of(p)
        store = {'records': {'alpha-band-first-song': {'sha256': sha, 'measuredOn': TODAY, 'url': 'https://www.youtube.com/watch?v=AAAAAAAAAAA',
                                                       'audio': {'seconds': 200.0}, 'tempo': tempo_block(130.0, 0.8)}}}
        with open(os.path.join(self.cat, 'measurements.json'), 'w', encoding='utf-8') as f:     # the store is written, the recordings are not
            f.write(measured.dump_store(store))
        self.assertEqual(self.record('alpha-band-first-song')['tempo'], {'basis': 'unknown'})
        result, _ = self.run_()
        self.assertEqual(result['files'][0]['status'], 'skipped')
        self.assertEqual(self.record('alpha-band-first-song')['tempo']['value'], 'fast')
        self.assertEqual(self.m.audio_calls, [])
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'done', 'alpha-band-first-song.mp3')))

    def test_force_measures_again(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_()
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        n = len(self.m.audio_calls)
        self.run_(force=True)
        self.assertEqual(len(self.m.audio_calls), n + 1)

    def test_a_recording_with_no_steady_beat_has_no_tempo_and_is_still_recorded(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.m.audio = lambda p: {'audio': {'seconds': 5.0, 'rmsDb': -20.0, 'peakDb': -3.0, 'dynamicRangeDb': 4.0}, 'tempo': None}
        self.run_()
        self.assertNotIn('tempo', self.store()['alpha-band-first-song'])
        self.assertEqual(self.record('alpha-band-first-song')['tempo'], {'basis': 'unknown'})

    def test_applying_the_store_again_after_the_rules_change_needs_no_audio(self):
        fake_audio(self.inbox, 'alpha-band-first-song.mp3', b'one')
        self.run_()
        rules_path = os.path.join(self.cat, 'measurement-rules.json')
        rules = read_json(rules_path)
        rules['minConfidence']['tempo'] = 0.95                                 # now 0.82 is only a suggestion
        write_json(rules_path, rules)
        files, notes, orphans = measured.apply_all(self.cat)
        t = self.record('alpha-band-first-song')['tempo']
        self.assertEqual((t['basis'], len(t['suggested'])), ('unknown', 1))
        self.assertEqual(orphans, [])


class Checklist(unittest.TestCase):
    def test_ids_csv_lists_every_record_most_heard_first_and_says_which_have_audio(self):
        cat = matching.Catalog.load(CATALOG)
        rows = analyzer.ids_rows(cat, {'records': {}})
        self.assertEqual(len(rows), len(cat.records))
        heard = [r['heard'] for r in rows if r['heard'] != '']
        self.assertEqual(heard, sorted(heard, reverse=True))
        self.assertTrue(all(r['url'].startswith('https://') for r in rows))
        parsed = list(csv.DictReader(io.StringIO(analyzer.ids_csv(rows, bom=True).lstrip('﻿'))))
        self.assertEqual([r['id'] for r in parsed], [r['id'] for r in rows])
        self.assertTrue(any(ord(c) > 0x600 for r in parsed for c in r['title']), 'Persian and Arabic titles survive')
        rid = rows[0]['id']
        rows2 = analyzer.ids_rows(cat, {'records': {rid: {'measuredOn': TODAY}}}, [{'id': rows[1]['id'], 'name': 'x.mp3', 'status': 'planned'}])
        self.assertEqual((rows2[0]['measured'], rows2[1]['inbox file'], rows2[2]['measured']), (TODAY, 'x.mp3', ''))


# ---------- the audio arithmetic (numpy) ----------
def write_wav(path, y, sr, channels=1):
    pcm = (np.clip(y, -1, 1) * 32767).astype('<i2')
    if channels == 2:
        pcm = np.repeat(pcm[:, None], 2, axis=1)
    with wave.open(path, 'wb') as w:
        w.setnchannels(channels)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def click_track(bpm, seconds=30, sr=22050, noise=0.0):
    """Short decaying 1 kHz clicks, one per beat, at a known tempo."""
    n = int(seconds * sr)
    y = np.zeros(n, dtype=np.float64)
    t = np.arange(int(0.03 * sr)) / sr
    click = np.sin(2 * np.pi * 1000 * t) * np.exp(-t * 150)
    period = 60.0 / bpm * sr
    k = 0
    while True:
        pos = int(round(k * period))
        if pos + len(click) >= n:
            break
        y[pos:pos + len(click)] += click
        k += 1
    y = 0.8 * y / np.max(np.abs(y))
    if noise:
        y += np.random.default_rng(7).normal(0, noise, n)
    return y


@unittest.skipUnless(HAVE['numpy'], 'needs numpy')
class AudioArithmetic(unittest.TestCase):
    def test_a_sine_has_the_loudness_and_duration_it_was_made_with(self):
        sr = 22050
        y = 0.5 * np.sin(2 * np.pi * 440 * np.arange(sr * 10) / sr)
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, 'sine.wav')
            write_wav(p, y, sr)
            got, rate = ML.decode(p)
        l = ML.loudness(got, rate)
        self.assertAlmostEqual(len(got) / rate, 10.0, places=2)
        self.assertAlmostEqual(l['rmsDb'], -9.0, delta=0.3)
        self.assertAlmostEqual(l['peakDb'], -6.0, delta=0.3)
        self.assertLess(l['dynamicRangeDb'], 0.5)

    def test_silence_is_not_counted_in_the_dynamic_range(self):
        sr = 22050
        loud = 0.5 * np.sin(2 * np.pi * 440 * np.arange(sr * 4) / sr)
        y = np.concatenate([loud, np.zeros(sr * 4), loud * 0.1])
        l = ML.loudness(y, sr)
        self.assertGreater(l['dynamicRangeDb'], 15)
        self.assertLess(l['dynamicRangeDb'], 25)

    def test_tempo_from_beats_is_exact_to_a_fraction_of_a_bpm_when_the_beats_fall_on_frames(self):
        for bpm in (60, 90, 120, 140, 180):
            beats = np.round(np.arange(0, 30, 60 / bpm) * 22050 / 512) * 512 / 22050
            got, steady = ML.beat_tempo(beats)
            self.assertAlmostEqual(got, bpm, delta=0.3, msg=str(bpm))
            self.assertGreater(steady, 0.95)

    def test_a_skipped_and_a_doubled_beat_do_not_change_the_tempo(self):
        beats = np.round(np.arange(0, 30, 0.5) * 22050 / 512) * 512 / 22050
        beats = np.insert(np.delete(beats, 10), 20, beats[20] + 0.25)
        self.assertAlmostEqual(ML.beat_tempo(beats)[0], 120.0, delta=0.5)

    def test_too_few_beats_say_nothing_and_uneven_beats_are_less_steady(self):
        self.assertIsNone(ML.beat_tempo([0.0, 0.5, 1.0]))
        rng = np.random.default_rng(1)
        steady = ML.beat_tempo(np.arange(40) * 0.5)[1]
        uneven = ML.beat_tempo(np.cumsum(0.5 + rng.normal(0, 0.08, 60)))[1]
        self.assertGreater(steady, uneven)

    def test_the_confidence_falls_with_unsteady_beats_a_strong_double_tempo_and_no_periodicity(self):
        sr, hop = 22050, 512
        freqs = np.concatenate([[np.inf], 60 * sr / (hop * np.arange(1, 384))])

        def strengths(at, level=0.9, floor=0.1):
            s = np.full(384, floor)
            s[0] = 1.0
            for b in at:
                s[1 + int(np.argmin(np.abs(freqs[1:] - b)))] = level
            return s
        clean, _ = ML.tempo_confidence(1.0, 120.0, 117.5, strengths([120]), freqs)
        unsteady, _ = ML.tempo_confidence(0.5, 120.0, 117.5, strengths([120]), freqs)
        double, _ = ML.tempo_confidence(1.0, 120.0, 117.5, strengths([120, 240]), freqs)
        octave_off, _ = ML.tempo_confidence(1.0, 120.0, 60.0, strengths([120]), freqs)
        flat, _ = ML.tempo_confidence(1.0, 120.0, 117.5, strengths([]), freqs)
        self.assertGreater(clean, 0.9)
        self.assertLess(unsteady, clean)
        self.assertLessEqual(double, 0.55)
        self.assertLess(octave_off, RULES['minConfidence']['tempo'])
        self.assertLess(flat, RULES['minConfidence']['tempo'])

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg')
    def test_mp3_m4a_and_flac_are_decoded_to_the_same_duration(self):
        sr = 44100
        y = 0.5 * np.sin(2 * np.pi * 440 * np.arange(sr * 6) / sr)
        with tempfile.TemporaryDirectory() as d:
            src = os.path.join(d, 'src.wav')
            write_wav(src, y, sr, channels=2)
            for ext in ('mp3', 'm4a', 'flac', 'wav'):
                out = os.path.join(d, 'out.' + ext) if ext != 'wav' else src
                if ext != 'wav':
                    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', src, out], check=True)
                got, rate = ML.decode(out)
                self.assertEqual(rate, 22050)
                self.assertAlmostEqual(len(got) / rate, 6.0, delta=0.15, msg=ext)

    def test_a_file_that_is_not_audio_is_an_error_and_not_a_result(self):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, 'x.mp3')
            with open(p, 'wb') as f:
                f.write(b'this is not audio')
            with self.assertRaises(ML.AudioError):
                ML.decode(p)


@unittest.skipUnless(HAVE['numpy'] and HAVE['librosa'], 'needs librosa (the BPM tests on generated audio; SETUP-MAC.md)')
class TempoWithLibrosa(unittest.TestCase):
    def measure(self, y, sr=22050, ext='wav'):
        with tempfile.TemporaryDirectory() as d:
            p = os.path.join(d, 'click.wav')
            write_wav(p, y, sr)
            if ext != 'wav':
                q = os.path.join(d, 'click.' + ext)
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', p, q], check=True)
                p = q
            return ML.measure(p)

    def test_click_tracks_at_known_tempos_are_measured_within_two_bpm(self):
        for bpm in (60, 90, 120, 140):
            t = self.measure(click_track(bpm))['tempo']
            self.assertIsNotNone(t, bpm)
            self.assertAlmostEqual(t['bpm'], bpm, delta=2, msg=f'{bpm} BPM measured as {t["bpm"]}')
            self.assertGreaterEqual(t['confidence'], RULES['minConfidence']['tempo'], f'{bpm} BPM: confidence {t["confidence"]}')

    def test_a_noisy_click_track_is_still_within_two_bpm(self):
        t = self.measure(click_track(100, noise=0.01))['tempo']
        self.assertAlmostEqual(t['bpm'], 100, delta=2)

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg')
    def test_an_mp3_of_a_click_track_is_measured_the_same(self):
        t = self.measure(click_track(120), ext='mp3')['tempo']
        self.assertAlmostEqual(t['bpm'], 120, delta=2)

    def test_the_class_follows_the_thresholds(self):
        for bpm, cls in ((60, 'slow'), (100, 'medium'), (140, 'fast')):
            t = self.measure(click_track(bpm))['tempo']
            self.assertEqual(measured.tempo_class(t['bpm'], RULES), cls)

    def test_a_steady_tone_and_noise_are_not_given_a_confident_tempo(self):
        sr = 22050
        tone = 0.5 * np.sin(2 * np.pi * 440 * np.arange(sr * 20) / sr)
        t = self.measure(tone)['tempo']
        self.assertTrue(t is None or t['confidence'] < RULES['minConfidence']['tempo'], t)
        noise = np.random.default_rng(3).normal(0, 0.2, sr * 20)
        t = self.measure(noise)['tempo']
        clicks = self.measure(click_track(120))['tempo']
        self.assertTrue(t is None or t['confidence'] < clicks['confidence'])

    def test_duration_and_loudness_of_the_same_file(self):
        a = self.measure(click_track(120, seconds=12))['audio']
        self.assertAlmostEqual(a['seconds'], 12.0, delta=0.1)
        self.assertLess(a['rmsDb'], a['peakDb'])


# ---------- the checker ----------
@unittest.skipUnless(HAVE['node'], 'needs node')
class Checker(unittest.TestCase):
    """The checker on a copy of the real catalog with one recording measured, and on copies broken in one way each."""
    RID = 'karim-rushdy-the-fire-tablet'

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp()
        cls.base = os.path.join(cls.tmp, 'base')
        shutil.copytree(CATALOG, cls.base, ignore=shutil.ignore_patterns('*.md'))
        recs, path = cls.load(cls.base)
        r = [x for x in recs if x['id'] == cls.RID][0]
        e = entry(url=r['links'][0]['url'], audio={'seconds': 200.0}, tempo=tempo_block(68.4, 0.82),
                  essentia=ess(genres=genres({'Folk, World, & Country---Folk': 0.62, 'Pop---Ballad': 0.3}), instruments={'model': 'i', 'labels': {'guitar': 0.8, 'acousticguitar': 0.7}},
                               voice={'model': 'v', 'labels': {'instrumental': 0.04}}, gender={'model': 'g', 'labels': {'male': 0.93, 'female': 0.07}}))
        cls.entry = e
        with open(os.path.join(cls.base, 'measurements.json'), 'w', encoding='utf-8') as f:
            f.write(measured.dump_store({'records': {cls.RID: e}}))
        measured.apply_all(cls.base)

    @classmethod
    def tearDownClass(cls):
        shutil.rmtree(cls.tmp)

    @staticmethod
    def load(d):
        for fn in sorted(os.listdir(os.path.join(d, 'recordings'))):
            p = os.path.join(d, 'recordings', fn)
            with open(p, encoding='utf-8') as f:
                recs = json.load(f)
            if any(r['id'] == Checker.RID for r in recs):
                return recs, p
        raise AssertionError('record not found')

    def check(self, d):
        r = subprocess.run(['node', os.path.join(ROOT, 'tasks/song-catalog/check-song-catalog.mjs'), '--dir', d], capture_output=True, text=True)
        return r.returncode, r.stdout + r.stderr

    def broken(self, mutate, store=None, rules=None):
        d = os.path.join(self.tmp, f'case{len(os.listdir(self.tmp))}')
        shutil.copytree(self.base, d)
        recs, path = self.load(d)
        r = [x for x in recs if x['id'] == self.RID][0]
        mutate(r)
        with open(path, 'w', encoding='utf-8') as f:
            f.write(dump_records(recs))
        if store:
            p = os.path.join(d, 'measurements.json')
            s = read_json(p)
            store(s['records'][self.RID], s['records'])
            with open(p, 'w', encoding='utf-8') as f:
                f.write(measured.dump_store(s))
        if rules:
            p = os.path.join(d, 'measurement-rules.json')
            ru = read_json(p)
            rules(ru)
            write_json(p, ru)
        return self.check(d)

    def fails(self, expected, **kw):
        code, out = self.broken(**kw)
        self.assertEqual(code, 1, out[-400:])
        self.assertIn(expected, out)

    def test_the_catalog_with_a_measured_recording_passes_and_counts_it(self):
        code, out = self.check(self.base)
        self.assertEqual(code, 0, out[-600:])
        self.assertIn('1 recording(s) have measured values', out)
        self.assertRegex(out, r'sound \(stated/inferred/measured/unknown\)')
        recs, _ = self.load(self.base)
        r = [x for x in recs if x['id'] == self.RID][0]
        self.assertEqual((r['genres']['basis'], r['tempo']['basis'], r['voices']['basis']), ('measured', 'measured', 'inferred'))
        self.assertEqual(r['instruments']['basis'], 'stated')                      # a stated value was not overwritten
        self.assertIn('suggested', r['instruments'])

    def test_a_measured_word_that_is_not_in_the_vocabulary_is_an_error(self):
        def m(r):
            r['genres']['measured'][0]['confidences'] = {'folk': 0.62, 'polka': 0.9}
        self.fails('"polka" is not in vocabulary.json', mutate=m)

    def test_a_measured_value_below_the_minimum_confidence_is_an_error(self):
        def m(r):
            r['genres']['measured'][0]['confidences'] = {'folk': 0.2}
        self.fails('below 0.45, the minimum for genres', mutate=m)
        self.fails('below 0.6, the minimum for tempo', mutate=lambda r: r['tempo']['measured'][0].__setitem__('confidence', 0.3))

    def test_a_stated_field_cannot_carry_a_measurement(self):
        def m(r):
            r['instruments']['measured'] = r['genres']['measured']
            r['instruments']['was'] = {'values': [], 'basis': 'unknown'}
        self.fails('is stated: a measurement never overwrites a stated value', mutate=m)

    def test_a_measurement_needs_its_sha256_its_page_its_tool_and_a_date(self):
        self.fails('needs "sha256"', mutate=lambda r: r['genres']['measured'][0].__setitem__('sha256', 'abc'))
        self.fails("is not one of the recording's links", mutate=lambda r: r['genres']['measured'][0].__setitem__('url', 'https://example.org/x'))
        self.fails('needs "tool"', mutate=lambda r: r['genres']['measured'][0].pop('tool'))
        self.fails('needs "version"', mutate=lambda r: r['genres']['measured'][0].pop('version'))
        self.fails('needs "date"', mutate=lambda r: r['genres']['measured'][0].__setitem__('date', 'yesterday'))

    def test_a_suggestion_needs_its_reason(self):
        self.fails('needs "why"', mutate=lambda r: r['instruments']['suggested'][0].pop('why'))

    def test_a_measured_field_must_name_every_value_in_a_measurement_and_keep_what_it_replaced(self):
        self.fails('is measured but no measurement names it', mutate=lambda r: r['genres']['values'].append('rock'))
        self.fails('needs "was"', mutate=lambda r: r['genres'].pop('was'))
        self.fails('tempo.bpm 99 is not the measured 68.4 rounded', mutate=lambda r: r['tempo'].__setitem__('bpm', 99))
        self.fails('is slow by the thresholds', mutate=lambda r: r['tempo']['measured'][0].__setitem__('value', 'fast'))

    def test_a_bpm_is_only_for_a_stated_or_a_measured_tempo(self):
        def m(r):
            r['tempo'] = {'value': 'slow', 'bpm': 70, 'basis': 'inferred', 'url': r['links'][0]['url'], 'shows': 'x'}
        self.fails('tempo.bpm only when a source states it', mutate=m)

    def test_the_records_and_the_store_must_name_the_same_file(self):
        self.fails('name another audio file', mutate=lambda r: None, store=lambda e, all_: e.__setitem__('sha256', 'c' * 64))
        self.fails('has measurements but measurements.json has none', mutate=lambda r: None, store=lambda e, all_: all_.pop(self.RID))
        self.fails('no recording has this id', mutate=lambda r: None, store=lambda e, all_: all_.__setitem__('not-a-recording', copy.deepcopy(e)))
        self.fails('url must be one of the recording', mutate=lambda r: None, store=lambda e, all_: e.__setitem__('url', 'https://example.org/'))

    def test_a_rule_that_maps_a_label_to_a_word_outside_the_vocabulary_is_an_error(self):
        self.fails('which is not in vocabulary.json', mutate=lambda r: None, rules=lambda ru: ru['labelMap']['genres'].__setitem__('Jazz---Bop', 'bebop'))
        self.fails('suggestFrom', mutate=lambda r: None, rules=lambda ru: ru.__setitem__('suggestFrom', 0.99))


class Hygiene(unittest.TestCase):
    def test_no_audio_file_is_in_the_catalog_or_anywhere_in_tasks(self):
        for base in (CATALOG, os.path.join(ROOT, 'tasks')):
            for dp, _, fs in os.walk(base):
                for f in fs:
                    self.assertNotIn(os.path.splitext(f)[1].lower(), ('.mp3', '.wav', '.m4a', '.flac', '.ogg', '.opus', '.aac', '.webm', '.mp4'), os.path.join(dp, f))

    def test_the_analyzer_never_contacts_a_music_site(self):
        banned = ('youtube.com/', 'googlevideo', 'yt-dlp', 'youtube_dl', 'pytube', 'urlopen', 'requests.get', 'urllib.request')
        for fn in sorted(os.listdir(HERE)):
            if fn.endswith('.py') and fn != os.path.basename(__file__):
                with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                    text = f.read()
                for b in banned:
                    self.assertNotIn(b, text, f'{fn} mentions {b}')

    def test_the_setup_files_exist(self):
        for fn in ('SETUP-MAC.md', 'README.md', 'requirements.txt', 'requirements-essentia.txt', 'Dockerfile.essentia', 'fetch-models.sh',
                   'com.lostland.music-analyzer.plist', 'essentia_worker.py'):
            self.assertTrue(os.path.exists(os.path.join(HERE, fn)), fn)

    def test_the_requirements_are_all_pinned(self):
        for fn in ('requirements.txt', 'requirements-essentia.txt'):
            with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                lines = [l.strip() for l in f if l.strip() and not l.startswith('#')]
            self.assertTrue(lines)
            for l in lines:
                self.assertRegex(l, r'^[A-Za-z0-9_.\-]+==[0-9][A-Za-z0-9.\-+]*$', fn)


if __name__ == '__main__':
    unittest.main(verbosity=1)
