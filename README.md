# Feast Cards — v4

Decks of prompt cards that make the Bahá'í Nineteen Day Feast more fun —
now **two rooms under one quiet home**:

- **`/[locale]`** — the HUB: two entry cards (Feast Cards / Transcendental)
  with a slim cross-section nav + the seven-locale switcher.
- **`/[locale]/feast-fury`** — the ENTIRE v3 deck experience, relocated
  verbatim (gallery, 20 game decks + 19 Nineteen-Day-Feast decks, the
  date-aware This/Next Feast band, play at
  `/[locale]/feast-fury/deck/[deckId]`). Behavior unchanged.
- **`/[locale]/transcendental`** — NEW: a reverent devotional counter for
  the daily 95 **"Alláh-u-Abhá"** — press-and-hold pacing (the number is
  frozen while held; one count only on release after the full dwell),
  synthesized Web-Audio dings every Z counts (default 19) + a distinct
  completion chime at zero, visual cues for every ding, reset,
  localStorage settings + sessionStorage in-progress count.

**Seven languages**: English · Español · فارسی · Português · हिन्दी ·
العربية · Srpski (Latin), RTL for fa/ar. Grayscale UI; color enters only
through deck imagery (the counter screen has NO imagery — a pure grayscale
dark "sanctuary"). OS reduce-motion is honored everywhere (the counter's
dwell ring goes discrete; ding cues become static highlights).

## Run it

```bash
npm install          # on the host (macOS) — a Linux-sandbox install breaks sharp
npm run dev -- -p 3000
# → http://localhost:3000  (redirects to your language; e.g. /en, /ar, /hi)
```

Production check: `npm run build && npm start` (v4 builds **298 static
pages**: 7 hub + 7 gallery + 273 deck-play + 7 counter + system).

Old deck bookmarks survive the restructure: `/[locale]/deck/[id]` and
v0-era `/deck/[id]` 308/307-redirect to `/[locale]/feast-fury/deck/[id]`
(middleware — hosting mode A per `architecture-routing.md` §4).

## Verify

```bash
npm run validate:i18n   # 20 game decks fully enforced × 6 locales; feast
                        # metadata × 7; feast cards EN-first (whitelisted);
                        # v4 hub/nav/counter chrome keys × 7
npm run test:calendar   # FR-34.4 anchors: 2026-07-11 → Raḥmat / Kalimát, etc.
npx tsc --noEmit        # strict typecheck
node tools/hold-test.mjs         # press-hold machine proof (app on :3000)
node tools/persistence-test.mjs  # FR-47 storage proof   (app on :3000)
```

## Optional scripts (need OPENAI_API_KEY in the environment; never at runtime)

```bash
npm run videos:preflight  # probe video-API access — exits 0 either way
npm run videos            # generate + ffmpeg-SEAMLESS-LOOP covers
npm run covers            # regenerate cover PNGs
npm run icon              # regenerate the favicon
```

The counter's two "heavenly dings" are **synthesized with Web Audio at
runtime** (`src/lib/chime.ts`) — no audio files exist in the repo or the
bundle, so no key or asset pipeline is involved (Decision D4).

## What's where

- `src/app/[locale]/…` — the routes: hub (`page.tsx`), the relocated
  gallery + play under `feast-fury/`, the counter under `transcendental/`,
  localized 404.
- `src/components/…` — 21 components, each a 5-file directory
  (`.tsx` render-only, `.logic.ts`, `.styles.css`, `.types.ts`,
  `index.ts`). New in v4: `Hub`, `SectionNav` (full / min / fold
  placements), `TranscendentalCounter` (the whole press-hold machine in
  `useTranscendentalCounterLogic`).
- `src/data/` — English base decks/cards; `src/data/i18n/<locale>/` — one
  translation pack per language.
- `src/i18n/` — locale registry, per-locale dictionaries (v4 adds the
  `hub`/`nav`/`counter` blocks), template formatter (locale digits via
  Intl.NumberFormat).
- `src/lib/` — domain types, in-memory table (DynamoDB-shaped),
  repository, play-session reducer, sessionStorage adapter,
  `bahai-calendar.mjs` (unit-tested), and new in v4: **`routes.ts`**
  (central path builders — every internal link uses these),
  **`chime.ts`** (pure Web-Audio milestone + completion bells),
  **`counter-storage.ts`** (settings ↔ localStorage, in-progress count ↔
  sessionStorage).
- `tools/` — developer self-tests (`hold-test.mjs`,
  `persistence-test.mjs`) that drive the real press-hold gesture with
  Playwright (borrowed from the orchestrator's screenshot harness).

Adding an 8th language is content-only: register it in
`src/i18n/config.ts`, add `src/i18n/dictionaries/<code>.ts`, drop
`src/data/i18n/<code>/` (decks.ts + card files + cards/index.ts), add one
entry in `src/data/i18n/index.ts`, run `npm run validate:i18n`.

See `IMPLEMENTATION.md` for the v3→v4 diff (the restructure map, the
press-hold state machine, how the dings are synthesized, accessibility,
persistence) and the tester notes (incl. why the harness /flow cannot
hold a press — and which script does).
