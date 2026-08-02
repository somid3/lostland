# Feast Cards v4 — Developer implementation notes (v3 → v4 diff)

Author: Developer (v4) | Date: 2026-07-13
App root: this folder (`v4/developer/`). Next.js 14.2.35 · React 18 · TS · npm.
Baseline: `v3/developer` copied verbatim via
`rsync -a --exclude node_modules --exclude .next --exclude
tsconfig.tsbuildinfo --exclude screenshots`, then the two owner-feedback
items applied. v3's `IMPLEMENTATION.md` (v2→v3 diff) remains valid in
`../../v3/developer/` where not superseded below; ditto v2/v1 notes.

Verification status: `npx tsc --noEmit` → **exit 0** · `npm run
validate:i18n` → **0 errors / 0 warnings** (v2/v3 gates unchanged + the v4
hub/nav/counter chrome keys asserted across all seven dictionaries) ·
`npm run test:calendar` → **all anchors pass** (calendar untouched) ·
`npm run build` → green, **298 static pages** (= v3's 284 + 7 hub + 7
counter, exactly the +14 the architecture note predicted) · booted on
:3000 · screenshot-verified (`screenshots/`: hub en/ar at 1280+375,
relocated gallery, counter idle en/ar, HOLDING mid-ring, ARMED, 94
mid-count, DONE + completion bloom, More-settings open) · press-hold
machine + persistence proven with real browser events —
`tools/hold-test.mjs` and `tools/persistence-test.mjs` → **ALL PASS**.
App left RUNNING on http://localhost:3000 (harness-owned).

---

## Owner item #1 — restructure into sections (FR-40/41)

### Route tree (architecture-routing §1, implemented exactly)

| Route | v3 | v4 |
|---|---|---|
| `/[locale]` | GalleryView (landing) | **Hub** — two entry cards + full SectionNav |
| `/[locale]/feast-fury` | — | GalleryView (moved verbatim) |
| `/[locale]/feast-fury/deck/[deckId]` | was `/[locale]/deck/[deckId]` | PlayScreen (moved verbatim) |
| `/[locale]/transcendental` | — | **TranscendentalCounter** (item #2) |
| `/[locale]/[...missing]` + not-found | unchanged | unchanged |

File moves (plain `mv`, no deletions): `app/[locale]/page.tsx` →
`app/[locale]/feast-fury/page.tsx`; `app/[locale]/deck/` →
`app/[locale]/feast-fury/deck/`. New thin server pages:
`app/[locale]/page.tsx` (hub), `app/[locale]/transcendental/page.tsx`.
The deck experience itself is **byte-for-byte behavior-identical** —
components, data, calendar, covers, i18n packs untouched (FR-40.6).

### Central route builders — `src/lib/routes.ts` (NEW)

`hubHref` / `feastFuryHref` / `deckHref` / `transcendentalHref`. Every
internal link now flows through this one file (the v3 lesson: FeastBand
inlined the deck path twice).

### Link audit (FR-40.2 — all verified live)

| File | Change |
|---|---|
| `DeckTile.logic.ts::deckHref` | delegates to `lib/routes` (nested path) |
| `FeastBand.logic.ts` | both feature hrefs → `deckHref(...)` |
| `PlayScreen.tsx` | back-link → `feastFuryHref`; NEW quiet `Home` link + switcher in a `.playbar-end` group |
| `NotFoundScreen.tsx` | primary button → `hubHref` and the label copy re-verified per locale (now "← Back home" etc., since `/[locale]` is the hub) |
| `GalleryView.tsx` | wordmark is now a link → hub (aria-labelled); SectionNav `fold` row under the tagline |
| `LanguageSwitcher` | **no change needed** — it swaps only segment[1] of the current path, so it survives the nesting; verified on all four surfaces |

### Back-compat redirects (FR-40.3, hosting **mode A** — middleware kept)

`middleware.ts` gains `remapLegacyPath()`: `/[locale]/deck/[id]` →
**308** → `/[locale]/feast-fury/deck/[id]`; v0-era `/deck/[id]` →
**307** (locale detect + remap in the SAME hop) →
`/[locale]/feast-fury/deck/[id]`; bare `/` → `/[locale]` (hub) as before.
Verified live with curl. Nothing added blocks a later flip to pure static
export (mode B): the new pages are static, the counter is client-only.

### Cross-section nav — `SectionNav/` (NEW, 5-file, server component)

One component, three placements (design-spec-v4 §1.2): **full** (hub bar:
wordmark→hub | two section pills, active = ink fill | switcher), **min**
(counter: wordmark + switcher only — nothing competes with the circle;
inverts to white on the dark field via a documented seam in the counter
CSS), **fold** (gallery: ONLY the two pills inside the existing shelf
header — never a second bar). Active state passed as a prop (each page
knows where it is) → no client hook needed. A ≤479px notch keeps
wordmark + pills + switcher unclipped at 375.

### Hub — `Hub/` (NEW, 5-file, server component)

Purely static (FR-41.6): welcome line + two large entry cards (whole card
= a real `<Link>`), abstract grayscale art only (stacked-deck edge /
quiet ring + dot — no sacred symbols, no color), localized kicker/desc/CTA
in all seven locales, hover lift killed under reduced motion, RTL arrow
mirror. Zero new tokens — everything from the existing grayscale system.

---

## Owner item #2 — the Transcendental counter (FR-42..47, counter-spec)

Folder/route name = **`transcendental`** (Decision D1). New 5-file client
component `TranscendentalCounter/` + two pure lib helpers. The dark
"sanctuary" treatment is the designer's ff-v4-counter.css adapted for the
live app (native range inputs; one-shot cue keyframes).

### How the press-hold works (counter-spec §2 — implemented exactly)

All machine state lives in `useTranscendentalCounterLogic()`:

- **States** IDLE → HOLDING → ARMED (+ derived DONE at `remaining === 0`).
  The number is **frozen from press to release** — nothing in HOLDING or
  ARMED touches it.
- **PRESS_START** (pointerdown / Space keydown; guards: N>0, no other
  active pointer, ≥50 ms since last release): records `t0 =
  performance.now()`, resumes the shared AudioContext (autoplay-safe),
  starts (a) an authoritative **setTimeout ARM trigger** re-validated
  against the monotonic clock on fire, and (b) a **rAF loop** that paints
  the SVG dwell ring by mutating `stroke-dashoffset` via ref from the
  same `elapsed` — zero React re-renders per frame, transform/paint only.
- **DWELL_ELAPSED** (≥ D, default 3.0 s, slider 3–5 s step 0.5): → ARMED —
  ring full, face brightens + halo, optional 15 ms haptic tick. Still no
  count.
- **PRESS_END**: if ARMED → **COMMIT** (`N := max(0, N−1)` — the ONLY
  counting transition, one hold = at most one count); if HOLDING (early
  release) → cancel, ring empties, **counts nothing**, no error tone.
- **ABORT** (pointercancel, lostpointercapture, window blur,
  visibilitychange→hidden, Escape): cancels from any held state with no
  count — accuracy over convenience.
- **Input robustness** (FR-44.5): Pointer Events only;
  `setPointerCapture` (drifting off the circle does NOT cancel);
  single-`activePointerId` (multi-touch ignored); `touch-action: none` +
  `preventDefault` (no scroll/selection/synthetic click); `contextmenu`
  suppressed (no long-press OS menu); Space auto-repeat ignored; **Enter
  deliberately does nothing** (an instant count would betray the dwell —
  documented per spec §2.6); mouse = primary button only.
- **DONE** is inert until Reset / target change. **Reset** and **target
  change** return N to T silently (no sound). Dwell/Z changes never reset.

Proof (`tools/hold-test.mjs`, real Playwright mouse/keyboard against the
running app): frozen number mid-hold ✓, ARMED at 3 s ✓, release-after-
dwell counts exactly one (95→94) ✓, early release counts nothing ✓,
**Space-bar hold parity** (94→93) ✓, target-change reset ✓, completion at
0 with `is-done cue-completion` ✓, Reset → target ✓. (The screenshot-api
/flow has no separate mouse-down/up steps — its click is atomic — which
is precisely the early-release case; the script covers the rest.)

### How the dings work (FR-45, Decision D4 — `src/lib/chime.ts`, no React)

**Synthesized Web Audio; zero audio files in repo or bundle.** One shared
`AudioContext`, created lazily and `resume()`d on every PRESS_START (the
user gesture browsers require). Each note = sine oscillator (root +
quiet perfect-fifth partial at 28% gain) → gain envelope (≈12 ms soft
attack to peak 0.15, exponential decay) → 2.6 kHz low-pass → destination;
nodes stop + disconnect after the tail (no graph leaks).

- **Milestone** (`playMilestone`, after every Z completed reps, Z default
  19, stepper Off/1–19): ONE gentle 528 Hz bell strike, ~1.2 s decay.
  With T=95, Z=19 it fires at N = 76/57/38/19. Skipped at zero and when
  Z = Off.
- **Completion** (`playCompletion`, at N=0): a clearly different
  **ascending arpeggio** — root → fifth → octave (528/792/1056 Hz),
  150 ms apart, ~2.2–2.4 s decay. Completion always wins at zero (even
  though 95 % 19 === 0).
- Mute toggle skips audio only; every failure path is try/catch → silent
  no-op (never a red console). **Honesty note:** audio was not audible in
  the headless proof run; the synthesis is code-verified + the shared
  commit path (which also fires the cues) is live-verified. The tester
  should confirm timbre by ear on a device.

### Non-audio cues + reduced motion + SR (FR-46 — never audio-only)

- Every ding has a **grayscale visual counterpart that fires even when
  muted or audio-less**: milestone = a one-shot halo bloom (~700 ms) + a
  brief count-label emphasis; completion = a distinctly larger, longer
  soft wash (~1.6 s) + the settled DONE caption ("Complete / 95 said").
  Live-verified: the DONE screenshot caught `cue-completion` mid-bloom.
- **Reduced motion** (OS `prefers-reduced-motion`, matchMedia-mirrored to
  an `.is-reduce` class): the rAF ring loop never starts — the ring is
  **discrete** (empty while HOLDING, full at ARMED; the state word
  "Hold… → Ready" carries the threshold); count changes are instant;
  bloom cues become brief **static border highlights** (~500 ms); the
  app-wide globals.css kill-switch still applies. (The harness cannot
  emulate reduced motion — carried v3 caveat; DevTools/device check for
  the tester.)
- **Screen readers**: the circle is a real `<button>` with the visible
  instruction as its accessible name; an `aria-live="polite"` region
  announces ONLY commits/milestones/completion ("94 remaining",
  "19 said — 76 remaining", "Complete — 95 said") — never per ring frame.
  Sliders are **native range inputs** (keyboard + RTL free) with locale
  `aria-valuetext`; toggles are `role="switch"`; Z stepper buttons have
  ± labels.
- Optional **haptics** (FR-46.4): `navigator.vibrate` on ARMED (15 ms) and
  dings (20 ms / gentle triple at completion), behind a persisted toggle;
  never the sole cue.

### Persistence (FR-47 — `src/lib/counter-storage.ts`)

- **Settings** `{target, dwellSec, zInterval, soundOn, hapticOn}` →
  `localStorage["ff-transcendental-settings"]`, field-sanitized on load.
- **In-progress count** → `localStorage["ff-transcendental-count"]`,
  **day-stamped** (`{n, d:"YYYY-MM-DD"}`) — survives reloads, new tabs,
  and app relaunches *within the local day*; a count stamped with an
  earlier day is stale (that day's partial reps are already in the
  practice history), so a new day always starts fresh at T. The logic
  hook also rolls a *live* session over at midnight (visibility return,
  a minute watch, and every interaction/commit re-check the day).
- All storage + matchMedia + Web Audio touched **after mount only**; the
  server render is a stable default shell (95 / 3.0 s / 19 / on / on) —
  no hydration mismatch (the FeastBand discipline; FR-47.4).
- Proof (`tools/persistence-test.mjs`): reload keeps 94 ✓; dwell 3.5 s +
  sound-off survive reload ✓; a **same-day tab** continues at 94 with the
  persisted settings ✓; a **stale-day** count is discarded → 95 ✓.

### Reverence (D9 / counter-spec §5)

"**Alláh-u-Abhá**" is rendered with exact diacritics, the Arabic-script
form «اللّٰه أبهى» beneath (`lang="ar" dir="rtl"`), and a localized
meaning gloss — as a **constant** (`SACRED_PHRASE`), deliberately NOT a
dictionary key, so it can never be "translated" (FR-48.2). Dignified
serif, placed near the circle, never a score, never animated; completion
is a calm acknowledgment — no confetti, no streaks, no badges, no sacred
symbols anywhere (the screen carries no imagery at all). All counter copy
is flagged for the Customer's reverence + warmth pass (designer flag 2).

---

## Localization + validator (FR-48)

- `Dictionary` gains `meta.transcendentalTitle` + `hub` (8 keys) + `nav`
  (3) + `counter` (27) — added to **all seven** dictionaries (compile-time
  enforced by the interface; templates use `{n}/{k}/{t}/{s}` with locale
  digits via the existing `formatNumber`). `notFound.backHome` copy
  updated in all seven (it now leads to the hub). es/pt/hi/sr counter
  strings extend the designer's table; fa/ar are the designer's
  DESIGNER-SUGGESTED strings verbatim — all flagged for the Customer pass.
- Section names "Feast Cards" / "Transcendental" are stable coined names in
  every locale (designer flag 1), disambiguated by the localized kicker.
- `validate-i18n.mjs`: CHROME_KEYS extended with 14 v4 keys across all
  seven dictionaries; **no existing check weakened**. Exit 0.
- RTL verified live: `counter-idle-ar-1280.png` (mirrored nav/sliders,
  Eastern-Arabic ٩٥ everywhere, invariant phrase), `hub-ar-*.png`.

## Not regressed (spot-verified live)

Seven locales + RTL, the calm shelf, 20 game + 19 feast decks, category
chips, CollectionSwitch, the date-aware This/Next band (today 2026-07-13 →
This **Kalimát**, Next **Kamál** — correct per the encoded table), static
covers + Ken Burns, deck play under the new path, localized 404,
`test:calendar` all green. The only edits inside the deck experience are
the four link touch-points listed above.

## Tester notes / honest caveats

1. The harness /flow **cannot press-and-hold** (atomic click = the
   early-release case). Use `node tools/hold-test.mjs` +
   `tools/persistence-test.mjs` (Playwright via the harness's own
   node_modules) or a real device.
2. **Not machine-verified here:** audible timbre of the two dings
   (headless — code-verified only); the milestone ding/cue at exactly
   N=76 (needs 19 real holds ≈ 1 minute — the commit path + completion
   variant ARE live-verified); abort-on-blur/Escape/tab-hidden (code path
   only); real reduced-motion (harness limitation, carried from v3);
   haptics (desktop has no vibrator; gated + never sole cue).
3. The 12-o'clock dot on the idle ring is the designer's own treatment
   (present in their mockup proofs) — the round-capped fill origin.
