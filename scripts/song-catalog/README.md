# Song catalog tools

Python 3 (standard library only). They build the files of `src/data/song-catalog/` (see its README for the format); the check that guards them is `node scripts/check-song-catalog.mjs`.

## How a record is made

1. **Find** a recording (search, a channel's playlist, bahaisongproject.com, a link in `songs-to-review.md`) and write an entry by hand in `entries/<batch>.json` (for a whole playlist `make_entries.py` writes them, see below): id, title, artist, language sung, links, and the passage it sings (`texts`: `[lang, work/section-as-Daily-names-it, paras|null]`), plus where it was found: `origin` (a few words) and `foundIn` (the page, or `{"ref": ...}` for something the owner supplied, or `{"unknown": true, "ref": ...}` when it cannot be recovered; each with the day it was read). `entries/sample.json` shows every case.
2. **Read the pages** (`harvest.py`): title, uploader, description, date of each YouTube / SoundCloud page. Text only; no audio or video is downloaded. Pages are cached in `.cache/song-catalog/pages` (git-ignored). Spotify pages cannot be read this way (the record gets the flag `link-unread`).
3. **Find the lyrics in the description and line them up with the official text** (`align.py`, `catalog_lib.py`): lyric lines under chords, a "Lyrics:" block, `Verse 1:` lines, or the text printed whole. Each line is located in the paragraph it quotes, even when the lyrics stutter a word, repeat a line, leave out words (…), or put the invocation in the middle. A line that is not in the text becomes an `extra`. Nothing is guessed: no lyrics found means `not-verified`.
4. **Write the batch** (`build.py`): `recordings/<batch>.json`, and the texts it uses are added to `texts.json`. `build.py` also keeps where everything came from (`sources`: `foundIn`, each recording page with the day it was read, the lyrics pages; each text's official page from Daily's `scripts/daily/sources`) and reads the sound fields (`sound.py`). Then `node scripts/check-song-catalog.mjs --review`.

```
SONG_CATALOG_DAILY=<checkout with public/data/daily for all languages> python3 scripts/song-catalog/corpus.py   # once: the texts Daily holds
python3 scripts/song-catalog/harvest.py urls.txt [--delay 8]                                                  # read pages, one at a time (stops at a CAPTCHA page)
python3 scripts/song-catalog/find_text.py fa "<youtube url>"                                                  # which Daily text does a page's description quote?
python3 scripts/song-catalog/build.py scripts/song-catalog/entries/sample.json sample
```

`SONG_CATALOG_DAILY` defaults to this checkout (Daily's other languages are on the multilingual branch; the checkout must hold `scripts/daily/sources/<lang>.json`, from which each text gets its official page); `SONG_CATALOG_CACHE` moves the cache.

## Filling the catalog from a list of songs

For a playlist (or any list of video links) the work goes in four steps. Each reads one page at a time with a pause, stops at a CAPTCHA page and never goes around it; no audio or video is downloaded.

```
python3 scripts/song-catalog/playlist.py <playlist url> --json list.json --urls urls.txt   # the playlist's videos in order, with the view count it shows (both page layouts, continuation pages)
python3 scripts/song-catalog/harvest.py urls.txt --delay 12                                 # read every video page once (cached)
python3 scripts/song-catalog/candidates.py urls.txt --out cand.json                         # per video: which Daily text its description quotes
python3 scripts/song-catalog/candidates.py --phrase "opening words" ["another phrase"]      # which Daily texts contain a phrase (to check a page's claim)
python3 scripts/song-catalog/make_entries.py cand.json decisions.json entries/<batch>.json --list "name of the list" --list-url <the list's address> --list-read YYYY-MM-DD --md src/data/song-catalog/<BATCH>.md
SONG_CATALOG_DAILY=... python3 scripts/song-catalog/build.py entries/<batch>.json <batch>
```

`candidates.py` sorts the videos into **A** (the description quotes a Daily text at length: the match is taken as it is), **B** (some words match, or the title is the opening of a text) and **C** (nothing). `decisions.json` is `{video id: decision}`, written after reading each B and C page (and the title and artist of every A record; the one behind the playlist fill is kept as `entries/playlist.decisions.json`, so the fill can be redone from the cached pages):

- `{"texts": [["en", "bahai-prayers/general-42", null]], "title": ..., "artist": ..., "flags": [...], "confidence": ..., "why_not": ...}`: a record. A title-only match carries the flag `match-from-title`; any field `build.py` understands can be passed through; `"id"` sets the record id when the title leaves nothing to slug.
- `{"sung": ["fr", "French"]}`: a song in a language Daily does not hold whose page prints the English translation; the record gets that language, the flag `text-not-held` and no spans (like the Chinese sample).
- `{"skip": "<why>", "kind": ...}`: no record. `kind` is `text-not-held` (the page names or prints a passage of the Writings that Daily does not hold, so there is nothing to point at yet), `faith-song` (about the Faith, original words), `original-other`, `not-bahai`, `instrumental`, `unmatched` (the page does not say which text is sung) or `duplicate`.

`--list-url` and `--list-read` make each record keep the list page, the video's position in it and the day it was read as where the recording was found; for videos the owner picked one by one (no list page) give `--found-ref "chosen by the owner (…)"` instead. A video already in another batch is left out (`already-in-catalog`); the batch being rebuilt is not counted as another batch. `make_entries.py` also writes `entries/<batch>.results.json` and, with `--md`, a sheet that lists every video under what became of it, with the views the page showed.

## Where each fact came from, and taking a source out

`provenance.py` holds the rules (`add_source`, what "only from" a site means, the strike list); `build.py` uses it so every record gets `sources`. `by-source.py` is the audit tool:

```
python3 scripts/song-catalog/by-source.py <domain or address>                    # list: only from it / partly from it / texts from it
python3 scripts/song-catalog/by-source.py <domain or address> --remove "why"     # remove what came only from it, and strike it off
```

`<domain>` covers the site and its subdomains; an address covers that page and the pages below it. Recordings partly from the source (another site's page also stands) are listed with what rests on it and are never changed by the script. `--remove` rewrites `recordings/*.json` and `texts.json` and adds `{match, reason, added}` to `excluded-sources.json`; `build.py` then leaves the same things out of every rebuild, and the check script fails while anything struck off remains. Undo: delete the entry and rebuild (`build.py` restores everything from `entries/`). The same idea as Daily's `scripts/daily-sources.mjs`.

## The sound fields

`sound.py` reads the written descriptions of a recording (title, channel, tags, genre field, hashtag lines and short credit lines of the description; never lyrics, never chords, never an album's track-numbered credits) and gives `genres`, `voices`, `instruments`, `tempo`, `mood`, each `stated`, `inferred` or `unknown`, with the page and the words it rests on (see the format README). `build.py` calls it; to override a field by hand (after listening, or reading album notes) put `"sound": {"genres": {...}}` in the entry. The words come from `src/data/song-catalog/vocabulary.json`.

```
python3 scripts/song-catalog/sound.py                 # what each record got, and the coverage
python3 scripts/song-catalog/sound.py --coverage      # coverage only
```

## Counting how often a recording was heard

`harvest.py` already reads each page's own count (YouTube views, SoundCloud plays), so `build.py` writes every link's `count` and the recording's `popularity` (the sum) with no extra reading. Counts age, so they are refreshed in place:

```
python3 scripts/song-catalog/refresh_counts.py --dry-run     # show old -> new for every link, write nothing
python3 scripts/song-catalog/refresh_counts.py               # update src/data/song-catalog/recordings/*.json and the page cache
python3 scripts/song-catalog/refresh_counts.py --platform soundcloud --limit 5 --delay 3
```

It reads one page at a time with a pause (12 s by default) and keeps a link's old count and date when its page cannot be read or no longer shows a count. If YouTube answers with the CAPTCHA page it stops there (never bypassed), saves what it has read, and exits with status 2; run it again in an hour or more. Rough time: about 12 s a link, so 100 links take 20 minutes. The check script warns when a count is older than 180 days.

At the scale of the full catalog (some hundreds of YouTube videos) the cheaper and safer way is YouTube's own Data API: `videos.list` with `part=statistics` returns the view counts of 50 videos per request for 1 quota unit (the free allowance is 10,000 a day). It needs an API key from a Google Cloud project that the owner creates; that has not been done, so nothing here uses it. No count can be read from Spotify's pages; its Web API has a 0-100 popularity score per track (also needs an app registered by the owner), which would be stored as `metric: "index"` and not added into `popularity`.

`python3 scripts/song-catalog/test_tools.py` runs offline tests of the counting and refreshing code (a fake page reader, including the CAPTCHA stop), of the source rules and `by-source.py`, and of the sound fields.

## Things to know

- **YouTube rate limit.** After a few hundred page reads in a short time YouTube answers with a CAPTCHA page. It is not bypassed: `harvest.py` and `refresh_counts.py` read one page every few seconds and stop at that page; wait an hour or more, and go on (the cache means each page is read once).
- **Texts are Daily's.** Only texts Daily already holds can be lined up. For a language or prayer Daily does not hold (Chinese, French, Swahili, most prayers in Persian) the record is kept with the flag `text-not-held` until an official text is added.
- **Repeat marks** in a chart (`||: :||`, `x2`) are not expanded; the record is flagged.
- Spoken-style edge cases the aligner cannot handle yet: lyrics split into syllables (`glo - ry`).
