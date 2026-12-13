# Song catalog tools

Python 3 (standard library only). They build the files of `src/data/song-catalog/` (see its README for the format); the check that guards them is `node scripts/check-song-catalog.mjs`.

## How a record is made

1. **Find** a recording (search, a channel's playlist, bahaisongproject.com, a link in `songs-to-review.md`) and write an entry by hand in `entries/<batch>.json` (for a whole playlist `make_entries.py` writes them, see below): id, title, artist, language sung, links, and the passage it sings (`texts`: `[lang, work/section-as-Daily-names-it, paras|null]`), plus where it was found (`origin`). `entries/sample.json` shows every case.
2. **Read the pages** (`harvest.py`): title, uploader, description, date of each YouTube / SoundCloud page. Text only; no audio or video is downloaded. Pages are cached in `.cache/song-catalog/pages` (git-ignored). Spotify pages cannot be read this way (the record gets the flag `link-unread`).
3. **Find the lyrics in the description and line them up with the official text** (`align.py`, `catalog_lib.py`): lyric lines under chords, a "Lyrics:" block, `Verse 1:` lines, or the text printed whole. Each line is located in the paragraph it quotes, even when the lyrics stutter a word, repeat a line, leave out words (…), or put the invocation in the middle. A line that is not in the text becomes an `extra`. Nothing is guessed: no lyrics found means `not-verified`.
4. **Write the batch** (`build.py`): `recordings/<batch>.json`, and the texts it uses are added to `texts.json`. Then `node scripts/check-song-catalog.mjs --review`.

```
SONG_CATALOG_DAILY=<checkout with public/data/daily for all languages> python3 scripts/song-catalog/corpus.py   # once: the texts Daily holds
python3 scripts/song-catalog/harvest.py urls.txt [--delay 8]                                                  # read pages, one at a time (stops at a CAPTCHA page)
python3 scripts/song-catalog/find_text.py fa "<youtube url>"                                                  # which Daily text does a page's description quote?
python3 scripts/song-catalog/build.py scripts/song-catalog/entries/sample.json sample
```

`SONG_CATALOG_DAILY` defaults to this checkout (Daily's other languages are on the multilingual branch); `SONG_CATALOG_CACHE` moves the cache.

## Filling the catalog from a list of songs

For a playlist (or any list of video links) the work goes in four steps. Each reads one page at a time with a pause, stops at a CAPTCHA page and never goes around it; no audio or video is downloaded.

```
python3 scripts/song-catalog/playlist.py <playlist url> --json list.json --urls urls.txt   # the playlist's videos in order, with the view count it shows (both page layouts, continuation pages)
python3 scripts/song-catalog/harvest.py urls.txt --delay 12                                 # read every video page once (cached)
python3 scripts/song-catalog/candidates.py urls.txt --out cand.json                         # per video: which Daily text its description quotes
python3 scripts/song-catalog/candidates.py --phrase "opening words" ["another phrase"]      # which Daily texts contain a phrase (to check a page's claim)
python3 scripts/song-catalog/make_entries.py cand.json decisions.json entries/<batch>.json --list "name of the list" --md src/data/song-catalog/<BATCH>.md
SONG_CATALOG_DAILY=... python3 scripts/song-catalog/build.py entries/<batch>.json <batch>
```

`candidates.py` sorts the videos into **A** (the description quotes a Daily text at length: the match is taken as it is), **B** (some words match, or the title is the opening of a text) and **C** (nothing). `decisions.json` is `{video id: decision}`, written after reading each B and C page (and the title and artist of every A record; the one behind the playlist fill is kept as `entries/playlist.decisions.json`, so the fill can be redone from the cached pages):

- `{"texts": [["en", "bahai-prayers/general-42", null]], "title": ..., "artist": ..., "flags": [...], "confidence": ..., "why_not": ...}`: a record. A title-only match carries the flag `match-from-title`; any field `build.py` understands can be passed through; `"id"` sets the record id when the title leaves nothing to slug.
- `{"sung": ["fr", "French"]}`: a song in a language Daily does not hold whose page prints the English translation; the record gets that language, the flag `text-not-held` and no spans (like the Chinese sample).
- `{"skip": "<why>", "kind": ...}`: no record. `kind` is `text-not-held` (the page names or prints a passage of the Writings that Daily does not hold, so there is nothing to point at yet), `faith-song` (about the Faith, original words), `original-other`, `not-bahai`, `instrumental`, `unmatched` (the page does not say which text is sung) or `duplicate`.

A video already in another batch is left out (`already-in-catalog`); the batch being rebuilt is not counted as another batch. `make_entries.py` also writes `entries/<batch>.results.json` and, with `--md`, a sheet that lists every video under what became of it, with the views the page showed.

## Counting how often a recording was heard

`harvest.py` already reads each page's own count (YouTube views, SoundCloud plays), so `build.py` writes every link's `count` and the recording's `popularity` (the sum) with no extra reading. Counts age, so they are refreshed in place:

```
python3 scripts/song-catalog/refresh_counts.py --dry-run     # show old -> new for every link, write nothing
python3 scripts/song-catalog/refresh_counts.py               # update src/data/song-catalog/recordings/*.json and the page cache
python3 scripts/song-catalog/refresh_counts.py --platform soundcloud --limit 5 --delay 3
```

It reads one page at a time with a pause (12 s by default) and keeps a link's old count and date when its page cannot be read or no longer shows a count. If YouTube answers with the CAPTCHA page it stops there (never bypassed), saves what it has read, and exits with status 2; run it again in an hour or more. Rough time: about 12 s a link, so 100 links take 20 minutes. The check script warns when a count is older than 180 days.

At the scale of the full catalog (some hundreds of YouTube videos) the cheaper and safer way is YouTube's own Data API: `videos.list` with `part=statistics` returns the view counts of 50 videos per request for 1 quota unit (the free allowance is 10,000 a day). It needs an API key from a Google Cloud project that the owner creates; that has not been done, so nothing here uses it. No count can be read from Spotify's pages; its Web API has a 0-100 popularity score per track (also needs an app registered by the owner), which would be stored as `metric: "index"` and not added into `popularity`.

`python3 scripts/song-catalog/test_tools.py` runs offline tests of the counting and refreshing code (a fake page reader, including the CAPTCHA stop).

## Things to know

- **YouTube rate limit.** After a few hundred page reads in a short time YouTube answers with a CAPTCHA page. It is not bypassed: `harvest.py` and `refresh_counts.py` read one page every few seconds and stop at that page; wait an hour or more, and go on (the cache means each page is read once).
- **Texts are Daily's.** Only texts Daily already holds can be lined up. For a language or prayer Daily does not hold (Chinese, French, Swahili, most prayers in Persian) the record is kept with the flag `text-not-held` until an official text is added.
- **Repeat marks** in a chart (`||: :||`, `x2`) are not expanded; the record is flagged.
- Spoken-style edge cases the aligner cannot handle yet: lyrics split into syllables (`glo - ry`).
