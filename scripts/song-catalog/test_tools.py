"""Offline tests of the counting tools (no network, no cache needed):  python3 scripts/song-catalog/test_tools.py"""
import copy, json, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from catalog_lib import count_of, popularity_of, dump_records, text_keys_of, prune_texts  # noqa: E402
from harvest import blocked  # noqa: E402
from refresh_counts import refresh  # noqa: E402
from playlist import rounded, videos_of, token_of, playlist_id  # noqa: E402
from make_entries import split_title, slug, existing_ids  # noqa: E402
from align import _span, prepare  # noqa: E402

SAMPLE = os.path.join(HERE, '..', '..', 'src', 'data', 'song-catalog', 'recordings', 'sample.json')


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


if __name__ == '__main__':
    unittest.main(verbosity=1)
