# Song catalog tools

A background task of `tasks/` (its rules: `../README.md`). The data it builds stays in `src/data/song-catalog/`, where the site reads it; the tools live here.

Python 3 (standard library only). They build the files of `src/data/song-catalog/` (see its README for the format); the check that guards them is `node tasks/song-catalog/check-song-catalog.mjs`.

## How a record is made

1. **Find** a recording (search, a channel's playlist, bahaisongproject.com, a link in `songs-to-review.md`) and write an entry by hand in `entries/<batch>.json` (for a whole playlist `make_entries.py` writes them, see below): id, title, artist, language sung, links, and the passage it sings (`texts`: `[lang, work/section-as-Daily-names-it, paras|null]`), plus where it was found: `origin` (a few words) and `foundIn` (the page, or `{"ref": ...}` for something the owner supplied, or `{"unknown": true, "ref": ...}` when it cannot be recovered; each with the day it was read). `entries/sample.json` shows every case.
2. **Read the pages** (`harvest.py`): title, uploader, description, date of each YouTube / SoundCloud page. Text only; no audio or video is downloaded. Pages are cached in `tasks/song-catalog/.cache/pages` (git-ignored). Spotify pages cannot be read this way (the record gets the flag `link-unread`).
3. **Find the lyrics in the description and line them up with the official text** (`align.py`, `catalog_lib.py`): lyric lines under chords, a "Lyrics:" block, `Verse 1:` lines, or the text printed whole. Each line is located in the paragraph it quotes, even when the lyrics stutter a word, repeat a line, leave out words (…), or put the invocation in the middle. A line that is not in the text becomes an `extra`. Nothing is guessed: no lyrics found means `not-verified`.
4. **Write the batch** (`build.py`): `recordings/<batch>.json`, and the texts it uses are added to `texts.json`. `build.py` also keeps where everything came from (`sources`: `foundIn`, each recording page with the day it was read, the lyrics pages; each text's official page from Daily's `scripts/daily/sources`) and reads the sound fields (`sound.py`). Then `node tasks/song-catalog/check-song-catalog.mjs --review`.

```
SONG_CATALOG_DAILY=<checkout with public/data/daily for all languages> python3 tasks/song-catalog/corpus.py   # once: the texts Daily holds
python3 tasks/song-catalog/harvest.py urls.txt [--delay 8]                                                  # read pages, one at a time (stops at a CAPTCHA page)
python3 tasks/song-catalog/find_text.py fa "<youtube url>"                                                  # which Daily text does a page's description quote?
python3 tasks/song-catalog/build.py tasks/song-catalog/entries/sample.json sample
```

`SONG_CATALOG_DAILY` defaults to this checkout (Daily's other languages are on the multilingual branch; the checkout must hold `scripts/daily/sources/<lang>.json`, from which each text gets its official page); `SONG_CATALOG_CACHE` moves the cache.

## Filling the catalog from a list of songs

For a playlist (or any list of video links) the work goes in four steps. Each reads one page at a time with a pause, stops at a CAPTCHA page and never goes around it; no audio or video is downloaded.

```
python3 tasks/song-catalog/playlist.py <playlist url> --json list.json --urls urls.txt   # the playlist's videos in order, with the view count it shows (both page layouts, continuation pages)
python3 tasks/song-catalog/harvest.py urls.txt --delay 12                                 # read every video page once (cached)
python3 tasks/song-catalog/candidates.py urls.txt --out cand.json                         # per video: which Daily text its description quotes
python3 tasks/song-catalog/candidates.py --phrase "opening words" ["another phrase"]      # which Daily texts contain a phrase (to check a page's claim)
python3 tasks/song-catalog/make_entries.py cand.json decisions.json entries/<batch>.json --list "name of the list" --list-url <the list's address> --list-read YYYY-MM-DD --md src/data/song-catalog/<BATCH>.md
SONG_CATALOG_DAILY=... python3 tasks/song-catalog/build.py entries/<batch>.json <batch>
```

`candidates.py` sorts the videos into **A** (the description quotes a Daily text at length: the match is taken as it is), **B** (some words match, or the title is the opening of a text) and **C** (nothing). `decisions.json` is `{video id: decision}`, written after reading each B and C page (and the title and artist of every A record; the one behind the playlist fill is kept as `entries/playlist.decisions.json`, so the fill can be redone from the cached pages):

- `{"texts": [["en", "bahai-prayers/general-42", null]], "title": ..., "artist": ..., "flags": [...], "confidence": ..., "why_not": ...}`: a record. A title-only match carries the flag `match-from-title`; any field `build.py` understands can be passed through; `"id"` sets the record id when the title leaves nothing to slug. The third item of a text is the paragraphs the song sings (`[18]`, `[0, 1]`; `null` = all): name them whenever a song sings part of a long section, or the record claims the whole section. `"min_coverage": 0.1` lowers the share of the text's words a page must quote to count as `text-only` (0.3 by default) for a page that quotes only the phrase the song takes from a long text; the quoted words are still found letter for letter in the official text.
- `{"sung": ["fr", "French"]}`: a song in a language the catalog holds no text for whose page prints the English translation; the record gets that language, the flag `text-not-held` and no spans (like the Chinese sample). The English text it was compared with (Daily's, or one cut from the library) is kept in `texts.json` and named in `via`. A language the catalog holds only in part (Daily's Persian Gleanings 7 has its first paragraph only) counts as not held for a song that sings a paragraph it lacks.
- `{"skip": "<why>", "kind": ...}`: no record. `kind` is `text-not-held` (the page names or prints a passage of the Writings that Daily does not hold, so there is nothing to point at yet), `faith-song` (about the Faith, original words), `original-other`, `not-bahai`, `instrumental`, `unmatched` (the page does not say which text is sung) or `duplicate`.

`--list-url` and `--list-read` make each record keep the list page, the video's position in it and the day it was read as where the recording was found; for videos the owner picked one by one (no list page) give `--found-ref "chosen by the owner (…)"` instead. A video already in another batch is left out (`already-in-catalog`); the batch being rebuilt is not counted as another batch. `make_entries.py` also writes `entries/<batch>.results.json` and, with `--md`, a sheet that lists every video under what became of it, with the views the page showed.

## Passages Daily does not show: texts from the official library

Songs sing passages that Daily never shows (it shows a quote and three prayers a day), and those songs were left out as `text-not-held`. To give them a place, the catalog holds the passage itself, cut from the page of the official library it is printed on. Only the official library of the Bahá'í World Centre (`https://www.bahai.org/library/authoritative-texts/`, and for the Persian and Arabic originals its Persian-language pages, `https://www.bahai.org/fa/library/authoritative-texts/`) is used, under the same rules as Daily (`scripts/daily/README.md`): the words are the page's, not changed; only markup, footnote marks, printed paragraph numbers and headings are taken off and spaces collapsed; no private site, no machine translation, no guessing.

```
python3 tasks/song-catalog/library.py fetch PATH...      # download pages (one at a time, 1.5 s apart, robots.txt obeyed for every agent, cached in tasks/song-catalog/.cache/library/)
python3 tasks/song-catalog/library.py find "words" ...   # every paragraph of every page downloaded that holds the words (letters only, any case)
python3 tasks/song-catalog/library.py where "words" ...  # the same, under the name Daily would give the passage
python3 tasks/song-catalog/library.py list FILE          # the prayers or numbered sections of a downloaded page, numbered the way Daily numbers them
python3 tasks/song-catalog/library.py build              # cut the passages of library-passages.json into library-texts.json
SONG_CATALOG_DAILY=... python3 tasks/song-catalog/corpus.py   # read Daily's texts, then library-texts.json after them
```

`library-passages.json` names each passage: `key` (`lang:work/section`, the name Daily would give it; a work with no sections, like a single tablet, gets `work/<id of its first paragraph>`, written `@` in the spec), `page` (the downloaded file), `starts` (the words the passage must begin with: a guard against cutting the wrong unit), `by` (`structure`, the unit as the page lays it out, or `paras`), `from`/`to`/`nth`, `contains` (words that must be in it), `body` (for a talk: keep the body paragraphs, not the headings), `drop`, `author`, `source` and `why` (which song needed it). `library.py build` stops when a guard fails. The result, `library-texts.json`, keeps for every paragraph the library's own number (`<a class="sf" id="…">`, which `https://www.bahai.org/r/<id>` opens); the passage's `src.at` is the first one. It was checked against Daily's own cutting: 409 passages Daily shows are cut identically (word for word).

`corpus.py` adds these after Daily's texts and never replaces a text Daily shows. Where Daily holds only the first paragraphs of a long section (four sections of the Gleanings: Daily holds paragraph 0 of `gleanings/7`, `14`, `132` and `136`) and those are, letter for letter, the start of the library's section, the rest is added, and the text records `libraryFrom`, the index of the first paragraph read from the library (`0` = the whole text). `texts.json` carries `libraryFrom` and `at` for such texts; `check-song-catalog.mjs` requires the library's address, the day, `at`, and no `daily` names when the whole text is the library's.

**Persian and Arabic.** The library prints the original Persian and Arabic of the Writings on its Persian-language pages (`/fa/library/authoritative-texts/<author>/<book>/`), and a prayer is found there by its first words: the list page of a collection (`abdul-baha/additional-tablets-talks-abdul-baha`, `bahaullah/additional-tablets-bahaullah`) has one row per tablet, `<tr id="<id>" class="document-row"><td class="col-first-line"><a …>`, and each tablet is a page of its own, `<book>/<id>/<id>.xhtml`, of a few kilobytes (download that, not the whole book). The spec of such a passage takes the language of the words as the key's language, whatever the page's: `fa:` for Persian, `ar:` for Arabic (the Tablet of Ahmad is Arabic and sits in the Persian collection: `ar:additional-tablets-bahaullah/@`); it uses `by: "paras"` with `from`/`to`/`starts`/`ends`/`contains` written in the script of the page, and its own `author` and `source` (the page's names), because `WORKS` knows only the English books. `library.letters()`, which compares the words of those guards, reads Arabic script as well as Latin: vowel signs, tatweel and the joiners are dropped, and the variant forms (ي ك ى, hamza or madda on an alif, ة ۀ) become one letter each (`test_tools.py` pins this and that Latin text compares as before). The library holds no short Persian prayers of Shoghi Effendi (his letters there are eight long ones), the Persian `selections-writings-abdul-baha` is volume 1 only, and the Persian compilation "Prayer and devotional life" is about prayer, not a prayer book: prayers found in none of these stay `text-not-held`.

Talks of 'Abdu'l-Bahá (Paris Talks, The Promulgation of Universal Peace) are printed in the official library, so they are held; but for many of them no authenticated original has been found, and the House of Justice has said they may continue to be used. The catalog takes them as the library prints them. The prayer "Refresh and gladden my spirit" is not in the library's Bahá'í Prayers, so the catalog holds no official text for it: a 2006 memorandum of the Research Department of the Universal House of Justice says that attempts to find the original text have not succeeded, and a 2004 letter on behalf of the House says the friends may use either version. Its songs stay out of the catalog until an official text can be cited.

## Where each fact came from, and taking a source out

`provenance.py` holds the rules (`add_source`, what "only from" a site means, the strike list); `build.py` uses it so every record gets `sources`. `by-source.py` is the audit tool:

```
python3 tasks/song-catalog/by-source.py <domain or address>                    # list: only from it / partly from it / texts from it
python3 tasks/song-catalog/by-source.py <domain or address> --remove "why"     # remove what came only from it, and strike it off
```

`<domain>` covers the site and its subdomains; an address covers that page and the pages below it. Recordings partly from the source (another site's page also stands) are listed with what rests on it and are never changed by the script. `--remove` rewrites `recordings/*.json` and `texts.json` and adds `{match, reason, added}` to `excluded-sources.json`; `build.py` then leaves the same things out of every rebuild, and the check script fails while anything struck off remains. Undo: delete the entry and rebuild (`build.py` restores everything from `entries/`). The same idea as Daily's `scripts/daily-sources.mjs`.

## The sound fields

`sound.py` reads the written descriptions of a recording (title, channel, tags, genre field, hashtag lines and short credit lines of the description; never lyrics, never chords, never an album's track-numbered credits) and gives `genres`, `voices`, `instruments`, `tempo`, `mood`, each `stated`, `inferred` or `unknown`, with the page and the words it rests on (see the format README). `build.py` calls it; to override a field by hand (after listening, or reading album notes) put `"sound": {"genres": {...}}` in the entry. The words come from `src/data/song-catalog/vocabulary.json`.

```
python3 tasks/song-catalog/sound.py                 # what each record got, and the coverage
python3 tasks/song-catalog/sound.py --coverage      # coverage only
```

## Counting how often a recording was heard

`harvest.py` already reads each page's own count (YouTube views, SoundCloud plays), so `build.py` writes every link's `count` and the recording's `popularity` (the sum) with no extra reading. Counts age, so they are refreshed in place:

```
python3 tasks/song-catalog/refresh_counts.py --dry-run     # show old -> new for every link, write nothing
python3 tasks/song-catalog/refresh_counts.py               # update src/data/song-catalog/recordings/*.json and the page cache
python3 tasks/song-catalog/refresh_counts.py --platform soundcloud --limit 5 --delay 3
```

It reads one page at a time with a pause (12 s by default) and keeps a link's old count and date when its page cannot be read or no longer shows a count. If YouTube answers with the CAPTCHA page it stops there (never bypassed), saves what it has read, and exits with status 2; run it again in an hour or more. Rough time: about 12 s a link, so 100 links take 20 minutes. The check script warns when a count is older than 180 days.

At the scale of the full catalog (some hundreds of YouTube videos) the cheaper and safer way is YouTube's own Data API: `videos.list` with `part=statistics` returns the view counts of 50 videos per request for 1 quota unit (the free allowance is 10,000 a day). It needs an API key from a Google Cloud project that the owner creates; that has not been done, so nothing here uses it. No count can be read from Spotify's pages; its Web API has a 0-100 popularity score per track (also needs an app registered by the owner), which would be stored as `metric: "index"` and not added into `popularity`.

`python3 tasks/song-catalog/test_tools.py` runs offline tests of the counting and refreshing code (a fake page reader, including the CAPTCHA stop), of the source rules and `by-source.py`, and of the sound fields.

## Things to know

- **YouTube rate limit.** After a few hundred page reads in a short time YouTube answers with a CAPTCHA page. It is not bypassed: `harvest.py` and `refresh_counts.py` read one page every few seconds and stop at that page; wait an hour or more, and go on (the cache means each page is read once).
- **Texts are Daily's, or the official library's.** Only texts the catalog holds can be lined up: those Daily shows, and the passages cut from the official library (`library.py`). For a language or prayer neither holds (Chinese, French, Swahili, the Persian prayers not found on the library's Persian pages) the record is kept with the flag `text-not-held` until an official text is added.
- **Repeat marks** in a chart (`||: :||`, `x2`) are not expanded; the record is flagged.
- Spoken-style edge cases the aligner cannot handle yet: lyrics split into syllables (`glo - ry`).
