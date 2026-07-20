/**
 * Feast Cards — sessionStorage adapter for PlaySession (cleaner H-1; FR-14).
 * Adopted verbatim from v0/nextjs-cleaner/refactored-examples.
 *
 * Deliberately dumb: (de)serialization + browser guards ONLY. Validation of
 * a loaded snapshot happens in play-session.ts (isRestorable) because it
 * needs the current deck's cards. Stored in localStorage so play progress and
 * the enlarge-hint flag PERSIST across app launches — important for an
 * installed home-screen app, where every launch is a fresh browser session.
 *
 * Locale note (FR-14.5): keys are per-DECK and payloads store only
 * locale-invariant cardIds, so switching language never touches a game.
 *
 * Every storage access is wrapped in try/catch: Safari private mode and
 * blocked-storage browser settings throw on ACCESS, not just on write; in
 * all such cases the app silently degrades to v0's in-memory behavior.
 */
import type { PlaySession } from '@/lib/play-session';

/** One key per deck, so decks never overwrite each other's evenings. */
const KEY_PREFIX = 'feast-fury:session:';

/** Storage key for one deck's session. */
const keyFor = (deckId: string): string => `${KEY_PREFIX}${deckId}`;

/** True when running in a browser whose sessionStorage is usable. */
function storageAvailable(): boolean {
  try {
    // typeof guard keeps this SSR-safe; property access may still throw.
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

/**
 * Load the raw snapshot for a deck. Returns `unknown` on purpose — callers
 * MUST validate with isRestorable() before dispatching RESTORED.
 */
export function loadSessionSnapshot(deckId: string): unknown {
  if (!storageAvailable()) return null;
  try {
    const raw = window.localStorage.getItem(keyFor(deckId));
    return raw ? (JSON.parse(raw) as unknown) : null;
  } catch {
    return null; // corrupted JSON / blocked storage → behave like a fresh visit
  }
}

/** Persist the whole session (small: a few hundred bytes per deck). */
export function saveSession(session: PlaySession): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(keyFor(session.deckId), JSON.stringify(session));
  } catch {
    /* quota exceeded / private mode: degrade silently to in-memory play */
  }
}

/** Forget one deck's session (useful for a future "reset deck" affordance). */
export function clearSession(deckId: string): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.removeItem(keyFor(deckId));
  } catch {
    /* nothing to clean up if storage is unavailable */
  }
}

/* ------------------------------------------------------------------ */
/* FR-25 — reading-mode enlarge "seen" flag (v2).                       */
/* Session-scoped like the play memory: the first-flip teaching pill /  */
/* hint shows once per EVENING, then never again (FR-25.2). App-wide    */
/* (not per deck) on purpose — one teaching moment per session.         */
/* ------------------------------------------------------------------ */

/** One app-wide flag; the teach moment is per evening, not per deck. */
const ENLARGE_SEEN_KEY = 'feast-fury:enlarge-seen';

/** Has this session already seen the enlarge teaching moment? */
export function hasSeenEnlargeHint(): boolean {
  if (!storageAvailable()) return false;
  try {
    return window.localStorage.getItem(ENLARGE_SEEN_KEY) === '1';
  } catch {
    return false; // blocked storage → teach again; harmless
  }
}

/** Record that the teaching moment happened (enlarged once / second flip). */
export function markEnlargeHintSeen(): void {
  if (!storageAvailable()) return;
  try {
    window.localStorage.setItem(ENLARGE_SEEN_KEY, '1');
  } catch {
    /* private mode: the pill may show again next page — acceptable */
  }
}
