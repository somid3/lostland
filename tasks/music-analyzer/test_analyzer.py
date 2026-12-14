"""Tests of the music analyzer and of the measured basis of the catalog.   python3 -I tasks/music-analyzer/test_analyzer.py

Everything runs without audio models. Tests that need a tool skip when it is missing, and say so: numpy (the audio arithmetic),
ffmpeg and ffprobe (decoding, embedded tags), node (the checker), and librosa (the tempo tests on generated click tracks).
The tests of `fetch` start a stand-in program in place of yt-dlp: they never touch the network and need neither yt-dlp nor ffmpeg."""
import argparse, contextlib, copy, csv, importlib.util, io, json, os, shlex, shutil, subprocess, sys, tempfile, time, types, unittest, wave
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tasks', 'song-catalog'))
import analyzer, matching, measured  # noqa: E402
import fetch_youtube as FY  # noqa: E402
import measure_essentia as ME  # noqa: E402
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


# ---------- fetch: the audio of YouTube videos into the inbox. yt-dlp is a stand-in program here: no test touches the network ----------
REAL_RUN = subprocess.run                                          # some tests replace subprocess.run; the stand-in program is started through this
A, B, C, D = 'AAAAAAAAAAA', 'BBBBBBBBBBB', 'CCCCCCCCCCC', 'DDDDDDDDDDD'      # the videos of the three songs of make_catalog_dir, and one more
NEW = 'abcdefghijk'                                                # a video that no song of the test catalog has
ALPHA, BETA, GAMMA = 'alpha-band-first-song', 'beta-choir-second-song', 'gamma-trio-third-song'
watch = lambda v: f'https://www.youtube.com/watch?v={v}'
link = lambda url, platform='youtube': {'platform': platform, 'url': url}
FAKE_YTDLP = r'''import json, os, sys, time
args = sys.argv[1:]
if args == ['--version']:
    print('2026.12.01')
    sys.exit(0)
if os.environ.get('FAKE_YTDLP_LOG'):
    with open(os.environ['FAKE_YTDLP_LOG'], 'a') as f:
        f.write(json.dumps({'argv': args, 'cwd': os.getcwd()}) + '\n')
vid = args[-1].split('v=')[-1]
b = json.loads(os.environ.get('FAKE_YTDLP_SCRIPT', '{}')).get(vid, {})
do = b.get('do', 'ok')
if do == 'hang':
    time.sleep(60)
if do == 'fail':
    sys.stderr.write(b.get('stderr', 'ERROR: something went wrong') + '\n')
    sys.exit(b.get('code', 1))
if do == 'filtered':
    print('[download] ' + b.get('title', 'X') + ' does not pass filter (!is_live & duration<=?1200), skipping ..')
    sys.exit(0)
if do == 'nofile':
    sys.exit(0)
size = 10 if do == 'tiny' else b.get('bytes', 30000)
with open(vid + '.mp3', 'wb') as f:
    f.write(((vid + str(b.get('seed', 0))).encode() * (size // 10 + 1))[:size])
with open(vid + '.info.json', 'w') as f:
    json.dump({'id': vid, 'title': b.get('title', 'Song ' + vid), 'uploader': b.get('uploader', 'Some Channel'), 'duration': b.get('duration', 252)}, f)
'''


class FetchLinks(unittest.TestCase):
    def test_every_way_of_writing_a_video_link_gives_the_same_video_and_a_clean_address(self):
        for text in (f'https://www.youtube.com/watch?v={NEW}', f'http://youtube.com/watch?v={NEW}', f'https://m.youtube.com/watch?v={NEW}&t=42s',
                     f'https://music.youtube.com/watch?v={NEW}&list=RDAMVM{NEW}', f'https://www.youtube.com/watch?list=PLxyz&v={NEW}&index=3',
                     f'https://youtu.be/{NEW}', f'https://youtu.be/{NEW}?si=tracking&t=9', f'youtu.be/{NEW}', f'www.youtube.com/watch?v={NEW}',
                     f'https://www.youtube.com/shorts/{NEW}', f'https://www.youtube.com/embed/{NEW}?start=3', f'https://www.youtube-nocookie.com/embed/{NEW}',
                     f'https://www.youtube.com/live/{NEW}', f'  https://www.youtube.com/watch?v={NEW}\n', f'HTTPS://WWW.YOUTUBE.COM/watch?v={NEW}',
                     f'https://www.youtube.com/watch/?v={NEW}#t=1'):
            self.assertEqual(FY.parse_youtube_url(text), (NEW, watch(NEW)), text)

    def test_a_playlist_a_channel_another_site_or_a_strange_address_is_refused_with_a_reason(self):
        for text, why in (('https://www.youtube.com/playlist?list=PLabc', 'playlist'), ('https://www.youtube.com/watch?list=PLabc', 'playlist'),
                          ('https://www.youtube.com/@somechannel', 'not the address of one video'),
                          ('https://www.youtube.com/channel/UCxxxxxxxxxxxxxxxxxxxxxx', 'not the address of one video'),
                          ('https://www.youtube.com/results?search_query=x', 'not the address of one video'),
                          ('https://www.youtube.com/', 'not the address of one video'), ('https://youtu.be/', 'not the address of one video'),
                          ('https://example.com/watch?v=' + NEW, 'not a YouTube address'),
                          ('https://youtube.com.evil.example/watch?v=' + NEW, 'not a YouTube address'),
                          ('https://notyoutube.com/watch?v=' + NEW, 'not a YouTube address'),
                          ('https://user:pw@www.youtube.com/watch?v=' + NEW, 'user name'),
                          ('https://www.youtube.com:8443/watch?v=' + NEW, 'not a YouTube address'),
                          ('ftp://www.youtube.com/watch?v=' + NEW, 'only http'), ('file:///etc/passwd', 'only http'),
                          ('javascript:alert(1)', 'not a valid address'), ('', 'empty'),
                          ('https://www.youtube.com/watch?v=short', 'not a YouTube video id'),
                          ('https://www.youtube.com/watch?v=' + NEW + 'x', 'not a YouTube video id'),
                          ('https://www.youtube.com/watch?v=abc defghij', 'not a YouTube video id'),
                          ('https://www.youtube.com/watch?v=' + NEW + ';touch /tmp/x', 'not a YouTube video id'),
                          ('https://www.youtube.com/watch?v=--output=/tmp/x', 'not a YouTube video id')):
            with self.assertRaises(ValueError, msg=text) as c:
                FY.parse_youtube_url(text)
            self.assertIn(why, str(c.exception), text)

    def test_a_list_file_ignores_blank_lines_comments_and_a_byte_order_mark(self):
        text = f'﻿# my list\r\n\r\nhttps://youtu.be/{NEW}   # the first\r\n  some-song-id\r\n#https://youtu.be/zzzzzzzzzzz\r\n{watch(NEW)}#t=5\r\n'
        tokens, problems = FY.parse_list(text, 'urls.txt')
        self.assertEqual([t for _, t in tokens], [f'https://youtu.be/{NEW}', 'some-song-id', f'{watch(NEW)}#t=5'])   # a # inside a link is part of it
        self.assertEqual([w for w, _ in tokens], ['urls.txt, line 3', 'urls.txt, line 4', 'urls.txt, line 6'])
        self.assertEqual(problems, [])
        self.assertEqual(FY.parse_list('', 'x'), ([], []))
        self.assertEqual(FY.parse_list('# only a comment\n\n', 'x'), ([], []))

    def test_a_line_with_two_things_is_a_problem_that_names_its_line(self):
        tokens, problems = FY.parse_list(f'a-song\nhttps://youtu.be/{NEW} great version\n', 'urls.txt')
        self.assertEqual([t for _, t in tokens], ['a-song'])
        self.assertEqual(problems[0]['where'], 'urls.txt, line 2')
        self.assertIn('one link or song id per line', problems[0]['why'])


class FetchResolve(unittest.TestCase):
    def catalog(self):
        return matching.Catalog([rec(id='one-song', links=[link('https://soundcloud.com/a/b', 'soundcloud'), link(watch(A) + '&t=5')]),
                                 rec(id='two-song', links=[link(f'https://youtu.be/{B}')]),
                                 rec(id='sc-only', links=[link('https://soundcloud.com/c/d', 'soundcloud')]),
                                 rec(id='twin-one', links=[link(watch(C))]), rec(id='twin-two', links=[link(watch(C))])])

    def test_a_song_id_stands_for_its_first_youtube_link_and_a_link_is_tied_to_the_song_that_has_it(self):
        items, problems, dupes = FY.resolve([('x', 'ONE-song'), ('y', f'https://youtu.be/{B}?si=1'), ('z', watch(A))], self.catalog())
        self.assertEqual(problems, [])
        self.assertEqual([(i['id'], i['videoId'], i['url']) for i in items], [('one-song', A, watch(A)), ('two-song', B, watch(B))])
        self.assertEqual([d['where'] for d in dupes], ['z'])                      # the same video again: once is enough

    def test_a_video_two_songs_share_is_not_tied_to_either_and_run_lists_it_as_uncertain(self):
        cat = self.catalog()
        items, problems, _ = FY.resolve([('a', watch(C))], cat)
        self.assertIsNone(items[0]['id'])
        self.assertIn('twin-one', items[0]['note'])
        self.assertIn('twin-two', items[0]['note'])
        name = FY.target_name(items[0], {'title': 'Some Song'})
        self.assertEqual(name, f'Some Song [{C}].mp3')
        self.assertEqual(matching.match(name, cat)['status'], 'uncertain')

    def test_a_video_the_catalog_does_not_have_is_taken_and_says_so(self):
        items, problems, _ = FY.resolve([('a', watch(NEW))], self.catalog())
        self.assertEqual((items[0]['id'], items[0]['note']), (None, 'not in the catalog'))

    def test_a_song_with_no_youtube_link_or_an_unknown_id_is_a_problem_with_a_hint(self):
        cat = matching.Catalog([rec(id='sc-only', links=[link('https://soundcloud.com/c/d', 'soundcloud')]), rec(id='first-song'), rec(id='second-song')])
        items, problems, _ = FY.resolve([('a', 'sc-only'), ('b', 'frist-song'), ('c', 'the song I mean')], cat)
        self.assertEqual(items, [])
        self.assertIn('has no YouTube link', problems[0]['why'])
        self.assertIn('soundcloud', problems[0]['why'])
        self.assertIn('did you mean first-song', problems[1]['why'])
        self.assertIn('not a YouTube link and not a song id', problems[2]['why'])

    def test_whatever_a_person_types_only_a_plain_video_address_can_come_out(self):
        cat = self.catalog()
        for text in ('$(touch /tmp/x)', '`id`', '-f', '--exec=touch /tmp/x', f'{watch(NEW)};ls', '../../etc/passwd', 'a b', '--'):
            items, problems, _ = FY.resolve([('a', text)], cat)
            self.assertEqual((items, len(problems)), ([], 1), repr(text))
        for text in (f'https://youtu.be/{NEW}/../../x', f'{watch(NEW)}&list=PLx&index=2&t=5s', f'https://www.youtube.com/embed/{NEW}?autoplay=1&x=;rm'):
            items, problems, _ = FY.resolve([('a', text)], cat)                    # taken, but only as the id: the rest never reaches yt-dlp
            self.assertEqual([i['url'] for i in items], [watch(NEW)], text)
        self.assertRegex(watch(NEW), r'^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$')


class FetchNames(unittest.TestCase):
    def test_a_known_song_is_named_by_its_id_which_run_matches_first(self):
        item = {'videoId': A, 'url': watch(A), 'id': ALPHA}
        self.assertEqual(FY.target_name(item, {'title': 'ignored'}), f'{ALPHA}.mp3')
        cat = matching.Catalog([rec(id=ALPHA, links=[link(watch(A))])])
        self.assertEqual(matching.match(f'{ALPHA}.mp3', cat)['how'], 'filename')

    def test_an_unknown_video_is_named_after_its_title_with_the_id_in_brackets(self):
        item = {'videoId': NEW, 'url': watch(NEW), 'id': None}
        self.assertEqual(FY.target_name(item, {'title': 'Some / Prayer: (Official Audio)'}), f'Some Prayer (Official Audio) [{NEW}].mp3')
        self.assertEqual(FY.target_name(item, {}), f'video [{NEW}].mp3')
        cat = matching.Catalog([rec(id='a-song', links=[link(watch(NEW))])])
        m = matching.match(f'Some Prayer [{NEW}].mp3', cat)                     # if the catalog gains the link later, the id in brackets ties it
        self.assertEqual((m['status'], m['id'], m['how']), ('matched', 'a-song', 'youtube-id'))

    def test_whatever_a_title_says_the_name_stays_inside_the_inbox(self):
        item = {'videoId': NEW, 'id': None}
        for title in ('../../etc/passwd', '/absolute/path', 'a/b\\c:d*e?f"g<h>i|j', '.hidden', '...', '   ', '', None, 'x' * 500, 'ملکوت: دعا / بخش',
                      'tab\there\nnewline\x00nul', 'Song [Official] [abcdefghijk]', 'مناجات ' * 40, '-rf', 'é' * 300):
            name = FY.target_name(item, {'title': title})
            self.assertEqual(os.path.basename(name), name, repr(title))
            self.assertFalse(set(name) & set('/\\\x00\n\t'), repr(title))
            self.assertFalse(name.startswith('.'), repr(title))
            self.assertTrue(name.endswith(f' [{NEW}].mp3'), repr(title))
            self.assertEqual(name.count('['), 1, repr(title))
            self.assertLessEqual(len(name.encode('utf-8')), 200, repr(title))

    def test_an_id_that_is_not_a_safe_name_is_never_used_as_one(self):
        for bad in ('../x', 'a/b', '.hidden', '', 'UPPER', 'a b'):
            self.assertEqual(FY.target_name({'videoId': NEW, 'id': bad}, {'title': 'T'}), f'T [{NEW}].mp3', bad)


class FetchManifest(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.inbox = os.path.join(self.tmp, 'inbox')

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_the_manifest_is_written_whole_sorted_and_read_back(self):
        m = FY.load_manifest(self.inbox)                                       # no inbox yet: nothing fetched
        self.assertEqual(m['videos'], {})
        m['videos'][B] = {'file': 'b.mp3', 'sha256': SHA2, 'fetched': TODAY}
        m['videos'][A] = {'file': 'a.mp3', 'sha256': SHA, 'fetched': TODAY}
        os.makedirs(self.inbox)
        FY.save_manifest(self.inbox, m)
        self.assertEqual(os.listdir(self.inbox), ['fetched.json'])             # written through a temporary file that is gone
        with open(os.path.join(self.inbox, 'fetched.json'), encoding='utf-8') as f:
            text = f.read()
        self.assertLess(text.index(A), text.index(B))
        self.assertEqual(FY.load_manifest(self.inbox)['videos'], m['videos'])

    def test_a_manifest_that_cannot_be_read_stops_a_fetch_and_is_left_untouched(self):
        os.makedirs(self.inbox)
        p = os.path.join(self.inbox, 'fetched.json')
        for bad in ('not json {', '[]', '{"videos": []}'):
            with open(p, 'w') as f:
                f.write(bad)
            with self.assertRaises(FY.ManifestError) as c:
                FY.load_manifest(self.inbox)
            self.assertIn(p, str(c.exception))
            with self.assertRaises(FY.ManifestError):
                FY.run_fetch([{'videoId': A, 'url': watch(A), 'id': None, 'where': 'x', 'token': 'x', 'note': ''}], inbox=self.inbox, store={'records': {}},
                             dry_run=True)
            with open(p) as f:
                self.assertEqual(f.read(), bad)

    def test_a_fetched_file_is_found_by_its_name_or_by_its_contents_even_when_renamed(self):
        m = {'videos': {A: {'file': 'a.mp3', 'sha256': SHA, 'fetched': '2026-12-01'}, B: {'file': 'a.mp3', 'sha256': SHA2, 'fetched': '2026-12-10'}}}
        self.assertEqual(FY.find_entry(m, 'a.mp3')['sha256'], SHA2)             # a name used twice: the latest
        self.assertEqual(FY.find_entry(m, 'renamed.mp3', SHA)['file'], 'a.mp3')
        self.assertIsNone(FY.find_entry(m, 'a.mp3', 'c' * 64))                  # same name, other bytes: not the file that was fetched
        self.assertIsNone(FY.find_entry(m, 'other.mp3'))
        self.assertIsNone(FY.find_entry(None, 'a.mp3'))


class FetchCommand(unittest.TestCase):
    def test_the_command_asks_for_audio_only_one_video_no_cookies_no_user_agent_and_no_config(self):
        cmd = FY.build_command('/bin/yt-dlp', watch(A), max_minutes=15, ffmpeg_dir='/opt/homebrew/bin')
        self.assertEqual((cmd[0], cmd[-2:]), ('/bin/yt-dlp', ['--', watch(A)]))
        for want in ('--ignore-config', '--no-playlist', '-x', '--write-info-json'):
            self.assertIn(want, cmd)
        self.assertEqual(cmd[cmd.index('--audio-format') + 1], 'mp3')
        self.assertEqual(cmd[cmd.index('--match-filters') + 1], '!is_live & duration<=?900')
        self.assertEqual(cmd[cmd.index('--ffmpeg-location') + 1], '/opt/homebrew/bin')
        self.assertNotIn('--ffmpeg-location', FY.build_command('/bin/yt-dlp', watch(A)))
        for banned in ('--cookies', '--cookies-from-browser', '--user-agent', '--add-header', '--referer', '--proxy', '--impersonate', '--username',
                       '--password', '--netrc', '--video-password', '--no-check-certificates', '--geo-bypass', '--force-ipv4', '--sleep-requests'):
            self.assertNotIn(banned, cmd)

    def test_what_yt_dlp_says_is_turned_into_a_reason(self):
        for text, kind in (("ERROR: [youtube] AAAAAAAAAAA: Private video. Sign in if you've been granted access to this video", 'private'),
                           ('ERROR: [youtube] AAAAAAAAAAA: Video unavailable', 'unavailable'),
                           ('ERROR: [youtube] AAAAAAAAAAA: Video unavailable. This video contains content from X, who has blocked it on copyright grounds', 'region'),
                           ('ERROR: [youtube] AAAAAAAAAAA: Sign in to confirm your age. This video may be inappropriate for some users.', 'age'),
                           ('ERROR: [youtube] AAAAAAAAAAA: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies for the authentication.', 'bot'),
                           ("ERROR: [youtube] AAAAAAAAAAA: Sign in to confirm you're not a bot", 'bot'),
                           ('ERROR: Unable to download webpage: HTTP Error 429: Too Many Requests', 'rate'),
                           ("ERROR: [youtube] AAAAAAAAAAA: This content isn't available, try again later. The current session has been rate-limited by YouTube", 'rate'),
                           ('ERROR: [youtube] AAAAAAAAAAA: n challenge solving failed: Some formats may be missing. Ensure you have a supported JavaScript runtime', 'broken'),
                           ('ERROR: unable to download video data: HTTP Error 403: Forbidden', 'broken'),
                           ('ERROR: [youtube] AAAAAAAAAAA: Unable to extract initial player response; please report this issue on the tracker', 'broken'),
                           ('ERROR: Unable to download webpage: <urlopen error [Errno 8] nodename nor servname provided, or not known>', 'network'),
                           ('[download] Some Song does not pass filter (!is_live & duration<=?1200), skipping ..', 'filtered'),
                           ('ERROR: [youtube] AAAAAAAAAAA: This live event will begin in 2 hours.', 'live'),
                           ('yt-dlp: error: no such option: --match-filters', 'tool'),
                           ('ERROR: Postprocessing: ffprobe and ffmpeg not found. Please install or provide the path using --ffmpeg-location', 'ffmpeg'),
                           ('ERROR: something nobody planned for\nthe end', 'unknown')):
            self.assertEqual(FY.classify_error(text)[0], kind, text)
        self.assertEqual(FY.classify_error('ERROR: something nobody planned for\nthe end')[1], 'ERROR: something nobody planned for')
        broken = FY.classify_error('ERROR: [youtube] x: Unable to extract initial player response')[1]
        self.assertIn('JavaScript runtime', broken)                               # a yt-dlp that cannot run YouTube's scripts fails like one that is out of date
        self.assertIn('install -U "yt-dlp[default]"', broken)

    def test_yt_dlp_is_told_where_its_javascript_runtime_is(self):
        node = {'name': 'node', 'path': '/opt/homebrew/bin/node', 'version': '22.22.0', 'ok': True}
        cmd = FY.build_command('/bin/yt-dlp', watch(A), js_runtime=node)
        self.assertEqual(cmd[cmd.index('--js-runtimes') + 1], 'node:/opt/homebrew/bin/node')
        self.assertEqual(cmd[-2:], ['--', watch(A)])
        for none in (None, {**node, 'ok': False}):                               # none, or one yt-dlp would refuse: nothing is passed
            self.assertNotIn('--js-runtimes', FY.build_command('/bin/yt-dlp', watch(A), js_runtime=none))

    def test_the_runtime_is_deno_when_there_is_one_else_a_node_that_is_new_enough(self):
        versions = {'/b/deno': 'deno 2.4.0 (stable, release, aarch64-apple-darwin)\nv8 13.0\n', '/b/node': 'v22.22.0\n', '/old/deno': 'deno 2.2.1 (stable)\n',
                    '/old/node': 'v20.11.0\n', '/odd/node': 'banana\n'}
        run = lambda cmd, **kw: types.SimpleNamespace(returncode=0, stdout=versions[cmd[0]], stderr='')
        find = lambda paths: (lambda name, **kw: paths.get(name))
        got = FY.find_js_runtime(find({'deno': '/b/deno', 'node': '/b/node'}), run)
        self.assertEqual((got['name'], got['version'], got['ok']), ('deno', '2.4.0', True))
        got = FY.find_js_runtime(find({'node': '/b/node'}), run)
        self.assertEqual((got['name'], got['version'], got['ok']), ('node', '22.22.0', True))
        got = FY.find_js_runtime(find({'deno': '/old/deno', 'node': '/b/node'}), run)       # an old Deno does not hide a good Node
        self.assertEqual((got['name'], got['ok']), ('node', True))
        got = FY.find_js_runtime(find({'node': '/old/node'}), run)
        self.assertEqual((got['name'], got['version'], got['ok']), ('node', '20.11.0', False))
        got = FY.find_js_runtime(find({'node': '/odd/node'}), run)
        self.assertEqual((got['version'], got['ok']), (None, False))
        self.assertIsNone(FY.find_js_runtime(find({}), run))

    def test_the_yt_dlp_ejs_add_on_is_looked_for_only_where_yt_dlp_is_in_this_environment(self):
        import importlib.metadata as md
        here = '/venv/bin/yt-dlp'
        with mock.patch.object(sys, 'prefix', '/venv'), mock.patch.object(sys, 'base_prefix', '/usr'):
            self.assertIsNone(FY.ejs_state(None))
            self.assertIsNone(FY.ejs_state('/somewhere/else/yt-dlp'))             # cannot be told: a standalone yt-dlp carries the add-on inside
            with mock.patch('importlib.metadata.version', return_value='0.3.1'):
                self.assertEqual(FY.ejs_state(here), '0.3.1')
            with mock.patch('importlib.metadata.version', side_effect=md.PackageNotFoundError('yt-dlp-ejs')):
                self.assertIs(FY.ejs_state(here), False)
        with mock.patch.object(sys, 'prefix', '/usr'), mock.patch.object(sys, 'base_prefix', '/usr'), \
                mock.patch('importlib.metadata.version', side_effect=md.PackageNotFoundError('yt-dlp-ejs')):
            self.assertIsNone(FY.ejs_state('/usr/bin/yt-dlp'))                    # not in a virtual environment: a Homebrew yt-dlp is not judged by this one

    def test_a_sign_in_request_is_never_answered_with_a_way_around_it(self):
        kind, message = FY.classify_error("ERROR: Sign in to confirm you're not a bot. Use --cookies-from-browser or --cookies for the authentication.")
        self.assertEqual(kind, 'bot')
        self.assertIn('nothing is done to get around it', message)
        self.assertNotIn('cookie', message.lower())
        self.assertIn(kind, FY.STOP_NOW)
        self.assertIn('rate', FY.STOP_NOW)

    def test_the_tools_are_looked_for_beside_this_python_then_on_the_path_then_where_homebrew_puts_them(self):
        tmp = tempfile.mkdtemp()
        try:
            venv, brew = os.path.join(tmp, 'venv'), os.path.join(tmp, 'brew')
            for d in (venv, brew):
                os.makedirs(d)
                p = os.path.join(d, 'yt-dlp')
                with open(p, 'w') as f:
                    f.write('#!/bin/sh\n')
                os.chmod(p, 0o755)
            none = lambda n: None
            self.assertEqual(FY.find_tool('yt-dlp', before=[venv], after=[brew], which=lambda n: '/on/path/yt-dlp'), os.path.join(venv, 'yt-dlp'))
            self.assertEqual(FY.find_tool('yt-dlp', before=[os.path.join(tmp, 'x')], after=[brew], which=lambda n: '/on/path/yt-dlp'), '/on/path/yt-dlp')
            self.assertEqual(FY.find_tool('yt-dlp', before=[], after=[brew], which=none), os.path.join(brew, 'yt-dlp'))
            self.assertIsNone(FY.find_tool('yt-dlp', before=[], after=[os.path.join(tmp, 'nothing')], which=none))
            os.chmod(os.path.join(venv, 'yt-dlp'), 0o644)                         # not executable: not found
            self.assertIsNone(FY.find_tool('yt-dlp', before=[venv], after=[], which=none))
        finally:
            shutil.rmtree(tmp)

    def test_the_install_line_names_the_environment_that_runs_it(self):
        with mock.patch.dict(os.environ, {'HOME': '/Users/test'}), mock.patch.object(sys, 'prefix', '/Users/test/Lostland/analyzer-venv'), \
                mock.patch.object(sys, 'base_prefix', '/opt/homebrew/Cellar/python'):
            self.assertEqual(FY.pip_line(), '~/Lostland/analyzer-venv/bin/pip install "yt-dlp[default]"')        # the default extra brings the add-on YouTube needs
            self.assertEqual(FY.pip_line(upgrade=True), '~/Lostland/analyzer-venv/bin/pip install -U "yt-dlp[default]"')
        with mock.patch.object(sys, 'prefix', '/usr'), mock.patch.object(sys, 'base_prefix', '/usr'):
            self.assertEqual(FY.pip_line(), FY.PIP_LINE)


class FetchCase(unittest.TestCase):
    """A temporary inbox and catalog (three songs, make_catalog_dir) and a stand-in yt-dlp that the test tells what to do for each video id."""

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.inbox = os.path.join(self.tmp, 'inbox')
        self.cat = os.path.join(self.tmp, 'catalog')
        make_catalog_dir(self.cat)
        self.catalog = matching.Catalog.load(self.cat)
        bindir = os.path.join(self.tmp, 'bin')
        os.makedirs(bindir)
        script = os.path.join(bindir, 'fake_ytdlp.py')
        with open(script, 'w') as f:
            f.write(FAKE_YTDLP)
        self.fake = os.path.join(bindir, 'yt-dlp')
        with open(self.fake, 'w') as f:
            f.write(f'#!/bin/sh\nexec {shlex.quote(sys.executable)} {shlex.quote(script)} "$@"\n')
        os.chmod(self.fake, 0o755)
        self.fake_node = os.path.join(bindir, 'node')                              # a JavaScript runtime that only says its version
        with open(self.fake_node, 'w') as f:
            f.write('#!/bin/sh\necho v22.1.0\n')
        os.chmod(self.fake_node, 0o755)
        self.log = os.path.join(self.tmp, 'calls.jsonl')
        self.script, self.sleeps, self.lines = {}, [], []

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def run_fn(self, cmd, **kw):
        return REAL_RUN(cmd, env=dict(os.environ, FAKE_YTDLP_LOG=self.log, FAKE_YTDLP_SCRIPT=json.dumps(self.script)), **kw)

    def calls(self):
        if not os.path.exists(self.log):
            return []
        with open(self.log) as f:
            return [json.loads(l) for l in f]

    def put(self, name, content=b'put here by a person', where=''):
        d = os.path.join(self.inbox, where)
        os.makedirs(d, exist_ok=True)
        return fake_audio(d, name, content)

    def resolve(self, *tokens):
        items, problems, _ = FY.resolve([(f'argument {i}', t) for i, t in enumerate(tokens, 1)], self.catalog)
        self.assertEqual(problems, [])
        return items

    def fetch(self, *tokens, **kw):
        kw.setdefault('store', {'records': {}})
        kw.setdefault('delay', 10.0)
        return FY.run_fetch(self.resolve(*tokens), inbox=self.inbox, ytdlp=self.fake, ffmpeg='/x/ffmpeg', ffprobe='/x/ffprobe', sleep=self.sleeps.append,
                            run=self.run_fn, today=TODAY, out=self.lines.append, **kw)

    def manifest(self):
        return FY.load_manifest(self.inbox)['videos']


class FetchRun(FetchCase):
    def test_a_song_of_the_catalog_is_saved_under_its_id_with_its_source_written_down(self):
        res = self.fetch(ALPHA)
        self.assertEqual([e['file'] for e in res['fetched']], [f'{ALPHA}.mp3'])
        p = os.path.join(self.inbox, f'{ALPHA}.mp3')
        self.assertTrue(os.path.isfile(p))
        e = self.manifest()[A]
        self.assertEqual({k: e[k] for k in ('url', 'id', 'file', 'fetched', 'by', 'title', 'uploader', 'duration')},
                         {'url': watch(A), 'id': ALPHA, 'file': f'{ALPHA}.mp3', 'fetched': TODAY, 'by': 'yt-dlp 2026.12.01', 'title': f'Song {A}',
                          'uploader': 'Some Channel', 'duration': 252})
        self.assertEqual((e['sha256'], e['bytes']), (analyzer.sha256_of(p), os.path.getsize(p)))
        self.assertEqual(sorted(os.listdir(self.inbox)), [f'{ALPHA}.mp3', 'fetched.json'])    # the staging folder is gone, nothing else is left

    def test_the_command_that_runs_is_the_careful_one_whatever_the_link_carried(self):
        self.fetch(watch(A) + '&list=PLxyz&t=9s')
        call = self.calls()[0]
        argv = call['argv']
        self.assertEqual(argv[-2:], ['--', watch(A)])                          # rebuilt from the id: the playlist never reaches yt-dlp
        self.assertEqual(os.path.realpath(call['cwd']), os.path.realpath(os.path.join(self.inbox, '.fetching', A)))
        for want in ('--ignore-config', '--no-playlist', '-x'):
            self.assertIn(want, argv)
        for banned in ('--cookies', '--cookies-from-browser', '--user-agent', '--proxy', '--impersonate'):
            self.assertNotIn(banned, argv)
        self.assertIn('--ffmpeg-location', argv)

    def test_an_unknown_video_is_named_after_its_title_and_is_in_the_manifest_without_a_song(self):
        self.script[NEW] = {'title': 'Some / Prayer: (Official Audio)', 'uploader': 'A Choir'}
        res = self.fetch(watch(NEW))
        self.assertEqual(res['fetched'][0]['file'], f'Some Prayer (Official Audio) [{NEW}].mp3')
        self.assertIsNone(self.manifest()[NEW]['id'])
        self.assertEqual(self.manifest()[NEW]['uploader'], 'A Choir')

    def test_it_waits_between_videos_but_not_after_the_last_nor_for_one_that_is_skipped(self):
        self.fetch(ALPHA, BETA, GAMMA, delay=7)
        self.assertEqual(self.sleeps, [7, 7])
        self.sleeps.clear()
        self.fetch(ALPHA, BETA, GAMMA, delay=7)                                  # everything is skipped now
        self.assertEqual(self.sleeps, [])

    def test_what_was_fetched_before_is_skipped_and_force_fetches_it_again(self):
        self.fetch(ALPHA)
        n = len(self.calls())
        res = self.fetch(ALPHA)
        self.assertEqual((res['fetched'], len(res['skipped']), len(self.calls())), ([], 1, n))
        self.assertIn(f'already fetched on {TODAY} as {ALPHA}.mp3 (in the inbox)', res['skipped'][0][1])
        self.script[A] = {'seed': 2}
        res = self.fetch(ALPHA, force=True)
        self.assertEqual((len(res['fetched']), len(self.calls())), (1, n + 1))
        self.assertEqual(self.manifest()[A]['sha256'], analyzer.sha256_of(os.path.join(self.inbox, f'{ALPHA}.mp3')))   # a file fetched before is replaced

    def test_a_file_already_in_the_inbox_or_in_done_or_a_measured_song_is_not_fetched(self):
        self.put(f'{ALPHA}.wav')                                                 # supplied by hand
        self.put(f'Some Song [{B}].mp3', where='done')
        res = self.fetch(ALPHA, watch(B), GAMMA, store={'records': {GAMMA: {'measuredOn': '2026-12-01'}}})
        why = [w for _, w in res['skipped']]
        self.assertEqual(len(why), 3)
        self.assertIn(f'{ALPHA}.wav is already in the inbox', why[0])
        self.assertIn(f'Some Song [{B}].mp3 is already in done/', why[1])
        self.assertIn(f'{GAMMA} was measured on 2026-12-01', why[2])
        self.assertEqual(self.calls(), [])

    def test_a_private_or_removed_video_is_reported_and_the_others_are_still_fetched(self):
        self.script[A] = {'do': 'fail', 'stderr': "ERROR: [youtube] AAAAAAAAAAA: Private video. Sign in if you've been granted access to this video"}
        self.script[B] = {'do': 'fail', 'stderr': 'ERROR: [youtube] BBBBBBBBBBB: Video unavailable'}
        res = self.fetch(ALPHA, BETA, GAMMA)
        self.assertEqual([k for _, k, _ in res['failed']], ['private', 'unavailable'])
        self.assertEqual([e['file'] for e in res['fetched']], [f'{GAMMA}.mp3'])
        self.assertEqual(list(self.manifest()), [C])                             # a failed video leaves no entry: it is tried again next time
        self.assertIsNone(res['stopped'])
        self.assertFalse(os.path.exists(os.path.join(self.inbox, '.fetching')))

    def test_a_sign_in_request_stops_the_run_and_the_rest_is_not_even_asked_for(self):
        self.script[A] = {'do': 'fail', 'stderr': 'ERROR: [youtube] AAAAAAAAAAA: Sign in to confirm you’re not a bot. Use --cookies-from-browser or --cookies for the authentication.'}
        res = self.fetch(ALPHA, BETA, GAMMA)
        self.assertEqual(len(self.calls()), 1)
        self.assertEqual([i['id'] for i in res['left']], [BETA, GAMMA])
        self.assertIn('get around', res['stopped'])
        text = FY.summary_text(res, 'RUN')
        self.assertIn('stopped early', text)
        self.assertIn('2 more not fetched this time', text)
        self.assertNotIn('RUN', text)                                            # nothing was fetched: nothing to measure
        for c in self.calls():
            self.assertFalse([a for a in c['argv'] if 'cookies' in a])

    def test_a_rate_limit_stops_the_run_too(self):
        self.script[B] = {'do': 'fail', 'stderr': 'ERROR: Unable to download webpage: HTTP Error 429: Too Many Requests'}
        res = self.fetch(ALPHA, BETA, GAMMA)
        self.assertEqual(len(self.calls()), 2)
        self.assertEqual(([e['file'] for e in res['fetched']], [i['id'] for i in res['left']]), ([f'{ALPHA}.mp3'], [GAMMA]))
        self.assertIn('limiting', res['stopped'])

    def test_three_failures_in_a_row_that_are_not_about_the_video_stop_the_run(self):
        for v in (A, B, C):
            self.script[v] = {'do': 'fail', 'stderr': 'ERROR: [youtube] x: Unable to extract initial player response; please report this issue'}
        res = self.fetch(ALPHA, BETA, GAMMA, watch(D))
        self.assertEqual((len(res['failed']), len(self.calls()), len(res['left'])), (3, 3, 1))
        self.assertIn('three videos in a row', res['stopped'])
        self.assertIn('update yt-dlp', res['failed'][0][2])

    def test_two_such_failures_and_then_a_good_video_do_not(self):
        for v in (A, B):
            self.script[v] = {'do': 'fail', 'stderr': 'ERROR: unable to download video data: HTTP Error 403: Forbidden'}
        res = self.fetch(ALPHA, BETA, GAMMA, watch(D))
        self.assertEqual((len(res['failed']), len(res['fetched']), res['stopped']), (2, 2, None))

    def test_a_video_that_is_too_long_or_live_is_not_taken_and_the_run_goes_on(self):
        self.script[A] = {'do': 'filtered', 'title': 'Ten hours of prayers'}
        res = self.fetch(ALPHA, BETA)
        self.assertEqual([k for _, k, _ in res['failed']], ['filtered'])
        self.assertIn('--max-minutes', res['failed'][0][2])
        self.assertEqual([e['file'] for e in res['fetched']], [f'{BETA}.mp3'])

    def test_no_file_or_a_tiny_file_is_a_failure_and_nothing_is_moved_in(self):
        self.script[A], self.script[B] = {'do': 'nofile'}, {'do': 'tiny'}
        res = self.fetch(ALPHA, BETA)
        self.assertEqual([k for _, k, _ in res['failed']], ['nofile', 'nofile'])
        self.assertEqual([n for n in os.listdir(self.inbox) if n.endswith('.mp3')], [])

    def test_a_download_that_hangs_is_stopped_and_cleaned_up(self):
        self.script[A] = {'do': 'hang'}
        res = self.fetch(ALPHA, timeout=1)
        self.assertEqual(res['failed'][0][1], 'timeout')
        self.assertIn('1 seconds', res['failed'][0][2])
        self.assertFalse(os.path.exists(os.path.join(self.inbox, '.fetching')))

    def test_a_different_file_with_the_name_fetch_would_use_is_never_replaced(self):
        mine = self.put(f'{ALPHA}.mp3', b'mine' * 10000)
        res = self.fetch(ALPHA, force=True)
        self.assertEqual([k for _, k, _ in res['failed']], ['settle'])
        self.assertIn('was not fetched by this command', res['failed'][0][2])
        with open(mine, 'rb') as f:
            self.assertEqual(f.read(), b'mine' * 10000)
        self.assertEqual(self.manifest(), {})

    def test_the_limit_fetches_some_and_says_how_to_go_on(self):
        res = self.fetch(ALPHA, BETA, GAMMA, limit=2)
        self.assertEqual((len(res['fetched']), [i['id'] for i in res['left']]), (2, [GAMMA]))
        text = FY.summary_text(res, 'RUN CMD', limit=2)
        for want in ('fetched 2, skipped 0, failed 0', '1 more not fetched this time (--limit 2)', 'run the same command again', 'RUN CMD'):
            self.assertIn(want, text)
        res = self.fetch(ALPHA, BETA, GAMMA, limit=2)
        self.assertEqual(([e['file'] for e in res['fetched']], len(res['skipped'])), ([f'{GAMMA}.mp3'], 2))

    def test_a_dry_run_contacts_nothing_and_writes_nothing(self):
        res = self.fetch(ALPHA, watch(NEW), dry_run=True)
        self.assertEqual(self.calls(), [])
        self.assertFalse(os.path.exists(self.inbox))
        self.assertEqual([i['videoId'] for i in res['planned']], [A, NEW])
        joined = '\n'.join(self.lines)
        self.assertIn(f'would fetch {ALPHA}', joined)
        self.assertIn(f'[{NEW}].mp3', joined)

    def test_a_missing_tool_is_an_error_only_when_something_has_to_be_fetched(self):
        items = self.resolve(ALPHA)
        kw = dict(inbox=self.inbox, store={'records': {}}, out=self.lines.append, run=self.run_fn)
        with self.assertRaises(FY.ToolMissing) as c:
            FY.run_fetch(items, ytdlp=None, ffmpeg='/x/ffmpeg', ffprobe='/x/ffprobe', **kw)
        self.assertIn('pip install "yt-dlp[default]"', str(c.exception))
        with self.assertRaises(FY.ToolMissing) as c:
            FY.run_fetch(items, ytdlp=self.fake, ffmpeg=None, ffprobe=None, **kw)
        self.assertIn('brew install ffmpeg', str(c.exception))
        broken = os.path.join(self.tmp, 'bin', 'broken')
        with open(broken, 'w') as f:
            f.write('#!/bin/sh\nexit 3\n')
        os.chmod(broken, 0o755)
        with self.assertRaises(FY.ToolMissing) as c:
            FY.run_fetch(items, ytdlp=broken, ffmpeg='/x/ffmpeg', ffprobe='/x/ffprobe', **kw)
        self.assertIn('does not run', str(c.exception))
        self.assertFalse(os.path.exists(self.inbox))                              # nothing was created by the attempts
        self.fetch(ALPHA)                                                         # now it is fetched, and a run with no tools has nothing to do
        res = FY.run_fetch(items, ytdlp=None, ffmpeg=None, ffprobe=None, **kw)
        self.assertEqual(len(res['skipped']), 1)

    def test_a_ffmpeg_in_another_folder_than_ffprobe_is_left_to_the_path(self):
        self.fetch(ALPHA)
        self.assertIn('--ffmpeg-location', self.calls()[0]['argv'])
        FY.run_fetch(self.resolve(BETA), inbox=self.inbox, store={'records': {}}, ytdlp=self.fake, ffmpeg='/a/ffmpeg', ffprobe='/b/ffprobe', sleep=self.sleeps.append,
                     run=self.run_fn, today=TODAY, out=self.lines.append)
        self.assertNotIn('--ffmpeg-location', self.calls()[1]['argv'])

    def test_the_process_is_started_without_a_shell_and_without_input(self):
        seen = []

        def spy(cmd, **kw):
            seen.append((cmd, kw))
            return self.run_fn(cmd, **kw)
        FY.run_fetch(self.resolve(ALPHA), inbox=self.inbox, store={'records': {}}, ytdlp=self.fake, ffmpeg='/x/ffmpeg', ffprobe='/x/ffprobe', run=spy,
                     sleep=self.sleeps.append, today=TODAY, out=self.lines.append)
        self.assertEqual(len(seen), 2)
        for cmd, kw in seen:
            self.assertIsInstance(cmd, list)
            self.assertFalse(kw.get('shell'))
            self.assertEqual(kw.get('stdin'), subprocess.DEVNULL)
        self.assertEqual(seen[0][0][1:], ['--version'])

    def test_yt_dlp_is_given_the_runtime_that_was_found_and_a_missing_one_is_said_so(self):
        node = {'name': 'node', 'path': '/opt/homebrew/bin/node', 'version': '22.22.0', 'ok': True}
        self.fetch(ALPHA, js_runtime=node)
        argv = self.calls()[0]['argv']
        self.assertEqual(argv[argv.index('--js-runtimes') + 1], 'node:/opt/homebrew/bin/node')
        self.assertFalse([l for l in self.lines if l.startswith('note:')])
        self.lines.clear()
        self.fetch(BETA)                                                          # none found: it goes on, and says what may happen
        self.assertNotIn('--js-runtimes', self.calls()[1]['argv'])
        self.assertTrue([l for l in self.lines if l.startswith('note: no JavaScript runtime found')])
        self.lines.clear()
        self.fetch(GAMMA, js_runtime={**node, 'version': '20.1.0', 'ok': False})
        self.assertNotIn('--js-runtimes', self.calls()[2]['argv'])
        self.assertTrue([l for l in self.lines if 'node 20.1.0 is older than yt-dlp wants (22.0.0)' in l])

    def test_verbose_shows_the_command_and_what_yt_dlp_said_and_quiet_does_not(self):
        self.script[A] = {'do': 'fail', 'stderr': 'ERROR: [youtube] AAAAAAAAAAA: Video unavailable'}
        self.fetch(ALPHA)
        self.assertFalse([l for l in self.lines if 'Video unavailable' in l and '|' in l])
        self.lines.clear()
        self.fetch(ALPHA, verbose=True)
        text = '\n'.join(self.lines)
        self.assertIn('--ignore-config', text)
        self.assertIn('| ERROR: [youtube] AAAAAAAAAAA: Video unavailable', text)


class FetchThenRun(FetchCase):
    def run_(self, cat=None, **kw):
        args = dict(measure_fn=Measurers().audio, essentia_fn=None, after='move', min_age=0, today=TODAY, tags_fn=lambda p: {})
        args.update(kw)
        return analyzer.run_inbox(self.inbox, cat or self.cat, **args)

    def store(self, cat=None):
        return measured.load_store(cat or self.cat)['records']

    def manifest_text(self):
        with open(os.path.join(self.inbox, 'fetched.json'), encoding='utf-8') as f:
            return f.read()

    def test_a_fetched_song_is_measured_with_its_source_carried_into_the_store_and_the_report(self):
        self.fetch(ALPHA)
        before = self.manifest_text()
        result, report = self.run_()
        f = result['files'][0]
        self.assertEqual((f['status'], f['source']['url']), ('measured', watch(A)))
        e = self.store()[ALPHA]
        self.assertEqual(e['fetched'], {'url': watch(A), 'on': TODAY, 'by': 'yt-dlp 2026.12.01'})
        self.assertEqual(e['url'], watch(A))                                      # the record's own link, as the checker requires
        self.assertEqual(list(e), ['sha256', 'measuredOn', 'url', 'fetched', 'audio', 'tempo'])
        self.assertRegex(e['fetched']['url'], r'^https://www\.youtube\.com/watch\?v=[A-Za-z0-9_-]{11}$')
        self.assertRegex(e['fetched']['on'], r'^\d{4}-\d{2}-\d{2}$')
        self.assertIn(f'audio fetched from {watch(A)} on {TODAY}', report)
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'done', f'{ALPHA}.mp3')))
        self.assertEqual(self.manifest_text(), before)                            # run reads the manifest and never writes it
        res = self.fetch(ALPHA)                                                   # and a fetch now knows the song is measured and in done/
        self.assertEqual((res['fetched'], len(res['skipped'])), ([], 1))
        self.assertIn('in done/', res['skipped'][0][1])

    def test_the_page_of_the_measurement_is_the_record_link_that_carries_the_video_fetched(self):
        cat = os.path.join(self.tmp, 'two-links')
        make_catalog_dir(cat)
        path = os.path.join(cat, 'recordings', 'test.json')
        recs = read_json(path)
        recs[0]['links'] = [link('https://soundcloud.com/a/b', 'soundcloud'), link(watch(A))]                # the first link is not YouTube
        with open(path, 'w', encoding='utf-8') as f:
            f.write(dump_records(recs))
        self.catalog = matching.Catalog.load(cat)
        self.fetch(ALPHA)
        self.run_(cat=cat)
        self.assertEqual(self.store(cat)[ALPHA]['url'], watch(A))

    def test_a_fetched_file_that_needs_a_name_says_where_it_came_from_and_keeps_that_when_renamed(self):
        self.script[NEW] = {'title': 'Mystery Song', 'uploader': 'Some Choir'}
        self.fetch(watch(NEW))
        result, report = self.run_()
        self.assertIn(result['files'][0]['status'], ('unmatched', 'uncertain'))
        self.assertIn('## Needs a name', report)
        for want in ('Mystery Song', 'Some Choir', watch(NEW), f'fetched {TODAY}'):
            self.assertIn(want, report)
        os.rename(os.path.join(self.inbox, f'Mystery Song [{NEW}].mp3'), os.path.join(self.inbox, f'{BETA}.mp3'))      # a person decides what it is
        result, report = self.run_()
        e = self.store()[BETA]
        self.assertEqual(e['fetched']['url'], watch(NEW))                         # found again by the contents of the file
        self.assertEqual(e['url'], watch(B))                                      # the record's own page: that link is not the one fetched, and fetched says so
        self.assertIn(f'audio fetched from {watch(NEW)}', report)

    def test_a_file_supplied_by_hand_or_changed_after_fetching_carries_no_source(self):
        self.put(f'{BETA}.mp3', b'mine')
        self.fetch(ALPHA)
        with open(os.path.join(self.inbox, f'{ALPHA}.mp3'), 'wb') as f:
            f.write(b'changed after it was fetched')
        result, _ = self.run_()
        self.assertEqual(sorted(f['status'] for f in result['files']), ['measured', 'measured'])
        self.assertTrue(all('source' not in f for f in result['files']))
        self.assertTrue(all('fetched' not in e for e in self.store().values()))

    def test_a_manifest_that_cannot_be_read_does_not_stop_a_run(self):
        self.put(f'{ALPHA}.mp3', b'one')
        with open(os.path.join(self.inbox, 'fetched.json'), 'w') as f:
            f.write('not json {')
        result, report = self.run_()
        self.assertEqual(result['files'][0]['status'], 'measured')
        self.assertIn('## Warnings', report)
        self.assertIn('fetched.json', report)

    def test_run_never_fetches_and_never_starts_a_process(self):
        self.put(f'{ALPHA}.mp3', b'one')
        with mock.patch.object(FY, 'download', side_effect=AssertionError('run must not download')), \
                mock.patch.object(FY, 'run_fetch', side_effect=AssertionError('run must not fetch')), \
                mock.patch.object(subprocess, 'run', side_effect=AssertionError('run must not start a process here')):
            result, _ = self.run_()
        self.assertEqual(result['files'][0]['status'], 'measured')


class FetchCommandLine(FetchCase):
    def main(self, *argv, stdin=None, tools=True, runtime=False):
        out, err = io.StringIO(), io.StringIO()
        found = {'yt-dlp': self.fake, 'ffmpeg': '/x/ffmpeg', 'ffprobe': '/x/ffprobe'} if tools else {'ffmpeg': '/x/ffmpeg', 'ffprobe': '/x/ffprobe'}
        if runtime:
            found['node'] = self.fake_node
        self.sleeps.clear()
        with mock.patch.object(analyzer, 'CATALOG', self.cat), mock.patch.dict(os.environ, {'LOSTLAND_MUSIC_INBOX': self.inbox}), \
                mock.patch.object(FY, 'find_tool', lambda name, **kw: found.get(name)), mock.patch.object(FY, 'time', types.SimpleNamespace(sleep=self.sleeps.append)), \
                mock.patch.object(subprocess, 'run', self.run_fn), contextlib.redirect_stdout(out), contextlib.redirect_stderr(err), \
                mock.patch.object(sys, 'stdin', io.StringIO(stdin or '')):
            code = analyzer.main(list(argv))
        return code, out.getvalue(), err.getvalue()

    def test_fetch_from_the_command_line_saves_the_files_and_prints_the_command_to_run_next(self):
        code, out, err = self.main('fetch', ALPHA, watch(NEW))
        self.assertEqual((code, err), (0, ''))
        self.assertIn('fetched 2, skipped 0, failed 0', out)
        self.assertRegex(out, r'analyzer\.py run --min-age 0 --inbox ')
        self.assertIn('--after delete', out)
        self.assertEqual(self.sleeps, [10.0])
        self.assertTrue(os.path.exists(os.path.join(self.inbox, f'{ALPHA}.mp3')))

    def test_a_list_file_and_the_standard_input_are_read_and_a_bad_line_is_reported(self):
        path = os.path.join(self.tmp, 'urls.txt')
        with open(path, 'w', encoding='utf-8') as f:
            f.write(f'# my list\n{ALPHA}  # first\n\nnot-a-thing\n')
        code, out, err = self.main('fetch', '--file', path)
        self.assertEqual(code, 1)                                                # one line could not be taken
        self.assertIn('urls.txt, line 4: not-a-thing', out)
        self.assertIn('fetched 1', out)
        code, out, err = self.main('fetch', '--file', '-', stdin=f'{BETA}\n')
        self.assertEqual(code, 0, err)
        self.assertIn('fetched 1', out)

    def test_without_yt_dlp_it_says_how_to_install_it_and_fetches_nothing_but_a_dry_run_still_works(self):
        code, out, err = self.main('fetch', ALPHA, tools=False)
        self.assertEqual(code, 2)
        self.assertIn('pip install "yt-dlp[default]"', err)
        self.assertEqual([n for n in os.listdir(self.inbox) if n.endswith('.mp3')], [])
        code, out, err = self.main('fetch', '--dry-run', ALPHA, tools=False)
        self.assertEqual(code, 0, err)
        self.assertIn(f'would fetch {ALPHA}', out)

    def test_nothing_given_is_a_usage_error_and_a_wrong_file_is_too(self):
        code, out, err = self.main('fetch')
        self.assertEqual(code, 2)
        self.assertIn('nothing to fetch', err)
        code, out, err = self.main('fetch', '--file', os.path.join(self.tmp, 'missing.txt'))
        self.assertEqual(code, 2)
        self.assertIn('cannot read', err)

    def test_a_second_fetch_while_one_is_going_does_nothing_but_a_run_is_not_held_up(self):
        os.makedirs(self.inbox)
        with analyzer.Lock(self.inbox, FY.LOCK) as got:
            self.assertTrue(got)
            code, out, err = self.main('fetch', ALPHA)
            self.assertEqual(code, 0)
            self.assertIn('another fetch is in progress', out)
            self.assertEqual(self.calls(), [])
            with analyzer.Lock(self.inbox) as run_got:
                self.assertTrue(run_got)

    def test_the_delay_cannot_be_set_below_the_floor(self):
        code, out, err = self.main('fetch', '--delay', '0', ALPHA, BETA)
        self.assertEqual(code, 0, err)
        self.assertIn('--delay is at least 3 seconds', out)
        self.assertEqual(self.sleeps, [3.0])

    def test_the_runtime_found_on_this_computer_is_handed_to_yt_dlp(self):
        code, out, err = self.main('fetch', ALPHA, runtime=True)
        self.assertEqual(code, 0, err)
        argv = self.calls()[0]['argv']
        self.assertEqual(argv[argv.index('--js-runtimes') + 1], f'node:{self.fake_node}')
        self.assertNotIn('no JavaScript runtime', out)
        code, out, err = self.main('fetch', BETA)                                  # no runtime on this computer: it says so and goes on
        self.assertEqual(code, 0, err)
        self.assertIn('note: no JavaScript runtime found', out)
        self.assertNotIn('--js-runtimes', self.calls()[1]['argv'])

    def test_a_limit_below_zero_or_a_video_length_below_one_is_refused_and_a_delay_that_is_no_number_is_the_floor(self):
        for args in (('--limit', '-1'), ('--max-minutes', '0')):
            code, out, err = self.main('fetch', *args, ALPHA)
            self.assertEqual(code, 2, args)
            self.assertIn('--limit must be 0 or more', err)
        self.assertEqual(self.calls(), [])
        code, out, err = self.main('fetch', '--delay', 'nan', ALPHA, BETA)
        self.assertEqual(code, 0, err)
        self.assertEqual(self.sleeps, [3.0])

    def test_the_help_carries_the_note_about_what_youtube_allows(self):
        out = io.StringIO()
        with contextlib.redirect_stdout(out), self.assertRaises(SystemExit) as c:
            analyzer.main(['fetch', '--help'])
        self.assertEqual(c.exception.code, 0)
        text = ' '.join(out.getvalue().split())
        for want in ("YouTube's terms of service do not allow downloading", 'copyright', 'the choice is yours', 'no cookies'):
            self.assertIn(want, text)

    def test_the_command_to_run_next_is_the_one_that_is_running(self):
        cmd = analyzer.run_command(analyzer.DEFAULT_INBOX)
        self.assertTrue(cmd.endswith('analyzer.py run --min-age 0'), cmd)
        self.assertIn(os.path.basename(sys.executable), cmd)
        self.assertTrue(analyzer.run_command('/some/where else').endswith("run --min-age 0 --inbox '/some/where else'"))

    def doctor(self, found, version, js=None, ejs=None):
        out = io.StringIO()
        with mock.patch.object(FY, 'find_tool', lambda name, **kw: found.get(name)), mock.patch.object(FY, 'tool_version', lambda p, run=None: version), \
                mock.patch.object(FY, 'find_js_runtime', lambda *a, **k: js), mock.patch.object(FY, 'ejs_state', lambda p: ejs), \
                mock.patch.object(ME, 'native_ready', lambda cfg: (False, 'not looked at here')), mock.patch.object(ME, 'docker_ready', lambda cfg: (False, 'not looked at here')), \
                mock.patch.object(analyzer, 'CATALOG', self.cat), contextlib.redirect_stdout(out):
            analyzer.cmd_doctor(argparse.Namespace(inbox=self.inbox, essentia=None, models=None))
        return out.getvalue()

    def test_doctor_says_whether_yt_dlp_and_ffmpeg_are_there_and_how_to_install_what_is_not(self):
        both = {'yt-dlp': '/x/bin/yt-dlp', 'ffmpeg': '/opt/homebrew/bin/ffmpeg', 'ffprobe': '/opt/homebrew/bin/ffprobe'}
        node = {'name': 'node', 'path': '/opt/homebrew/bin/node', 'version': '22.22.0', 'ok': True}
        good = self.doctor(both, '2026.12.01', js=node, ejs='0.3.1')
        self.assertIn('[ok] yt-dlp: 2026.12.01 (/x/bin/yt-dlp)', good)
        self.assertIn('[ok] yt-dlp-ejs (the add-on YouTube needs): 0.3.1', good)
        self.assertIn('[ok] ffmpeg and ffprobe: /opt/homebrew/bin/ffmpeg', good)
        self.assertIn('[ok] JavaScript runtime: node 22.22.0 (/opt/homebrew/bin/node)', good)
        bad = self.doctor({}, None)
        self.assertRegex(bad, r'\[--\] yt-dlp: not found  -> \S*pip install "yt-dlp\[default\]"')
        self.assertIn('needs your OK', bad)
        self.assertIn('[--] ffmpeg and ffprobe: not found  -> brew install ffmpeg', bad)
        self.assertIn('[--] JavaScript runtime: none found  -> brew install deno', bad)
        self.assertNotIn('yt-dlp-ejs', bad)                                       # not looked for when yt-dlp itself is not there
        self.assertIn('found but does not run', self.doctor({'yt-dlp': '/x/bin/yt-dlp', 'ffmpeg': '/x', 'ffprobe': '/x'}, None))
        old = self.doctor(both, '2026.12.01', js={'name': 'node', 'path': '/n/node', 'version': '20.1.0', 'ok': False}, ejs=False)
        self.assertIn('[--] JavaScript runtime: node 20.1.0 at /n/node is older than the 22.0.0 yt-dlp wants', old)
        self.assertRegex(old, r'\[--\] yt-dlp-ejs \(the add-on YouTube needs\): not found  -> \S*pip install -U "yt-dlp\[default\]"')
        self.assertEqual(good.count('[!!]'), bad.count('[!!]'))                   # the fetch tools are optional: they never make doctor fail
        self.assertEqual(good.count('[!!]'), old.count('[!!]'))

    def test_the_other_commands_never_start_a_download(self):
        boom = mock.Mock(side_effect=AssertionError('only fetch may download'))
        self.put(f'{ALPHA}.mp3', b'one')
        with mock.patch.object(FY, 'download', boom), mock.patch.object(FY, 'run_fetch', boom), mock.patch.object(FY, 'build_command', boom), \
                mock.patch.object(ME, 'native_ready', lambda cfg: (False, 'x')), mock.patch.object(ME, 'docker_ready', lambda cfg: (False, 'x')):
            code, out, err = self.main('ids', '--out', '-')
            self.assertEqual(code, 0, err)
            self.assertIn(ALPHA, out)
            self.assertEqual(self.main('apply')[0], 0)
            self.assertIn('optional: fetch', self.main('doctor')[1])
        boom.assert_not_called()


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

    def test_a_fetched_block_names_a_youtube_address_a_day_and_a_tool_and_nothing_else(self):
        good = {'url': 'https://www.youtube.com/watch?v=abcdefghijk', 'on': TODAY, 'by': 'yt-dlp 2026.12.01'}
        code, out = self.broken(mutate=lambda r: None, store=lambda e, all_: e.__setitem__('fetched', dict(good)))
        self.assertEqual(code, 0, out[-400:])
        for bad, expected in (({**good, 'url': 'https://example.org/x'}, 'fetched.url must be the address'),
                              ({**good, 'url': 'https://www.youtube.com/watch?v=short'}, 'fetched.url must be the address'),
                              ({**good, 'url': 'https://youtu.be/abcdefghijk'}, 'fetched.url must be the address'),
                              ({k: v for k, v in good.items() if k != 'url'}, 'fetched.url must be the address'),
                              ({**good, 'on': 'yesterday'}, 'fetched.on must be a date'),
                              ({**good, 'by': ' '}, 'fetched.by must name the tool'),
                              ({**good, 'cookies': 'x'}, 'fetched has unknown key(s): cookies'),
                              ('yt-dlp', 'fetched must be an object'), (None, 'fetched must be an object'), ([good], 'fetched must be an object')):
            self.fails(expected, mutate=lambda r: None, store=lambda e, all_, b=bad: e.__setitem__('fetched', b))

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
        """No module opens a network connection itself. Only fetch_youtube.py (and analyzer.py, which names `fetch` in its help) knows a music
        site, and the only thing that goes near the network is yt-dlp, a separate program that fetch starts."""
        libraries = ('googlevideo', 'youtube_dl', 'pytube', 'urlopen', 'requests.get', 'urllib.request', 'http.client', 'aiohttp', 'httpx')
        sites = ('youtube.com/', 'yt-dlp')
        for fn in sorted(os.listdir(HERE)):
            if fn.endswith('.py') and fn != os.path.basename(__file__):
                with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                    text = f.read()
                for b in libraries:
                    self.assertNotIn(b, text, f'{fn} mentions {b}')
                if fn not in ('fetch_youtube.py', 'analyzer.py'):
                    for b in sites:
                        self.assertNotIn(b, text, f'{fn} mentions {b}')

    def test_fetch_starts_yt_dlp_as_a_program_with_a_list_of_arguments_and_nothing_else(self):
        for fn in ('fetch_youtube.py', 'analyzer.py'):
            with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                text = f.read()
            for b in ('shell=True', 'os.system', 'os.popen', '--cookies', '--user-agent', '--proxy', '--impersonate', 'import socket'):
                self.assertNotIn(b, text, f'{fn} mentions {b}')

    def test_the_setup_files_exist(self):
        for fn in ('SETUP-MAC.md', 'README.md', 'requirements.txt', 'requirements-essentia.txt', 'Dockerfile.essentia', 'fetch-models.sh',
                   'com.lostland.music-analyzer.plist', 'essentia_worker.py', 'fetch_youtube.py'):
            self.assertTrue(os.path.exists(os.path.join(HERE, fn)), fn)

    def test_every_guide_to_fetch_says_what_youtube_allows_and_leaves_the_choice_to_the_owner(self):
        for path in (os.path.join(ROOT, 'tasks', 'README.md'), os.path.join(HERE, 'README.md'), os.path.join(HERE, 'SETUP-MAC.md')):
            with open(path, encoding='utf-8') as f:
                text = ' '.join(f.read().split())
            self.assertIn("YouTube's terms of service do not allow downloading", text, path)
            self.assertIn('copyright', text, path)
            self.assertRegex(text, r"(owner's choice|choice is yours)", path)
        with open(os.path.join(HERE, 'SETUP-MAC.md'), encoding='utf-8') as f:
            self.assertIn('pip install "yt-dlp[default]"', f.read())             # the install line the owner is told to run, with their own OK

    def test_the_requirements_are_all_pinned(self):
        for fn in ('requirements.txt', 'requirements-essentia.txt'):
            with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                lines = [l.strip() for l in f if l.strip() and not l.startswith('#')]
            self.assertTrue(lines)
            for l in lines:
                self.assertRegex(l, r'^[A-Za-z0-9_.\-]+==[0-9][A-Za-z0-9.\-+]*$', fn)


if __name__ == '__main__':
    unittest.main(verbosity=1)
