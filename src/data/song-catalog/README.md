# Song catalog

One record for every recording of the Bahá'í writings set to music, on any platform and in any language, tied to the words of the official text that it sings. The aim: show a song beside the exact words it sings, highlight a phrase the song repeats, and let a reader of one language find the songs of the same passage in other languages.

This folder is data only. Nothing in the site reads it yet. It holds a **sample** (18 recordings) to test the format; the full catalog comes after the sample is approved.

| File | What it is |
|---|---|
| `recordings/*.json` | the records, one array per file (`sample.json` for now) |
| `texts.json` | the official texts the records point at: a snapshot of what Daily shows, so a record can be checked without the site |
| `REVIEW.md` | generated sheet for the owner: every recording with the words it sings, in order |
| `types.ts` | the types (and `index.ts`: typed data, `recordingsOf`, `locateSpan`) |
| `../../../scripts/check-song-catalog.mjs` | the check; `--review` writes `REVIEW.md` |

```
node scripts/check-song-catalog.mjs            # exit 1 if anything is wrong
node scripts/check-song-catalog.mjs --review   # and rewrite REVIEW.md
```

## A recording

```jsonc
{
  "id": "norris-my-first-counsel",          // unique: artist-title, lowercase, hyphens
  "title": "My First Counsel",
  "artist": "Cynthia Norris",               // as the page credits the performer / composer
  "year": 2024, "yearBasis": "recorded, as the page says",
  "lang": "en",                             // language sung
  "links": [                                // every place it can be heard
    {"platform": "youtube", "url": "https://www.youtube.com/watch?v=Zs6RCQR_ImU", "by": "Baha'i Blog"},
    {"platform": "soundcloud", "url": "https://soundcloud.com/bahai-blog/my-first-counsel-cynthia-norris", "by": "Baha'i Blog"}
  ],
  "texts": [{"lang": "en", "work": "hidden-words", "section": "ar-1"}],   // what it sings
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
  "inDaily": true,                          // live in Daily's song list
  "origin": "daily-songs …; songs-to-review.md #1",
  "review": {"status": "pending"}           // the owner sets: approved | fix | rejected (+ "note")
}
```

Other fields: `form` (`song` or `chant`), `news` (News passage ids sung, e.g. `["D-Q4"]`), `flags`, `notes`. `types.ts` lists every field with its meaning.

## The text it sings

`texts[]` names each passage as Daily names it: the passage's one name (`passageOf` in `src/lib/daily-texts.ts` and `daily-alignment.json`), in the language of the words sung. So Hidden Words Arabic 1 is `hidden-words/ar-1` in every language, and the prayer book's "Create in me a pure heart" is `prayers-meditations/155`, not the prayer-book number. `paras` (0-based) says which paragraphs of the passage a song sings, as Daily's songs do (Ali Youssefi's "Ordain for Me" sings paragraphs 4 to 7 of `selections-bab/7.20`).

Each text is in `texts.json` under `lang:work/section` with its paragraphs, author, source line and the names Daily gives it (`daily`). Paragraph numbers in `spans` count the passage's paragraphs; a paragraph Daily does not show is `null`. A language with its own prayer book has its own ids (Spanish `oraciones-bahais/149`); `sameAs` ties such a text to the same passage in another language (`en:bahai-prayers/general-14`). These texts are only what Daily already holds, from the official sources named in `scripts/daily/README.md`; nothing is translated.

A song in two languages has two texts (Oisin Devine's Hidden Word 59 in Spanish and English); a span's `t` says which.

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

## Evidence

Every verified or text-only record names the page that shows the words (`evidence`): `chart` (lyrics under chords), `lyrics`, `quoted-text`, `artist-site`, `listened` (by ear), or `no-lyrics` (a page was read and has none), with a sentence on what it shows and the date it was read. Sources used so far: the descriptions of Bahá'í Blog's Studio Sessions (YouTube and SoundCloud; lyrics with chords, repeats written out), bahá'í song project (lyrics and chords, `||:` repeat marks), artists' own descriptions.

## What the check proves

`node scripts/check-song-catalog.mjs` confirms that every quoted span is found, word for word, in the paragraph of the text it names (and that `nth` exists), that every text a record names is in `texts.json` (or is flagged `text-not-held`), that verified records have evidence and spans and not-verified ones have none, and that ids and links are unique and the enums are valid. It warns when a quote matches only by words (punctuation or spelling differs). `--site <checkout>` also compares `texts.json` with the Daily texts of that checkout.

It proves the quotes are in the text. It does **not** prove the recording sings them: that rests on the evidence page, which is why `review.status` starts as `pending`.

## Using it

A reader of a text finds its songs by passage (`recordingsOf(work, section, lang)`, own language first). To highlight a song's words in the paragraph shown, `locateSpan(paragraph, span)` gives the character range; if the paragraph shown differs in punctuation from the snapshot (Daily holds a few passages twice), match by words instead.
