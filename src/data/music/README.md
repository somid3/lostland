# Music data

What the Music page (`/[locale]/music`) shows. Nothing here is edited by hand.

| File | What it is |
|---|---|
| `catalog.json` | every recording of the song catalog, trimmed to what the page needs, and the texts they sing |
| `vocabulary.json` | the catalog's fixed words for genres, voices, instruments, tempo and mood; the filters are built from it |
| `index.ts` | the typed data (`SONGS`, `MUSIC_TEXTS`, `VOCABULARY`) |
| `names.ts` | the vocabulary words in the 7 site languages |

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
