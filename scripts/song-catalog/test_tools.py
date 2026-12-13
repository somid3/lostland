"""Offline tests of the counting tools (no network, no cache needed):  python3 scripts/song-catalog/test_tools.py"""
import copy, contextlib, importlib.util, io, json, os, re, shutil, sys, tempfile, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from catalog_lib import count_of, popularity_of, dump_records, dump_texts, text_keys_of, prune_texts, holds, merge_library  # noqa: E402
import library  # noqa: E402
from harvest import blocked  # noqa: E402
from refresh_counts import refresh  # noqa: E402
from playlist import rounded, videos_of, token_of, playlist_id  # noqa: E402
from make_entries import split_title, slug, existing_ids  # noqa: E402
from align import _span, prepare  # noqa: E402
from provenance import host_of, matches, add_source, only_from, partly_from, texts_from, is_excluded, classify, parts_on  # noqa: E402
from sound import sound_of, coverage, album_credits  # noqa: E402

CATALOG = os.path.join(HERE, '..', '..', 'src', 'data', 'song-catalog')
SAMPLE = os.path.join(CATALOG, 'recordings', 'sample.json')


def read_sample():
    with open(SAMPLE, encoding='utf8') as f:
        return f.read()


def yt(n, day='2026-12-20'):
    return {'platform': 'youtube', 'views': str(n), 'fetched': day}


def sc(n, day='2026-12-20'):
    return {'platform': 'soundcloud', 'playback_count': n, 'fetched': day}


def link(platform, url, n=None, day='2026-12-12', **extra):
    l = {'platform': platform, 'url': url, **extra}
    if n is not None:
        l['count'] = {'metric': 'views' if platform == 'youtube' else 'plays', 'n': n, 'read': day}
    return l


class CountOf(unittest.TestCase):
    def test_youtube_views_are_text_in_the_page_and_become_a_number(self):
        self.assertEqual(count_of(yt(3392)), {'metric': 'views', 'n': 3392, 'read': '2026-12-20'})

    def test_soundcloud_plays(self):
        self.assertEqual(count_of(sc(108)), {'metric': 'plays', 'n': 108, 'read': '2026-12-20'})

    def test_zero_is_a_count_but_missing_is_not(self):
        self.assertEqual(count_of(sc(0))['n'], 0)
        self.assertIsNone(count_of(sc(None)))                 # a SoundCloud track that hides its plays
        self.assertIsNone(count_of({'platform': 'youtube', 'views': None, 'fetched': '2026-12-20'}))
        self.assertIsNone(count_of({'platform': 'youtube', 'views': 'many', 'fetched': '2026-12-20'}))

    def test_spotify_and_unread_pages_have_no_count(self):
        self.assertIsNone(count_of({'platform': 'spotify', 'fetched': '2026-12-20'}))
        self.assertIsNone(count_of({'platform': 'youtube', 'views': '5'}))   # no read date, no count


class PopularityOf(unittest.TestCase):
    def test_sum_of_views_and_plays(self):
        self.assertEqual(popularity_of([link('youtube', 'a', 3392), link('soundcloud', 'b', 108)]), 3500)

    def test_none_when_no_link_has_a_count(self):
        self.assertIsNone(popularity_of([link('spotify', 'a'), link('soundcloud', 'b', read=False)]))

    def test_zero_is_not_none(self):
        self.assertEqual(popularity_of([link('youtube', 'a', 0)]), 0)

    def test_an_index_is_never_added(self):
        spotify = {'platform': 'spotify', 'url': 'c', 'count': {'metric': 'index', 'n': 63, 'read': '2026-12-12'}}
        self.assertEqual(popularity_of([link('youtube', 'a', 10), spotify]), 10)
        self.assertIsNone(popularity_of([spotify]))


class Writer(unittest.TestCase):
    def test_the_committed_sample_is_written_back_exactly(self):
        text = read_sample()
        self.assertEqual(dump_records(json.loads(text)), text)

    def test_every_generated_file_is_written_back_exactly(self):
        for name in sorted(os.listdir(os.path.join(CATALOG, 'recordings'))):
            with open(os.path.join(CATALOG, 'recordings', name), encoding='utf8') as f:
                text = f.read()
            self.assertEqual(dump_records(json.loads(text)), text, name)
        with open(os.path.join(CATALOG, 'texts.json'), encoding='utf8') as f:
            text = f.read()
        self.assertEqual(dump_texts(json.loads(text)), text)

    def test_every_popularity_in_the_sample_is_the_sum_of_its_counts(self):
        for r in json.loads(read_sample()):
            self.assertEqual(r['popularity'], popularity_of(r['links']), r['id'])


class Blocked(unittest.TestCase):
    def test_the_captcha_page_is_recognised(self):
        self.assertTrue(blocked('Our systems have detected unusual traffic from your computer network.'))
        self.assertTrue(blocked('<a href="https://www.google.com/sorry/index?continue=...">'))
        self.assertFalse(blocked('<html>an ordinary video page</html>'))


def records():
    return {'f.json': [
        {'id': 'one', 'links': [link('youtube', 'https://y/1', 100), link('soundcloud', 'https://s/1', 10), link('spotify', 'https://sp/1')], 'popularity': 110},
        {'id': 'two', 'links': [link('youtube', 'https://y/2', 50)], 'popularity': 50},
        {'id': 'three', 'links': [link('youtube', 'https://y/3', read=False)], 'popularity': None},
        {'id': 'four', 'links': [link('youtube', 'https://y/4')], 'popularity': None},
    ]}


def reader(pages, log=None):
    def read(url):
        if log is not None:
            log.append(url)
        return pages[url]
    return read


class Refresh(unittest.TestCase):
    def run_refresh(self, pages, **kw):
        data = records()
        log = []
        out = refresh(data, reader(pages, log), sleep=lambda s: None, **kw)
        return data, log, out

    def test_new_counts_replace_old_ones_and_popularity_follows(self):
        pages = {'https://y/1': yt(130), 'https://s/1': sc(12), 'https://y/2': yt(50), 'https://y/4': yt(7)}
        data, log, (changes, notes, blocked_) = self.run_refresh(pages)
        one, two, three, four = data['f.json']
        self.assertEqual(one['links'][0]['count'], {'metric': 'views', 'n': 130, 'read': '2026-12-20'})
        self.assertEqual(one['links'][1]['count']['n'], 12)
        self.assertEqual(one['popularity'], 142)
        self.assertNotIn('count', one['links'][2])                      # Spotify stays without a count
        self.assertEqual(two['links'][0]['count']['read'], '2026-12-20')  # same number, newly confirmed
        self.assertEqual(four['popularity'], 7)                           # a link that had no count gets one
        self.assertIsNone(three['popularity'])
        self.assertNotIn('https://y/3', log)                              # a link whose page was never read is not tried
        self.assertNotIn('https://sp/1', log)                             # Spotify shows no count: not read
        self.assertFalse(blocked_)
        self.assertEqual(len(changes), 4)

    def test_a_page_that_cannot_be_read_keeps_the_old_count_and_date(self):
        pages = {'https://y/1': {'platform': 'youtube', 'error': 'no player response'}, 'https://s/1': sc(12),
                 'https://y/2': yt(50), 'https://y/4': yt(7)}
        data, _, (changes, notes, _) = self.run_refresh(pages)
        old = data['f.json'][0]['links'][0]['count']
        self.assertEqual(old, {'metric': 'views', 'n': 100, 'read': '2026-12-12'})
        self.assertIn(('one', 'youtube', 'page could not be read'), notes)
        self.assertEqual(data['f.json'][0]['popularity'], 112)            # old 100 + new 12

    def test_a_page_with_no_count_keeps_the_old_one(self):
        pages = {'https://y/1': yt(100), 'https://s/1': sc(None), 'https://y/2': yt(50), 'https://y/4': yt(7)}
        data, _, (changes, notes, _) = self.run_refresh(pages)
        self.assertEqual(data['f.json'][0]['links'][1]['count'], {'metric': 'plays', 'n': 10, 'read': '2026-12-12'})
        self.assertIn(('one', 'soundcloud', 'page shows no count'), notes)

    def test_the_captcha_page_stops_the_run_and_keeps_what_was_read(self):
        pages = {'https://y/1': yt(130), 'https://s/1': {'platform': 'soundcloud', 'error': 'blocked'}}
        data, log, (changes, notes, blocked_) = self.run_refresh(pages)
        self.assertTrue(blocked_)
        self.assertEqual(log, ['https://y/1', 'https://s/1'])             # nothing is read after the block page
        self.assertEqual(data['f.json'][0]['links'][0]['count']['n'], 130)
        self.assertEqual(data['f.json'][0]['links'][1]['count']['n'], 10)  # not refreshed, not erased
        self.assertEqual(data['f.json'][0]['popularity'], 140)
        self.assertEqual(data['f.json'][1]['links'][0]['count']['n'], 50)

    def test_platform_filter_and_limit(self):
        pages = {'https://y/1': yt(130), 'https://s/1': sc(12), 'https://y/2': yt(60), 'https://y/4': yt(7)}
        _, log, _ = self.run_refresh(pages, platforms=('soundcloud',))
        self.assertEqual(log, ['https://s/1'])
        _, log, _ = self.run_refresh(pages, limit=2)
        self.assertEqual(log, ['https://y/1', 'https://s/1'])

    def test_a_pause_between_pages_but_not_before_the_first(self):
        pauses = []
        pages = {'https://y/1': yt(1), 'https://s/1': sc(1), 'https://y/2': yt(1), 'https://y/4': yt(1)}
        refresh(records(), reader(pages), delay=7, sleep=pauses.append)
        self.assertEqual(pauses, [7, 7, 7])


def lockup(vid, title, channel, views, age, dur):
    """One video as YouTube's newer playlist layout carries it."""
    return {'lockupViewModel': {'contentType': 'LOCKUP_CONTENT_TYPE_VIDEO', 'contentId': vid,
            'contentImage': {'thumbnailViewModel': {'overlays': [{'thumbnailBottomOverlayViewModel': {'badges': [{'thumbnailBadgeViewModel': {'text': dur}}]}}]}},
            'metadata': {'lockupMetadataViewModel': {'title': {'content': title}, 'metadata': {'contentMetadataViewModel': {'metadataRows': [
                {'metadataParts': [{'text': {'content': channel}}]}, {'metadataParts': [{'text': {'content': views}}, {'text': {'content': age}}]}]}}}}}}


class PlaylistTests(unittest.TestCase):
    def test_rounded_counts(self):
        self.assertEqual(rounded('1.7M'), 1700000)
        self.assertEqual(rounded('24K views'), 24000)
        self.assertEqual(rounded('999'), 999)
        self.assertEqual(rounded('1,234 views'), 1234)
        self.assertIsNone(rounded('No views'))
        self.assertIsNone(rounded(None))

    def test_videos_in_the_newer_layout(self):
        data = {'contents': [lockup('abcdefghijk', 'Luke Slott - Create In Me', 'Luke Slott', '899K views', '10 years ago', '5:44'),
                             lockup('lmnopqrstuv', 'Long one', 'Someone', '1.2M', '16y ago', '1:02:03'),
                             {'lockupViewModel': {'contentType': 'LOCKUP_CONTENT_TYPE_PLAYLIST', 'contentId': 'PLxyz'}}]}
        v = videos_of(data)
        self.assertEqual([x['id'] for x in v], ['abcdefghijk', 'lmnopqrstuv'])   # a playlist inside the list is not a video
        self.assertEqual((v[0]['title'], v[0]['channel'], v[0]['seconds'], v[0]['viewsShown'], v[0]['age']),
                         ('Luke Slott - Create In Me', 'Luke Slott', 344, '899K views', '10 years ago'))
        self.assertEqual(v[1]['seconds'], 3723)

    def test_videos_in_the_older_layout(self):
        data = {'x': [{'playlistVideoRenderer': {'videoId': 'abcdefghijk', 'title': {'runs': [{'text': 'A '}, {'text': 'song'}]},
                       'shortBylineText': {'runs': [{'text': 'Chan'}]}, 'lengthSeconds': '200', 'isPlayable': True}}]}
        v = videos_of(data)
        self.assertEqual((v[0]['title'], v[0]['channel'], v[0]['seconds']), ('A song', 'Chan', 200))

    def test_continuation_token_in_either_layout(self):
        self.assertEqual(token_of({'a': {'continuationItemRenderer': {'continuationEndpoint': {'continuationCommand': {'token': 'T1'}}}}}), 'T1')
        self.assertEqual(token_of({'a': [{'continuationItemViewModel': {'continuationCommand': {'innertubeCommand': {'continuationCommand': {'token': 'T2'}}}}}]}), 'T2')
        self.assertIsNone(token_of({'a': 1}))

    def test_playlist_id_from_a_watch_link_or_bare(self):
        self.assertEqual(playlist_id('https://www.youtube.com/watch?v=kEpoCMEndZI&list=PLeKEuVXQmYcR0xvBLzCfZ3Nigdcpeuvo1'), 'PLeKEuVXQmYcR0xvBLzCfZ3Nigdcpeuvo1')
        self.assertEqual(playlist_id('PLabc_-1'), 'PLabc_-1')


class EntryTests(unittest.TestCase):
    def test_title_and_artist_from_a_youtube_title(self):
        self.assertEqual(split_title('"Loving Thee" - Nabil M.', 'nabilinho'), ('Nabil M.', 'Loving Thee'))
        self.assertEqual(split_title('\u201cHumble Thyself\u201d by Grant Hindin Miller', "Baha'i Blog"), ('Grant Hindin Miller', 'Humble Thyself'))
        self.assertEqual(split_title('Luke Slott - Create In Me a Pure Heart', 'Someone'), ('Luke Slott', 'Create In Me a Pure Heart'))
        self.assertEqual(split_title('Healing Prayer - Bahai Glory', 'Bahai Glory'), ('Bahai Glory', 'Healing Prayer'))
        self.assertEqual(split_title('Make Firm Our Steps', 'yunanimuse'), ('yunanimuse', 'Make Firm Our Steps'))

    def test_slug_is_plain_ascii(self):
        self.assertEqual(slug("Bahá'u'lláh: Arabic 55", 4), 'bahaullah-arabic-55')
        self.assertEqual(slug('', 3), '')

    def test_the_batch_being_rebuilt_is_not_an_earlier_batch(self):
        with_batch = existing_ids()
        without = existing_ids('sample')
        self.assertTrue(with_batch)
        self.assertEqual(without.keys() & with_batch.keys(), without.keys())
        self.assertFalse(set(with_batch) - set(without) == set())   # the sample's videos leave the set when it is the batch
        self.assertEqual(existing_ids('no-such-batch'), with_batch)


class TextPruning(unittest.TestCase):
    def test_only_the_texts_a_record_names_are_kept(self):
        recs = [{'texts': [{'lang': 'en', 'work': 'hidden-words', 'section': 'ar-1'}, {'lang': 'fr', 'work': 'gleanings', 'section': '144'}]}]
        keep = text_keys_of(recs)
        self.assertEqual(keep, {'en:hidden-words/ar-1', 'fr:gleanings/144'})
        texts = {'en:hidden-words/ar-1': {'paras': ['a']}, 'en:gleanings/144': {'paras': ['b']}}
        self.assertEqual(list(prune_texts(texts, keep)), ['en:hidden-words/ar-1'])


    def test_a_text_the_words_were_identified_with_is_kept_and_the_missing_one_is_not(self):
        # a Persian song of a passage Daily holds only in part in Persian: its words were compared with the English text (via)
        recs = [{'texts': [{'lang': 'fa', 'work': 'gleanings', 'section': '7', 'paras': [2], 'via': 'en:gleanings/7'}]}]
        keep = text_keys_of(recs)
        self.assertEqual(keep, {'en:gleanings/7'})
        texts = {'fa:gleanings/7': {'paras': ['x']}, 'en:gleanings/7': {'paras': ['a', 'b', 'c']}}
        self.assertEqual(list(prune_texts(texts, keep)), ['en:gleanings/7'])


class Library(unittest.TestCase):
    PAGE = (
        '<p class="c">\u2013 I \u2013</p>'
        '<p class="zd"><a class="sf" id="111"></a><a class="td">1</a>Blessed is the spot,<sup><a href="#n1">1</a></sup> and the &amp; house.</p>'
        '<p><a class="sf" id="222"></a>And the city.</p>'
        '<p class="c">\u2013 II \u2013</p>'
        '<p><a class="sf" id="333"></a>Another.</p>')

    def test_a_paragraph_keeps_its_words_and_the_librarys_number_but_not_the_printed_number_or_footnote(self):
        ps = library.paragraphs(self.PAGE)
        self.assertEqual(ps[1]['t'], 'Blessed is the spot, and the & house.')
        self.assertEqual((ps[1]['id'], ps[1]['cls']), ('111', 'zd'))
        self.assertEqual((ps[2]['id'], ps[2]['cls']), ('222', ''))
        self.assertIsNone(ps[0]['id'])

    def test_numbered_sections_keep_the_id_of_each_paragraph(self):
        secs = library.numbered_sections(self.PAGE)
        self.assertEqual([x['id'] for x in secs], ['1', '2'])
        self.assertEqual(secs[0]['paras'], ['Blessed is the spot, and the & house.', 'And the city.'])
        self.assertEqual(secs[0]['pids'], ['111', '222'])
        self.assertEqual(secs[1]['pids'], ['333'])

    def test_a_page_read_for_words_matches_on_letters_only(self):
        self.assertEqual(library.letters('Bah\u00e1\u2019u\u2019ll\u00e1h, the "Glory"!'), library.letters("Bah\u00e1'u'll\u00e1h the Glory"))

    PERSIAN = (
        '<p class="c">\u06f9</p>'
        '<p class="dd"><a class="sf" id="111"></a>\u0627\u0645\u0629 \u200c\u0627\u0644\u0644\u0651\u0647 \u0631\u0648\u062d\u06cc\u0651\u0647</p>'
        '<p class="zd"><a class="sf" id="247462484"></a>\u0627\u06cc \u062e\u062f\u0627\u0648\u0646\u062f \u0645\u0647\u0631\u0628\u0627\u0646<sup><a href="#n1">1</a></sup> \u0627\u06cc\u0646 \u062f\u0644 \u0631\u0627 \u0639 \u0639</p>')

    def test_a_persian_page_is_read_like_any_other(self):
        ps = library.paragraphs(self.PERSIAN)
        self.assertEqual(ps[2]['t'], '\u0627\u06cc \u062e\u062f\u0627\u0648\u0646\u062f \u0645\u0647\u0631\u0628\u0627\u0646 \u0627\u06cc\u0646 \u062f\u0644 \u0631\u0627 \u0639 \u0639')
        self.assertEqual((ps[2]['id'], ps[2]['cls']), ('247462484', 'zd'))
        self.assertEqual(library.numbered_sections(self.PERSIAN), [])      # no numbered sections: a prayer is cut by its first words

    def test_letters_of_arabic_script_ignore_vowel_signs_and_variant_forms_but_keep_the_words(self):
        L = library.letters
        self.assertEqual(L('\u062a\u0639\u0644\u0651\u0642\u06cc'), L('\u062a\u0639\u0644\u0642\u06cc'))             # a shadda is not a letter
        self.assertEqual(L('\u0627\u0644\u0644\u0651\u0670\u0647'), L('\u0627\u0644\u0644\u0647'))                    # nor is a dagger alif
        self.assertEqual(L('\u0628\u0647\u0622\u0621'), L('\u0628\u0647\u0627\u0621'))                          # alif with madda is an alif
        self.assertEqual(L('\u0643\u0631\u064a\u0645 \u064a'), L('\u06a9\u0631\u06cc\u0645 \u06cc'))               # Arabic kaf and yeh are the Persian ones
        self.assertEqual(L('\u0645\u0640\u0647\u0631\u200c\u0628\u0627\u0646'), L('\u0645\u0647\u0631\u0628\u0627\u0646'))       # tatweel and the zero-width joiner are not letters
        self.assertEqual(L('\u0639 \u0639 \u06f9'), L('\u0639\u0639\u06f9'))
        self.assertNotEqual(L('\u0641\u0627\u0631\u063a \u0641\u0631\u0645\u0627'), L('\u0641\u0627\u0631\u063a \u0646\u0645\u0627'))   # a different word is a different text
        self.assertTrue(L('\u0627\u06cc \u062e\u062f\u0627\u0648\u0646\u062f'))                            # (before, Persian had no letters at all)

    def test_letters_of_latin_text_are_what_they_always_were(self):
        for s in ('Bah\u00e1\u2019u\u2019ll\u00e1h, the "Glory"!', 'O Thou Who art 1-2-3\u2026', '\u1e62a\u1e25\u00ed\u1e25 \u2018Abdu\u2019l-Bah\u00e1', ''):
            self.assertEqual(library.letters(s), re.sub(r'[^a-z0-9]', '', re.sub(r'[\u2019\u2018\u02bc`]', "'", s).lower().replace("'", '')))


class LibraryTexts(unittest.TestCase):
    def lib(self, key, paras, at='900'):
        return {key: {'paras': paras, 'author': 'A', 'source': 'S', 'ref': {'w': 'w', 's': 's'}, 'kind': 'library',
                      'src': {'url': 'https://www.bahai.org/library/authoritative-texts/x.xhtml', 'fetched': '2026-12-13', 'at': at}}}

    def test_a_passage_daily_does_not_show_is_read_wholly_from_the_library(self):
        corpus = {}
        self.assertEqual(merge_library(corpus, self.lib('en:gleanings/43', ['a', 'b'])), (1, 0))
        self.assertEqual(corpus['en:gleanings/43']['libraryFrom'], 0)
        self.assertEqual(corpus['en:gleanings/43']['src']['at'], '900')

    def test_a_persian_or_arabic_passage_is_a_library_text_like_any_other(self):
        corpus = {}
        lib = {**self.lib('fa:additional-tablets-talks-abdul-baha/247462484', ['\u0627\u06cc \u062e\u062f\u0627\u0648\u0646\u062f'], at='247462484'),
               **self.lib('ar:additional-tablets-bahaullah/578536605', ['\u0647\u0648 \u0627\u0644\u0633\u0651\u0644\u0637\u0627\u0646'], at='578536605')}
        self.assertEqual(merge_library(corpus, lib), (2, 0))
        t = corpus['fa:additional-tablets-talks-abdul-baha/247462484']
        self.assertEqual((t['yearLang'], t['libraryFrom'], t['kind'], t['src']['at']), ('fa', 0, 'library', '247462484'))
        self.assertEqual(corpus['ar:additional-tablets-bahaullah/578536605']['yearLang'], 'ar')

    def test_the_first_paragraphs_daily_holds_stay_daily_and_the_library_adds_the_rest(self):
        corpus = {'en:gleanings/7': {'paras': ['Verily I say, this is the Day.'], 'src': {'url': 'daily', 'fetched': '2026-12-03'}, 'cr': None}}
        added = merge_library(corpus, self.lib('en:gleanings/7', ['Verily, I say  this is the day', 'Great is this Day.', 'O thou!']))
        self.assertEqual(added, (0, 1))
        t = corpus['en:gleanings/7']
        self.assertEqual((t['libraryFrom'], len(t['paras'])), (1, 3))
        self.assertEqual(t['src']['at'], '900')

    def test_a_text_daily_shows_that_differs_in_a_word_is_left_alone(self):
        corpus = {'en:gleanings/7': {'paras': ['Verily I say, this is the Night.'], 'src': {'url': 'daily'}}}
        self.assertEqual(merge_library(corpus, self.lib('en:gleanings/7', ['Verily I say, this is the Day.', 'More.'])), (0, 0))
        self.assertNotIn('libraryFrom', corpus['en:gleanings/7'])
        self.assertEqual(len(corpus['en:gleanings/7']['paras']), 1)

    def test_a_text_daily_holds_in_full_is_never_replaced(self):
        corpus = {'en:gleanings/43': {'paras': ['a', 'b'], 'src': {'url': 'daily'}}}
        self.assertEqual(merge_library(corpus, self.lib('en:gleanings/43', ['a', 'b'])), (0, 0))
        self.assertEqual(corpus['en:gleanings/43']['src'], {'url': 'daily'})

    def test_a_text_is_held_for_a_record_only_when_it_has_the_paragraphs_the_record_sings(self):
        h = {'paras': ['a', None, 'c']}
        self.assertTrue(holds(h, [0, 2]))
        self.assertFalse(holds(h, [1]))
        self.assertFalse(holds(h, [3]))
        self.assertFalse(holds(h, None))              # the whole text: a paragraph is missing
        self.assertTrue(holds({'paras': ['a', 'b']}, None))

    def test_the_text_file_writes_libraryFrom_after_the_daily_names(self):
        out = dump_texts({'en:g/1': {'lang': 'en', 'passage': 'g/1', 'daily': ['g/1'], 'libraryFrom': 1, 'url': 'https://x', 'fetched': '2026-12-13', 'at': '5', 'paras': ['a', 'b']}})
        self.assertLess(out.index('"daily"'), out.index('"libraryFrom"'))
        self.assertLess(out.index('"libraryFrom"'), out.index('"url"'))
        self.assertEqual(json.loads(out)['en:g/1']['libraryFrom'], 1)


class SpanTests(unittest.TestCase):
    def test_a_phrase_that_repeats_by_words_alone_gets_nth(self):
        # "my God!" and "my God.": different letters, the same words; the check counts both ways and wants an nth
        text = {'paras': ['O my God! There is no one but Thee, and Thou art my aspiration, O my God. Amen.']}
        toks = prepare([text])
        words = [t[0] for t in toks[0][0]]
        i = words.index('my')
        s = _span(0, 0, i, i + 2, toks, [text])
        self.assertEqual((s['q'], s['nth']), ('my God!', 1))
        j = len(words) - 1 - words[::-1].index('my')
        s2 = _span(0, 0, j, j + 2, toks, [text])
        self.assertEqual((s2['q'], s2['nth']), ('my God.', 1))

    def test_a_phrase_that_occurs_once_has_no_nth(self):
        text = {'paras': ['Thou art my highest aspiration.']}
        toks = prepare([text])
        self.assertNotIn('nth', _span(0, 0, 0, 3, toks, [text]))


def rec(id, sources, texts=None, links=None):
    return {'id': id, 'title': id, 'popularity': 10, 'sources': sources, 'texts': texts or [], 'links': links or []}


class Sources(unittest.TestCase):
    def test_a_domain_covers_its_subdomains_but_not_a_longer_name(self):
        self.assertEqual(host_of('https://www.Bahai.org/library/x'), 'bahai.org')
        self.assertTrue(matches('https://www.bahai.org/library/x', 'bahai.org'))
        self.assertTrue(matches('https://library.bahai.in/a', 'bahai.in'))
        self.assertTrue(matches('https://soundcloud.com/bahai-blog/x', 'www.soundcloud.com'))
        self.assertFalse(matches('https://notbahai.org/x', 'bahai.org'))
        self.assertFalse(matches('https://bahai.org.br/x', 'bahai.org'))
        self.assertFalse(matches(None, 'bahai.org'))

    def test_an_address_covers_its_own_pages_and_those_below_it_only(self):
        m = 'https://soundcloud.com/bahai-blog'
        self.assertTrue(matches('https://soundcloud.com/bahai-blog', m))
        self.assertTrue(matches('https://soundcloud.com/bahai-blog/a-song', m))
        self.assertFalse(matches('https://soundcloud.com/bahai-blog-other/a-song', m))
        v = 'https://www.youtube.com/watch?v=aaaaaaaaaaa'
        self.assertTrue(matches(v, v))
        self.assertTrue(matches(v + '&t=5', v))
        self.assertFalse(matches('https://www.youtube.com/watch?v=aaaaaaaaaab', v))

    def test_a_page_listed_twice_gains_the_use_instead_of_a_second_line(self):
        src = []
        add_source(src, 'sound', url='https://a.example/x', read='2026-12-12')
        add_source(src, 'found-in', url='https://a.example/x', read='2026-12-12', at='position 3')
        add_source(src, 'recording', url='https://a.example/x', read='2026-12-12')
        self.assertEqual(src, [{'for': ['found-in', 'recording', 'sound'], 'url': 'https://a.example/x', 'read': '2026-12-12', 'at': 'position 3'}])

    def test_a_link_never_opened_has_no_read_date(self):
        src = []
        add_source(src, 'recording', url='https://open.spotify.com/track/1', unread=True)
        self.assertEqual(src, [{'for': ['recording'], 'url': 'https://open.spotify.com/track/1', 'unread': True}])

    def test_only_from_means_every_page_is_inside_and_nothing_is_unknown(self):
        a = rec('a', [{'for': ['found-in'], 'url': 'https://x.example/list', 'read': 'd'}, {'for': ['recording'], 'url': 'https://www.x.example/v', 'read': 'd'}])
        self.assertTrue(only_from(a, 'x.example'))
        self.assertFalse(partly_from(a, 'x.example'))
        b = rec('b', [{'for': ['found-in'], 'url': 'https://x.example/list', 'read': 'd'}, {'for': ['recording'], 'url': 'https://y.example/v', 'read': 'd'}])
        self.assertFalse(only_from(b, 'x.example'))
        self.assertTrue(partly_from(b, 'x.example'))
        owner = rec('o', [{'for': ['found-in'], 'ref': "the owner's list"}, {'for': ['recording'], 'url': 'https://x.example/v', 'read': 'd'}])
        self.assertTrue(only_from(owner, 'x.example'))        # a list the owner supplied is not a second page
        unknown = rec('u', [{'for': ['found-in'], 'unknown': True, 'ref': 'a search'}, {'for': ['recording'], 'url': 'https://x.example/v', 'read': 'd'}])
        self.assertFalse(only_from(unknown, 'x.example'))     # nobody can say it came only from there
        self.assertFalse(only_from(rec('n', []), 'x.example'))

    def test_a_record_singing_a_text_from_the_source_goes_with_it(self):
        t = {'lang': 'en', 'work': 'w', 'section': 's', 'url': 'https://bad.example/book.pdf', 'fetched': 'd'}
        r = rec('r', [{'for': ['found-in'], 'url': 'https://ok.example/l', 'read': 'd'}], texts=[t])
        self.assertEqual(texts_from(r, 'bad.example'), [t])
        self.assertTrue(is_excluded(r, [{'match': 'bad.example', 'reason': 'x', 'added': 'd'}]))
        self.assertIsNone(is_excluded(r, [{'match': 'other.example', 'reason': 'x', 'added': 'd'}]))
        self.assertEqual(parts_on(r, 'bad.example'), [('text', 'https://bad.example/book.pdf', 'en:w/s')])

    def test_classify_sorts_only_partly_and_texts(self):
        only = rec('only', [{'for': ['recording'], 'url': 'https://x.example/1', 'read': 'd'}])
        partly = rec('partly', [{'for': ['recording'], 'url': 'https://x.example/2', 'read': 'd'}, {'for': ['recording'], 'url': 'https://y.example/2', 'read': 'd'}])
        none = rec('none', [{'for': ['recording'], 'url': 'https://y.example/3', 'read': 'd'}])
        texts = {'en:w/1': {'url': 'https://x.example/t'}, 'en:w/2': {'url': 'https://y.example/t'}}
        got = classify({'f.json': [only, partly, none]}, texts, 'x.example')
        self.assertEqual([r['id'] for _, r, _ in got['only']], ['only'])
        self.assertEqual([r['id'] for _, r, _ in got['partly']], ['partly'])
        self.assertEqual(got['texts'], ['en:w/1'])


def load_by_source():
    spec = importlib.util.spec_from_file_location('by_source', os.path.join(HERE, 'by-source.py'))
    mod = importlib.util.module_from_spec(spec)
    spec.loader.exec_module(mod)
    return mod


class BySource(unittest.TestCase):
    def setUp(self):
        self.dir = tempfile.mkdtemp()
        os.makedirs(os.path.join(self.dir, 'recordings'))
        page = lambda u: {'for': ['found-in', 'recording'], 'url': u, 'read': '2026-12-12'}
        text = lambda k, u: {'lang': 'en', 'work': 'w', 'section': k, 'url': u, 'fetched': '2026-12-03'}
        self.records = [
            {**rec('only-x', [page('https://x.example/a')], texts=[text('1', 'https://ok.example/t')]), 'title': 'Only X'},
            {**rec('partly-x', [page('https://x.example/b'), page('https://y.example/b')], texts=[text('1', 'https://ok.example/t')]), 'title': 'Partly X'},
            {**rec('sings-bad-text', [page('https://y.example/c')], texts=[text('2', 'https://x.example/book')]), 'title': 'Bad text'},
            {**rec('untouched', [page('https://y.example/d')], texts=[text('1', 'https://ok.example/t')]), 'title': 'Untouched'},
        ]
        self.texts = {'en:w/1': {'paras': ['one'], 'url': 'https://ok.example/t', 'fetched': '2026-12-03'},
                      'en:w/2': {'paras': ['two'], 'url': 'https://x.example/book', 'fetched': '2026-12-03'}}
        with open(os.path.join(self.dir, 'recordings', 'a.json'), 'w', encoding='utf8') as f:
            f.write(dump_records(self.records))
        with open(os.path.join(self.dir, 'texts.json'), 'w', encoding='utf8') as f:
            f.write(dump_texts(self.texts))
        self.excluded = os.path.join(self.dir, 'excluded.json')
        self.mod = load_by_source()

    def tearDown(self):
        shutil.rmtree(self.dir)

    def run_cli(self, *args):
        out = io.StringIO()
        with contextlib.redirect_stdout(out):
            code = self.mod.main(['--dir', self.dir, '--excluded', self.excluded, *args])
        return code, out.getvalue()

    def ids(self):
        with open(os.path.join(self.dir, 'recordings', 'a.json'), encoding='utf8') as f:
            return [r['id'] for r in json.load(f)]

    def test_listing_changes_nothing(self):
        code, out = self.run_cli('x.example')
        self.assertEqual(code, 0)
        self.assertIn('recordings only from it: 2', out)          # only-x, and sings-bad-text through its text
        self.assertIn('recordings partly from it: 1', out)
        self.assertIn('partly-x', out)
        self.assertEqual(self.ids(), ['only-x', 'partly-x', 'sings-bad-text', 'untouched'])
        self.assertFalse(os.path.exists(self.excluded))

    def test_remove_takes_out_what_came_only_from_it_and_writes_the_strike(self):
        code, out = self.run_cli('x.example', '--remove', 'not an authoritative source')
        self.assertEqual(code, 0)
        self.assertEqual(self.ids(), ['partly-x', 'untouched'])   # a record with another source stands
        with open(os.path.join(self.dir, 'texts.json'), encoding='utf8') as f:
            self.assertEqual(list(json.load(f)), ['en:w/1'])       # the text from the source left with its record
        with open(self.excluded, encoding='utf8') as f:
            strikes = json.load(f)
        self.assertEqual([(e['match'], e['reason']) for e in strikes], [('x.example', 'not an authoritative source')])
        self.assertRegex(strikes[0]['added'], r'^\d{4}-\d{2}-\d{2}$')
        self.assertIn('partly from it were left', out)
        self.run_cli('x.example', '--remove', 'again')            # a second run changes nothing and does not repeat the strike
        with open(self.excluded, encoding='utf8') as f:
            self.assertEqual(len(json.load(f)), 1)
        self.assertEqual(self.ids(), ['partly-x', 'untouched'])

    def test_a_reason_is_required(self):
        with self.assertRaises(SystemExit), contextlib.redirect_stderr(io.StringIO()):
            self.run_cli('x.example', '--remove', '  ')
        self.assertEqual(self.ids(), ['only-x', 'partly-x', 'sings-bad-text', 'untouched'])


def page_of(**kw):
    return {'url': 'https://www.youtube.com/watch?v=aaaaaaaaaaa', 'title': 'A Song', **kw}


class Sound(unittest.TestCase):
    def test_a_tag_states_a_genre_and_the_page_it_came_from_is_kept(self):
        s = sound_of({'artist': 'Ann Lee'}, [page_of(keywords=['Folk', 'Bahai'])])
        self.assertEqual((s['genres']['values'], s['genres']['basis']), (['folk'], 'stated'))
        self.assertEqual(s['genres']['url'], 'https://www.youtube.com/watch?v=aaaaaaaaaaa')
        self.assertIn('Folk', s['genres']['shows'])

    def test_nothing_written_means_unknown_and_never_a_guess(self):
        s = sound_of({'artist': 'Ann Lee'}, [page_of(description='A prayer set to music.')])
        self.assertEqual(s['genres'], {'values': [], 'basis': 'unknown'})
        self.assertEqual(s['instruments'], {'values': [], 'basis': 'unknown'})
        self.assertEqual(s['tempo'], {'basis': 'unknown'})
        self.assertEqual(s['mood'], {'values': [], 'basis': 'unknown'})

    def test_bpm_only_when_a_page_states_it(self):
        self.assertNotIn('bpm', sound_of({'artist': 'x'}, [page_of(description='Slow and prayerful.')])['tempo'])
        t = sound_of({'artist': 'x'}, [page_of(title='A Song (slow, 72 bpm)')])['tempo']
        self.assertEqual((t['value'], t['bpm'], t['basis']), ('slow', 72, 'stated'))
        self.assertNotIn('bpm', sound_of({'artist': 'x'}, [page_of(description='Written in 3/4 time, 90 beats of waiting.')])['tempo'])

    def test_credit_lines_state_instruments_and_name_the_singers(self):
        d = 'Credits:\nAli Roe - Vocals, Guitar, Percussion\nBo Poe - Piano\nCy Moe - Backing vocals'
        s = sound_of({'artist': 'Ali Roe'}, [page_of(description=d)])
        self.assertEqual((s['instruments']['values'], s['instruments']['basis']), (['guitar', 'piano', 'percussion'], 'stated'))
        self.assertEqual((s['voices']['values'], s['voices']['basis']), (['solo'], 'inferred'))      # backing vocals do not make a duet

    def test_the_credits_of_an_album_say_nothing_about_this_song(self):
        d = 'Musicians:\nLuke Roe - Vocals, Guitar\nDi Moe - Drums (1, 2, 5)\nEd Poe - Cello'
        self.assertTrue(album_credits(page_of(description=d)))
        s = sound_of({'artist': 'Luke Roe'}, [page_of(description=d)])
        self.assertEqual(s['instruments'], {'values': [], 'basis': 'unknown'})

    def test_a_line_of_the_text_is_not_a_credit(self):
        from sound import lyric_triples
        words = lyric_triples(['Praise the harp and the lute in the garden of delight'])
        s = sound_of({'artist': 'x'}, [page_of(description='Praise the harp and the lute in the garden of delight')], words)
        self.assertEqual(s['instruments']['values'], [])

    def test_a_bass_voice_is_not_a_bass_guitar(self):
        s = sound_of({'artist': 'x'}, [page_of(description='Ann Poe - Vocals\nRay Doe - Bass vocals')])
        self.assertNotIn('bass', s['instruments']['values'])

    def test_a_hashtag_in_the_title_states_a_choir(self):
        s = sound_of({'artist': 'Ali Roe'}, [page_of(title='UNITE #virtualchoir #worldcollaboration')])
        self.assertEqual((s['voices']['values'], s['voices']['basis']), (['choir'], 'stated'))

    def test_the_artist_field_is_a_judgment_and_is_marked_so(self):
        for artist, want in (('Ann Lee', 'solo'), ('Ann & Bo Lee', 'duet'), ('Ann, Bo & Cy', 'group')):
            v = sound_of({'artist': artist}, [page_of()])['voices']
            self.assertEqual((v['values'], v['basis']), ([want], 'inferred'), artist)
            self.assertIn('artist field', v['shows'])

    def test_a_name_that_may_be_a_band_gives_no_number_of_singers(self):
        for artist in ('Rowshan', 'Turning Point', 'Bahaiism', 'Michelle Koay (with 86 friends from 10 countries)', 'Voices of Heaven',
                       'Ann Lee (cover of a song by Bo Poe)'):
            self.assertEqual(sound_of({'artist': artist}, [page_of()])['voices'], {'values': [], 'basis': 'unknown'}, artist)

    def test_a_cappella_is_the_only_way_to_get_none(self):
        s = sound_of({'artist': 'x'}, [page_of(title='A Song (a cappella)')])
        self.assertEqual(s['instruments']['values'], ['none'])
        self.assertEqual(s['genres']['values'], ['a cappella'])

    def test_a_hand_written_value_replaces_the_computed_one(self):
        mine = {'values': ['jazz'], 'basis': 'stated', 'url': 'https://a.example', 'shows': 'the liner notes'}
        s = sound_of({'artist': 'x', 'sound': {'genres': mine}}, [page_of(keywords=['Folk'])])
        self.assertEqual(s['genres'], mine)

    def test_coverage_counts_each_basis(self):
        c = coverage([{'genres': {'basis': 'stated'}}, {'genres': {'basis': 'unknown'}}, {}])
        self.assertEqual(c['genres'], {'stated': 1, 'inferred': 0, 'unknown': 2})


if __name__ == '__main__':
    unittest.main(verbosity=1)
