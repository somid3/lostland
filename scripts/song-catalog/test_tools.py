"""Offline tests of the counting tools (no network, no cache needed):  python3 scripts/song-catalog/test_tools.py"""
import copy, json, os, sys, unittest

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from catalog_lib import count_of, popularity_of, dump_records  # noqa: E402
from harvest import blocked  # noqa: E402
from refresh_counts import refresh  # noqa: E402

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


if __name__ == '__main__':
    unittest.main(verbosity=1)
