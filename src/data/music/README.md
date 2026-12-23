# Music data

What the Music page (`/[locale]/music`) shows. Nothing here is edited by hand.

The catalog never goes to the browser whole. The page asks `/api/music` (`src/app/api/music/route.ts`) for 50 songs at a time, with the same parameters as its own address (each filter, `q`, `sort`) plus `offset`, `locale` and, when it was opened for one song, `song` (that song comes first). Saved asks `/api/music?ids=…` for the songs a visitor kept. Answers are cached (an hour by a shared cache, five minutes by the browser).

| File | What it is |
|---|---|
| `catalog.json` | the hand-made catalog: every recording of the song catalog, trimmed to what the page needs, and the texts they sing |
| `youtube.json` | the songs found on YouTube (about 20,000), built by `scripts/build-music-youtube.mjs`; server only |
| `popular.json` | the 300 songs with the most views, likes and comments, which the songbirds and monkey pick from at random; built by `scripts/build-music-popular.mjs`; server only |
| `server.ts` | joins the two and answers `/api/music` (`musicAnswer`, `songsByIds`, `popularSongs`, `catalogTotal`); server only |
| `types.ts` | the shapes (`Song`, `CardSong` — a song as its card shows it —, `SongKind` …); any page may import them |
| `vocabulary.json` | the hand-made catalog's fixed words for genres, voices, instruments, tempo and mood (shown as chips on its cards; no longer filters) |
| `index.ts` | the hand-made catalog, typed (`SONGS`, `MUSIC_TEXTS`); Daily's Listen card loads it lazily to find a recording's song |
| `names.ts` | the vocabulary words in the 7 site languages |

The filters are those every song can have a value for: type (`kind`), length, language, text sung, author, artist, channel and site. Genre, voices, instruments, tempo and mood were removed: almost no song has a value for them.

## The songs found on YouTube

From the YouTube catalog's site export (`music.jsonl`, by default in `~/Claude/lostland/music/youtube-catalog/site/`), including the Alláh-u-Abhá and Yá Bahá'u'l-Abhá videos. A video one of the hand-made songs already links to is left out (the hand-made record wins). Each row keeps the video id, title, artist, channel, languages, length, views, type, the text sung (the YouTube catalog's own words; no official page), the upload year and the day the page was read.

```
node scripts/build-music-youtube.mjs [--in <path to music.jsonl>]
```

## The songs on the birds and the monkey

With nothing chosen, the page shows six songs picked at random from `popular.json`. Every song is ranked by views, by likes and by comments, and its place is the average of the three. A count its page does not show is left out of the average, not taken as zero. Views are the catalogs' own; likes and comments come from the YouTube catalog's `meta.jsonl` (each row keeps its counts and the day they were read). Run it again after either catalog is rebuilt:

```
node scripts/build-music-popular.mjs [--counts <path to meta.jsonl or .jsonl.gz>]…
```

## Where it comes from

The song catalog, `src/data/song-catalog/` (`recordings/*.json`, `texts.json`, `vocabulary.json`), built by `scripts/song-catalog/` (see the catalog's own README for the format and for how every fact was found). When this was made the catalog was not merged yet: it was read from branch `claude/affectionate-sinoussi-ae1ae4` (last refreshed at commit 1b56422: 161 recordings, 160 with a length).

What is kept of each recording: title, artist, year, the language sung, its links with the views or plays each page showed, `popularity` (their sum), the texts it sings, the sound fields (`genres`, `voices`, `instruments`, `tempo`, `mood`, each with its basis — `stated`, `inferred`, `measured` (from the audio, by the catalog's analyzer) or `unknown` — and the page and words it rests on), `inDaily`, `flags`, and **all of `sources`**: every page each fact came from, so anything from a site that is not authoritative can still be found and removed. The lyrics alignment (`spans`, `evidence`) is left out.

Two things are added:

- **`seconds`**, the length. The catalog does not hold one. It comes from the recording's own page as the catalog's harvest read it (YouTube `lengthSeconds`, SoundCloud `duration`), in the harvest's page cache `.cache/song-catalog/pages`; `secondsFrom` names that page and the day it was read. That page is already in the record's `sources`. One recording (a Spotify link, whose page cannot be read) has no length.
- **The name of each text** (`texts[key].label`): its source when that names it alone ("The Hidden Words, Arabic no. 1"), else its opening words. A song in a language Daily does not hold is listed under the English text it was compared with (the catalog's `via`); when `texts.json` does not hold that English text, its name and page come from the catalog's corpus of Daily's texts (`.cache/song-catalog/corpus.json`).

Sound values come from written sources, and from the catalog's audio analyzer once it has run (`measured`; none yet at the last refresh). Most are `unknown` (tempo for 160 of 161), and the page offers "Unknown" in every filter so those songs are never hidden.

## Refreshing

From this checkout, with a checkout that has run the catalog's harvest (for the page cache):

```
node scripts/build-music-data.mjs \
  --ref refs/heads/claude/affectionate-sinoussi-ae1ae4 \
  --cache <harvest checkout>/.cache/song-catalog/pages
```

Once the catalog is merged, use `--ref HEAD` (or `--dir src/data/song-catalog`), and `--cache .cache/song-catalog/pages` if the harvest ran here. `--corpus` points at `corpus.json` (by default beside the cache folder). The script reads nothing from the network. After a source is struck off with the catalog's `by-source.py --remove`, rebuild the catalog and then run this again: whatever was removed there disappears here.
