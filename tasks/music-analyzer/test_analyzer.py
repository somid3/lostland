"""Tests of the music analyzer and of the measured basis of the catalog.   python3 -I tasks/music-analyzer/test_analyzer.py

Everything runs without audio models. Tests that need a tool skip when it is missing, and say so: numpy (the audio arithmetic),
ffmpeg and ffprobe (decoding, embedded tags), node (the checker), and librosa (the tempo tests on generated click tracks).
The tests of `fetch` start a stand-in program in place of yt-dlp: they never touch the network and need neither yt-dlp nor ffmpeg."""
import argparse, contextlib, copy, csv, importlib.util, io, json, os, re, shlex, shutil, subprocess, sys, tempfile, time, types, unittest, wave
from unittest import mock

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.abspath(os.path.join(HERE, '..', '..'))
CATALOG = os.path.join(ROOT, 'src/data/song-catalog')
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(ROOT, 'tasks', 'song-catalog'))
import analyzer, matching, measured  # noqa: E402
import fetch_youtube as FY  # noqa: E402
import essentia_worker as EW  # noqa: E402
import measure_essentia as ME  # noqa: E402
import measure_loudness as ML2  # noqa: E402
import lyrics_match as LM  # noqa: E402
import language_vote as LV  # noqa: E402
import measure_whisper as MW  # noqa: E402
import whisper_worker as WW  # noqa: E402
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


def key_block(tonic, mode, confidence, **over):
    profile = lambda strength: {'tonic': tonic, 'mode': mode, 'strength': strength}
    return {'tool': 'essentia', 'version': '2.1b6.dev1389', 'model': 'KeyExtractor temperley+edma', 'date': TODAY, 'tonic': tonic, 'mode': mode,
            'confidence': confidence, 'agreement': 'exact' if mode else 'tonic', 'profiles': {'temperley': profile(0.71), 'edma': profile(0.64)}, **over}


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

    def audio(self, path, here=None):
        self.audio_calls.append(os.path.basename(path))
        if self.fail_on and self.fail_on in path:
            raise RuntimeError('cannot decode this file')
        return {'audio': {'seconds': 200.0, 'rmsDb': -18.0, 'peakDb': -1.0, 'dynamicRangeDb': 9.0},
                'tempo': {**tempo_block(self.bpm, self.conf), 'details': {'steadiness': 1.0}}}

    def essentia(self, path):
        self.essentia_calls.append(os.path.basename(path))
        return {'essentia': {'version': '2.1b6.dev1389', 'date': TODAY, 'models': {'genres': genres({'Folk, World, & Country---Folk': 0.7})},
                             'scores': {'acoustic': {'model': 'mood_acoustic-discogs-effnet-1', 'value': 0.91}}},
                'unmapped': [{'field': 'genres', 'model': 'genre_discogs400-discogs-effnet-1', 'label': 'Non-Music---Religious', 'confidence': 0.55}],
                'key': key_block('D', 'minor', 0.64), 'warnings': []}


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
        self.m.audio = lambda p, here=None: {'audio': {'seconds': 5.0, 'rmsDb': -20.0, 'peakDb': -3.0, 'dynamicRangeDb': 4.0}, 'tempo': None}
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
                mock.patch.object(ME, 'native_check', lambda cfg: (None, 'not looked at here')), mock.patch.object(ME, 'docker_check', lambda cfg: (None, 'not looked at here')), \
                mock.patch.object(MW, 'check', lambda cfg: (None, 'not looked at here')), \
                mock.patch.object(analyzer, 'CATALOG', self.cat), contextlib.redirect_stdout(out):
            analyzer.cmd_doctor(argparse.Namespace(inbox=self.inbox, essentia=None, models=None, whisper=None, whisper_models=None, whisper_model=None))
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
                mock.patch.object(ME, 'native_check', lambda cfg: (None, 'x')), mock.patch.object(ME, 'docker_check', lambda cfg: (None, 'x')), \
                mock.patch.object(MW, 'check', lambda cfg: (None, 'x')):
            code, out, err = self.main('ids', '--out', '-')
            self.assertEqual(code, 0, err)
            self.assertIn(ALPHA, out)
            self.assertEqual(self.main('apply')[0], 0)
            self.assertIn('optional: fetch', self.main('doctor')[1])
        boom.assert_not_called()


# ---------- loudness (EBU R128) ----------
SUMMARY_8 = """[Parsed_ebur128_0 @ 0x74f9009140] Summary:

  Integrated loudness:
    I:         -14.2 LUFS
    Threshold: -24.3 LUFS

  Loudness range:
    LRA:         5.4 LU
    Threshold: -34.4 LUFS
    LRA low:   -19.0 LUFS
    LRA high:  -12.9 LUFS

  True peak:
    Peak:       -0.3 dBFS
[out#0/null @ 0x74f9008a80] video:0KiB audio:5625KiB subtitle:0KiB other streams:0KiB global headers:0KiB muxing overhead: unknown
"""


class Loudness(unittest.TestCase):
    def test_the_summary_of_ffmpeg_is_read_into_lufs_range_and_true_peak(self):
        self.assertEqual(ML2.parse_summary(SUMMARY_8), {'lufs': -14.2, 'lra': 5.4, 'truePeak': -0.3})

    def test_only_the_last_summary_counts_and_the_frame_lines_before_it_are_ignored(self):
        older = ('[Parsed_ebur128_0 @ 0x1] t: 0.1 M: -20.0 S: -120.7 I: -70.0 LUFS LRA: 0.0 LU FTPK: -3.0 dBFS TPK: -3.0 dBFS\n'
                 '[Parsed_ebur128_0 @ 0x1] t: 0.2 M: -19.0 S: -120.7 I: -19.0 LUFS LRA: 0.0 LU FTPK: -3.0 dBFS TPK: -3.0 dBFS\n' + SUMMARY_8)
        self.assertEqual(ML2.parse_summary(older)['lufs'], -14.2)

    def test_silence_a_too_short_file_and_no_summary_have_no_loudness(self):
        silent = SUMMARY_8.replace('-14.2 LUFS', '-70.0 LUFS').replace('-0.3 dBFS', '-inf dBFS')     # what ffmpeg prints for nothing above the gate
        self.assertIsNone(ML2.parse_summary(silent))
        self.assertIsNone(ML2.parse_summary('no summary here'))
        self.assertIsNone(ML2.parse_summary(''))
        self.assertIsNone(ML2.parse_summary(None))

    def test_a_range_or_a_peak_that_cannot_be_read_is_none_and_the_loudness_stays(self):
        got = ML2.parse_summary(SUMMARY_8.replace('-0.3 dBFS', '-inf dBFS').replace('5.4 LU', 'nan LU'))
        self.assertEqual(got, {'lufs': -14.2, 'lra': None, 'truePeak': None})

    def run_stub(self, stderr='', code=0, version='ffmpeg version 8.0.1 Copyright (c) 2000-2025 the FFmpeg developers\nbuilt with Apple clang'):
        calls = []

        def run(cmd, **kw):
            calls.append(cmd)
            if '-version' in cmd:
                return types.SimpleNamespace(returncode=0, stdout=version, stderr='')
            return types.SimpleNamespace(returncode=code, stdout='', stderr=stderr)
        run.calls = calls
        return run

    def test_a_measurement_names_the_tool_its_version_the_model_and_the_day(self):
        run = self.run_stub(SUMMARY_8)
        with mock.patch('shutil.which', return_value='/x/ffmpeg'):
            got = ML2.measure('/music/a.mp3', today='2026-12-14', run=run)
        self.assertEqual(got, {'tool': 'ffmpeg', 'version': '8.0.1', 'model': 'ebur128', 'date': '2026-12-14', 'lufs': -14.2, 'lra': 5.4, 'truePeak': -0.3})
        cmd = [c for c in run.calls if '-version' not in c][0]
        self.assertIn('ebur128=peak=true:dualmono=true', cmd)                    # the file as it is, a mono one as it sounds on two speakers
        self.assertNotIn('-ac', cmd)                                             # no downmix
        self.assertEqual(cmd[cmd.index('-i') + 1], '/music/a.mp3')

    def test_a_file_ffmpeg_cannot_read_is_an_error_a_silent_one_is_none_and_a_missing_ffmpeg_says_how_to_install_it(self):
        with mock.patch('shutil.which', return_value='/x/ffmpeg'):
            with self.assertRaises(ML2.LoudnessError) as c:
                ML2.measure('/music/a.mp3', run=self.run_stub('a.mp3: Invalid data found when processing input', code=1))
            self.assertIn('could not measure a.mp3', str(c.exception))
            self.assertIsNone(ML2.measure('/music/a.mp3', run=self.run_stub(SUMMARY_8.replace('-14.2', '-70.0'))))
        with mock.patch('shutil.which', return_value=None), self.assertRaises(ML2.LoudnessError) as c:
            ML2.measure('/music/a.mp3')
        self.assertIn('brew install ffmpeg', str(c.exception))

    def test_the_ebur128_filter_is_found_in_the_list_of_filters_or_reported_missing(self):
        listing = ' ... aresample        A->A       Resample audio data.\n ... ebur128           N->N       EBU R128 scanner.\n ... volume            A->A       Change input volume.\n'
        stub = lambda text: (lambda cmd, **kw: types.SimpleNamespace(returncode=0, stdout=text, stderr=''))
        self.assertTrue(ML2.has_filter(run=stub(listing)))
        self.assertFalse(ML2.has_filter(run=stub(listing.replace('ebur128', 'volumedetect'))))
        self.assertFalse(ML2.has_filter(run=stub('')))
        self.assertFalse(ML2.has_filter(ffmpeg='/no/such/ffmpeg'))

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg')
    def test_real_ffmpeg_reads_a_tone_and_a_tone_20_db_lower_20_lu_lower(self):
        with tempfile.TemporaryDirectory() as d:
            loud, quiet, silent = (os.path.join(d, n) for n in ('loud.wav', 'quiet.wav', 'silent.wav'))
            for path, vol in ((loud, '-6dB'), (quiet, '-26dB')):
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=997:duration=8:sample_rate=48000', '-af', f'volume={vol}',
                                '-ac', '2', path], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'anullsrc=r=44100:cl=stereo', '-t', '3', silent], check=True)
            a, b = ML2.measure(loud, today=TODAY), ML2.measure(quiet, today=TODAY)
            self.assertAlmostEqual(a['lufs'] - b['lufs'], 20.0, delta=0.3)
            self.assertLess(a['truePeak'], 0.0)
            self.assertAlmostEqual(a['lra'], 0.0, delta=0.5)                      # a steady tone has no range
            self.assertIsNone(ML2.measure(silent))

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg')
    def test_real_ffmpeg_reads_a_mono_file_like_the_same_sound_in_both_channels(self):
        with tempfile.TemporaryDirectory() as d:
            mono, both = os.path.join(d, 'mono.wav'), os.path.join(d, 'both.wav')
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', 'sine=frequency=997:duration=8:sample_rate=48000', '-af', 'volume=-14dB',
                            '-ac', '1', mono], check=True)
            subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', mono, '-af', 'pan=stereo|c0=c0|c1=c0', both], check=True)      # full level in both channels
            self.assertAlmostEqual(ML2.measure(mono)['lufs'], ML2.measure(both)['lufs'], delta=0.2)      # without dualmono the mono file reads 3 LU lower

    @unittest.skipUnless(HAVE['ffmpeg'], 'needs ffmpeg')
    def test_real_ffmpeg_reads_the_reference_signals_of_bs1770_to_a_tenth_of_a_lu(self):
        """ITU-R BS.1770: a 997 Hz sine that peaks at x dBFS in both channels is x LUFS, in one channel only x - 3.01 LUFS, and a mono file
        counts as the same sound in both channels. (ffmpeg's own `sine` source starts at -18 dBFS and upmixes with -3 dB: use aevalsrc for exact levels.)"""
        with tempfile.TemporaryDirectory() as d:
            def make(name, expression):
                path = os.path.join(d, name + '.wav')
                subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'lavfi', '-i', f'aevalsrc={expression}:s=48000:d=25', '-c:a', 'pcm_s16le', path], check=True)
                return path
            tone = '0.1*sin(2*PI*997*t)'                                     # 0.1 of full scale is -20 dBFS
            for name, expression, lufs in (('stereo', f'{tone}|{tone}', -20.0), ('mono', tone, -20.0), ('left only', f'{tone}|0', -23.0)):
                got = ML2.measure(make(name.replace(' ', '-'), expression))
                self.assertAlmostEqual(got['lufs'], lufs, delta=0.1, msg=name)
                self.assertAlmostEqual(got['truePeak'], -20.0, delta=0.1, msg=name)


# ---------- the words heard, compared with the texts ----------
TEXTS = {
    'en:prayers/one': {'lang': 'en', 'paras': ['O God, guide me to the shore of the endless sea and make my heart a lamp for the pilgrims who wander in the night',
                                               None]},
    'en:prayers/two': {'lang': 'en', 'paras': ['Blessed is the spot and the house and the place and the city where mention of God hath been made and glorified is His name']},
    'en:prayers/three': {'lang': 'en', 'paras': ['Praise be to Thee who hast opened the gates of mercy upon the faces of the weary and clothed the earth with the dawn']},
    'es:oraciones/uno': {'lang': 'es', 'paras': ['Dios mio guiame a la orilla del mar infinito y haz de mi corazon una lampara para los peregrinos que caminan en la noche']},
}
SUNG_ONE = ' '.join(TEXTS['en:prayers/one']['paras'][0:1])


def ref(key):
    lang, rest = key.split(':')
    work, section = rest.split('/')
    return {'lang': lang, 'work': work, 'section': section, 'paras': [0]}


class LyricsMatching(unittest.TestCase):
    def setUp(self):
        self.c = LM.Corpus(TEXTS)

    def test_the_words_of_the_stated_text_resemble_it_and_nothing_else_does(self):
        r = self.c.compare(SUNG_ONE, [ref('en:prayers/one')], lang='en')
        self.assertEqual(r['verdict'], 'resembles')
        self.assertEqual(r['closest'][0]['text'], 'en:prayers/one')
        self.assertGreater(r['stated']['en:prayers/one'], 0.9)
        self.assertLess(r['closest'][1]['score'], 0.25)

    def test_a_chorus_sung_three_times_scores_like_one_and_a_garbled_line_still_resembles(self):
        once = self.c.compare(SUNG_ONE, [ref('en:prayers/one')], lang='en')['stated']['en:prayers/one']
        thrice = self.c.compare(' '.join([SUNG_ONE] * 3), [ref('en:prayers/one')], lang='en')['stated']['en:prayers/one']
        self.assertAlmostEqual(once, thrice, delta=0.02)
        garbled = 'O Gad guide me to the shore of the endles see and mak my hart a lamp for the pilgrims who wonder in the nite'
        r = self.c.compare(garbled, [ref('en:prayers/one')], lang='en')
        self.assertEqual(r['verdict'], 'resembles')
        self.assertGreater(r['stated']['en:prayers/one'], 0.5)

    def test_words_that_look_like_another_text_than_the_stated_one_are_said_to_differ(self):
        r = self.c.compare(TEXTS['en:prayers/two']['paras'][0], [ref('en:prayers/one')], lang='en')
        self.assertEqual((r['verdict'], r['closest'][0]['text']), ('differs', 'en:prayers/two'))
        self.assertLess(r['stated']['en:prayers/one'], 0.3)

    def test_words_that_are_in_no_text_resemble_none_and_a_record_that_names_no_text_only_gets_a_lead(self):
        talk = 'we went down to the market on a rainy day and bought some bread and cheese for the picnic by the river'
        self.assertEqual(self.c.compare(talk, [ref('en:prayers/one')], lang='en')['verdict'], 'none')
        r = self.c.compare(SUNG_ONE, [], lang='en')
        self.assertEqual((r['verdict'], r['closest'][0]['text'], r['stated']), ('unclear', 'en:prayers/one', {}))

    def test_too_little_heard_proves_nothing_and_nothing_heard_is_none(self):
        r = self.c.compare('O God guide me', [ref('en:prayers/one')], lang='en')
        self.assertEqual(r['verdict'], 'unclear')
        self.assertIsNone(self.c.compare('', [], lang='en'))
        self.assertIsNone(self.c.compare('...', [], lang='en'))

    def test_only_texts_of_the_language_heard_are_candidates_but_a_named_text_is_always_compared(self):
        r = self.c.compare(TEXTS['es:oraciones/uno']['paras'][0], [ref('en:prayers/one')], lang='es')
        self.assertEqual(r['closest'][0]['text'], 'es:oraciones/uno')
        self.assertIn('en:prayers/one', r['stated'])                           # the record names an English text; it is compared and scores low
        self.assertEqual({c['text'] for c in r['closest']}, {'es:oraciones/uno', 'en:prayers/one'})

    def test_a_paragraph_the_catalog_does_not_hold_is_ignored_and_a_text_the_record_names_that_is_missing_is_skipped(self):
        r = self.c.compare(SUNG_ONE, [ref('en:prayers/one'), ref('en:prayers/missing')], lang='en')
        self.assertEqual(list(r['stated']), ['en:prayers/one'])

    def test_nothing_of_the_transcript_is_in_the_answer(self):
        transcript = 'zebra quiver ' + SUNG_ONE + ' xylophone'
        r = self.c.compare(transcript, [ref('en:prayers/one')], lang='en')
        text = json.dumps(r)
        for word in ('zebra', 'quiver', 'xylophone', 'shore', 'pilgrims'):
            self.assertNotIn(word, text)
        self.assertEqual(set(r), {'grams', 'closest', 'stated', 'verdict'})

    def test_a_long_text_does_not_contain_a_sentence_by_chance(self):
        long_text = ' '.join(f'{w} of the {w2} and the {w}' for w, w2 in zip('abcdefghij' * 40, 'klmnopqrst' * 40))
        c = LM.Corpus({**TEXTS, 'en:prayers/long': {'lang': 'en', 'paras': [long_text, SUNG_ONE]}})
        talk = 'we went down to the market on a rainy day and bought some bread and cheese for the picnic by the river'
        self.assertEqual(c.compare(talk, [], lang='en')['verdict'], 'none')

    def test_the_rules_of_the_file_move_the_lines(self):
        garbled = 'O Gad guide me to the shore of the endles see and mak my hart a lamp'
        self.assertEqual(self.c.compare(garbled, [ref('en:prayers/one')], lang='en', rules={'resemblesFrom': 0.99, 'minGrams': 10})['verdict'], 'none')

    def test_with_forty_percent_of_the_words_wrong_the_catalogs_own_texts_are_still_recognised(self):
        texts = read_json(os.path.join(CATALOG, 'texts.json'))
        corpus = LM.Corpus(texts)
        import random
        rng = random.Random(11)
        picked = [k for k, v in texts.items() if v['lang'] == 'en' and len(LM.words(LM.text_of(v))) >= 30][:12]
        hits = 0
        for k in picked:
            sung = ' '.join(LM.text_of(texts[k]).split()[:70])
            noisy = ' '.join(w for w in sung.split() if rng.random() > 0.2)                  # a fifth of the words lost ...
            noisy = ' '.join((w[:-2] + 'es') if len(w) > 3 and rng.random() < 0.2 else w for w in noisy.split())   # ... and a fifth garbled
            r = corpus.compare(noisy + ' ' + noisy[:len(noisy) // 2], [ref(k)], lang='en')
            hits += r['verdict'] == 'resembles'
        self.assertEqual(hits, len(picked))
        self.assertEqual(corpus.compare('hello world this is a song about nothing in particular at all and we sing la la la about the weather today',
                                        [], lang='en')['verdict'], 'none')


# ---------- more than one listener per file: blocks measured in the process, and listeners with a worker of their own ----------
def lang_block(**over):
    return {'tool': 'whisper.cpp', 'version': '1.8.0', 'model': 'large-v3-turbo', 'date': TODAY, 'windows': 5, 'voiced': 4,
            'languages': {'en': 0.93}, 'detected': 'en', 'confidence': 0.93, 'agreement': 1.0, **over}


class RunMore(unittest.TestCase):
    setUp, tearDown, run_, store, record, tree = Run.setUp, Run.tearDown, Run.run_, Run.store, Run.record, Run.tree

    def song(self, content=b'one'):
        return fake_audio(self.inbox, 'alpha-band-first-song.mp3', content)

    def with_loudness(self, lufs=-14.2, bpm=68.4):
        self.m.audio = lambda p, here=None: {'audio': {'seconds': 200.0, 'rmsDb': -18.0, 'peakDb': -1.0, 'dynamicRangeDb': 9.0},
                                  'loudness': {'tool': 'ffmpeg', 'version': '8.0.1', 'model': 'ebur128', 'date': TODAY, 'lufs': lufs, 'lra': 5.4, 'truePeak': -0.3},
                                  'tempo': tempo_block(bpm, 0.82)}

    def test_loudness_is_stored_between_the_audio_and_the_tempo_in_a_fixed_order(self):
        self.with_loudness()
        self.song()
        self.run_(measure_blocks=('audio', 'loudness'))
        self.assertEqual(list(self.store()['alpha-band-first-song']), ['sha256', 'measuredOn', 'url', 'audio', 'loudness', 'tempo'])
        self.assertEqual(self.store()['alpha-band-first-song']['loudness']['lufs'], -14.2)

    def test_a_block_added_later_is_added_alone_and_what_was_measured_before_is_not_replaced(self):
        self.song()
        self.run_()                                                            # the first run knew no loudness
        self.assertNotIn('loudness', self.store()['alpha-band-first-song'])
        self.with_loudness(bpm=140.0)                                          # a tempo the next listening would say: it must not replace the first
        self.song()
        result, _ = self.run_(measure_blocks=('audio', 'loudness'))
        e = self.store()['alpha-band-first-song']
        self.assertEqual(result['files'][0]['status'], 'measured')
        self.assertEqual((e['loudness']['lufs'], e['tempo']['bpm']), (-14.2, 68.4))
        self.assertEqual(list(e), ['sha256', 'measuredOn', 'url', 'audio', 'loudness', 'tempo'])
        self.song()
        result, _ = self.run_(measure_blocks=('audio', 'loudness'))
        self.assertEqual(result['files'][0]['status'], 'skipped')              # nothing lacks now

    def test_the_measuring_function_is_told_which_blocks_to_make_so_a_backfill_does_not_run_the_beat_tracker_again(self):
        seen = []
        loud = {'tool': 'ffmpeg', 'version': '8.0.1', 'model': 'ebur128', 'date': TODAY, 'lufs': -14.2, 'lra': 5.4, 'truePeak': -0.3}

        def measure(path, here):
            seen.append(list(here))
            got = {'loudness': loud} if 'loudness' in here else {}
            if 'audio' in here:
                got.update(audio={'seconds': 200.0, 'rmsDb': -18.0, 'peakDb': -1.0, 'dynamicRangeDb': 9.0}, tempo=tempo_block(68.4, 0.82))
            return got
        self.song()
        self.run_(measure_fn=measure, measure_blocks=('audio', 'loudness'))
        self.assertEqual(seen, [['audio', 'loudness']])
        s = measured.load_store(self.cat)
        del s['records']['alpha-band-first-song']['loudness']                    # measured before loudness was known
        measured.write_text_atomic(os.path.join(self.cat, 'measurements.json'), measured.dump_store(s))
        self.song()
        self.run_(measure_fn=measure, measure_blocks=('audio', 'loudness'))
        self.assertEqual(seen, [['audio', 'loudness'], ['loudness']])
        e = self.store()['alpha-band-first-song']
        self.assertEqual((e['loudness']['lufs'], e['tempo']['bpm'], e['audio']['seconds']), (-14.2, 68.4, 200.0))
        self.song()
        self.run_(measure_fn=measure, measure_blocks=('audio', 'loudness'), force=True)
        self.assertEqual(seen[-1], ['audio', 'loudness'])                          # forced: everything again

    def test_a_listener_with_a_worker_stores_its_block_once_and_runs_again_only_when_forced(self):
        calls = []

        def language(path, record):
            calls.append((os.path.basename(path), record['id']))
            return lang_block()
        self.song()
        self.run_(extras={'language': language})
        self.assertEqual(calls, [('alpha-band-first-song.mp3', 'alpha-band-first-song')])
        self.assertEqual(list(self.store()['alpha-band-first-song']), ['sha256', 'measuredOn', 'url', 'audio', 'tempo', 'language'])
        self.song()
        self.assertEqual(self.run_(extras={'language': language})[0]['files'][0]['status'], 'skipped')
        self.song()
        self.run_(extras={'language': language}, force=True)
        self.assertEqual(len(calls), 2)

    def test_one_listening_can_make_two_blocks_and_is_asked_only_for_the_ones_a_file_still_lacks(self):
        calls = []

        def whisper(path, record, need):
            calls.append(list(need))
            return {n: (lang_block() if n == 'language' else lyrics_block('resembles', {'en:prayers/one': 0.9}, [{'text': 'en:prayers/one', 'score': 0.9}])) for n in need}
        self.song()
        self.run_(extras={('language', 'lyrics'): whisper})
        self.assertEqual(calls, [['language', 'lyrics']])
        self.assertEqual(list(self.store()['alpha-band-first-song']), ['sha256', 'measuredOn', 'url', 'audio', 'tempo', 'language', 'lyrics'])
        s = measured.load_store(self.cat)
        del s['records']['alpha-band-first-song']['lyrics']                      # the language was listened to earlier; the words were not
        measured.write_text_atomic(os.path.join(self.cat, 'measurements.json'), measured.dump_store(s))
        self.song()
        self.run_(extras={('language', 'lyrics'): whisper})
        self.assertEqual(calls, [['language', 'lyrics'], ['lyrics']])
        self.song()
        self.assertEqual(self.run_(extras={('language', 'lyrics'): whisper})[0]['files'][0]['status'], 'skipped')
        self.assertEqual(len(calls), 2)

    def test_a_listener_that_finds_nothing_leaves_no_block_and_no_complaint(self):
        self.song()
        result, _ = self.run_(extras={'language': lambda p, r: None})
        self.assertNotIn('language', self.store()['alpha-band-first-song'])
        self.assertNotIn('partial', result['files'][0])

    def test_a_listener_that_fails_costs_only_its_own_block_and_the_file_stays_for_the_next_run(self):
        def boom(path, record):
            raise RuntimeError('the model was not found')
        self.song()
        result, report = self.run_(extras={'language': boom})
        f = result['files'][0]
        self.assertEqual(f['status'], 'measured')
        self.assertEqual(f['partial'], ['language: RuntimeError: the model was not found'])
        e = self.store()['alpha-band-first-song']
        self.assertEqual((e['audio']['seconds'], e['tempo']['bpm'], 'language' in e), (200.0, 68.4, False))
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))      # not moved
        self.assertIn('## Measured in part', report)
        self.assertIn('language: RuntimeError: the model was not found', report)
        calls = len(self.m.audio_calls)
        result, report = self.run_(extras={'language': lambda p, r: lang_block()})                  # fixed: only the missing block is made
        self.assertEqual(len(self.m.audio_calls), calls)
        self.assertEqual(self.store()['alpha-band-first-song']['language']['detected'], 'en')
        self.assertFalse(os.path.exists(os.path.join(self.inbox, 'alpha-band-first-song.mp3')))
        self.assertTrue(os.path.exists(os.path.join(self.inbox, 'done', 'alpha-band-first-song.mp3')))
        self.assertNotIn('Measured in part', report)

    def test_essentia_that_fails_costs_only_its_own_block_too(self):
        self.m.essentia = mock.Mock(side_effect=RuntimeError('Essentia (native) failed'))
        self.song()
        result, _ = self.run_(essentia=True)
        self.assertEqual(result['files'][0]['partial'], ['essentia, key: RuntimeError: Essentia (native) failed'])
        self.assertEqual(self.store()['alpha-band-first-song']['tempo']['bpm'], 68.4)
        self.assertEqual({'essentia', 'key'} & set(self.store()['alpha-band-first-song']), set())

    def test_essentia_and_the_key_come_from_one_listening_and_are_stored_in_a_fixed_order(self):
        self.song()
        result, report = self.run_(essentia=True)
        e = self.store()['alpha-band-first-song']
        self.assertEqual(list(e), ['sha256', 'measuredOn', 'url', 'audio', 'tempo', 'key', 'essentia'])
        self.assertEqual(self.m.essentia_calls, ['alpha-band-first-song.mp3'])
        self.assertEqual((e['key']['tonic'], e['key']['mode'], e['essentia']['scores']['acoustic']['value']), ('D', 'minor', 0.91))
        self.assertIn('| alpha-band-first-song | - | D minor (0.64) | acoustic 0.91 | - | - |', report)           # the report says what was heard
        self.assertIn('Non-Music---Religious', report)

    def test_a_key_the_worker_could_not_find_is_left_out_with_a_warning_and_essentia_is_not_asked_again_for_it(self):
        calls = []

        def essentia(path):
            calls.append(path)
            return {'essentia': {'version': '2.1b6.dev1389', 'date': TODAY, 'models': {'genres': genres({'Folk, World, & Country---Folk': 0.7})}}, 'unmapped': [],
                    'key': None, 'warnings': ['Essentia left out key: ValueError: no pitch']}
        self.song()
        _, report = self.run_(essentia_fn=essentia)
        self.assertNotIn('key', self.store()['alpha-band-first-song'])
        self.assertIn('## Warnings', report)
        self.assertIn('- Essentia left out key: ValueError: no pitch', report)
        self.song()
        result, _ = self.run_(essentia_fn=essentia)
        self.assertEqual((result['files'][0]['status'], len(calls)), ('skipped', 1))

    def test_an_essentia_function_that_returns_the_old_pair_still_works_and_makes_no_key(self):
        pair = lambda path: ({'version': '2.1b6.dev1389', 'date': TODAY, 'models': {'genres': genres({'Folk, World, & Country---Folk': 0.7})}},
                             [{'field': 'genres', 'model': 'm', 'label': 'Non-Music---Religious', 'confidence': 0.55}])
        self.song()
        _, report = self.run_(essentia_fn=pair)
        e = self.store()['alpha-band-first-song']
        self.assertEqual(('essentia' in e, 'key' in e), (True, False))
        self.assertIn('Non-Music---Religious', report)

    def test_the_warnings_of_a_run_are_those_of_the_fetch_manifest_and_those_of_essentia_together_and_each_once(self):
        with open(os.path.join(self.inbox, 'fetched.json'), 'w') as f:
            f.write('{broken')
        warn = lambda path: {'essentia': None, 'unmapped': [], 'key': None, 'warnings': ['Essentia left out danceability: RuntimeError: x']}
        self.song()
        self.song(b'two')
        fake_audio(self.inbox, 'beta-choir-second-song.mp3', b'three')
        result, report = self.run_(essentia_fn=warn)
        self.assertEqual(len(result['warnings']), 2)
        self.assertEqual(report.count('Essentia left out danceability'), 1)
        self.assertIn('Where fetched files came from is not recorded this time', report)

    def test_a_later_listener_adds_its_block_to_an_entry_without_losing_where_the_file_was_fetched_from(self):
        p = self.song()
        fetched = {'url': 'https://www.youtube.com/watch?v=AAAAAAAAAAA', 'on': '2026-12-01', 'by': 'yt-dlp 2026.12.01'}
        store = {'records': {'alpha-band-first-song': {'sha256': analyzer.sha256_of(p), 'measuredOn': TODAY, 'url': fetched['url'], 'fetched': fetched,
                                                       'audio': {'seconds': 200.0}, 'tempo': tempo_block(130.0, 0.8)}}}
        with open(os.path.join(self.cat, 'measurements.json'), 'w', encoding='utf-8') as f:
            f.write(measured.dump_store(store))
        result, _ = self.run_(extras={'language': lambda p, r: lang_block()})                    # a folder without fetched.json: a backfill
        e = self.store()['alpha-band-first-song']
        self.assertEqual((result['files'][0]['status'], e['fetched'], e['language']['detected'], e['tempo']['bpm']), ('measured', fetched, 'en', 130.0))

    def test_the_language_cell_says_a_winner_no_sung_words_or_a_language_the_catalog_does_not_use(self):
        cell = lambda **kw: analyzer.heard(entry(language=lang_block(**kw)), rec())[3]
        self.assertEqual(cell(), 'en 0.93 (stated en)')
        self.assertEqual(cell(detected=None, voiced=0, confidence=0.0), 'no sung words found (stated en)')
        self.assertEqual(cell(detected=None, voiced=3, voted=0, confidence=0.0, open={'detected': 'az', 'confidence': 0.75}), "outside the catalog's languages (az 0.75) (stated en)")
        self.assertEqual(cell(detected=None, voiced=3, confidence=0.0), 'no language voted (stated en)')
        self.assertEqual(analyzer.heard(entry(), rec())[3], '-')

    def test_the_key_cell_of_the_report_says_a_key_a_tonic_alone_no_clear_key_and_none(self):
        cell = lambda **kw: analyzer.heard(entry(**kw), rec())[1]
        self.assertEqual(cell(key=key_block('D', 'minor', 0.64)), 'D minor (0.64)')
        self.assertEqual(cell(key=key_block('D', None, 0.32)), 'D, mode unclear (0.32)')
        self.assertEqual(cell(key={**key_block('D', 'minor', 0.0), 'tonic': None, 'mode': None, 'agreement': 'none'}), 'no clear key')
        self.assertEqual(cell(key={**key_block('D', 'minor', 0.3), 'tonic': None, 'mode': None, 'agreement': 'relative',
                                   'profiles': {'temperley': {'tonic': 'E', 'mode': 'minor', 'strength': 0.9}, 'edma': {'tonic': 'G', 'mode': 'major', 'strength': 0.6}}}),
                         'G major or E minor (0.30)')
        self.assertEqual(cell(), '-')
        self.assertEqual(analyzer.heard(entry(essentia={**ess(), 'scores': {'acoustic': {'model': 'm', 'value': 0.912}, 'arousal': {'model': 'm', 'value': 3.0}}}), rec())[2], 'acoustic 0.91, arousal 3')

    def test_the_report_lists_what_was_heard_names_the_listeners_and_repeats_a_disagreeing_language_with_both_sides(self):
        self.with_loudness()
        self.song()
        result, report = self.run_(measure_blocks=('audio', 'loudness'), listening=('language: whisper.cpp large-v3-turbo',),
                                   extras={'language': lambda p, r: lang_block(detected='es', confidence=0.88),
                                           'lyrics': lambda p, r: lyrics_block('none', {}, [{'text': 'en:prayers/two', 'score': 0.2}])})
        self.assertIn('; language: whisper.cpp large-v3-turbo. After a file is handled', report)
        self.assertIn('## What was heard', report)
        self.assertIn('| alpha-band-first-song | -14.2 LUFS, range 5.4 LU | - | - | es 0.88 (stated en) | none (best en:prayers/two 0.20) |', report)
        self.assertIn('## Disagrees with a stated value', report)
        self.assertRegex(report, r'\| alpha-band-first-song \| lang \| the catalog says "en"; the singing sounds "es"')
        self.assertEqual(self.record('alpha-band-first-song')['lang'], 'en')

    def test_a_report_with_nothing_of_the_new_kinds_has_no_table_of_what_was_heard(self):
        self.song()
        _, report = self.run_()
        self.assertNotIn('What was heard', report)

    def test_a_dry_run_says_which_blocks_it_would_add(self):
        self.song()
        self.run_()
        self.song()
        result, report = self.run_(dry_run=True, extras={'language': lambda p, r: lang_block()}, measure_blocks=('audio', 'loudness'))
        self.assertEqual(result['files'][0]['plan'], 'add loudness, language')
        self.assertIn('would add loudness, language', report)
        self.assertNotIn('language', self.store()['alpha-band-first-song'])

    def test_a_different_file_for_the_record_drops_the_blocks_of_the_old_one_even_when_a_listener_is_off(self):
        self.song(b'one')
        self.run_(extras={'language': lambda p, r: lang_block()})
        self.song(b'two')
        self.run_()                                                            # the language listener is not on this time
        self.assertNotIn('language', self.store()['alpha-band-first-song'])


# ---------- what the sung language and the sung words say about the record ----------
CTX = {'id': 'test-song', 'url': URL, 'sha256': SHA}
LANG_RULES = {'language': {'minConfidence': 0.6, 'minAgreement': 0.5, 'ignoreWhenInstrumentalFrom': 0.8,
                           'engines': [{'match': 'whisper', 'languages': ['en', 'es', 'fa', 'ar', 'hi', 'ur', 'pt']}], 'closeLanguages': [['hi', 'ur'], ['es', 'pt']]}}


class SungLanguage(unittest.TestCase):
    def notes(self, stated, block, **more):
        r = rec(lang=stated)
        before = copy.deepcopy(r)
        out = measured.language_notes(r, entry(language=block, **more), LANG_RULES, CTX)
        self.assertEqual(r, before)                                            # a note, never a change
        return out

    def test_the_language_heard_that_is_the_stated_one_agrees(self):
        n = self.notes('en', lang_block())
        self.assertEqual(kinds(n), ['agrees'])
        self.assertIn('as the catalog says', n[0]['text'])

    def test_a_clear_other_language_is_a_disagreement_with_both_languages_and_the_proof_in_the_note(self):
        n = self.notes('en', lang_block(detected='es', confidence=0.88, languages={'es': 0.88, 'en': 0.05}))
        self.assertEqual((kinds(n), n[0]['field']), (['disagrees'], 'lang'))
        for part in ('"en"', '"es"', '0.88', 'whisper.cpp large-v3-turbo', '4 of 5 windows', 'the catalog is not changed'):
            self.assertIn(part, n[0]['text'])

    def test_an_uncertain_or_a_close_language_is_only_a_suggestion(self):
        self.assertEqual(kinds(self.notes('en', lang_block(detected='es', confidence=0.45))), ['suggested'])
        self.assertEqual(kinds(self.notes('en', lang_block(detected='es', confidence=0.9, agreement=0.4))), ['suggested'])
        close = self.notes('ur', lang_block(detected='hi', confidence=0.95))
        self.assertEqual(kinds(close), ['suggested'])
        self.assertIn('close to it', close[0]['text'])

    def test_nothing_is_said_when_nothing_was_sung_the_recording_is_instrumental_or_the_engine_lacks_the_stated_language(self):
        self.assertEqual(self.notes('en', lang_block(detected=None, confidence=0.0, voiced=0)), [])
        instrumental = {'essentia': ess(voice={'model': 'voice_instrumental-discogs-effnet-1', 'labels': {'instrumental': 0.93, 'voice': 0.07}})}
        self.assertEqual(self.notes('en', lang_block(detected='es', confidence=0.9), **instrumental), [])
        self.assertEqual(self.notes('zu', lang_block(detected='sw', confidence=0.9)), [])           # Zulu: the engine cannot name it
        self.assertEqual(self.notes('en', lang_block(detected='en')) != [], True)
        self.assertEqual(measured.language_notes(rec(lang=None), entry(language=lang_block()), LANG_RULES, CTX), [])
        self.assertEqual(measured.language_notes(rec(), entry(), LANG_RULES, CTX), [])

    def test_the_engine_is_found_by_a_part_of_its_tool_or_model_name_and_an_unknown_engine_is_compared_with_every_language(self):
        for tool, model in (('whisper.cpp', 'ggml-large-v3-turbo'), ('faster-whisper', 'large-v3'), ('mlx-whisper', 'mlx-community/x'), ('x', 'Whisper-small')):
            self.assertEqual(measured.engine_languages({'tool': tool, 'model': model}, LANG_RULES['language']), ['en', 'es', 'fa', 'ar', 'hi', 'ur', 'pt'])
        self.assertIsNone(measured.engine_languages({'tool': 'speechbrain', 'model': 'voxlingua107'}, LANG_RULES['language']))
        n = measured.language_notes(rec(lang='zu'), entry(language=lang_block(tool='speechbrain', model='voxlingua107', detected='sw', confidence=0.9)), LANG_RULES, CTX)
        self.assertEqual(kinds(n), ['disagrees'])                                  # this engine was not said to lack Zulu: it is compared

    def test_the_rules_of_the_catalog_say_what_whisper_can_name_and_a_stated_zulu_is_not_checked(self):
        eng = RULES['language']['engines'][0]
        self.assertEqual(eng['match'], 'whisper')
        self.assertEqual(len(eng['languages']), 100)
        for code in ('en', 'es', 'fa', 'ar', 'hi', 'ur', 'zh', 'ja', 'sw', 'cy', 'lo', 'ne'):
            self.assertIn(code, eng['languages'])
        for code in ('zu', 'xh', 'ss', 'bi'):
            self.assertNotIn(code, eng['languages'])                              # the languages of the catalog Whisper cannot name
        b = lang_block(detected='sw', confidence=0.95)
        self.assertEqual(measured.language_notes(rec(lang='zu'), entry(language=b), RULES, CTX), [])
        self.assertEqual(kinds(measured.language_notes(rec(lang='en'), entry(language=b), RULES, CTX)), ['disagrees'])

    def test_a_record_with_a_language_and_a_language_block_comes_out_of_apply_unchanged(self):
        r = rec(lang='en')
        before = copy.deepcopy(r)
        notes = measured.apply_to_record(r, entry(language=lang_block(detected='es', confidence=0.9)), RULES, VOCAB)
        self.assertEqual(r, before)
        self.assertEqual([n['kind'] for n in notes if n['field'] == 'lang'], ['disagrees'])


def lyrics_block(verdict, stated=None, closest=None, **over):
    return {'tool': 'whisper.cpp', 'version': '1.8.0', 'model': 'large-v3-turbo', 'date': TODAY, 'language': 'en', 'windows': 5, 'grams': 210, 'verdict': verdict,
            'stated': stated or {}, 'closest': closest or [], **over}


class SungWords(unittest.TestCase):
    ONE = {'lang': 'en', 'work': 'prayers', 'section': 'one', 'paras': [0]}

    def notes(self, block, texts=(ONE,)):
        r = rec(texts=list(texts))
        before = copy.deepcopy(r)
        out = measured.lyrics_notes(r, entry(lyrics=block), RULES, CTX)
        self.assertEqual(r, before)
        return out

    def test_words_that_resemble_the_stated_text_agree(self):
        n = self.notes(lyrics_block('resembles', {'en:prayers/one': 0.82}, [{'text': 'en:prayers/one', 'score': 0.82}]))
        self.assertEqual((kinds(n), n[0]['field']), (['agrees'], 'texts'))

    def test_words_that_look_more_like_another_text_disagree_naming_both(self):
        n = self.notes(lyrics_block('differs', {'en:prayers/one': 0.12}, [{'text': 'en:prayers/two', 'score': 0.91}]))
        self.assertEqual(kinds(n), ['disagrees'])
        for part in ('en:prayers/one 0.12', 'en:prayers/two', '0.91', 'the record is not changed'):
            self.assertIn(part, n[0]['text'])

    def test_no_resemblance_to_a_named_text_is_a_suggestion_to_look_and_none_to_a_record_that_names_no_text(self):
        self.assertEqual(kinds(self.notes(lyrics_block('none', {'en:prayers/one': 0.05}, [{'text': 'en:prayers/three', 'score': 0.2}]))), ['suggested'])
        self.assertEqual(self.notes(lyrics_block('none', {}, []), texts=()), [])

    def test_a_record_that_names_no_text_gets_a_lead_when_the_closest_text_is_close(self):
        n = self.notes(lyrics_block('unclear', {}, [{'text': 'en:prayers/two', 'score': 0.7}]), texts=())
        self.assertEqual(kinds(n), ['suggested'])
        self.assertIn('names no text', n[0]['text'])
        self.assertEqual(self.notes(lyrics_block('unclear', {}, [{'text': 'en:prayers/two', 'score': 0.2}]), texts=()), [])
        self.assertEqual(self.notes(lyrics_block('unclear', {'en:prayers/one': 0.2}, [])), [])

    def test_no_word_that_was_sung_is_in_a_note_or_a_block(self):
        r = rec(texts=[self.ONE])
        notes = measured.lyrics_notes(r, entry(lyrics=lyrics_block('differs', {'en:prayers/one': 0.1}, [{'text': 'en:prayers/two', 'score': 0.9}])), RULES, CTX)
        self.assertEqual(set(lyrics_block('resembles')) & {'text', 'transcript', 'words', 'lyrics'}, set())
        self.assertNotIn('"words"', json.dumps(notes))


# ---------- listening for the language: the vote, the worker (with a stand-in engine) and the analyzer's side (with a stand-in program) ----------
def win(voice, **probs):
    return {'voice': voice, 'probs': probs}


class LanguageVote(unittest.TestCase):
    def test_a_short_recording_is_one_stretch_and_a_long_one_gets_five_that_do_not_overlap_and_stay_inside(self):
        self.assertEqual(LV.plan_windows(0), [])
        self.assertEqual(LV.plan_windows(None), [])
        self.assertEqual(LV.plan_windows(20), [(0.0, 20.0)])
        self.assertEqual(LV.plan_windows(36), [(0.0, 36.0)])
        self.assertEqual(LV.plan_windows(40), [(5.0, 30.0)])
        self.assertEqual(LV.plan_windows(100), [(10.0, 30.0), (35.0, 30.0), (60.0, 30.0)])
        long = LV.plan_windows(240)
        self.assertEqual(len(long), 5)
        for (a, la), (b, _) in zip(long, long[1:]):
            self.assertLessEqual(a + la, b)
        self.assertGreaterEqual(long[0][0], 24.0)
        self.assertLessEqual(long[-1][0] + long[-1][1], 216.0)

    def test_no_stretch_ever_lies_outside_the_recording(self):
        for seconds in list(range(1, 130)) + [200, 301, 600, 1800]:
            for start, length in LV.plan_windows(seconds):
                self.assertGreaterEqual(start, 0.0, seconds)
                self.assertLessEqual(start + length, seconds + 0.06, seconds)

    def test_stretches_that_agree_give_a_clear_winner_with_full_agreement(self):
        got = LV.vote([win(20, en=0.9, es=0.05), win(18, en=0.8, es=0.1), win(25, en=0.95, de=0.02)])
        self.assertEqual((got['detected'], got['confidence'], got['agreement'], got['windows'], got['voiced']), ('en', 0.883, 1.0, 3, 3))
        self.assertEqual(list(got), ['windows', 'voiced', 'languages', 'detected', 'confidence', 'agreement'])
        self.assertEqual(got['languages']['en'], 0.883)

    def test_a_split_vote_is_won_by_the_higher_mean_probability_and_agreement_says_how_split(self):
        got = LV.vote([win(20, en=0.9), win(20, en=0.8), win(20, en=0.7), win(20, es=0.95), win(20, es=0.9)])
        self.assertEqual((got['detected'], got['agreement']), ('en', 0.6))
        self.assertAlmostEqual(got['confidence'], 0.48, places=2)                 # the mean over the five stretches, the others counting 0

    def test_a_stretch_without_enough_voice_does_not_vote_and_without_any_there_is_no_language(self):
        got = LV.vote([win(2.0, cy=0.9), win(30, en=0.7), win(4.9, nn=0.99)])
        self.assertEqual((got['windows'], got['voiced'], got['detected']), (3, 1, 'en'))
        none = LV.vote([win(0.0, cy=0.9), win(3.0, la=0.8)])
        self.assertEqual(none, {'windows': 2, 'voiced': 0, 'languages': {}, 'detected': None, 'confidence': 0.0, 'agreement': 0.0})
        self.assertEqual(LV.vote([])['detected'], None)
        self.assertEqual(LV.vote([{'voice': 30, 'probs': {}}, {'voice': 30}])['voiced'], 0)          # a stretch the model said nothing about

    def test_the_languages_kept_are_the_five_likeliest_over_one_percent_and_ties_go_by_code(self):
        got = LV.vote([win(30, en=0.4, es=0.2, fr=0.15, de=0.1, it=0.08, pt=0.05, nl=0.004)])
        self.assertEqual(list(got['languages']), ['en', 'es', 'fr', 'de', 'it'])
        tie = LV.vote([win(30, fa=0.5, ar=0.5)])
        self.assertEqual(tie['detected'], 'ar')


class FakeEngine:
    """What the worker asks of a speech model, answered from a table: no model, no audio."""

    def __init__(self, voice, probs, words=None):
        self.voice, self.probs, self.said, self.asked = list(voice), list(probs), list(words or []), []

    def voice_seconds(self, chunk):
        return self.voice.pop(0)

    def languages(self, chunk):
        return self.probs.pop(0)

    def words(self, chunk, language):
        self.asked.append(language)
        return self.said.pop(0)


class Samples:
    """A recording that is only its length: a slice says which seconds it is."""

    def __init__(self, seconds):
        self.n = int(seconds * WW.RATE)

    def __getitem__(self, s):
        return (s.start / WW.RATE, s.stop / WW.RATE)


class WhisperWorker(unittest.TestCase):
    def listen(self, engine, seconds=100, **kw):
        return WW.listen(engine, Samples(seconds), seconds, **kw)

    def test_each_stretch_is_asked_for_its_voice_and_its_languages_and_no_words_without_lyrics(self):
        e = FakeEngine([20.0, 0.4, 28.3], [{'en': 0.9}, {'cy': 0.3}, {'en': 0.8, 'es': 0.1}])
        got = self.listen(e)
        self.assertEqual([(w['start'], w['length'], w['voice']) for w in got['windows']], [(10.0, 30.0, 20.0), (35.0, 30.0, 0.4), (60.0, 30.0, 28.3)])
        self.assertEqual(got['windows'][2]['probs'], {'en': 0.8, 'es': 0.1})
        self.assertTrue(all('text' not in w for w in got['windows']))
        self.assertIsNone(got['lyricsLanguage'])
        self.assertEqual(e.asked, [])

    def test_with_lyrics_the_words_of_the_stretches_with_a_voice_are_written_down_in_the_language_voted(self):
        e = FakeEngine([20.0, 0.4, 28.3], [{'es': 0.9}, {'cy': 0.3}, {'es': 0.8}], words=['uno dos', 'tres cuatro'])
        got = self.listen(e, lyrics=True, hint='en')
        self.assertEqual((got['lyricsLanguage'], e.asked), ('es', ['es', 'es']))
        self.assertEqual([w.get('text') for w in got['windows']], ['uno dos', None, 'tres cuatro'])

    def test_when_the_vote_is_not_clear_the_language_the_catalog_states_is_used_and_without_one_nothing_is_written_down(self):
        unsure = lambda: FakeEngine([20.0, 20.0], [{'en': 0.3, 'es': 0.2}, {'cy': 0.4}], words=['a b', 'c d'])
        e = unsure()
        got = self.listen(e, seconds=70, lyrics=True, hint='fa')
        self.assertEqual((got['lyricsLanguage'], e.asked), ('fa', ['fa', 'fa']))
        e = unsure()
        got = self.listen(e, seconds=70, lyrics=True)
        self.assertEqual((got['lyricsLanguage'], e.asked), (None, []))
        self.assertTrue(all('text' not in w for w in got['windows']))

    def test_the_worker_names_the_sentinel_the_default_model_and_reads_only_a_16khz_mono_wav(self):
        self.assertEqual((WW.SENTINEL, WW.DEFAULT_MODEL), ('WHISPER-RESULT ', 'large-v3'))
        self.assertEqual((MW.SENTINEL, MW.DEFAULTS['model']), (WW.SENTINEL, WW.DEFAULT_MODEL))
        if not HAVE['numpy']:
            self.skipTest('needs numpy')
        with tempfile.TemporaryDirectory() as d:
            good, bad = os.path.join(d, 'good.wav'), os.path.join(d, 'bad.wav')
            write_wav(good, 0.25 * np.sin(2 * np.pi * 220 * np.arange(16000 * 2) / 16000), 16000)
            write_wav(bad, 0.25 * np.sin(2 * np.pi * 220 * np.arange(22050) / 22050), 22050)
            samples, seconds = WW.read_wav(good)
            self.assertAlmostEqual(seconds, 2.0, places=3)
            self.assertEqual(samples.dtype, np.float32)
            self.assertLessEqual(abs(float(samples.max())), 0.26)
            with self.assertRaises(ValueError):
                WW.read_wav(bad)

    def test_a_worker_without_faster_whisper_says_so_and_never_tries_the_network(self):
        with mock.patch.dict(sys.modules, {'faster_whisper': None}):
            found, fw = WW.problems('/nowhere', 'large-v3-turbo')
        self.assertEqual(len(found), 1)
        self.assertIn('faster-whisper cannot be imported', found[0])
        self.assertIsNone(fw)
        with open(os.path.join(HERE, 'whisper_worker.py'), encoding='utf-8') as f:
            text = f.read()
        self.assertIn('local_files_only=True', text)                           # the model is loaded from the folder, never fetched


def fake_wav(src, out, sr, ffmpeg='ffmpeg'):
    with open(out, 'wb') as f:
        f.write(b'wav')


STAND_IN = r'''
import json, os, sys
args = sys.argv[1:]
if '--check' in args:
    print('WHISPER-RESULT ' + json.dumps({'ok': MODE_OK, 'faster-whisper': '1.2.3', 'problems': PROBLEMS}))
    sys.exit(0)
if FAIL:
    print('the words heard: ' + SECRET)                      # the answer that must never reach an error message
    print('RuntimeError: the model broke', file=sys.stderr)
    sys.exit(3)
windows = [{'start': 10.0, 'length': 30.0, 'voice': 25.0, 'probs': {'es': 0.9, 'en': 0.05}}, {'start': 60.0, 'length': 30.0, 'voice': 2.0, 'probs': {'cy': 0.3}}]
if '--lyrics' in args:
    windows[0]['text'] = SECRET
print('noise before')
print('WHISPER-RESULT ' + json.dumps({'tool': 'faster-whisper', 'version': '1.2.3', 'model': args[args.index('--model') + 1], 'seconds': 100.0, 'took': 1.0,
                                      'windows': windows, 'lyricsLanguage': 'es' if '--lyrics' in args else None, 'argv': args,
                                      'env': {k: os.environ.get(k) for k in ('HF_HUB_OFFLINE', 'HF_HUB_DISABLE_TELEMETRY')}}))
'''


class MeasureWhisper(unittest.TestCase):
    SECRET = 'O Dios guiame a la orilla del mar infinito'

    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.worker = os.path.join(self.tmp, 'stand_in.py')
        self.cfg = MW.settings(python=sys.executable, models=os.path.join(self.tmp, 'models'), model='tiny')
        self.patches = [mock.patch.object(MW, 'WORKER', self.worker), mock.patch.object(MW, 'ffmpeg_wav', fake_wav)]
        for p in self.patches:
            p.start()
        self.stand_in()

    def tearDown(self):
        for p in self.patches:
            p.stop()
        shutil.rmtree(self.tmp)

    def stand_in(self, ok=True, problems=(), fail=False):
        with open(self.worker, 'w', encoding='utf-8') as f:
            f.write(STAND_IN.replace('MODE_OK', repr(ok)).replace('PROBLEMS', repr(list(problems))).replace('FAIL', repr(fail)).replace('SECRET', repr(self.SECRET)))

    def test_ready_when_the_worker_says_so_and_why_not_when_it_does_not(self):
        self.assertEqual(MW.ready(self.cfg), (True, ''))
        self.stand_in(ok=False, problems=['the model tiny is not in /x'])
        self.assertEqual(MW.ready(self.cfg), (False, 'the model tiny is not in /x'))
        self.assertEqual(MW.ready({**self.cfg, 'mode': 'off'}), (False, 'Whisper is switched off'))
        ok, why = MW.ready({**self.cfg, 'python': os.path.join(self.tmp, 'no-such-python')})
        self.assertFalse(ok)
        self.assertIn('no Python for Whisper at', why)
        self.assertIn('SETUP-MAC.md', why)
        self.stand_in()
        with open(self.worker, 'w') as f:
            f.write('print("hello")\n')
        ok, why = MW.ready(self.cfg)
        self.assertFalse(ok)
        self.assertIn('did not answer', why)

    def test_the_settings_come_from_the_defaults_then_the_environment_then_the_caller(self):
        s = MW.settings()
        self.assertTrue(s['python'].endswith(os.path.join('Lostland', 'whisper-venv', 'bin', 'python')))
        self.assertTrue(s['models'].endswith(os.path.join('Lostland', 'whisper-models')))
        with mock.patch.dict(os.environ, {'LOSTLAND_WHISPER': 'off', 'LOSTLAND_WHISPER_MODEL': 'small', 'LOSTLAND_WHISPER_MODELS': '~/w'}):
            s = MW.settings()
            self.assertEqual((s['mode'], s['model'], s['models']), ('off', 'small', os.path.expanduser('~/w')))
            self.assertEqual(MW.settings(model='medium', mode=None)['model'], 'medium')

    def test_listening_passes_the_options_and_leaves_no_file_behind(self):
        work = os.path.join(self.tmp, 'inbox')
        os.makedirs(work)
        raw = MW.listen(self.cfg, '/music/a.mp3', lyrics=True, hint='fa', work_dir=work)
        argv = raw['argv']
        self.assertEqual(argv[argv.index('--model') + 1], 'tiny')
        self.assertEqual(argv[argv.index('--windows') + 1], '5')
        self.assertEqual(argv[argv.index('--hint') + 1], 'fa')
        self.assertIn('--lyrics', argv)
        self.assertEqual(os.path.basename(argv[-1]), 'audio.wav')
        self.assertEqual(os.listdir(work), [])
        raw = MW.listen(self.cfg, '/music/a.mp3')
        self.assertNotIn('--lyrics', raw['argv'])
        self.assertNotIn('--hint', raw['argv'])

    def test_the_worker_is_started_offline_and_without_telemetry(self):
        self.assertEqual(MW.listen(self.cfg, '/music/a.mp3')['env'], {'HF_HUB_OFFLINE': '1', 'HF_HUB_DISABLE_TELEMETRY': '1'})

    def test_the_candidates_go_to_the_worker_only_when_the_words_are_written_down(self):
        argv = MW.listen(self.cfg, '/music/a.mp3', lyrics=True, hint='fa', candidates=['fa', 'en'])['argv']
        self.assertEqual(argv[argv.index('--candidates') + 1], 'fa,en')
        self.assertNotIn('--candidates', MW.listen(self.cfg, '/music/a.mp3', candidates=['fa', 'en'])['argv'])
        self.assertNotIn('--candidates', MW.listen(self.cfg, '/music/a.mp3', lyrics=True)['argv'])

    def test_a_restricted_language_block_keeps_what_the_vote_was_restricted_to_and_the_answer_without_it(self):
        b = MW.language_block(MW.listen(self.cfg, '/music/a.mp3'), TODAY, candidates=['es', 'en'])
        self.assertEqual(list(b), ['tool', 'version', 'model', 'date', 'windows', 'voiced', 'voted', 'languages', 'detected', 'confidence', 'agreement', 'restrictedTo', 'open'])
        self.assertEqual((b['detected'], b['confidence'], b['voted'], b['restrictedTo']), ('es', 0.947, 1, ['en', 'es']))
        self.assertEqual(b['open'], {'detected': 'es', 'confidence': 0.9})
        self.assertNotIn('restrictedTo', MW.language_block(MW.listen(self.cfg, '/music/a.mp3'), TODAY))

    def test_the_check_gives_the_workers_answer_and_ready_is_made_from_it(self):
        got, why = MW.check(self.cfg)
        self.assertEqual((got['ok'], got['faster-whisper'], why), (True, '1.2.3', ''))
        self.assertEqual(MW.check({**self.cfg, 'mode': 'off'}), (None, 'Whisper is switched off'))
        self.assertIsNone(MW.check({**self.cfg, 'python': os.path.join(self.tmp, 'no-such-python')})[0])

    def test_the_lines_doctor_prints_are_the_ones_the_scripts_take(self):
        self.assertEqual(MW.install_line(), 'python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt')
        self.assertEqual(MW.model_line('large-v3'), 'bash tasks/music-analyzer/fetch-whisper-model.sh')
        self.assertEqual(MW.model_line('turbo'), 'bash tasks/music-analyzer/fetch-whisper-model.sh ~/Lostland/whisper-models turbo')

    def test_a_worker_that_fails_gives_an_error_with_its_error_output_and_never_the_words_it_heard(self):
        self.stand_in(fail=True)
        with self.assertRaises(MW.WhisperError) as c:
            MW.listen(self.cfg, '/music/a.mp3', lyrics=True)
        self.assertIn('the model broke', str(c.exception))
        self.assertNotIn(self.SECRET, str(c.exception))
        self.assertNotIn('orilla', str(c.exception))

    def test_a_worker_that_prints_nothing_to_read_is_an_error_and_a_slow_one_times_out(self):
        with open(self.worker, 'w') as f:
            f.write('print("not json")\n')
        with self.assertRaises(MW.WhisperError) as c:
            MW.listen(self.cfg, '/music/a.mp3')
        self.assertIn('no answer', str(c.exception))
        with open(self.worker, 'w') as f:
            f.write('import time\ntime.sleep(30)\n')
        with self.assertRaises(MW.WhisperError) as c:
            MW.listen({**self.cfg, 'timeout': 1}, '/music/a.mp3')
        self.assertIn('did not finish within 1 seconds', str(c.exception))

    def test_the_language_block_is_the_vote_of_the_stretches_under_the_tool_that_heard_them(self):
        raw = MW.listen(self.cfg, '/music/a.mp3')
        b = MW.language_block(raw, TODAY)
        self.assertEqual(list(b), ['tool', 'version', 'model', 'date', 'windows', 'voiced', 'languages', 'detected', 'confidence', 'agreement'])
        self.assertEqual((b['tool'], b['version'], b['model'], b['date']), ('faster-whisper', '1.2.3', 'tiny', TODAY))
        self.assertEqual((b['windows'], b['voiced'], b['detected'], b['confidence'], b['agreement']), (2, 1, 'es', 0.9, 1.0))
        self.assertIsNone(MW.language_block({'tool': 'x', 'version': '1', 'model': 'm', 'windows': []}, TODAY))

    def test_the_lyrics_block_holds_scores_and_keys_and_not_one_word_of_what_was_heard(self):
        corpus = LM.Corpus({**TEXTS, 'es:oraciones/dos': {'lang': 'es', 'paras': ['Bendito sea el lugar y la casa y el sitio y la ciudad donde se ha hecho mencion de Dios']}})
        raw = MW.listen(self.cfg, '/music/a.mp3', lyrics=True)
        record = rec(lang='es', texts=[{'lang': 'es', 'work': 'oraciones', 'section': 'uno', 'paras': [0]}])
        b = MW.lyrics_block(raw, record, corpus, {'lyrics': {'minGrams': 10}}, TODAY)
        self.assertEqual((b['language'], b['windows'], b['verdict']), ('es', 1, 'resembles'))
        self.assertEqual(b['closest'][0]['text'], 'es:oraciones/uno')
        self.assertEqual(list(b['stated']), ['es:oraciones/uno'])
        text = json.dumps(b, ensure_ascii=False)
        for word in self.SECRET.split():
            if len(word) > 3:
                self.assertNotIn(word, text)
        self.assertEqual(list(b), ['tool', 'version', 'model', 'date', 'language', 'windows', 'grams', 'verdict', 'stated', 'closest'])

    def test_no_words_or_no_language_means_no_lyrics_block(self):
        corpus = LM.Corpus(TEXTS)
        raw = MW.listen(self.cfg, '/music/a.mp3')                              # without lyrics: no words, no language written in
        self.assertIsNone(MW.lyrics_block(raw, rec(), corpus, {}, TODAY))
        raw = MW.listen(self.cfg, '/music/a.mp3', lyrics=True)
        self.assertIsNone(MW.lyrics_block({**raw, 'lyricsLanguage': None}, rec(), corpus, {}, TODAY))
        self.assertIsNone(MW.lyrics_block({**raw, 'windows': [{'text': '  '}]}, rec(), corpus, {}, TODAY))


class WhisperListener(unittest.TestCase):
    """analyzer.whisper_listener: one listening makes the blocks that are needed, with the catalog's language as the hint."""

    def setUp(self):
        self.calls = []

        def listen(cfg, path, lyrics=False, hint=None, work_dir=None):
            self.calls.append({'lyrics': lyrics, 'hint': hint})
            windows = [{'start': 10.0, 'length': 30.0, 'voice': 25.0, 'probs': {'en': 0.9}}]
            if lyrics:
                windows[0]['text'] = TEXTS['en:prayers/one']['paras'][0]
            return {'tool': 'faster-whisper', 'version': '1.2.3', 'model': 'tiny', 'windows': windows, 'lyricsLanguage': 'en' if lyrics else None}
        self.listen = listen
        self.rules = RULES
        self.record = rec(lang='en', texts=[ref('en:prayers/one')])

    def make(self, lyrics):
        return analyzer.whisper_listener({}, self.rules, TODAY, lyrics=lyrics, corpus=lambda: LM.Corpus(TEXTS), listen=self.listen)

    def test_without_lyrics_only_the_language_is_made_and_the_catalogs_language_is_the_hint(self):
        names, fn = self.make(False)
        self.assertEqual(names, ('language',))
        got = fn('/a.mp3', self.record, ['language'])
        self.assertEqual(list(got), ['language'])
        self.assertEqual(self.calls, [{'lyrics': False, 'hint': 'en'}])

    def test_with_lyrics_one_listening_makes_both_blocks_and_only_what_is_still_needed(self):
        names, fn = self.make(True)
        self.assertEqual(names, ('language', 'lyrics'))
        got = fn('/a.mp3', self.record, ['language', 'lyrics'])
        self.assertEqual((got['language']['detected'], got['lyrics']['verdict']), ('en', 'resembles'))
        self.assertEqual(len(self.calls), 1)
        got = fn('/a.mp3', self.record, ['language'])                              # the words were compared before: not written down again
        self.assertEqual(list(got), ['language'])
        self.assertFalse(self.calls[1]['lyrics'])

    def test_a_language_the_model_cannot_name_is_no_hint(self):
        names, fn = self.make(True)
        fn('/a.mp3', rec(lang='zu'), ['language', 'lyrics'])
        self.assertEqual(self.calls[0]['hint'], None)
        fn('/a.mp3', rec(lang=None), ['language'])
        self.assertEqual(self.calls[1]['hint'], None)

    def candidates_run(self, rules=RULES, **kw):
        seen = []

        def listen(cfg, path, lyrics=False, hint=None, work_dir=None, candidates=None):
            seen.append(candidates)
            return {'tool': 'faster-whisper', 'version': '1.2.3', 'model': 'tiny', 'lyricsLanguage': None,
                    'windows': [{'start': 10.0, 'length': 30.0, 'voice': 25.0, 'probs': {'ps': 0.45, 'fa': 0.4}}]}
        names, fn = analyzer.whisper_listener({}, rules, TODAY, lyrics=False, corpus=lambda: None, listen=listen, **kw)
        return seen, fn

    def test_the_languages_the_catalog_uses_restrict_the_vote_to_those_the_model_can_name(self):
        asked = []
        seen, fn = self.candidates_run(languages=lambda: asked.append(1) or ['fa', 'en', 'zu', 'fa', 'ar'])
        b = fn('/a.mp3', rec(lang='fa'), ['language'])['language']
        self.assertEqual(seen, [['ar', 'en', 'fa']])                           # Zulu is not a language the model can name; every code once, sorted
        self.assertEqual((b['detected'], b['restrictedTo'], b['voted'], b['open']['detected']), ('fa', ['ar', 'en', 'fa'], 1, 'ps'))
        fn('/b.mp3', rec(lang='fa'), ['language'])
        self.assertEqual((len(asked), len(seen)), (1, 2))                       # the catalog is asked once for the whole run

    def test_the_restriction_can_be_switched_off_in_the_rules_and_is_not_made_without_a_list_of_languages(self):
        off = copy.deepcopy(RULES)
        off['language']['restrictToCatalog'] = False
        seen, fn = self.candidates_run(rules=off, languages=lambda: ['fa', 'en'])
        b = fn('/a.mp3', rec(lang='fa'), ['language'])['language']
        self.assertEqual((seen, b['detected'], 'restrictedTo' in b), ([None], 'ps', False))
        seen, fn = self.candidates_run()
        self.assertEqual(fn('/a.mp3', rec(lang='fa'), ['language'])['language']['detected'], 'ps')
        self.assertEqual(seen, [None])

    def test_the_corpus_is_built_only_when_words_are_compared_and_only_once(self):
        built = []
        names, fn = analyzer.whisper_listener({}, self.rules, TODAY, lyrics=True, corpus=lambda: built.append(1) or LM.Corpus(TEXTS), listen=self.listen)
        fn('/a.mp3', self.record, ['language'])
        self.assertEqual(built, [])
        fn('/a.mp3', self.record, ['language', 'lyrics'])
        self.assertEqual(built, [1])

    def test_after_a_run_with_lyrics_the_words_heard_are_in_no_file_only_the_key_of_the_closest_text_and_its_score(self):
        sung = TEXTS['en:prayers/one']['paras'][0]
        listened = []

        def listen(cfg, path, lyrics=False, hint=None, work_dir=None):
            listened.append(lyrics)
            return {'tool': 'faster-whisper', 'version': '1.2.3', 'model': 'tiny', 'lyricsLanguage': 'en' if lyrics else None,
                    'windows': [{'start': 10.0, 'length': 30.0, 'voice': 25.0, 'probs': {'en': 0.9}, **({'text': sung} if lyrics else {})}]}
        names, fn = analyzer.whisper_listener({}, RULES, TODAY, lyrics=True, corpus=lambda: LM.Corpus(TEXTS), listen=listen)
        tmp = tempfile.mkdtemp()
        try:
            cat, inbox = os.path.join(tmp, 'catalog'), os.path.join(tmp, 'inbox')
            os.makedirs(inbox)
            make_catalog_dir(cat)
            fake_audio(inbox, 'alpha-band-first-song.mp3')
            result, report = analyzer.run_inbox(inbox, cat, measure_fn=Measurers().audio, extras={names: fn}, min_age=0, today=TODAY, tags_fn=lambda p: {})
            self.assertEqual(listened, [True])
            e = measured.load_store(cat)['records']['alpha-band-first-song']
            self.assertEqual((e['lyrics']['closest'][0]['text'], e['lyrics']['verdict']), ('en:prayers/one', 'unclear'))     # the record names no text: a lead only
            self.assertIn('en:prayers/one', report)
            seen = 0
            for base in (inbox, cat):
                for dp, _, fs in os.walk(base):
                    for name in fs:
                        with open(os.path.join(dp, name), 'rb') as fh:
                            data = fh.read().decode('utf-8', 'replace')
                        seen += 1
                        for word in ('pilgrims', 'endless sea', 'lamp for', 'wander'):
                            self.assertNotIn(word, data, f'{name} holds a word that was sung')
            self.assertGreater(seen, 5)
        finally:
            shutil.rmtree(tmp)

    def test_a_failing_listening_is_the_runs_partial_measurement_and_the_other_blocks_are_stored(self):
        def broken(cfg, path, lyrics=False, hint=None, work_dir=None):
            raise MW.WhisperError('Whisper failed: the model broke')
        names, fn = analyzer.whisper_listener({}, self.rules, TODAY, lyrics=False, corpus=lambda: None, listen=broken)
        tmp = tempfile.mkdtemp()
        try:
            cat, inbox = os.path.join(tmp, 'catalog'), os.path.join(tmp, 'inbox')
            os.makedirs(inbox)
            make_catalog_dir(cat)
            fake_audio(inbox, 'alpha-band-first-song.mp3')
            m = Measurers()
            result, report = analyzer.run_inbox(inbox, cat, measure_fn=m.audio, extras={names: fn}, min_age=0, today=TODAY, tags_fn=lambda p: {})
            self.assertEqual(result['files'][0]['partial'], ['language: WhisperError: Whisper failed: the model broke'])
            self.assertEqual(measured.load_store(cat)['records']['alpha-band-first-song']['tempo']['bpm'], 68.4)
            self.assertIn('Measured in part', report)
        finally:
            shutil.rmtree(tmp)


# ---------- the vote restricted to the languages of the catalog ----------
class RestrictedVote(unittest.TestCase):
    PERSIAN = [win(25, ps=0.45, fa=0.30, ar=0.05), win(25, ps=0.40, fa=0.35, ur=0.05), win(25, ps=0.30, fa=0.40, ar=0.02)]      # sung in Persian; the model leans to Pashto

    def test_a_vote_restricted_to_the_languages_of_the_catalog_cuts_each_stretch_down_to_them_and_rescales(self):
        got = LV.vote(self.PERSIAN, candidates=['fa', 'en', 'ur', 'ar'])
        self.assertEqual((got['detected'], got['voiced'], got['voted'], got['agreement']), ('fa', 3, 3, 1.0))
        self.assertAlmostEqual(got['confidence'], 0.895, places=3)
        self.assertEqual(got['restrictedTo'], ['ar', 'en', 'fa', 'ur'])
        self.assertEqual(got['open'], {'detected': 'ps', 'confidence': 0.383})             # the model, with every language open, says Pashto
        self.assertEqual(list(got), ['windows', 'voiced', 'voted', 'languages', 'detected', 'confidence', 'agreement', 'restrictedTo', 'open'])
        self.assertEqual(LV.vote(self.PERSIAN)['detected'], 'ps')                          # and without the restriction the vote would have been wrong

    def test_a_stretch_whose_answer_lies_mostly_outside_the_candidates_does_not_vote(self):
        w = [win(25, az=0.75, fa=0.05), win(25, az=0.7, tr=0.1, fa=0.1), win(25, fa=0.6, az=0.2)]
        got = LV.vote(w, candidates=['en', 'fa', 'tr'])
        self.assertEqual((got['voiced'], got['voted'], got['detected'], got['confidence'], got['agreement']), (3, 1, 'fa', 1.0, 1.0))
        self.assertEqual(got['open'], {'detected': 'az', 'confidence': 0.55})
        stricter = LV.vote([win(25, az=0.6, fa=0.4)], candidates=['fa'], min_share=0.5)
        self.assertEqual((stricter['voted'], stricter['detected']), (0, None))
        self.assertEqual(LV.vote([win(25, az=0.6, fa=0.4)], candidates=['fa'], min_share=0.3)['detected'], 'fa')       # 0.4 of the answer is among the candidates

    def test_when_no_stretch_can_vote_there_is_no_language_and_the_open_answer_says_what_the_model_hears(self):
        got = LV.vote([win(25, az=0.75, fa=0.05), win(25, az=0.8)], candidates=['en', 'fa', 'tr'])
        self.assertEqual((got['voiced'], got['voted'], got['detected'], got['confidence'], got['agreement'], got['languages']), (2, 0, None, 0.0, 0.0, {}))
        self.assertEqual(got['open'], {'detected': 'az', 'confidence': 0.775})
        self.assertEqual(LV.vote(self.PERSIAN, candidates=[])['voted'], 0)                 # nothing allowed: nothing votes

    def test_without_a_voice_a_restricted_vote_has_nothing_open_and_nothing_voted(self):
        got = LV.vote([win(0.0, en=0.9)], candidates=['en'])
        self.assertEqual(got, {'windows': 1, 'voiced': 0, 'voted': 0, 'languages': {}, 'detected': None, 'confidence': 0.0, 'agreement': 0.0, 'restrictedTo': ['en']})


# ---------- the speech worker's engine, with a stand-in for faster-whisper ----------
def fake_faster_whisper(ranked=(), segments=(), stamps=(), detect=True, download_error=None):
    """({module name: module} to put in sys.modules, calls): stands in for faster_whisper, its voice detector and its download function."""
    calls = {'model': [], 'detect': [], 'transcribe': [], 'download': [], 'vad': []}
    fw = types.ModuleType('faster_whisper')
    fw.__version__ = '1.2.1'

    class WhisperModel:
        def __init__(self, name, **kw):
            calls['model'].append((name, kw))

        def transcribe(self, audio, **kw):
            calls['transcribe'].append(kw)
            return iter(segments), None
    if detect:
        def detect_language(self, audio, **kw):
            calls['detect'].append(kw)
            return 'fa', 0.4, list(ranked)
        WhisperModel.detect_language = detect_language
    fw.WhisperModel = WhisperModel
    vad = types.ModuleType('faster_whisper.vad')
    vad.VadOptions = lambda **kw: calls['vad'].append(kw) or kw
    vad.get_speech_timestamps = lambda chunk, options: list(stamps)
    utils = types.ModuleType('faster_whisper.utils')

    def download_model(name, cache_dir=None, local_files_only=False, **kw):
        calls['download'].append((name, cache_dir, local_files_only))
        if download_error:
            raise RuntimeError(download_error)
        return os.path.join(cache_dir or '', name)
    utils.download_model = download_model
    fw.vad, fw.utils = vad, utils
    return {'faster_whisper': fw, 'faster_whisper.vad': vad, 'faster_whisper.utils': utils}, calls


class WhisperEngine(unittest.TestCase):
    def test_the_model_is_loaded_from_the_folder_on_the_cpu_in_eight_bits_and_never_fetched(self):
        mods, calls = fake_faster_whisper()
        with mock.patch.dict(sys.modules, mods):
            WW.Engine('/models', 'tiny')
        self.assertEqual(calls['model'], [('tiny', {'device': 'cpu', 'compute_type': 'int8', 'download_root': '/models', 'local_files_only': True})])

    def test_every_language_above_a_sliver_is_kept_most_likely_first(self):
        mods, calls = fake_faster_whisper(ranked=[('ps', 0.3512), ('fa', 0.4), ('ur', 0.001), ('ar', 0.0004)])
        with mock.patch.dict(sys.modules, mods):
            got = WW.Engine('/models', 'tiny').languages([0.0] * 10)
        self.assertEqual(got, {'fa': 0.4, 'ps': 0.3512, 'ur': 0.001})
        self.assertEqual(list(got), ['fa', 'ps', 'ur'])
        self.assertEqual(calls['detect'], [{'vad_filter': False, 'language_detection_segments': 1}])

    def test_the_seconds_of_voice_come_from_the_voice_detector_of_faster_whisper(self):
        mods, calls = fake_faster_whisper(stamps=[{'start': 0, 'end': 16000 * 3}, {'start': 16000 * 10, 'end': 16000 * 12}])
        with mock.patch.dict(sys.modules, mods):
            self.assertEqual(WW.Engine('/models', 'tiny').voice_seconds([0.0] * 10), 5.0)
        self.assertEqual(calls['vad'], [{'min_silence_duration_ms': 500, 'speech_pad_ms': 100}])

    def test_the_words_of_a_segment_the_model_itself_thinks_is_not_speech_are_dropped(self):
        seg = lambda text, p=None: types.SimpleNamespace(text=text, **({} if p is None else {'no_speech_prob': p}))
        mods, calls = fake_faster_whisper(segments=[seg(' la la la ', 0.95), seg(' hello there ', 0.1), seg(' no estimate ')])
        with mock.patch.dict(sys.modules, mods):
            self.assertEqual(WW.Engine('/models', 'tiny').words([0.0] * 10, 'fa'), 'hello there no estimate')
        self.assertEqual(calls['transcribe'], [{'language': 'fa', 'task': 'transcribe', 'beam_size': 1, 'temperature': 0.0, 'condition_on_previous_text': False,
                                                'vad_filter': True, 'without_timestamps': True}])

    def test_a_segment_that_is_a_loop_is_dropped_however_sure_the_model_is_and_one_at_the_limit_is_kept(self):
        seg = lambda text, nsp, cr: types.SimpleNamespace(text=text, no_speech_prob=nsp, compression_ratio=cr)
        loops = [seg(' real words ', 0.6, 1.9), seg(' la la la la la la ', 0.57, 12.42), seg(' at the limit ', 0.2, 2.4), seg(' also a loop ', 0.81, 16.53),
                 seg(' not speech ', 0.95, 1.0)]
        self.assertEqual(WW.readable(loops), 'real words at the limit')                  # the ratios of 12.42 and 16.53 were measured on a sung Hindi recording
        self.assertEqual(WW.readable([seg(' only a loop ', 0.1, 3.0)]), '')
        self.assertEqual(WW.readable([]), '')
        self.assertEqual(WW.readable(iter([seg(' once ', 0.1, 1.0)])), 'once')          # faster-whisper hands over a generator
        self.assertEqual(WW.readable([types.SimpleNamespace(text=' bare '), types.SimpleNamespace(text=' none ', no_speech_prob=None, compression_ratio=None)]), 'bare none')
        mods, _ = fake_faster_whisper(segments=loops)
        with mock.patch.dict(sys.modules, mods):
            self.assertEqual(WW.Engine('/models', 'tiny').words([0.0] * 10, 'hi'), 'real words at the limit')

    def test_the_check_names_what_is_missing_and_only_ever_looks_in_the_folder(self):
        mods, calls = fake_faster_whisper()
        with mock.patch.dict(sys.modules, mods):
            self.assertEqual(WW.problems('/m', 'tiny')[0], [])
        self.assertEqual(calls['download'], [('tiny', '/m', True)])                    # local_files_only: a missing model is an error, never a download
        mods, _ = fake_faster_whisper(download_error='no such model here')
        with mock.patch.dict(sys.modules, mods):
            found, _ = WW.problems('/m', 'large-v3')
        self.assertEqual(len(found), 1)
        self.assertIn('the model large-v3 is not in /m (fetch-whisper-model.sh)', found[0])
        mods, _ = fake_faster_whisper(detect=False)
        with mock.patch.dict(sys.modules, mods):
            self.assertIn('has no detect_language', WW.problems('/m', 'tiny')[0][0])

    def test_the_worker_prints_its_check_as_one_line_after_the_sentinel_and_exits_with_the_result(self):
        for error, code, ok in ((None, 0, True), ('gone', 3, False)):
            mods, _ = fake_faster_whisper(download_error=error)
            out = io.StringIO()
            with mock.patch.dict(sys.modules, mods), mock.patch.object(sys, 'argv', ['whisper_worker.py', '--models', '/m', '--model', 'tiny', '--check']), contextlib.redirect_stdout(out):
                self.assertEqual(WW.main(), code)
            line = out.getvalue().strip()
            self.assertTrue(line.startswith(WW.SENTINEL))
            got = json.loads(line[len(WW.SENTINEL):])
            self.assertEqual((got['ok'], got['faster-whisper'], got['model']), (ok, '1.2.1', 'tiny'))
            self.assertEqual(bool(got['problems']), not ok)

    def test_the_words_are_written_in_the_language_the_vote_among_the_candidates_gives_not_the_one_the_open_vote_gives(self):
        probs = lambda: [{'ps': 0.45, 'fa': 0.30}, {'ps': 0.40, 'fa': 0.35}, {'ps': 0.30, 'fa': 0.40}]
        e = FakeEngine([20.0, 20.0, 20.0], probs(), words=['a', 'b', 'c'])
        got = WW.listen(e, Samples(100), 100, lyrics=True, hint='ar', candidates=['en', 'fa', 'ur'])
        self.assertEqual((got['lyricsLanguage'], e.asked), ('fa', ['fa', 'fa', 'fa']))
        e = FakeEngine([20.0, 20.0, 20.0], probs(), words=['a', 'b', 'c'])
        got = WW.listen(e, Samples(100), 100, lyrics=True, hint='ar')                 # open: Pashto at 0.38 is not sure enough, so the catalog's language
        self.assertEqual((got['lyricsLanguage'], e.asked), ('ar', ['ar', 'ar', 'ar']))

    def test_the_worker_takes_the_candidates_from_its_command_line(self):
        if not HAVE['numpy']:
            self.skipTest('needs numpy')
        seen = {}

        def listen(engine, samples, seconds, **kw):
            seen.update(kw)
            return {'windows': [], 'lyricsLanguage': None}
        mods, _ = fake_faster_whisper()
        with tempfile.TemporaryDirectory() as d:
            wav = os.path.join(d, 'a.wav')
            write_wav(wav, np.zeros(16000 * 2), 16000)
            argv = ['whisper_worker.py', '--models', d, '--model', 'tiny', '--lyrics', '--candidates', 'fa,en,,ur', wav]
            with mock.patch.dict(sys.modules, mods), mock.patch.object(sys, 'argv', argv), mock.patch.object(WW, 'listen', listen), mock.patch.object(WW, 'Engine', lambda *a: None), \
                    contextlib.redirect_stdout(io.StringIO()):
                self.assertEqual(WW.main(), 0)
        self.assertEqual((seen['candidates'], seen['lyrics']), (['fa', 'en', 'ur'], True))


# ---------- Essentia: the scores and the key (host side), and the worker with a stand-in for Essentia ----------
KEY_AGREE = {'temperley': {'tonic': 'D', 'mode': 'minor', 'strength': 0.71}, 'edma': {'tonic': 'D', 'mode': 'minor', 'strength': 0.64}}
EXTRA_MODELS = {
    'acoustic': {'model': 'mood_acoustic-discogs-effnet-1', 'labels': {'acoustic': 0.91, 'non_acoustic': 0.09}},
    'danceability': {'model': 'danceability-discogs-effnet-1', 'labels': {'danceable': 0.2, 'not_danceable': 0.8}},
    'arousal_valence': {'model': 'deam-msd-musicnn-2', 'labels': {'valence': 5.1234, 'arousal': 3.2}},
}


def raw_essentia(extras=True, key=KEY_AGREE, skipped=None):
    """What essentia_worker.py prints: the models it ran, the key from two profiles, and what it left out."""
    models = {'genres': {'model': 'genre_discogs400-discogs-effnet-1', 'labels': {'Folk, World, & Country---Folk': 0.7, 'Non-Music---Religious': 0.55}},
              'voice': {'model': 'voice_instrumental-discogs-effnet-1', 'labels': {'instrumental': 0.1, 'voice': 0.9}}}
    if extras:
        models.update(copy.deepcopy(EXTRA_MODELS))
    return {'essentia': '2.1b6.dev1177', 'seconds': 12.3, 'models': models, 'key': copy.deepcopy(key), 'skipped': skipped or {}}


class EssentiaBlocks(unittest.TestCase):
    def test_the_numbers_of_the_rules_are_stored_as_scores_with_the_model_that_made_each(self):
        block, unmapped = ME.to_store(raw_essentia(), RULES, TODAY)
        self.assertEqual(list(block), ['version', 'date', 'models', 'scores'])
        self.assertEqual(block['scores'], {'acoustic': {'model': 'mood_acoustic-discogs-effnet-1', 'value': 0.91},
                                           'danceability': {'model': 'danceability-discogs-effnet-1', 'value': 0.2},
                                           'arousal': {'model': 'deam-msd-musicnn-2', 'value': 3.2},
                                           'valence': {'model': 'deam-msd-musicnn-2', 'value': 5.123}})
        self.assertEqual(sorted(block['models']), ['genres', 'voice'])             # a score is not a label: it is not among the models of words
        self.assertEqual([u['label'] for u in unmapped], ['Non-Music---Religious'])

    def test_a_score_is_kept_inside_the_scale_of_its_rule_and_is_a_number_with_three_places(self):
        raw = raw_essentia()
        raw['models']['arousal_valence']['labels'] = {'valence': 0.2, 'arousal': 11.0}
        raw['models']['danceability']['labels'] = {'danceable': -0.0004, 'not_danceable': 1.0}
        s = ME.to_store(raw, RULES, TODAY)[0]['scores']
        self.assertEqual((s['valence']['value'], s['arousal']['value'], s['danceability']['value']), (1.0, 9.0, 0.0))
        self.assertTrue(all(isinstance(v['value'], float) for v in s.values()))

    def test_a_run_without_the_extra_models_has_no_scores_and_a_head_that_is_missing_loses_only_its_own(self):
        self.assertNotIn('scores', ME.to_store(raw_essentia(extras=False), RULES, TODAY)[0])
        raw = raw_essentia()
        del raw['models']['arousal_valence']
        self.assertEqual(sorted(ME.to_store(raw, RULES, TODAY)[0]['scores']), ['acoustic', 'danceability'])

    def test_scores_beside_the_labels_change_nothing_that_is_made_of_the_labels(self):
        with_scores, without = (ME.to_store(raw_essentia(extras=e), RULES, TODAY)[0] for e in (True, False))
        a, b = rec(), rec()
        apply(a, entry(essentia=with_scores))
        apply(b, entry(essentia=without))
        self.assertEqual(a, b)

    def test_a_key_both_profiles_name_is_the_key_with_the_weaker_strength_as_its_confidence(self):
        b = ME.key_block(raw_essentia(), TODAY)
        self.assertEqual((b['tonic'], b['mode'], b['confidence']), ('D', 'minor', 0.64))
        self.assertEqual(list(b), ['tool', 'version', 'model', 'date', 'tonic', 'mode', 'confidence', 'agreement', 'profiles'])
        self.assertEqual(b['agreement'], 'exact')
        self.assertEqual((b['tool'], b['version'], b['model'], b['date']), ('essentia', '2.1b6.dev1177', 'KeyExtractor temperley+edma', TODAY))
        self.assertEqual(b['profiles']['edma'], {'tonic': 'D', 'mode': 'minor', 'strength': 0.64})

    def test_profiles_that_agree_on_the_tonic_and_not_on_the_mode_give_the_tonic_alone_with_half_the_confidence(self):
        key = copy.deepcopy(KEY_AGREE)
        key['edma']['mode'] = 'major'                                              # music that is neither major nor minor reads one way or the other
        b = ME.key_block(raw_essentia(key=key), TODAY)
        self.assertEqual((b['tonic'], b['mode'], b['confidence'], b['agreement']), ('D', None, 0.32, 'tonic'))

    def test_profiles_that_do_not_agree_on_the_tonic_give_no_key_and_keep_what_each_said(self):
        key = copy.deepcopy(KEY_AGREE)
        key['edma']['tonic'] = 'F'                                                 # F minor: three semitones from the notes of D minor, which F major would share
        b = ME.key_block(raw_essentia(key=key), TODAY)
        self.assertEqual((b['tonic'], b['mode'], b['confidence'], b['agreement']), (None, None, 0.0, 'none'))
        self.assertEqual((b['profiles']['temperley']['tonic'], b['profiles']['edma']['tonic']), ('D', 'F'))

    def test_a_major_key_and_its_relative_minor_are_one_set_of_notes_so_the_tonic_is_in_doubt_and_both_answers_are_kept(self):
        for (t_tonic, t_mode), (e_tonic, e_mode) in ((('G', 'major'), ('E', 'minor')), (('D', 'minor'), ('F', 'major')), (('Eb', 'major'), ('C', 'minor')),
                                                     (('F#', 'minor'), ('A', 'major')), (('Bb', 'minor'), ('Db', 'major')), (('C#', 'minor'), ('E', 'major'))):
            key = {'temperley': {'tonic': t_tonic, 'mode': t_mode, 'strength': 0.7}, 'edma': {'tonic': e_tonic, 'mode': e_mode, 'strength': 0.9}}
            b = ME.key_block(raw_essentia(key=key), TODAY)
            self.assertEqual((b['tonic'], b['mode'], b['agreement'], b['confidence']), (None, None, 'relative', 0.35), (t_tonic, t_mode, e_tonic, e_mode))
            self.assertEqual(b['profiles'], {'temperley': {'tonic': t_tonic, 'mode': t_mode, 'strength': 0.7}, 'edma': {'tonic': e_tonic, 'mode': e_mode, 'strength': 0.9}})

    def test_keys_that_are_not_relatives_stay_no_key_and_a_note_the_table_does_not_know_is_never_a_relative(self):
        for a, b_ in ((('G', 'major'), ('E', 'major')), (('G', 'major'), ('D', 'minor')), (('A', 'minor'), ('A', 'minor')), (('Ab', 'major'), ('C', 'minor'))):
            key = {'temperley': {'tonic': a[0], 'mode': a[1], 'strength': 0.7}, 'edma': {'tonic': b_[0], 'mode': b_[1], 'strength': 0.8}}
            got = ME.key_block(raw_essentia(key=key), TODAY)['agreement']
            self.assertEqual(got, 'exact' if a == b_ else 'none', (a, b_))
        odd = {'temperley': {'tonic': 'H', 'mode': 'major', 'strength': 0.7}, 'edma': {'tonic': 'H', 'mode': 'minor', 'strength': 0.8}}
        self.assertEqual(ME.key_block(raw_essentia(key=odd), TODAY)['agreement'], 'tonic')
        odd['edma']['tonic'] = 'X'
        self.assertEqual(ME.key_block(raw_essentia(key=odd), TODAY)['agreement'], 'none')

    def test_one_profile_is_enough_and_no_profile_is_no_block(self):
        b = ME.key_block(raw_essentia(key={'edma': KEY_AGREE['edma']}), TODAY)
        self.assertEqual((b['tonic'], b['mode'], b['model'], b['agreement']), ('D', 'minor', 'KeyExtractor edma', 'exact'))
        self.assertIsNone(ME.key_block(raw_essentia(key=None), TODAY))
        self.assertIsNone(ME.key_block(raw_essentia(key={}), TODAY))

    def test_one_listening_gives_both_blocks_the_unmapped_labels_and_a_warning_for_each_thing_left_out(self):
        got = ME.to_blocks(raw_essentia(skipped={'key': 'ValueError: no pitch', 'danceability': 'RuntimeError: x'}), RULES, TODAY)
        self.assertEqual(sorted(got), ['essentia', 'key', 'unmapped', 'warnings'])
        self.assertEqual(got['warnings'], ['Essentia left out danceability: RuntimeError: x', 'Essentia left out key: ValueError: no pitch'])
        self.assertEqual(got['key']['tonic'], 'D')
        self.assertEqual(ME.to_blocks(raw_essentia(), RULES, TODAY)['warnings'], [])


STAND_IN_ESSENTIA = r'''
import json, sys
print('noise before')
if '--check' in sys.argv:
    print('ESSENTIA-RESULT ' + json.dumps({'ok': OK, 'essentia': '2.1b6.dev1177', 'problems': PROBLEMS, 'extras': ['acoustic'], 'extrasMissing': {'danceability': ['danceability-discogs-effnet-1.pb']}, 'key': True}))
'''


class MeasureEssentia(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.worker = os.path.join(self.tmp, 'stand_in.py')
        self.cfg = ME.settings(python=sys.executable, models=os.path.join(self.tmp, 'models'))
        self.patch = mock.patch.object(ME, 'WORKER', self.worker)
        self.patch.start()

    def tearDown(self):
        self.patch.stop()
        shutil.rmtree(self.tmp)

    def stand_in(self, ok=True, problems=()):
        with open(self.worker, 'w', encoding='utf-8') as f:
            f.write(STAND_IN_ESSENTIA.replace('OK', repr(ok)).replace('PROBLEMS', repr(list(problems))))

    def test_the_check_gives_the_workers_whole_answer_and_the_verdict_is_made_from_it(self):
        self.stand_in()
        got, why = ME.native_check(self.cfg)
        self.assertEqual((why, got['extras'], sorted(got['extrasMissing']), got['key']), ('', ['acoustic'], ['danceability'], True))
        self.assertEqual(ME.native_ready(self.cfg), (True, ''))
        self.stand_in(ok=False, problems=['missing model file x.pb', 'missing model file y.pb'])
        self.assertEqual(ME.native_ready(self.cfg), (False, 'missing model file x.pb; missing model file y.pb'))

    def test_a_missing_python_or_a_worker_that_says_nothing_is_no_answer_with_a_reason(self):
        got, why = ME.native_check({**self.cfg, 'python': os.path.join(self.tmp, 'no-such-python')})
        self.assertIsNone(got)
        self.assertIn('no Python for Essentia at', why)
        self.assertIn('SETUP-MAC.md', why)
        with open(self.worker, 'w') as f:
            f.write('print("hello")\n')
        got, why = ME.native_check(self.cfg)
        self.assertIsNone(got)
        self.assertIn('did not answer', why)
        self.assertEqual(ME.native_ready(self.cfg)[0], False)


# ---------- the Essentia worker, with a stand-in for essentia.standard ----------
CLASSES = {
    'genre_discogs400-discogs-effnet-1': ['Folk, World, & Country---Folk', 'Pop---Ballad', 'Rock---Folk Rock'],
    'mtg_jamendo_instrument-discogs-effnet-1': ['guitar', 'piano'], 'mtg_jamendo_moodtheme-discogs-effnet-1': ['happy', 'calm'],
    'voice_instrumental-discogs-effnet-1': ['instrumental', 'voice'], 'gender-discogs-effnet-1': ['female', 'male'],
    'mood_acoustic-discogs-effnet-1': ['acoustic', 'non_acoustic'], 'danceability-discogs-effnet-1': ['danceable', 'not_danceable'],
    'deam-msd-musicnn-2': ['valence', 'arousal'],
}
ROWS = {stem: [[0.2] * len(c), [0.4] * len(c)] for stem, c in CLASSES.items()}               # two patches: the mean is 0.3 for every class
ROWS['deam-msd-musicnn-2'] = [[4.0, 3.0], [6.0, 5.0]]


def make_models(d, extras=True, musicnn=True):
    stems = [EW.EMBEDDINGS['effnet'][0]] + [h[1] for h in EW.HEADS.values()]
    if extras:
        stems += [e[1] for e in EW.EXTRAS.values()] + ([EW.EMBEDDINGS['musicnn'][0]] if musicnn else [])
    for stem in stems:
        open(os.path.join(d, stem + '.pb'), 'wb').close()
        with open(os.path.join(d, stem + '.json'), 'w', encoding='utf-8') as f:
            json.dump({'classes': CLASSES.get(stem, [])}, f)


def fake_essentia(fail=(), key_error=None, algorithms=True):
    """A stand-in for essentia.standard: it records what is asked of it and answers from the tables above."""
    calls = {'loader': [], 'embedding': [], 'head': [], 'key': []}
    es = types.SimpleNamespace(calls=calls)
    es.MonoLoader = lambda **kw: calls['loader'].append(kw) or (lambda: 'SIGNAL')

    def embedding(name):
        def make(graphFilename, **kw):
            calls['embedding'].append((name, os.path.basename(graphFilename), kw))
            return lambda signal: 'EMBEDDING-' + name
        return make

    def head(graphFilename, **kw):
        stem = os.path.basename(graphFilename)[:-3]
        calls['head'].append((stem, kw))
        if stem in fail:
            raise RuntimeError(f'{stem} did not run')
        return lambda emb: ROWS[stem]

    def key_extractor(**kw):
        calls['key'].append(kw)
        if key_error:
            raise ValueError(key_error)
        return lambda signal: ('D', 'minor', 0.7123456) if kw['profileType'] == 'temperley' else ('D', 'minor', 1.4)
    es.TensorflowPredictEffnetDiscogs = embedding('effnet')
    es.TensorflowPredict2D = head
    if algorithms:
        es.TensorflowPredictMusiCNN = embedding('musicnn')
        es.KeyExtractor = key_extractor
    return es


class EssentiaWorker(unittest.TestCase):
    def setUp(self):
        if not HAVE['numpy']:
            self.skipTest('needs numpy')
        self.tmp = tempfile.mkdtemp()

    def tearDown(self):
        shutil.rmtree(self.tmp)

    def test_every_head_is_asked_with_its_own_arguments_and_its_labels_come_from_the_metadata_of_its_model(self):
        make_models(self.tmp)
        es = fake_essentia()
        models, key, skipped = EW.listen(es, self.tmp, '/x/a.wav')
        self.assertEqual(skipped, {})
        self.assertEqual(sorted(models), ['acoustic', 'arousal_valence', 'danceability', 'gender', 'genres', 'instruments', 'mood', 'voice'])
        self.assertEqual(models['genres'], {'model': 'genre_discogs400-discogs-effnet-1', 'labels': {'Folk, World, & Country---Folk': 0.3, 'Pop---Ballad': 0.3, 'Rock---Folk Rock': 0.3}})
        self.assertEqual(models['arousal_valence'], {'model': 'deam-msd-musicnn-2', 'labels': {'valence': 5.0, 'arousal': 4.0}})
        asked = dict(es.calls['head'])
        self.assertEqual(asked['genre_discogs400-discogs-effnet-1'], {'input': 'serving_default_model_Placeholder', 'output': 'PartitionedCall:0'})
        self.assertEqual((asked['voice_instrumental-discogs-effnet-1'], asked['mood_acoustic-discogs-effnet-1'], asked['danceability-discogs-effnet-1']), ({'output': 'model/Softmax'},) * 3)
        self.assertEqual((asked['deam-msd-musicnn-2'], asked['mtg_jamendo_instrument-discogs-effnet-1']), ({'output': 'model/Identity'}, {}))
        self.assertEqual(es.calls['loader'], [{'filename': '/x/a.wav', 'sampleRate': 16000, 'resampleQuality': 4}])

    def test_each_embedding_is_made_once_however_many_heads_use_it(self):
        make_models(self.tmp)
        es = fake_essentia()
        EW.listen(es, self.tmp, '/x/a.wav')
        self.assertEqual(es.calls['embedding'], [('effnet', 'discogs-effnet-bs64-1.pb', {'output': 'PartitionedCall:1'}),
                                                 ('musicnn', 'msd-musicnn-1.pb', {'output': 'model/dense/BiasAdd'})])

    def test_an_optional_head_whose_files_are_not_here_is_not_asked_and_one_that_fails_is_named_and_costs_nothing_else(self):
        make_models(self.tmp, musicnn=False)
        es = fake_essentia(fail=('danceability-discogs-effnet-1',))
        models, key, skipped = EW.listen(es, self.tmp, '/x/a.wav')
        self.assertEqual(sorted(models), ['acoustic', 'gender', 'genres', 'instruments', 'mood', 'voice'])
        self.assertEqual(list(skipped), ['danceability'])
        self.assertEqual(skipped['danceability'], 'RuntimeError: danceability-discogs-effnet-1 did not run')
        self.assertIsNotNone(key)
        self.assertNotIn('musicnn', [c[0] for c in es.calls['embedding']])

    def test_a_head_the_analyzer_needs_that_fails_fails_the_whole_listening(self):
        make_models(self.tmp)
        with self.assertRaises(RuntimeError):
            EW.listen(fake_essentia(fail=('voice_instrumental-discogs-effnet-1',)), self.tmp, '/x/a.wav')

    def test_a_head_whose_number_of_outputs_does_not_match_its_metadata_is_an_error_not_a_wrong_label(self):
        make_models(self.tmp)
        with open(os.path.join(self.tmp, 'gender-discogs-effnet-1.json'), 'w', encoding='utf-8') as f:
            json.dump({'classes': ['female', 'male', 'other']}, f)
        with self.assertRaises(RuntimeError) as c:
            EW.listen(fake_essentia(), self.tmp, '/x/a.wav')
        self.assertIn('gives 2 numbers but its metadata names 3 classes', str(c.exception))

    def test_the_key_is_asked_once_per_profile_and_the_strength_is_kept_between_zero_and_one(self):
        make_models(self.tmp, extras=False)
        es = fake_essentia()
        _, key, skipped = EW.listen(es, self.tmp, '/x/a.wav')
        self.assertEqual(es.calls['key'], [{'profileType': 'temperley', 'sampleRate': 16000}, {'profileType': 'edma', 'sampleRate': 16000}])
        self.assertEqual(key, {'temperley': {'tonic': 'D', 'mode': 'minor', 'strength': 0.712}, 'edma': {'tonic': 'D', 'mode': 'minor', 'strength': 1.0}})
        self.assertEqual(skipped, {})

    def test_a_key_that_fails_is_named_and_costs_nothing_else(self):
        make_models(self.tmp)
        models, key, skipped = EW.listen(fake_essentia(key_error='no pitch found'), self.tmp, '/x/a.wav')
        self.assertIsNone(key)
        self.assertEqual(skipped, {'key': 'ValueError: no pitch found'})
        self.assertIn('genres', models)

    def test_the_extras_that_can_be_asked_and_those_that_cannot_with_what_is_missing(self):
        make_models(self.tmp, musicnn=False)
        ready, missing = EW.extras_here(fake_essentia(), self.tmp)
        self.assertEqual(ready, ['acoustic', 'danceability'])
        self.assertEqual(missing, {'arousal_valence': ['msd-musicnn-1.pb', 'msd-musicnn-1.json']})
        make_models(self.tmp)
        ready, missing = EW.extras_here(fake_essentia(algorithms=False), self.tmp)
        self.assertEqual(ready, ['acoustic', 'danceability'])
        self.assertEqual(missing, {'arousal_valence': ['the Essentia algorithm TensorflowPredictMusiCNN']})

    def with_essentia(self, es, argv):
        mod = types.ModuleType('essentia')
        mod.__version__ = '2.1b6.dev1177'
        mod.standard = es
        out = io.StringIO()
        with mock.patch.dict(sys.modules, {'essentia': mod, 'essentia.standard': es}), mock.patch.object(sys, 'argv', ['essentia_worker.py'] + argv), contextlib.redirect_stdout(out):
            code = EW.main()
        line = out.getvalue().strip()
        self.assertTrue(line.startswith('ESSENTIA-RESULT '), line)
        return code, json.loads(line[len('ESSENTIA-RESULT '):])

    def test_the_check_names_the_ready_extras_what_the_others_lack_and_the_key_and_needs_only_the_five_heads_to_be_ok(self):
        make_models(self.tmp, musicnn=False)
        code, got = self.with_essentia(fake_essentia(), ['--models', self.tmp, '--check'])
        self.assertEqual((code, got['ok'], got['problems'], got['key'], got['essentia']), (0, True, [], True, '2.1b6.dev1177'))
        self.assertEqual((got['extras'], sorted(got['extrasMissing'])), (['acoustic', 'danceability'], ['arousal_valence']))
        os.remove(os.path.join(self.tmp, 'gender-discogs-effnet-1.pb'))
        code, got = self.with_essentia(fake_essentia(), ['--models', self.tmp, '--check'])
        self.assertEqual((code, got['ok'], got['problems']), (3, False, ['missing model file gender-discogs-effnet-1.pb']))

    def test_a_listening_prints_the_models_the_key_and_what_was_left_out_in_one_line(self):
        make_models(self.tmp, musicnn=False)
        wav = os.path.join(self.tmp, 'a.wav')
        open(wav, 'wb').close()
        code, got = self.with_essentia(fake_essentia(key_error='x'), ['--models', self.tmp, wav])
        self.assertEqual(code, 0)
        self.assertEqual(sorted(got), ['essentia', 'key', 'models', 'seconds', 'skipped'])
        self.assertEqual((got['key'], got['skipped']), (None, {'key': 'ValueError: x'}))
        self.assertEqual(got['models']['acoustic']['labels'], {'acoustic': 0.3, 'non_acoustic': 0.3})
        self.assertNotIn('arousal_valence', got['models'])


# ---------- what doctor says about the optional listeners ----------
class DoctorListeners(FetchCase):
    def doctor(self, essentia_says=None, whisper_says=None, **args):
        native = essentia_says or (None, 'no Python for Essentia at /x (SETUP-MAC.md, "Optional: Essentia", native route)')
        whisper = whisper_says or (None, 'no Python for Whisper at /y (SETUP-MAC.md, "Optional: Whisper")')
        # the model folders are inside the test's own temporary folder: the tests must not depend on what this machine has downloaded
        ns = dict(inbox=self.inbox, essentia=None, models=os.path.join(self.inbox, 'no-essentia-models'), whisper=None,
                  whisper_models=os.path.join(self.inbox, 'no-whisper-models'), whisper_model=None)
        ns.update(args)
        out = io.StringIO()
        with mock.patch.dict(os.environ), mock.patch.object(FY, 'find_tool', lambda name, **kw: None), mock.patch.object(FY, 'find_js_runtime', lambda *a, **k: None), \
                mock.patch.object(ME, 'native_check', lambda cfg: native), mock.patch.object(ME, 'docker_check', lambda cfg: (None, 'docker is not installed')), \
                mock.patch.object(MW, 'check', lambda cfg: whisper), mock.patch.object(analyzer, 'CATALOG', self.cat), contextlib.redirect_stdout(out):
            for k in [k for k in os.environ if k.startswith('LOSTLAND_')]:
                del os.environ[k]
            analyzer.cmd_doctor(argparse.Namespace(**ns))
        return out.getvalue()

    READY = ({'ok': True, 'essentia': '2.1b6.dev1177', 'problems': [], 'extras': ['acoustic', 'arousal_valence'],
              'extrasMissing': {'danceability': ['danceability-discogs-effnet-1.pb', 'danceability-discogs-effnet-1.json']}, 'key': True}, '')

    def test_a_ready_essentia_lists_its_extra_models_what_the_others_lack_and_the_key(self):
        out = self.doctor(essentia_says=self.READY)
        self.assertIn('[ok] native', out)
        self.assertIn('[ok] extra models: acoustic, arousal and valence', out)
        self.assertIn('[--] danceability is not ready (missing danceability-discogs-effnet-1.pb, danceability-discogs-effnet-1.json)  -> bash tasks/music-analyzer/fetch-models.sh', out)
        self.assertIn('[ok] key (KeyExtractor): in this Essentia', out)

    def test_the_last_line_of_doctor_names_every_listener_that_is_ready(self):
        self.assertEqual(analyzer.ready_line(True, False, False), 'ready to measure tempo and loudness')
        self.assertEqual(analyzer.ready_line(True, True, False), 'ready to measure tempo and loudness; also genre, instruments, mood, voice and key (Essentia)')
        self.assertEqual(analyzer.ready_line(True, False, True), 'ready to measure tempo and loudness; also the language sung (Whisper)')
        self.assertEqual(analyzer.ready_line(True, True, True),
                         'ready to measure tempo and loudness; also genre, instruments, mood, voice and key (Essentia); also the language sung (Whisper)')
        self.assertEqual(analyzer.ready_line(False, True, True), 'something required is missing (see !! above)')
        self.assertEqual(self.doctor().strip().splitlines()[-1], 'something required is missing (see !! above)')      # the test's folder has no inbox

    def test_without_the_extra_models_or_the_key_doctor_says_so(self):
        out = self.doctor(essentia_says=({'ok': True, 'essentia': 'x', 'problems': [], 'extras': [], 'extrasMissing': {'acoustic': ['a.pb']}, 'key': False}, ''))
        self.assertIn('[--] extra models: none', out)
        self.assertIn('[--] key (KeyExtractor): this Essentia has no KeyExtractor', out)

    def test_an_essentia_that_is_not_set_up_gets_no_lines_about_extras_or_the_key(self):
        out = self.doctor()
        self.assertIn('[--] native  -> no Python for Essentia at /x', out)
        self.assertNotIn('] extra models', out)
        self.assertNotIn('key (KeyExtractor)', out)

    def test_an_essentia_that_is_not_set_up_gets_the_two_commands_that_set_it_up_and_what_each_downloads(self):
        out = self.doctor()
        self.assertIn(ME.install_line() + '   (needs your OK: downloads packages from PyPI, about 108 MB)', out)
        self.assertIn('bash tasks/music-analyzer/fetch-models.sh   (needs your OK: downloads the models from essentia.upf.edu, about 31 MB)', out)
        self.assertEqual(ME.install_line(), 'python3.12 -m venv ~/Lostland/essentia-venv && ~/Lostland/essentia-venv/bin/pip install -r tasks/music-analyzer/requirements-essentia.txt')

    def test_an_essentia_that_answers_but_lacks_its_models_is_only_offered_the_models(self):
        sick = ({'ok': False, 'essentia': '2.1b6.dev1177', 'problems': ['missing discogs-effnet-bs64-1.pb'], 'extras': [], 'extrasMissing': {}, 'key': True}, '')
        out = self.doctor(essentia_says=sick)
        self.assertIn('[--] native  -> missing discogs-effnet-bs64-1.pb', out)
        self.assertNotIn(ME.install_line(), out)                     # the environment is there: nothing to install into it
        self.assertIn('fetch-models.sh   (needs your OK: downloads the models', out)

    def test_an_essentia_that_is_ready_or_switched_off_is_offered_nothing(self):
        for out in (self.doctor(essentia_says=self.READY), self.doctor(essentia='off')):
            self.assertNotIn(ME.install_line(), out)
            self.assertNotIn('downloads the models from essentia.upf.edu', out)

    def test_whisper_that_is_ready_says_its_version_and_one_that_is_not_says_why_and_the_two_commands_to_set_it_up(self):
        out = self.doctor(whisper_says=({'ok': True, 'faster-whisper': '1.2.1', 'model': 'large-v3', 'problems': []}, ''))
        self.assertIn('[ok] faster-whisper 1.2.1', out)
        self.assertNotIn('requirements-whisper.txt', out)
        out = self.doctor()
        self.assertIn('[--] faster-whisper  -> no Python for Whisper at /y', out)
        self.assertIn(MW.install_line() + '   (needs your OK: downloads packages from PyPI)', out)
        self.assertIn('bash tasks/music-analyzer/fetch-whisper-model.sh   (needs your OK: downloads the model from Hugging Face, about 3.1 GB)', out)
        out = self.doctor(whisper_model='turbo')
        self.assertIn('fetch-whisper-model.sh ~/Lostland/whisper-models turbo   (needs your OK: downloads the model from Hugging Face, about 1.6 GB)', out)

    def test_whisper_that_is_switched_off_is_not_offered_an_install(self):
        out = self.doctor(whisper_says=(None, 'Whisper is switched off'), whisper='off')
        self.assertIn('[--] faster-whisper  -> Whisper is switched off', out)
        self.assertNotIn('requirements-whisper.txt', out)

    def test_none_of_the_optional_listeners_makes_doctor_fail(self):
        everything = self.doctor(essentia_says=self.READY, whisper_says=({'ok': True, 'faster-whisper': '1.2.1', 'problems': []}, ''))
        nothing = self.doctor()
        self.assertEqual(everything.count('[!!]'), nothing.count('[!!]'))


# ---------- tasks/measure-songs.sh, with a stand-in for every program it starts ----------
class MeasureSongsScript(unittest.TestCase):
    SH = os.path.join(ROOT, 'tasks', 'measure-songs.sh')

    def setUp(self):
        if not shutil.which('bash'):
            self.skipTest('needs bash')
        self.tmp = tempfile.mkdtemp()
        self.home = os.path.join(self.tmp, 'home')
        self.log = os.path.join(self.tmp, 'log.txt')
        self.bin = os.path.join(self.tmp, 'bin')
        os.makedirs(self.bin)
        os.makedirs(os.path.join(self.home, 'Lostland', 'music-inbox'))
        self.program(os.path.join(self.bin, 'ffprobe'), 'echo "ffprobe $*" >> "$LOG"')
        self.program(os.path.join(self.bin, 'curl'), 'echo "curl $*" >> "$LOG"\nwhile [ $# -gt 0 ]; do [ "$1" = "-o" ] && echo x > "$2"; shift; done')
        self.program(os.path.join(self.bin, 'python3.12'), '''echo "python3.12 $*" >> "$LOG"
if [ "$1" = "-m" ] && [ "$2" = "venv" ]; then
  mkdir -p "$3/bin"
  printf '#!/bin/sh\\necho "venv-python $*" >> "$LOG"\\n' > "$3/bin/python"; chmod +x "$3/bin/python"
  printf '#!/bin/sh\\necho "pip $*" >> "$LOG"\\n' > "$3/bin/pip"; chmod +x "$3/bin/pip"
fi''')
        mine = os.path.join(self.home, 'Lostland', 'analyzer-venv', 'bin')                     # the analyzer's own environment is there already
        os.makedirs(mine)
        self.program(os.path.join(mine, 'python'), 'echo "analyzer-python $*" >> "$LOG"')

    def tearDown(self):
        shutil.rmtree(self.tmp)

    @staticmethod
    def program(path, body):
        with open(path, 'w') as f:
            f.write('#!/bin/sh\n' + body + '\n')
        os.chmod(path, 0o755)

    def run_(self, *args):
        env = {'HOME': self.home, 'PATH': self.bin + ':/usr/bin:/bin', 'LOG': self.log}
        r = subprocess.run(['bash', self.SH, *args], capture_output=True, text=True, env=env)
        return r, self.read_log().splitlines()

    def read_log(self):
        if not os.path.exists(self.log):
            return ''
        with open(self.log) as f:
            return f.read()

    def test_without_a_setup_flag_nothing_is_installed_or_fetched_and_the_arguments_reach_the_analyzer(self):
        r, log = self.run_('--dry-run')
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        self.assertEqual([l.split()[0] for l in log], ['analyzer-python', 'analyzer-python'])      # the check that librosa imports, then the run
        self.assertTrue(log[1].endswith('run --inbox ' + os.path.join(self.home, 'Lostland', 'music-inbox') + ' --min-age 0 --dry-run'), log[1])

    def test_the_setup_flags_make_the_two_environments_fetch_the_models_and_are_not_passed_on(self):
        r, log = self.run_('--setup-whisper', '--setup-essentia', '--dry-run')
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        text = '\n'.join(log)
        for want in ('python3.12 -m venv ' + os.path.join(self.home, 'Lostland', 'essentia-venv'), 'requirements-essentia.txt',
                     'curl --fail --location --silent --show-error --retry 10 --retry-all-errors --retry-delay 2 --connect-timeout 10 --speed-limit 20000 --speed-time 20 --max-time 900 -o ' + os.path.join(self.home, 'Lostland', 'essentia-models'),
                     'https://essentia.upf.edu/models/feature-extractors/musicnn/msd-musicnn-1.pb', 'https://essentia.upf.edu/models/classification-heads/deam/deam-msd-musicnn-2.pb',
                     'python3.12 -m venv ' + os.path.join(self.home, 'Lostland', 'whisper-venv'), 'requirements-whisper.txt',
                     'faster_whisper.utils import download_model', 'whisper_worker.py --models ' + os.path.join(self.home, 'Lostland', 'whisper-models') + ' --model large-v3 --check'):
            self.assertIn(want, text)
        self.assertEqual(text.count('--setup'), 0)
        self.assertTrue(log[-1].endswith(' --min-age 0 --dry-run'), log[-1])
        self.assertTrue(os.path.exists(os.path.join(self.home, 'Lostland', 'essentia-models', 'deam-msd-musicnn-2.json')))

    def test_a_setup_that_is_already_done_makes_no_new_environment_and_fetches_nothing_again(self):
        self.run_('--setup-essentia')
        before = self.read_log()
        r, log = self.run_('--setup-essentia')
        self.assertEqual(r.returncode, 0, r.stderr + r.stdout)
        again = self.read_log()[len(before):]
        self.assertNotIn('python3.12 -m venv', again)                          # the environment is there
        self.assertNotIn('curl', again)                                        # and so are the models

    def test_whisper_asks_for_its_own_environment_before_fetching_the_model(self):
        script = os.path.join(ROOT, 'tasks', 'music-analyzer', 'fetch-whisper-model.sh')
        r = subprocess.run(['bash', script], capture_output=True, text=True, env={'HOME': self.home, 'PATH': self.bin + ':/usr/bin:/bin', 'LOG': self.log})
        self.assertEqual(r.returncode, 1)
        self.assertIn('python3.12 -m venv ~/Lostland/whisper-venv && ~/Lostland/whisper-venv/bin/pip install -r tasks/music-analyzer/requirements-whisper.txt', r.stdout)


# ---------- the checker ----------
@unittest.skipUnless(HAVE['node'], 'needs node')
class Checker(unittest.TestCase):
    """The checker on a copy of the real catalog with one recording measured, and on copies broken in one way each. The copy is taken back
    to before anything was measured first: the real catalog holds the measurements of the real songs, and these tests make their own."""
    RID = 'karim-rushdy-the-fire-tablet'

    @staticmethod
    def unmeasure(d):
        """Every sound field of every recording of the catalog copy `d` as it was before any measurement was applied; measurements.json is
        left for the caller to write."""
        for fn in sorted(os.listdir(os.path.join(d, 'recordings'))):
            p = os.path.join(d, 'recordings', fn)
            with open(p, encoding='utf-8') as f:
                recs = json.load(f)
            for r in recs:
                for field in measured.FIELDS:
                    if field in r:
                        r[field] = measured.undo(r[field])
            with open(p, 'w', encoding='utf-8') as f:
                f.write(dump_records(recs))

    @classmethod
    def setUpClass(cls):
        cls.tmp = tempfile.mkdtemp()
        cls.base = os.path.join(cls.tmp, 'base')
        shutil.copytree(CATALOG, cls.base, ignore=shutil.ignore_patterns('*.md'))
        cls.unmeasure(cls.base)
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

    # ---- the blocks of the listeners that came later: loudness, language, lyrics ----
    GOOD_LOUDNESS = {'tool': 'ffmpeg', 'version': '8.0.1', 'model': 'ebur128', 'date': TODAY, 'lufs': -14.2, 'lra': 5.4, 'truePeak': -0.3}

    def put(self, name, block):
        return lambda e, all_: e.__setitem__(name, block)

    def two_texts(self):
        return list(read_json(os.path.join(CATALOG, 'texts.json')))[:2]

    def test_well_formed_loudness_language_and_lyrics_blocks_pass(self):
        a, b = self.two_texts()
        lyr = lyrics_block('differs', {a: 0.1}, [{'text': b, 'score': 0.9}], windows=5)
        for name, block in (('loudness', self.GOOD_LOUDNESS), ('language', lang_block()), ('lyrics', lyr),
                            ('loudness', {**self.GOOD_LOUDNESS, 'lra': None, 'truePeak': None}), ('language', lang_block(detected=None, voiced=0, languages={}, confidence=0.0, agreement=0.0))):
            code, out = self.broken(mutate=lambda r: None, store=self.put(name, block))
            self.assertEqual(code, 0, f'{name}: {out[-500:]}')

    def test_a_loudness_block_says_who_measured_it_and_holds_only_numbers_in_range(self):
        for bad, expected in (({**self.GOOD_LOUDNESS, 'lufs': -80.0}, 'loudness.lufs must be a number above -70'), ({**self.GOOD_LOUDNESS, 'lufs': '-14'}, 'loudness.lufs must be a number'),
                              ({**self.GOOD_LOUDNESS, 'lra': -1}, 'loudness.lra must be a number from 0 to 70'), ({**self.GOOD_LOUDNESS, 'truePeak': 'loud'}, 'loudness.truePeak must be a number'),
                              ({k: v for k, v in self.GOOD_LOUDNESS.items() if k != 'tool'}, 'loudness.tool must say which tool'),
                              ({**self.GOOD_LOUDNESS, 'date': 'today'}, 'loudness.date must be a date'), ({**self.GOOD_LOUDNESS, 'genre': 'x'}, 'loudness has unknown key(s): genre'),
                              ('loud', 'loudness must be an object')):
            self.fails(expected, mutate=lambda r: None, store=self.put('loudness', bad))

    def test_a_language_block_counts_its_windows_names_codes_and_keeps_probabilities_in_range(self):
        for bad, expected in ((lang_block(windows=0), 'language.windows must be a whole number from 1'), (lang_block(voiced=9), 'language.voiced must be a whole number from 0 to windows'),
                              (lang_block(languages={'english': 0.9}), '"english" is not a language code'), (lang_block(languages={'en': 1.4}), 'probability must be from 0 to 1'),
                              (lang_block(detected='English'), 'language.detected must be a language code'),
                              (lang_block(detected=None), 'language.detected is null but a voice was heard'), (lang_block(confidence=2), 'language.confidence must be a number from 0 to 1'),
                              (lang_block(agreement=None), 'language.agreement must be a number'), ({**lang_block(), 'text': 'la la'}, 'language has unknown key(s): text'),
                              (lang_block(languages=['en']), 'language.languages must be an object')):
            self.fails(expected, mutate=lambda r: None, store=self.put('language', bad))

    def test_a_lyrics_block_holds_scores_and_keys_of_held_texts_and_never_a_word_that_was_heard(self):
        a, b = self.two_texts()
        good = lyrics_block('resembles', {a: 0.8}, [{'text': a, 'score': 0.8}], windows=5)
        for bad, expected in ((lyrics_block('maybe', windows=5), 'lyrics.verdict must be resembles, differs, none or unclear'),
                              ({**good, 'stated': {'en:no/such': 0.5}}, 'is not a text of texts.json'), ({**good, 'stated': {a: 1.5}}, 'the score must be from 0 to 1'),
                              ({**good, 'closest': [{'text': a, 'score': 0.5}] * 6}, 'lyrics.closest must be a list of at most 5'),
                              ({**good, 'closest': [{'text': a, 'score': 0.5, 'words': 'la la'}]}, 'lyrics.closest has unknown key(s): words'),
                              ({**good, 'transcript': 'the words that were sung'}, 'lyrics has unknown key(s): transcript'), ({**good, 'language': 'english'}, 'lyrics.language must be'),
                              ({**good, 'windows': -1}, 'lyrics.windows must be a whole number'), ({**good, 'grams': 1.5}, 'lyrics.grams must be a whole number')):
            self.fails(expected, mutate=lambda r: None, store=self.put('lyrics', bad))
        code, out = self.broken(mutate=lambda r: None, store=self.put('lyrics', good))
        self.assertEqual(code, 0, out[-500:])

    # ---- the key, the scores of Essentia and the vote restricted to the languages of the catalog ----
    NO_KEY = {**key_block('D', 'minor', 0.0), 'tonic': None, 'mode': None, 'agreement': 'none',
              'profiles': {'temperley': {'tonic': 'D', 'mode': 'minor', 'strength': 0.7}, 'edma': {'tonic': 'F', 'mode': 'minor', 'strength': 0.6}}}

    RELATIVE_KEY = {**key_block('D', 'minor', 0.3), 'tonic': None, 'mode': None, 'agreement': 'relative',
                    'profiles': {'temperley': {'tonic': 'D', 'mode': 'minor', 'strength': 0.7}, 'edma': {'tonic': 'F', 'mode': 'major', 'strength': 0.6}}}

    TONIC_ONLY = {**key_block('D', None, 0.32), 'profiles': {'temperley': {'tonic': 'D', 'mode': 'minor', 'strength': 0.71}, 'edma': {'tonic': 'D', 'mode': 'major', 'strength': 0.64}}}

    def with_scores(self, scores):
        return lambda e, all_: e['essentia'].__setitem__('scores', scores)

    def test_well_formed_key_score_and_restricted_vote_blocks_pass(self):
        restricted = lang_block(voted=4, restrictedTo=['en', 'fa'], open={'detected': 'ps', 'confidence': 0.4})
        silent = lang_block(detected=None, voted=0, restrictedTo=['en'], open={'detected': 'az', 'confidence': 0.75}, confidence=0.0, agreement=0.0)
        scores = {'acoustic': {'model': 'mood_acoustic-discogs-effnet-1', 'value': 0.91}, 'arousal': {'model': 'deam-msd-musicnn-2', 'value': 3.2}}
        for put in (self.put('key', key_block('D', 'minor', 0.64)), self.put('key', self.TONIC_ONLY), self.put('key', self.NO_KEY), self.put('key', self.RELATIVE_KEY),
                    self.with_scores(scores), self.put('language', restricted), self.put('language', silent)):
            code, out = self.broken(mutate=lambda r: None, store=put)
            self.assertEqual(code, 0, out[-500:])

    def test_a_key_block_names_a_tonic_a_mode_a_confidence_and_the_profiles_it_came_from(self):
        good = key_block('D', 'minor', 0.64)
        edma = lambda **kw: {'edma': {'tonic': 'D', 'mode': 'minor', 'strength': 0.5, **kw}}
        for bad, expected in (({**good, 'tonic': 'H'}, 'key.tonic must be a note name'), ({**good, 'tonic': 'd'}, 'key.tonic must be a note name'),
                              ({**good, 'mode': 'dorian'}, 'key.mode must be major, minor, or null'), ({**good, 'tonic': None}, 'key.mode is given but key.tonic is null'),
                              ({**good, 'confidence': 1.5}, 'key.confidence must be a number from 0 to 1'), ({**good, 'profiles': {}}, 'key.profiles must be an object'),
                              ({**good, 'profiles': edma(strength=2)}, 'key.profiles.edma.strength must be a number from 0 to 1'),
                              ({**good, 'profiles': edma(tonic='X')}, 'key.profiles.edma.tonic must be a note name'),
                              ({**good, 'profiles': edma(note='x')}, 'key.profiles.edma has unknown key(s): note'),
                              ({**good, 'genre': 'folk'}, 'key has unknown key(s): genre'), ({k: v for k, v in good.items() if k != 'tool'}, 'key.tool must say which tool'),
                              ({**good, 'agreement': 'maybe'}, 'key.agreement must be exact, tonic, relative or none'),
                              ({k: v for k, v in good.items() if k != 'agreement'}, 'key.agreement must be exact, tonic, relative or none'),
                              ({**good, 'agreement': 'relative'}, 'key.agreement relative does not fit key.tonic and key.mode'),
                              ({**good, 'agreement': 'tonic'}, 'key.agreement tonic does not fit key.tonic and key.mode'),
                              ({**self.RELATIVE_KEY, 'agreement': 'exact'}, 'key.agreement exact does not fit key.tonic and key.mode'),
                              ('D minor', 'key must be an object')):
            self.fails(expected, mutate=lambda r: None, store=self.put('key', bad))

    def test_the_scores_of_essentia_are_names_of_the_rules_with_a_model_and_a_value_inside_the_scale(self):
        for bad, expected in (({'loud': {'model': 'm', 'value': 0.5}}, 'essentia.scores.loud is not a score of measurement-rules.json'),
                              ({'about': {'model': 'm', 'value': 0.5}}, 'essentia.scores.about is not a score'),
                              ({'acoustic': {'model': 'm', 'value': 1.5}}, 'essentia.scores.acoustic.value must be a number from 0 to 1'),
                              ({'arousal': {'model': 'm', 'value': 0.5}}, 'essentia.scores.arousal.value must be a number from 1 to 9'),
                              ({'acoustic': {'model': '', 'value': 0.5}}, 'must name the model that made it'),
                              ({'acoustic': {'model': 'm', 'value': 0.5, 'basis': 'x'}}, 'essentia.scores.acoustic has unknown key(s): basis'),
                              ([], 'essentia.scores must be an object')):
            self.fails(expected, mutate=lambda r: None, store=self.with_scores(bad))
        self.fails('essentia has unknown key(s): mood', mutate=lambda r: None, store=lambda e, all_: e['essentia'].__setitem__('mood', {}))

    def test_a_restricted_language_vote_keeps_what_it_was_restricted_to_and_the_answer_without_the_restriction(self):
        r = dict(voted=4, restrictedTo=['en', 'fa'], open={'detected': 'ps', 'confidence': 0.4})
        without = lambda k: {a: b for a, b in r.items() if a != k}
        for bad, expected in ((lang_block(**{**r, 'restrictedTo': ['en', 'farsi']}), 'language.restrictedTo must be a list of language codes'),
                              (lang_block(**{**r, 'restrictedTo': []}), 'language.restrictedTo must be a list of language codes'),
                              (lang_block(**{**r, 'restrictedTo': ['fa', 'ur']}), 'language.detected is not one of the languages the vote was restricted to'),
                              (lang_block(**{**r, 'voted': 9}), 'language.voted must be a whole number from 0 to voiced'),
                              (lang_block(**without('voted')), 'language.voted must be a whole number from 0 to voiced'),
                              (lang_block(**{**r, 'open': {'detected': 'ps', 'confidence': 2}}), 'language.open must be {detected'),
                              (lang_block(**without('open')), 'language.open is missing'),
                              (lang_block(**{**r, 'open': {'detected': 'ps', 'confidence': 0.4, 'why': 'x'}}), 'language.open has unknown key(s): why'),
                              (lang_block(voted=3), 'language.voted belongs to a restricted vote'),
                              (lang_block(open={'detected': 'ps', 'confidence': 0.4}), 'language.open belongs to a restricted vote')):
            self.fails(expected, mutate=lambda r: None, store=self.put('language', bad))

    def test_the_new_rules_are_checked_too(self):
        self.fails('language.restrictToCatalog must be true or false', mutate=lambda r: None, rules=lambda ru: ru['language'].__setitem__('restrictToCatalog', 'yes'))
        self.fails('language.minCandidateShare', mutate=lambda r: None, rules=lambda ru: ru['language'].__setitem__('minCandidateShare', 1.5))
        self.fails('scores.acoustic.scale must be [lowest, highest]', mutate=lambda r: None, rules=lambda ru: ru['scores']['acoustic'].__setitem__('scale', [1, 0]))
        self.fails('scores.acoustic.head must be a text', mutate=lambda r: None, rules=lambda ru: ru['scores']['acoustic'].pop('head'))
        self.fails('scores.about must say what the scores are', mutate=lambda r: None, rules=lambda ru: ru['scores'].__setitem__('about', ''))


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
        for fn in ('SETUP-MAC.md', 'README.md', 'requirements.txt', 'requirements-essentia.txt', 'requirements-whisper.txt', 'Dockerfile.essentia', 'fetch-models.sh',
                   'fetch-whisper-model.sh', 'com.lostland.music-analyzer.plist', 'essentia_worker.py', 'whisper_worker.py', 'fetch_youtube.py', 'measure_essentia.py',
                   'measure_whisper.py', 'measure_loudness.py', 'language_vote.py', 'lyrics_match.py'):
            self.assertTrue(os.path.exists(os.path.join(HERE, fn)), fn)

    def test_no_module_fetches_a_model_and_the_worker_only_ever_looks_in_its_folder(self):
        """The analyzer never downloads a model: the owner does, with the two fetch scripts. The only code that names faster-whisper's download
        function is the worker, and it passes local_files_only=True to it and to the model, so that a missing model is an error and not a download."""
        for fn in sorted(os.listdir(HERE)):
            if fn.endswith('.py') and fn != os.path.basename(__file__):
                with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                    text = f.read()
                for b in ('snapshot_download', 'hf_hub_download', 'huggingface_hub', 'from_pretrained', 'urlretrieve'):
                    self.assertNotIn(b, text, f'{fn} mentions {b}')
                calls = re.findall(r'(?:WhisperModel|download_model)\(([^)]*)\)', text)
                if fn != 'whisper_worker.py':
                    self.assertEqual(calls, [], fn)
                for args in calls:
                    self.assertIn('local_files_only=True', args, fn)
        with open(os.path.join(HERE, 'whisper_worker.py'), encoding='utf-8') as f:
            self.assertEqual(len(re.findall(r'(?:WhisperModel|download_model)\(', f.read())), 2)       # the two places, both checked above

    def test_the_shell_scripts_have_no_syntax_errors_and_are_executable(self):
        if not shutil.which('bash'):
            self.skipTest('needs bash')
        for path in (os.path.join(HERE, 'fetch-models.sh'), os.path.join(HERE, 'fetch-whisper-model.sh'), os.path.join(ROOT, 'tasks', 'measure-songs.sh'),
                     os.path.join(ROOT, 'tasks', 'fetch-songs.sh')):
            r = subprocess.run(['bash', '-n', path], capture_output=True, text=True)
            self.assertEqual(r.returncode, 0, f'{path}: {r.stderr}')
            self.assertTrue(os.access(path, os.X_OK), f'{path} is not executable')

    def test_the_guides_name_the_install_lines_the_doctor_prints_and_what_each_needs_the_owner_to_say_yes_to(self):
        with open(os.path.join(HERE, 'SETUP-MAC.md'), encoding='utf-8') as f:
            setup = ' '.join(f.read().split())
        for want in (MW.install_line(), MW.model_line('large-v3'), ME.install_line(), ME.models_line(), 'requirements-whisper.txt', 'requirements-essentia.txt',
                     '--setup-whisper', '--setup-essentia'):
            self.assertIn(want, setup)
        for path in (os.path.join(HERE, 'README.md'), os.path.join(ROOT, 'tasks', 'README.md')):
            with open(path, encoding='utf-8') as f:
                text = ' '.join(f.read().split())
            self.assertIn('Whisper', text, path)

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
        for fn in ('requirements.txt', 'requirements-essentia.txt', 'requirements-whisper.txt'):
            with open(os.path.join(HERE, fn), encoding='utf-8') as f:
                lines = [l.strip() for l in f if l.strip() and not l.startswith('#')]
            self.assertTrue(lines)
            for l in lines:
                self.assertRegex(l, r'^[A-Za-z0-9_.\-]+==[0-9][A-Za-z0-9.\-+]*$', fn)


if __name__ == '__main__':
    unittest.main(verbosity=1)
