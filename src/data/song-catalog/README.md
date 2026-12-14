# Song catalog

One record for every recording of the Bahá'í writings set to music, on any platform and in any language, tied to the words of the official text that it sings. The aim: show a song beside the exact words it sings, highlight a phrase the song repeats, and let a reader of one language find the songs of the same passage in other languages.

This folder is data only: the tools that build, measure and check it are background jobs in `tasks/song-catalog/` and `tasks/music-analyzer/` (see `tasks/README.md`), kept apart from the site's code. Nothing in the site reads it yet. It holds a **sample** (18 recordings) to test the format and a first fill from the owner's YouTube playlist "Top 300 Baha'i music" (`recordings/playlist.json`: the songs that sing a text Daily holds; `PLAYLIST.md` says what became of every video of that list; `OWNER-PICKS.md` does the same for songs the owner picked one by one); the full catalog comes after the owner has reviewed these.

| File | What it is |
|---|---|
| `recordings/*.json` | the records, one array per file (`sample.json`, `playlist.json`) |
| `texts.json` | the official texts the records point at: a snapshot of what Daily shows, so a record can be checked without the site |
| `vocabulary.json` | the words the sound fields may use (genres, voices, instruments, tempo, mood), in one place; the check enforces them |
| `measurement-rules.json` | what a measurement from audio turns into: the minimum confidence per field, the tempo classes, and which word each model label stands for |
| `measurements.json` | what `tasks/music-analyzer` measured, one line per recording, with the SHA-256 of the audio file it listened to and, when `analyzer.py fetch` saved that audio, the YouTube address it came from and the day (created by the first run; never the audio itself) |
| `REVIEW.md` | generated sheet for the owner: every recording with the words it sings, in order |
| `PLAYLIST.md` | generated sheet: every video of the owner's playlist and what became of it (a record, or why not), with the views its page showed |
| `OWNER-PICKS.md` | the same sheet for songs the owner picked one by one (not on a list) |
| `types.ts` | the types (and `index.ts`: typed data, `recordingsOf`, `locateSpan`) |
| `../../../tasks/song-catalog/check-song-catalog.mjs` | the check; `--review` writes `REVIEW.md` |

```
node tasks/song-catalog/check-song-catalog.mjs            # exit 1 if anything is wrong
node tasks/song-catalog/check-song-catalog.mjs --review   # and rewrite REVIEW.md
```

## A recording

```jsonc
{
  "id": "norris-my-first-counsel",          // unique: artist-title, lowercase, hyphens
  "title": "My First Counsel",
  "artist": "Cynthia Norris",               // as the page credits the performer / composer
  "year": 2024, "yearBasis": "recorded, as the page says",
  "lang": "en",                             // language sung
  "links": [                                // every place it can be heard, with the platform's own count
    {"platform": "youtube", "url": "https://www.youtube.com/watch?v=Zs6RCQR_ImU", "by": "Baha'i Blog",
     "count": {"metric": "views", "n": 3392, "read": "2026-12-12"}},
    {"platform": "soundcloud", "url": "https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris", "by": "Baha'i Blog",
     "count": {"metric": "plays", "n": 108, "read": "2026-12-12"}}
  ],
  "popularity": 3500,                       // the number to sort by: 3,392 views + 108 plays
  "texts": [{"lang": "en", "work": "hidden-words", "section": "ar-1",   // what it sings, and the official page of it
             "url": "https://www.bahai.org/library/authoritative-texts/bahaullah/hidden-words/hidden-words.xhtml", "fetched": "2026-12-03"}],
  "verification": "verified",               // verified | text-only | not-verified
  "confidence": "high",                     // that it is a setting of this text
  "spans": [                                // the words sung, in order
    {"para": 0, "q": "O Son of Spirit!"},
    {"para": 0, "q": "O Son of Spirit!"},
    {"para": 0, "q": "O Son of Spirit!"},
    {"para": 1, "q": "My first counsel is this:"},
    {"para": 1, "q": "Possess a pure,"},
    {"para": 1, "q": "kindly and radiant heart,"},
    {"para": 1, "q": "that thine may be a sovereignty ancient, imperishable and everlasting."},
    {"para": 0, "q": "O Son of Spirit!"}, {"para": 0, "q": "O Son of Spirit!"}, {"para": 0, "q": "O Son of Spirit!"}
  ],
  "evidence": [{"kind": "chart", "url": "…", "shows": "Lyrics with chords in the page description: …", "retrieved": "2026-12-12"}],
  "genres": {"values": ["folk"], "basis": "stated",        // what it sounds like, from written sources only (see below)
             "url": "https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris", "shows": "genre field: \"Folk & Singer-Songwriter\""},
  "voices": {"values": ["solo"], "basis": "inferred", "url": "https://www.youtube.com/watch?v=Zs6RCQR_ImU",
             "shows": "artist field names 1 person: \"Cynthia Norris\" (a lead singer with backing singers is still counted as one)"},
  "instruments": {"values": [], "basis": "unknown"},       // nothing written says it: left unknown, never guessed
  "tempo": {"basis": "unknown"},
  "mood": {"values": [], "basis": "unknown"},
  "inDaily": true,                          // live in Daily's song list
  "origin": "daily-songs …; songs-to-review.md #1",
  "sources": [                              // every page it was learned from, with the day it was read (see below)
    {"for": ["found-in"], "read": "2026-12-12", "ref": "Daily's song list: src/data/daily-songs.ts (branch claude/daily-multilingual-d84231)"},
    {"for": ["recording", "lyrics", "sound"], "url": "https://www.youtube.com/watch?v=Zs6RCQR_ImU", "read": "2026-12-12"},
    {"for": ["recording", "sound"], "url": "https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris", "read": "2026-12-12"}
  ],
  "review": {"status": "pending"}           // the owner sets: approved | fix | rejected (+ "note")
}
```

Other fields: `form` (`song` or `chant`), `news` (News passage ids sung, e.g. `["D-Q4"]`), `flags`, `notes`. `types.ts` lists every field with its meaning.

## The text it sings

`texts[]` names each passage as Daily names it: the passage's one name (`passageOf` in `src/lib/daily-texts.ts` and `daily-alignment.json`), in the language of the words sung. So Hidden Words Arabic 1 is `hidden-words/ar-1` in every language, and the prayer book's "Create in me a pure heart" is `prayers-meditations/155`, not the prayer-book number. `paras` (0-based) says which paragraphs of the passage a song sings, as Daily's songs do (Ali Youssefi's "Ordain for Me" sings paragraphs 4 to 7 of `selections-bab/7.20`).

Each text is in `texts.json` under `lang:work/section` with its paragraphs, author, source line, the names Daily gives it (`daily`) and `url` and `fetched`: the exact page it was downloaded from and the day, as Daily records them (`scripts/daily/sources/<lang>.json`; the page is the official site, or the edition Daily names for a language the official site lacks). Paragraph numbers in `spans` count the passage's paragraphs; a paragraph Daily does not show is `null`. A language with its own prayer book has its own ids (Spanish `oraciones-bahais/149`); `sameAs` ties such a text to the same passage in another language (`en:bahai-prayers/general-14`). Most of these texts are what Daily already holds, from the official sources named in `scripts/daily/README.md`; nothing is translated. The others are passages Daily does not show that songs sing, read from the official library itself (below).

**Passages Daily does not show.** For the passages most sung that Daily never shows (it shows a quote and three prayers a day), `texts.json` holds the official text cut from the page of the library of the Bahá'í World Centre where it is printed (`https://www.bahai.org/library/authoritative-texts/…`, downloaded politely, `tasks/song-catalog/README.md`). The words are the page's, with only markup, footnote marks and printed paragraph numbers removed. Such a text has `libraryFrom`, the index of the first paragraph read from the library instead of Daily's data: `0` means the whole text is the library's (and `daily` is empty); more than `0` means Daily holds only the first paragraphs of a long section (it holds paragraph 0 of four Gleanings sections) and the library completes it in place. `at` is the library's own number for the passage's first paragraph: `https://www.bahai.org/r/<at>` opens that paragraph. Talks of 'Abdu'l-Bahá (Paris Talks, Promulgation of Universal Peace) are printed in the library, so they are held, though for many no authenticated original has been found. Persian and Arabic originals are cut from the library's Persian-language pages (`https://www.bahai.org/fa/library/authoritative-texts/…`), and the text's language is that of its words: `fa` for Persian, `ar` for Arabic (the Tablet of Ahmad in the Arabic of the original is such a text, `ar:additional-tablets-bahaullah/578536605`).

A song in two languages has two texts (Oisin Devine's Hidden Word 59 in Spanish and English); a span's `t` says which.

Each entry of a record's `texts` repeats the `url` and `fetched` of its text, so a record is complete on its own. A text that is not held (flag `text-not-held`: a song in a language the catalog has no text for, or has only in part and not the paragraph the song sings) has `via`, the held text of the same passage the page's words were compared with (`en:bahai-prayers/general-40`); that text is in `texts.json` too, and `url`, `fetched` and `at` are its page's.

## The words sung: `spans`

Words are recorded as **quotes**, not character offsets, so they survive a change of layout. A span is one line of the song:

- `{"para": 1, "q": "My first counsel is this:"}`: `q` is copied letter for letter from paragraph `para` of the text. If `q` is in the paragraph more than once, `nth` says which (1 by default). `t` picks the text when there are several.
- `{"…", "sung": "Thy heart is my home, O Son of Being, sanctify it for my descent."}`: the lyrics print the line differently from the text; `sung` keeps what they print.
- `{"…", "part": "Chorus"}`: the section of the song, when the lyrics name it.
- `{"extra": "Ilumina la lámpara de mi corazón", "kind": "addition"}`: words sung that are **not** in the text. `kind`: `refrain` (sung more than once), `addition`, `vocalise` (la la), `spoken`, `translation` (the same sentence in another wording than the official text held).

**Repeats** are spans: a phrase sung three times is three spans in a row, a chorus that returns is listed again where it returns. A line that stutters ("desire! desire!") is cut into the pieces of the text it sings: `"O Thou the Goal of my desire!"`, then `"desire!"`. A line that sings words from elsewhere in the text in the middle ("Thy heart is my home, **O Son of Being**, sanctify it…") becomes three spans, the third from the invocation.

What a record promises depends on `verification`:

| `verification` | meaning | `spans` |
|---|---|---|
| `verified` | lyrics are published (a chart or lyrics block, or the artist's page) and say what is sung | the lines in sung order, repeats included |
| `text-only` | the page prints the words of the text but not how they are sung | the words printed, in text order; the singing order and repeats are not known |
| `not-verified` | no usable lyrics found (or the page cannot be read) | none. **Nothing is guessed** |

A chart's repeat marks (`||: :||`, `x2`, `(REPEAT)`) are **not expanded**: each line is listed once as printed, the record gets the flag `repeat-marks` and confidence `medium`, and the evidence says so. Expanding them needs listening, which needs the owner's go-ahead (no audio has been downloaded).

`confidence` is about the match, not the words: `high` when the page prints the text or the lyrics; `medium` when the lyrics have repeat marks, the lyrics were not labelled, or the match rests on a title; `low` when it needs a second look.

## Where everything came from: `sources`

Every record keeps the pages it was learned from, because sources will be audited and anything from a site that is not authoritative must be removable:

```jsonc
"sources": [
  {"for": ["found-in"], "url": "https://www.youtube.com/playlist?list=PL…", "read": "2026-12-12", "at": "position 62"},   // where it was found
  {"for": ["recording", "lyrics", "sound"], "url": "https://www.youtube.com/watch?v=…", "read": "2026-12-12"},            // its own page, the lyrics, the sound facts
  {"for": ["recording"], "url": "https://open.spotify.com/track/…", "unread": true},                                      // a link whose page was never opened
  {"for": ["found-in"], "ref": "chosen by the owner (their own pick, relayed 2026-12-13)"},                               // something the owner supplied: no page
  {"for": ["found-in"], "unknown": true, "ref": "…"}                                                                       // could not be recovered: kept, never dropped
]
```

One entry per page, with every use of it: `found-in` (where the recording was found), `recording` (its page: title, artist, year, how often it was heard), `lyrics` (where the words were read), `sound` (where a genre, voice, instrument, tempo or mood was read). Every address used anywhere in the record (the links, the evidence pages, the sound facts) is in `sources`, and each text carries the official page it was compared with (`texts[].url`). The check fails for a record without `sources` and for an address used but not listed. A source that cannot be recovered is written `unknown`, never left out: 10 of the 110 records have one (the early discovery sheet did not keep the search that found them; each still has its recording page).

To see or remove everything that came from one site or page:

```
python3 tasks/song-catalog/by-source.py soundcloud.com                         # list: only from it / partly from it / texts from it
python3 tasks/song-catalog/by-source.py soundcloud.com --remove "why"          # strike it off
```

*Only from it*: every page of the record is on that site (a list the owner supplied is not a page; a source marked unknown means nobody can say). They are removed. A record that sings a text whose official page is on that site is removed too, and the text with it. *Partly from it*: another site's page also stands; they are listed with the parts that rest on the site and never changed by the script. `--remove` also writes `tasks/song-catalog/excluded-sources.json` (`{match, reason, added}`), so that a rebuild leaves the same things out, and the check fails while anything struck off is left. To undo, delete the entry and rebuild the batches.

## What it sounds like: `genres`, `voices`, `instruments`, `tempo`, `mood`

Each field says how it is known (`basis`) and where (`url`, and `shows`: the words of the page it rests on):

| `basis` | meaning |
|---|---|
| `stated` | a page says it: a tag (`Folk`), a genre field, a title, a credit line (`Ali Youssefi – Vocals, Guitar`) |
| `inferred` | judged from what a page says, and `shows` says how: an artist field that names three people is a `group` |
| `measured` | heard in the audio by `tasks/music-analyzer` at or above the minimum confidence of the field (see "Measured from audio" below); `measured` lists what was heard, with the tool, version, model, confidence, date and the SHA-256 of the audio file |
| `unknown` | nothing written or measured says it; the values are empty. **Nothing is guessed, and `bpm` only when a page states it or it was measured** |

Until audio has been measured, no one listened and no audio was downloaded for the catalog: the values come from written sources only (title, channel, the uploader's tags, SoundCloud's genre field, hashtag lines and short credit lines of a description). The credits of an album (a line naming the tracks a musician plays on) say nothing about one song and are not used. A line that carries the words of the text is not a credit. The words are those of `vocabulary.json`, which the check enforces:

- `genres`: a cappella, chant, children's, classical/choral, country, electronic/techno, folk, gospel, jazz, persian classical, pop, r&b, rap/hip-hop, reggae, rock, world.
- `voices`: at most one of `solo`, `duet`, `group`, `choir`, `instrumental`; then at most one of `male`, `female`, `mixed`, and `children`. An instrumental recording has no voice words. A named lead with backing singers counts as one.
- `instruments`: the list in `vocabulary.json`; `none` means a cappella and stands alone.
- `tempo`: `slow`, `medium` or `fast`, and `bpm` (a whole number) only when a page states it.
- `mood` (optional): `meditative`, `joyful`, `solemn`.

Most values are still `unknown`; the coverage (stated / inferred / measured / unknown) is printed by the check script and, for the written sources only, by `python3 tasks/song-catalog/sound.py --coverage`. A person who listens, or an album note, can set a field by hand: put `"sound": {"genres": {...}}` in the entry, and the record takes that value instead of the computed one (it still needs `url` and `shows`).

### Measured from audio

`tasks/music-analyzer/` listens to audio files **the owner puts in an inbox** and measures tempo and loudness (librosa, ffmpeg) and, when Essentia and its models are set up, genre, instruments, mood and voice, how acoustic, danceable, calm or lively it sounds, and its key; and, when Whisper is set up, which language is sung. Measuring never downloads anything. The owner may supply the files by hand, or save the audio of YouTube videos with `analyzer.py fetch` (the one command that goes near the network: it starts `yt-dlp`, which the owner installs; YouTube's terms do not allow downloading outside its own features, so only recordings whose artists allow it or that the owner has the right to use should be fetched, and the choice is the owner's). Setup and use: `tasks/music-analyzer/SETUP-MAC.md`. What it leaves in the catalog:

- **No audio.** The audio file is moved to `done/` or deleted once it is measured, and nothing audio is ever committed. Only the **SHA-256 of the file** is kept (so the same file is never measured twice, and the number can be traced to a file), with the **recording's own page** (one of its `links`) as the source of the measurement. For audio that `fetch` saved, the store entry also has `fetched`: `{"url": "https://www.youtube.com/watch?v=…", "on": "2026-12-14", "by": "yt-dlp 2026.12.01"}`, the address the audio was fetched from, the day and the tool (the check requires that address to be a YouTube video address and the day a date). Audio the owner supplied has no `fetched`.
- **`measurements.json`** holds what the tools said, per recording (tempo in beats per minute and its confidence; each Essentia model with the labels that stand for a word; and the blocks below). **`recordings/*.json`** holds the result of the rules applied to it. `python3 tasks/song-catalog/measured.py` applies the store again without audio (after a rule changes), and `build.py` applies it on every rebuild, so a rebuild never loses a measurement.
- **Only words of `vocabulary.json`.** `measurement-rules.json` says which word each model label stands for (`Folk, World, & Country---Folk` is `folk`; `Rock---*` is `rock` unless an exact label says otherwise). A label with no word is listed in the analyzer's report and **never stored**. Words the models cannot hear are never produced: `a cappella`, `chant`, `persian classical`, the Persian instruments, `solo`, `duet`, `group`, `choir`, `mixed`, `children`, `solemn`.
- **Confidence decides.** A word at or above the field's minimum (genres 0.45, instruments 0.5, mood 0.5, voices 0.8, tempo 0.6) is **measured**; a word from 0.25 up to the minimum is only a **suggestion** (`suggested`, each with `why`); below 0.25 it is dropped. The thresholds are guesses, not calibrated: they are written in `measurement-rules.json` so they can be changed in one place.
- **A stated value is never overwritten.** If the audio disagrees with a stated field, the stated values stay, the measurement goes to `suggested`, and the analyzer's report lists both. A measured word replaces or extends an `inferred` or `unknown` field (an inferred `solo` stays when a measured `male` is added: the field keeps basis `inferred`, with `measured` showing what was heard). `was` keeps the field as it was before, so the measurement can be taken back out.
- **Tempo.** `bpm` is the measured tempo rounded to a whole number (the one-decimal value is in `measured`), and `value` follows from it: `slow` under 76 bpm, `medium` from 76 up to 120, `fast` from 120. The confidence is lower when the beats are uneven, when double or half the tempo is as strong as the chosen one, or when there is no clear pulse; most chant-like or free-rhythm recordings therefore get no measured tempo.

- **Blocks that are not a word of the vocabulary** are kept in `measurements.json` only, each with its tool, version, model and date; **no record changes because of them**, and a person (or a later, agreed rule) decides what to do with them:
  - `loudness` (ffmpeg, `ebur128`, EBU R128 / ITU-R BS.1770-4): `lufs` (integrated loudness), `lra` (loudness range, LU) and `truePeak` (dBFS; above 0 the file can clip). Absent for a silent or very short file.
  - `key` (Essentia `KeyExtractor`, two profiles): `tonic` (`A`..`G` with `#` or `b`, or `null`), `mode` (`major`, `minor`, or `null`), `confidence` (0 to 1), and `profiles`, both answers (`{tonic, mode, strength}`). `agreement` says how the profiles agreed: `exact` (both name the same tonic and mode: that is the key), `tonic` (the same tonic, a different mode: the tonic with `mode: null` and half the confidence), `relative` (a major key and its relative minor, such as G major and E minor, which are the same seven notes: `tonic` and `mode` are `null`, half the confidence, and `profiles` say which two) or `none` (anything else: `tonic: null`). Neither profile was made for sung devotional music or for modes that are neither major nor minor (most of the music of Persia, Arabia and India): treat it as a hint.
  - `essentia.scores`: `{acoustic, danceability, arousal, valence}`, each `{model, value}` on the scale `scores` gives in `measurement-rules.json` (0 to 1; 1 to 9 for arousal and valence). Arousal (calm to lively) is the one to trust most; valence (sad to happy) is **not reliable across cultures**.
  - `language` (Whisper, through faster-whisper): up to five stretches of 30 seconds that hold a voice vote on the language sung, **restricted to the languages the catalog uses** (`restrictedTo`; the model's open answer is kept in `open`). `detected` is the winner (`null` when the model hears only languages the catalog does not use), `confidence` its probability, `agreement` the share of the voting stretches (`voted` of `voiced` of `windows`) that agree. **It is compared with the record's stated `lang` and only reported** (agree, disagree, or suggested for a close language such as Hindi and Urdu, which Whisper confuses); the record is never changed. Whisper cannot name Zulu, Xhosa, Swati or Bislama: those songs are not checked.
  - `lyrics` (only with `run --lyrics`): how much the words Whisper heard resemble the texts of `texts.json`: `verdict` (`resembles`, `differs`, `none`, `unclear`), `stated` (score per text the record names), `closest` (the best texts and scores). **The words themselves are never stored, logged or published**: they are someone else's song, and are thrown away once compared.

```
"tempo": {"value": "slow", "bpm": 68, "basis": "measured", "url": "https://www.youtube.com/watch?v=…", "shows": "tempo measured from the audio: 68.4 bpm (librosa 0.10.2.post1)",
          "measured": [{"tool": "librosa", "version": "0.10.2.post1", "model": "beat_track", "date": "2026-12-14", "sha256": "<64 hex digits>",
                        "url": "https://www.youtube.com/watch?v=…", "bpm": 68.4, "confidence": 0.82, "value": "slow"}],
          "was": {"basis": "unknown"}}
```

#### Proposed, not built: what the Music page could filter by

For the owner and a session that works on the site; nothing below is in `types.ts`, `vocabulary.json` or the page, and no record has such a field. It is the same shape as `tempo`, so adding it is one small commit once the words are agreed:

| Field (proposed) | Words | From | Starting rule (to set after listening to about 30 songs you know) |
|---|---|---|---|
| `energy` | `calm`, `moderate`, `lively` | `essentia.scores.arousal` (1 to 9) | calm under 4.0, lively from 6.0, else moderate |
| `acoustic` | `acoustic`, `produced` | `essentia.scores.acoustic` (0 to 1) | `acoustic` from 0.7, `produced` up to 0.3, else unknown |
| `key` | the 12 tonics, and `major` / `minor` where the mode is not `null` | `key` | nothing when `tonic` is `null` (for `agreement: relative` a page may show both, "G major or E minor", from `profiles`); a filter by tonic only, since the mode is only known where two profiles agree. Say "Western-tonal songs only" wherever it is shown |

- **Not a filter:** loudness. It is a per-recording playback gain (`gainDb = target LUFS - lufs`, kept inside the true-peak headroom) so that songs play at the same level; and the **language** check, which is a to-do list for a person (fix `lang`, or the recording is not what its page says).
- **What the 159 measured songs say about those starting rules** (measured 2026-12-13): arousal runs from 3.0 to 5.9, so no song is `lively` at 6.0 (71 calm, 88 moderate, 0 lively); cut-offs at the terciles of this repertoire (3.9 and 4.25) would give 57, 51 and 51. Acoustic is 0.7 or more on 142 songs and 0.3 or less on 4 (13 between), so `acoustic` and `produced` would split it 142 to 4. Neither rule means anything until it is set against songs you have listened to. For loudness, a playback target of -16 LUFS with a true-peak limit of -1 dBTP puts 145 of the 159 within 1 LU of the target (51 songs are boosted, 33 of those held back by their peaks); -14 LUFS puts only 107 there (78 of the 84 boosts are held back).
- **Not proposed:** valence (not reliable across cultures), danceability (of little use for this repertoire).
- **The shape**, if adopted: in `recordings/*.json`, `sound.energy: {value, basis: "measured", measured: [...], was}` like `tempo`; the word lists in `vocabulary.json`; the field in `FIELDS` and the merge in `tasks/song-catalog/measured.py`; the type in `types.ts`; the check in `check-song-catalog.mjs`. A stated or inferred value still wins over a measured one.
- **Credit owed:** the Essentia models are licensed CC BY-NC-SA 4.0 (their models page; another page says CC BY-NC-ND 4.0) and ask for credit (Alonso-Jiménez, Bogdanov, Pons and Serra, "TensorFlow audio models in Essentia", ICASSP 2020); when measured values reach a page, the page should name Essentia and the Music Technology Group of the Universitat Pompeu Fabra. Whisper, faster-whisper and ffmpeg's loudness filter need no credit.

## How often it was heard: `count` and `popularity`

The site lists a passage's songs most-heard first, so every recording carries one number to sort by, and every link carries the count it comes from.

- **`count` on a link** is the number the platform's own public page shows, with the date it was read: `{"metric": "views", "n": 3392, "read": "2026-12-12"}`. YouTube shows **views**, SoundCloud shows **plays**. It is left out, never guessed, when no count can be read: Spotify (its track page cannot be read as text, and its embed page carries no count), a SoundCloud track whose page gives no play count (1 of the 46 read), and a link whose page could not be read.
- **`popularity` on a recording** is the views and plays of all its links **added together**. The same recording is often on both YouTube and SoundCloud (Bahá'í Blog's Studio Sessions are), those are different listeners, and the sum says how many times it was heard in all; taking the largest would put a song on two platforms level with one on a single platform. It is `null` when no link shows a count, and `null` sorts **last** (a recording nobody can count is not "heard zero times"). `byPopularity` and `recordingsOf` in `index.ts` sort this way, with ties by id so the order never shuffles.
- **How far to trust it:** a floor, not a total (a link with no count adds nothing, and the review sheet marks such a number with *), and a view and a play are each counted by their platform's own rules, so numbers of the same size mean "about as often". The counts stay on the links, so another rule can be applied without reading a page again.
- **Not counts:** Spotify's Web API gives a track a 0-100 "popularity" score (it needs an app registered by the owner; nothing is stored from it yet). If added it goes on the link as `{"metric": "index", ...}`; it is kept but never added into `popularity`, because a score is not a count. Bahá'í Blog's own song page (checked: My First Counsel) embeds the YouTube and SoundCloud players and shows no count of its own, and bahaisongproject.com's song data holds no counts, so neither adds anything.
- **`popularity` is derived.** `build.py` and `refresh_counts.py` write it, and the check script fails when it differs from the sum of the counts on the links, or when a count is badly formed (a metric the platform does not show, a negative or fractional number, no or a future date, a count on a link whose page was not read). It warns when a count was read more than 180 days ago.
- **Refreshing:** `python3 tasks/song-catalog/refresh_counts.py` reads every YouTube and SoundCloud link again (one page at a time, a pause between pages), updates the counts and dates and recomputes `popularity`; `--dry-run` shows the changes first. See `tasks/song-catalog/README.md`.

## Evidence

Every verified or text-only record names the page that shows the words (`evidence`): `chart` (lyrics under chords), `lyrics`, `quoted-text`, `artist-site`, `listened` (by ear), or `no-lyrics` (a page was read and has none), with a sentence on what it shows and the date it was read. Sources used so far: the descriptions of Bahá'í Blog's Studio Sessions (YouTube and SoundCloud; lyrics with chords, repeats written out), bahá'í song project (lyrics and chords, `||:` repeat marks), artists' own descriptions.

## What the check proves

`node tasks/song-catalog/check-song-catalog.mjs` confirms that every quoted span is found, word for word, in the paragraph of the text it names (and that `nth` exists), that every text a record names is in `texts.json` (or is flagged `text-not-held`), that verified records have evidence and spans and not-verified ones have none, and that ids and links are unique and the enums are valid, and that the counts on the links are well formed and add up to each recording's `popularity`. It also fails when a record has no `sources` (or uses an address it does not list), when a text has no official page (`url`, `fetched`), when a sound field uses a word outside `vocabulary.json` or states something without the page and words it rests on, and when anything struck off in `excluded-sources.json` is still in the catalog. It warns when a quote matches only by words (punctuation or spelling differs), and prints how many sources are unknown and how many records have each sound field stated, inferred, measured or unknown. For measurements it fails when a value is not a word of `vocabulary.json`, when a measured value is below the field's minimum confidence, when a measurement lacks its tool, version, date, SHA-256 or the recording's own page, when a stated field carries a measurement, when a measured field has no `was`, when `bpm` does not follow from the measured tempo, when a suggestion has no `why`, when a rule in `measurement-rules.json` maps a label to a word outside the vocabulary, and when `measurements.json` and the recordings name different files. It also checks the shape of every block of `measurements.json` (loudness, key, essentia scores inside their scales, the language vote and its restriction, the lyrics scores and verdict) and of the rules for them, and fails on a block that holds anything else, so that a stray field (the words heard, say) cannot be written there. `--site <checkout>` also compares `texts.json` with the Daily texts of that checkout (and each text's page with the one Daily records).

It proves the quotes are in the text. It does **not** prove the recording sings them: that rests on the evidence page, which is why `review.status` starts as `pending`.

## Using it

A reader of a text finds its songs by passage (`recordingsOf(work, section, lang)`, own language first). To highlight a song's words in the paragraph shown, `locateSpan(paragraph, span)` gives the character range; if the paragraph shown differs in punctuation from the snapshot (Daily holds a few passages twice), match by words instead.
