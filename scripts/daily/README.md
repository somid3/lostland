# Daily's language readers

Daily shows a quote and a short, a medium and a long prayer for each day of
the Bahá’í year, in the language the reader picks. Each language is one
file here, `<code>.mjs` (`code` a BCP 47 tag: `de`, `zh-Hans`, `pt-PT`), which
reads that language's official sources. `scripts/build-daily.mjs` turns its
texts into a year (`follow.mjs`) and writes `public/data/daily/<code>/`.

```
node --no-warnings scripts/build-daily.mjs de        # build only German (writes nothing shared)
node --no-warnings scripts/validate-daily.mjs de     # check only German
npm run daily && npm run validate:daily              # everything, before a commit
```

A full build (no languages named) also writes `src/data/daily-languages.json`
(the "Read in" menu: English first, then by own name) and
`src/data/daily-alignment.json`.

## Sources

- **Official only**: the Bahá’í World Centre (bahai.org/library and its
  language editions), a National Spiritual Assembly or national community,
  or its publishing trust, as the site itself says. Never a private site.
- **Verbatim**: the words as the source prints them. Never translate,
  paraphrase, retype or correct (a typo in the source stays). Allowed:
  removing markup, footnote marks and numbers, page headers, footers and
  page numbers, paragraph numbers in the margin; joining a word the layout
  broke at a line's end; collapsing spaces; leaving out headings, editorial
  notes and introductions.
- **Terms**: a source whose terms explicitly forbid reuse is left out, and
  so is one that needs permission even for non-commercial use. Lostland is
  non-commercial (the owner, 12 Dec 2026), so terms that allow reuse only
  for non-commercial purposes are met. Otherwise authoritative texts may be
  used; every text is credited with a link (`language.credits`), with the
  notice the source asks for. The page shows a text's credit when its (i)
  is opened: the library linked (the text's own page or PDF when a reader
  can open it, `u` in the month files; otherwise the credit's address) and
  the notice. A language whose terms ask for a link that is clear or
  prominent with every text gives `siteLink` ({ name, url, label }), which
  the page also shows under the texts.
- **Few prayers**: a language with few prayers of its own sets
  `spreadPrayers: true`. Each empty prayer slot then takes, of the prayers
  of its length, the one furthest (in calendar days, the days shared with
  English counted) from its nearest showing; with fewer than seven long
  prayers, a long slot also takes medium ones. French and Slovak use it.
- Downloads go through `cached(file, url)` / `cachedText` (lib.mjs) into
  `.cache/daily-src/<code>/`, one request at a time.

## Holding a language back

When a publisher asks that its texts not be shown for now, add `paused: '<date and reason>'` to the reader's `language`. Readers skip it (`languages.mjs`), so it leaves the "Read in" menu and the data check, and a full build removes its year, index and sources. To take it down without a full build, also delete `public/data/daily/<code>/`, `scripts/daily/index/<code>.json`, `scripts/daily/sources/<code>.json` and its entries in `src/data/daily-languages.json` and `src/data/daily-alignment.json`. A visitor who had chosen it reads in the language a new visitor would. To bring it back, delete the `paused` line and run `npm run daily`.

## What a reader exports

```js
export const language = {
  code: 'de',                 // = the file name
  name: 'Deutsch',            // its own name, for the menu
  dir: 'ltr',                 // must agree with src/data/text-direction.ts
  credit: 'bahai-de',         // the credit most texts carry
  credits: {
    'bahai-de': { name, publisher, url /* https */, label /* "bibliothek.bahai.de" */, notice /* the copyright line as the source gives it */ },
  },
  seed: 1,                    // optional: varies the language's own shuffles
};

export async function load({ english }) {
  return { texts, notes };    // notes: lines the build prints
}
```

`english` is `{ year, corpus, same, parts, dropped }`; `english.corpus` holds
every English text with its `ref` (useful to compare numbering).

### A text

| field | |
|---|---|
| `paras` | its paragraphs, as the source sets them |
| `author` | as the source names the author, in the language (Bahá’u’lláh, the Báb, ‘Abdu’l‑Bahá) |
| `source` | the work and the place in it, in the language ("Ährenlese, XXVII") |
| `ref` | `{ w, s }`: the work and the section (see below) |
| `kind` | `'quote'` or `'prayer'` — needed for any text English does not have (English's role wins for shared passages) |
| `occasion` | `'naw-ruz'`, `'intercalary'` or `'fast'`, for a prayer revealed for one |
| `fill` | `true` for quotes used only to fill the year (paragraphs of a long work); they come last |
| `lang` | only when the text is in another language than the year's |
| `credit` | the credit id, when there is more than one |

### Work and section: how passages are shared

A passage with the same `ref` as an English one is shown on the same day.
Use English's ids **only** where the numbering is the same:

| work | `w` | `s` |
|---|---|---|
| The Hidden Words | `hidden-words` | `ar-1`…`ar-71`, `fa-1`…`fa-82` |
| Gleanings | `gleanings` | `1`…`166` (Roman headings as numbers) |
| Prayers and Meditations | `prayers-meditations` | `1`…`184` |
| Selections from the Writings of ‘Abdu’l‑Bahá | `selections-abdul-baha` | `1`…`237` |
| Selections from the Writings of the Báb | `selections-bab` | `<chapter>.<n>`, then call `shareBabChapters(texts, english, code)` (shared.mjs) |

Any other work (a prayer book, the Kitáb‑i‑Íqán, …) gets an id of its own
(the work's name in the language, ASCII, kebab-case: `gebete`, `oracoes`),
never an English id. For a prayer book, call `sameAsNumbered(texts, inBook)`
(shared.mjs): a prayer printed word for word in a numbered work takes that
work's name, so it is shared wherever English shows it.

Paragraphs correspond to English's (for excerpts and the music marks of
songs in other languages) only when the counts are equal and each paragraph
runs about as long as English's; `follow.mjs` checks this. Keep the source's
paragraphs (a Hidden Word is `[invocation, text]` where the source sets the
invocation apart), but join a paragraph the layout broke mid-sentence (a
page break), and never print one twice.

### What English uses, and leaves out

Quotes: Hidden Words, Gleanings, ‘Abdu’l‑Bahá's Selections, the Báb's
Selections (chapters 3–6); a quote runs 18–200 words (scaled per language),
and a longer section may lend its opening paragraph. Prayers: the prayer
book's general and occasional prayers, the Additional Prayers, Prayers and
Meditations, the Báb's chapter 7; up to 520 words. Left out: the obligatory
prayers, the special tablets (Aḥmad, Fire, Holy Mariner, Visitation, Long
Healing Prayer), prayers for the departed and for marriage, and any section
or prayer printed with directions or notes. Leave out the same.

A year needs 366 different quotes and prayers of each length (prayers may
repeat). `fill` texts make up a shortfall of quotes.

## Helpers (lib.mjs, shared.mjs)

`cached`, `cachedText`; `paragraphs(html)` and `htmlText(html)` — note that
`htmlText` drops `<sup>` and every `<a href>` with its text (footnote links on
bahai.org), so use it only where links are footnotes; `pdfLines(file)` (pages
of lines with position, size and font, via pdfminer.six); `docxParagraphs`,
`docParagraphs` (.doc, macOS textutil), `epubDocuments`, `unzip`; `roman`,
`digits`, `words`, `shuffle`; `shareBabChapters`, `sameAsNumbered`.

## Where each passage came from

Every text carries `src`: the exact file it was read from (the PDF, EPUB,
Word file or HTML page actually downloaded, never a site's home page), set
with `sourceOf(file)` or `sourced(texts, fileOf)` from lib.mjs after the
file was read with `cached()`. A place inside the file (`sourceOf(file,
'p. 12')`) is welcome where the reader knows it. The build writes
`scripts/daily/sources/<code>.json` (each file's URL and download date, each
passage's file), kept out of the page's files; `npm run validate:daily`
fails if a passage of a year has none. A URL that truly can't be recovered
is `{ url: 'unknown' }` — never a guess.

`npm run daily:sources -- <domain or URL>` lists a source's passages in
every language; with `--remove "reason"` it strikes the source off
(`scripts/daily/excluded-sources.json`), and the next build fills those days
from the rest. Downloads obey robots.txt (for every agent and this build's own
name; not the rules a site sets for AI-training crawlers, which the build
is not: nothing it downloads trains a model) and say plainly what they are; a source that
can only be fetched by pretending otherwise is not used.
