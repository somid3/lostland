# Song catalog tools

Python 3 (standard library only). They build the files of `src/data/song-catalog/` (see its README for the format); the check that guards them is `node scripts/check-song-catalog.mjs`.

## How a record is made

1. **Find** a recording (search, a channel's playlist, bahaisongproject.com, a link in `songs-to-review.md`) and write an entry by hand in `entries/<batch>.json`: id, title, artist, language sung, links, and the passage it sings (`texts`: `[lang, work/section-as-Daily-names-it, paras|null]`), plus where it was found (`origin`). `entries/sample.json` shows every case.
2. **Read the pages** (`harvest.py`): title, uploader, description, date of each YouTube / SoundCloud page. Text only; no audio or video is downloaded. Pages are cached in `.cache/song-catalog/pages` (git-ignored). Spotify pages cannot be read this way (the record gets the flag `link-unread`).
3. **Find the lyrics in the description and line them up with the official text** (`align.py`, `catalog_lib.py`): lyric lines under chords, a "Lyrics:" block, `Verse 1:` lines, or the text printed whole. Each line is located in the paragraph it quotes, even when the lyrics stutter a word, repeat a line, leave out words (…), or put the invocation in the middle. A line that is not in the text becomes an `extra`. Nothing is guessed: no lyrics found means `not-verified`.
4. **Write the batch** (`build.py`): `recordings/<batch>.json`, and the texts it uses are added to `texts.json`. Then `node scripts/check-song-catalog.mjs --review`.

```
SONG_CATALOG_DAILY=<checkout with public/data/daily for all languages> python3 scripts/song-catalog/corpus.py   # once: the texts Daily holds
python3 scripts/song-catalog/harvest.py urls.txt                                                              # read pages (a few per minute)
python3 scripts/song-catalog/find_text.py fa "<youtube url>"                                                  # which Daily text does a page's description quote?
python3 scripts/song-catalog/build.py scripts/song-catalog/entries/sample.json sample
```

`SONG_CATALOG_DAILY` defaults to this checkout (Daily's other languages are on the multilingual branch); `SONG_CATALOG_CACHE` moves the cache.

## Things to know

- **YouTube rate limit.** After a few hundred page reads in a short time YouTube answers with a CAPTCHA page. It is not bypassed: stop, wait, and go slower (the cache means each page is read once).
- **Texts are Daily's.** Only texts Daily already holds can be lined up. For a language or prayer Daily does not hold (Chinese, French, Swahili, most prayers in Persian) the record is kept with the flag `text-not-held` until an official text is added.
- **Repeat marks** in a chart (`||: :||`, `x2`) are not expanded; the record is flagged.
- Spoken-style edge cases the aligner cannot handle yet: lyrics split into syllables (`glo - ry`).
