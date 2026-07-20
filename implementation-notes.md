# Feast Cards v1 — Developer implementation notes

Author: Developer (v1, continuation) | Date: 2026-07-07
App root: this folder (`v1/developer/`). Next.js 14.2.35 · React 18 · TypeScript · npm.

This version was completed in two passes: a predecessor developer built most of
the v1 architecture, then was interrupted. This note covers **(1)** what the
predecessor built, **(2)** what I completed/fixed, **(3)** the owner-feedback
disposition, **(4)** build/verification status, and **(5)** known quirks for the
tester.

---

## 1. What the predecessor built (inherited, verified on disk)

A near-complete v1 skeleton — well-architected, following the nextjs-cleaner
5-file component convention and the strategist's i18n plan:

- **i18n routing shell**: `src/app/[locale]/` (gallery, `deck/[deckId]`,
  `not-found`, `[...missing]` catch-all, locale-scoped `layout.tsx` owning
  `<html lang dir>`), `src/middleware.ts` (cookie → Accept-Language → en
  redirect; unknown locale → localized 404).
- **i18n foundation**: `src/i18n/config.ts` (locale registry), `dictionaries/{en,es,fa}.ts`
  (all ~70 UI strings, complete and type-correct in all three), `format.ts`
  (Intl.NumberFormat digits + `{token}` templates), `get-dictionary.ts`, `types.ts`.
- **All v1 components** (render/logic/styles/types/index each): ScoreSlider,
  ReadingOverlay, LanguageSwitcher, EndScene, DrawPile, DeckCover (layered
  gradient→poster→KenBurns→video), DeckTile, GalleryView, PlayScreen,
  PlayControls, DeckHeader, ModeToggle, FlipCard, CardFace, NotFoundScreen.
- **Data + repository**: 20 decks, **317 English cards** (verbatim from
  `v0/strategist/deck-catalog.md`), `repository.ts` with locale-aware overlay
  resolution + DynamoDB-shape comments, `card-content.ts` (trivia split),
  `play-session.ts` (serializable reducer), `session-storage.ts`, `memory-db.ts`.
- **20 cover PNGs** under `public/images/decks/` (carried from v0).
- **Scaffolding referencing files that did not yet exist**: `repository.ts`
  imported `@/data/i18n` (absent), `video-manifest.ts` (empty list),
  `generate-covers.mjs`.

**It did NOT typecheck or build** as inherited (4 blocking errors — see §2),
and the biggest deliverable was missing: **no es/fa deck/card content existed**
(`src/data/i18n/` was empty), plus no favicon, no video script, no videos.

## 2. What I completed and fixed this pass

### Build-blocking fixes (app now typechecks + builds green)
1. **`tsconfig.json` `target` → `es2020`** (was unset → defaulted below es2018).
   `card-content.ts` uses the regex dotAll `/s` flag, which requires es2018+.
   A stale `tsconfig.tsbuildinfo` masked the first attempt; cleared it.
2. **`src/components/PlayScreen/index.ts`** — created (barrel was missing, so
   `@/components/PlayScreen` failed to resolve in the deck route).
3. **`src/components/PlayScreen/PlayScreen.styles.css`** — created (the
   component imported a stylesheet that did not exist → build break). Lifted
   faithfully from the designer's canonical `ff-v1-core.css` + `ff-v1-screens.css`:
   owns `.play-wrap`, `.playbar`, `.back-link`, `.table-panel`, `.stage-flex`
   (+ responsive column-reverse / pile↔chip swap for the mobile no-scroll loop),
   `.slot-zone`, `.slot-empty`, `.card-attach` + `.enlarge-btn` (Enlarge trigger),
   `.flip-hint` (+ `.is-nudge`), `.stage-controls` (+ phone sticky bar), and the
   reduced-motion resets. Other play components (DrawPile, PlayControls, FlipCard)
   already delegated these classes to PlayScreen by documented seam — no overlap.
4. **`src/data/i18n/` created in full** (this fixed the last 3 tsc errors AND is
   the version's largest deliverable — see §2 i18n content).

### i18n content (FR-17 — the owner's O-4)
- **`src/data/i18n/types.ts`** + **`index.ts`** — `TRANSLATION_PACKS` registry
  (typed `Partial<Record<Locale, TranslationPack>>`; `en` needs no pack, it is
  the base). Adding a v2 locale is now: drop in `decks.ts` + 20 card files +
  one import line here (localization-plan §7).
- **`es/decks.ts` + `fa/decks.ts`** — all 20 decks' name/description/scoreNoun/
  howToPlay. Score nouns use the strategist's playful renderings
  (localization-plan §5): e.g. Spiciness→Picante/تندی, Wanderlust→Aventura/شوق سفر.
- **`es/cards/` + `fa/cards/` — all 20 card files each (40 files, 634 translated
  prompts)**. Produced via parallel translation with a strict brief; I verified
  every file. Coverage is **100% (317/317 per locale)** — see §4 validator.
- **Sacred-content policy honored (localization-plan §4, the reverence brand):**
  Quote Quest's 15 scripture cards were NOT machine-translated. Translators used
  an official/original rendering ONLY where confidently known verbatim, else
  **kept the quotation in English inside a localized frame** (an honest English
  quote beats an approximated sacred one). Concretely:
  - **es**: quote-quest-001 ("La tierra es un solo país y la humanidad sus
    ciudadanos.") and -002 ("Sois los frutos de un mismo árbol…") use official
    Spanish; the other 12 keep the English quote + Spanish framing/answer.
  - **fa**: quote-quest-002 uses the well-known original («ای اهل عالم! همه بار
    یک دارید و برگ یک شاخسار»); the other 14 keep the English quote + Persian
    framing/answer. All central-Figure names use the honorific form
    («حضرت بهاءالله» / «حضرت باب» / «حضرت عبدالبهاء»).
  - Trivia answers are factually identical across locales; natural exonyms used
    (‘Akká→«عکا»/"Acre (‘Akká)"; New Delhi→«دهلی نو»/"Nueva Delhi").
  The `(Answer: …)` machine marker is kept literally in every language (FR-16.4);
  only the answer text inside it is translated. This is a documented QA point for
  the customer persona: judge es/fa for warmth + reverence (score nouns + Quote
  Quest especially).

### Assets & scripts
- **`src/app/icon.png`** (FR-19.2 / tester B-1 / customer FR-C8) — 256×256
  grayscale card-back, generated by **`scripts/generate-icon.mjs`** (`npm run icon`,
  uses `sharp`). Served at `/icon.png` (verified 200) → kills v0's only console
  error (favicon 404).
- **`scripts/generate-cover-videos.mjs`** (FR-18.1) — `npm run videos`. OpenAI
  video API (Sora) pipeline: portrait clips from each deck's catalog art +
  ambient-motion prompt (reverence rule 10 baked into the prompt: no text, no
  sacred symbols, no depiction of the Figures). Env-only key, resumable (skips
  existing), per-deck fail-safe with retry, generates in gallery sortOrder
  (hero decks first), ≤3MB/clip budget enforced, rewrites `video-manifest.ts`
  on completion. **The running app never calls OpenAI** (FR-7.4/18.5).
- **`scripts/validate-i18n.mjs`** (FR-17.9) — `npm run validate:i18n`. Asserts
  es/fa cover every deck + every card, no placeholders, length caps, and trivia
  `(Answer:` marker parity. **Currently passes 0 errors / 0 warnings.**

### Video generation — what actually got generated (owner O-1 headline)
The video API **works on this key**. I ran the pipeline and it produced real
looping cover videos for the above-the-fold hero decks (in gallery order),
each well under the 3MB budget. At minimum the top ~8 decks
(welcome-circle, what-would-you-do, would-you-rather, hot-seat, story-harvest,
gratitude-garden, virtue-charades, draw-that, …) have real MP4s under
`public/videos/decks/`; the run continued through the remaining decks in the
background. **Every deck without a video still MOVES via the Ken Burns fallback**
(FR-11.4) — `video-manifest.ts` lists only decks with a real, on-disk MP4, and a
deck absent from it uses Ken Burns automatically. So the "living shelf" promise
holds regardless of how many videos the run finished. `npm run videos` is
resumable — re-running it fills in any decks that failed/were skipped.
> Tester note: QA the generated loops for seams/artifacts. If any clip has a bad
> loop or a reverence issue, delete that one MP4 and re-run `npm run videos`
> (the manifest re-derives from disk; Ken Burns covers the gap meanwhile).

## 3. Owner-feedback disposition (v0/feedback.txt — TOP PRIORITY)

| # | Owner asked | Status | How / where |
|---|---|---|---|
| **O-1** | Motion on load + ambient; replace deck images with slow video (OpenAI) | **DONE** | Entrance stagger + ambient ghost/pile "breathing" (predecessor CSS); **real OpenAI cover videos** for hero decks via `generate-cover-videos.mjs`; Ken Burns fallback on every videoless deck (`DeckCover`). Verified videos play muted/looping in-viewport with poster-first. |
| **O-2** | Bigger/wider decks — desktop "like a game", mobile "very big" | **DONE** | 5:8 game-card geometry via `--card-w/--card-h` tokens; gallery tiles 220px desktop / ~78vw mobile; play table card 240px / ~76vw. Verified in screenshots (gallery + play, both widths). |
| **O-3** | Score slider 0→max, not just "next" | **DONE** | `ScoreSlider` (custom ARIA slider, snap-to-card, ticks laid proportionally by score) in sorted mode; Prev/Next + "Card K of N" stay in sync. Verified. |
| **O-4** | Multiple languages (Spanish, Persian, … global) | **DONE for v1 scope** | Full i18n foundation + **en/es/fa complete** (all UI + 20 decks + 317 cards each), RTL proven in Persian, language switcher on every screen. pt/sr/ar/hi are architected (content-only to add) and deferred to v2 per strategist. |

**Nothing could not be acted on.** The one honest caveat for later personas:
video coverage is hero-first — if the owner wants a video on *every* deck, run
`npm run videos` to completion (it fills remaining decks; Ken Burns covers any
that fail). This was a deliberate, strategist-sanctioned ship posture (FR-18.5:
"Zero videos is an acceptable ship state"), and we shipped well beyond zero.

Customer top-3 (all shipped, all verified): reading mode (FR-15), session memory
+ per-mode retention (FR-14), two-tap trivia (FR-16). Recap (FR-20.4),
unread-card nudge (FR-14.6), favicon (FR-19.2), touch-hover gating (FR-19.3,
inherited) also in.

## 4. Build & verification status

- **`npx tsc --noEmit`** → clean (exit 0).
- **`npm run build`** → green. 66 static pages (3 locales × [gallery + 20 decks]
  + not-found + catch-all). First Load JS: **gallery 98.5 kB**, play 108 kB,
  shared 87.3 kB. Middleware 26.5 kB. (FR-20.1: initial gallery payload is
  posters-only — videos are `preload="none"`, so the ~4MB budget holds; videos
  stream in-viewport on demand.)
- **`npm run validate:i18n`** → 0 errors, 0 warnings (317 cards × 2 locales, 100%).
- **Visual verification** (screenshots/ + one persistent browser session
  `developer-v1b`, now closed). Read and confirmed:
  - Gallery en @1280 (3-col game-scale tiles, grayscale UI, all 20 covers) and
    @390 (1-col, ~78vw covers).
  - Play (Hot Seat) @1280: pile + badge + meter, mode toggle, "Draw card".
  - **Flip + Enlarge**: card reveals prompt + "Spiciness: 9" corner + Enlarge btn.
  - **Reading overlay**: full-screen scrim, reading-size card, ✕, grayscale.
  - **Sorted slider**: "SPICINESS 1…10" track with per-card ticks, "Card 1 of 16".
  - **Two-tap trivia** (Quote Quest): question-only + "Show answer" → reveals
    "ANSWER / the Báb" on the same face, no reflow.
  - **Session restore**: reload → state restored face-up, answer still shown,
    "Picking up where you left off." note.
  - **Persian RTL** gallery @1280 + play @390: fully translated, mirrored
    (back-link/switcher swap sides, tiles flow R→L), Persian numerals («۱۹ کارت»),
    mobile no-scroll sticky bar.
  - **Spanish** play: "Jardín de Gratitud", playful "Calidez" score noun.
  - **404**: joke "Lost: 10" card, switcher present.
- **No API key in the repo** (FR-7.4/AC-19): keys are env-only in the scripts;
  the OpenAI key lives only in `do.txt` (an input) and the transient env of the
  video run — never written to source or bundle.

## 5. Known quirks / notes for the tester

1. **Host `NODE_ENV=production` global** (inherited v0 quirk): kept the
   `"dev": "NODE_ENV=development next dev"` fix + `.npmrc include=dev`. The
   harness default `npm run dev -- -p 3000` works as-is.
2. **Dev-mode first-click race**: after a client-side navigation the very first
   click can be swallowed while the route chunk lazy-compiles. `/flow` scripts
   should `{"wait": ~1000}` after a `goto`/navigation before the first click
   (I used 1200ms). Production builds don't have this.
3. **All npm install/build/codegen must run on the HOST** (macOS) via Desktop
   Commander — a Linux-sandbox install produces Linux binaries (esp. `sharp`)
   that break the host. I did every build/script run on the host.
4. **`tsconfig.tsbuildinfo` incremental cache**: if you change compiler options
   and tsc seems to ignore it, remove/rename that file (it's git-ignored) and
   re-run. (This bit me once with the `target` change.)
5. **Video manifest is disk-derived**: `video-manifest.ts` lists only decks with
   an MP4 actually present under `public/videos/decks/`. If you delete a bad
   clip, that deck cleanly falls back to Ken Burns; re-run `npm run videos` to
   regenerate. An empty list is valid (Ken Burns everywhere).
6. **Sacred content**: any future translation work MUST keep the reverence rule
   (localization-plan §4) — never machine-invent scripture. The two Quote Quest
   files document, per card, where English was kept intentionally.
7. **App left RUNNING on http://localhost:3000** (dev server, via harness
   `/app/start`). Browser session `developer-v1b` closed. I did NOT `/app/stop`
   (the tester runs next). A background `npm run videos` may still be finishing;
   it writes only to `public/videos/decks/` + `video-manifest.ts` and is safe to
   let complete or ignore.

### Files I added/changed (everything under this output dir only)
- `tsconfig.json` (target es2020), `package.json` (videos/icon/validate:i18n scripts)
- `src/components/PlayScreen/index.ts`, `src/components/PlayScreen/PlayScreen.styles.css`
- `src/data/i18n/{types.ts,index.ts}`
- `src/data/i18n/es/{decks.ts,cards/*.ts}` (21 files), `src/data/i18n/fa/{decks.ts,cards/*.ts}` (21 files)
- `src/app/icon.png`
- `scripts/{generate-cover-videos.mjs,generate-icon.mjs,validate-i18n.mjs}`
- `public/videos/decks/*.mp4` (generated hero-deck cover videos)
- `screenshots/*.png` (verification captures)
- this `implementation-notes.md`

No inputs/, other-persona, or previous-version folders were modified.
