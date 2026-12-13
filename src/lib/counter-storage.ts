/**
 * Feast Cards — persistence adapter for the Transcendental counter
 * (v4 FR-47, Decision D8). Same discipline as session-storage.ts:
 * (de)serialization + browser guards ONLY, every access in try/catch
 * (Safari private mode throws on ACCESS), silent degradation to
 * in-memory behavior when storage is blocked.
 *
 * Two scopes, deliberately different:
 *   SETTINGS  → localStorage — target, dwell, Z, sounds, haptic survive
 *               across visits (FR-47.1).
 *   COUNT     → localStorage, DAY-STAMPED — the in-progress remaining count
 *               survives reloads and app relaunches (an installed
 *               home-screen app relaunches constantly), but it belongs to
 *               the LOCAL calendar day it was saved on: loading it on a
 *               later day returns null, so a new day always starts fresh
 *               at the target (FR-47.2). Yesterday's partial progress is
 *               already in the practice history — it was recorded on every
 *               count — so nothing is lost by letting the dial reset.
 *
 * All access happens client-side after mount (FR-47.4) — the counter's
 * server render is a stable default shell, mirroring the FeastBand pattern.
 * Pure functions, no React.
 */

/** localStorage key for the persisted settings (FR-47.1). */
const SETTINGS_KEY = 'ff-transcendental-settings';

/** localStorage key for the in-progress remaining count — persists across
    app launches, day-stamped so it never leaks into a new day (FR-47.2). */
const COUNT_KEY = 'ff-transcendental-count';

/** The persisted settings shape (all sliders/toggles — FR-43/45.6/46.4). */
export interface CounterSettings {
  /** Target repetitions T — default 95, range 1–200 (D6). */
  target: number;
  /** Dwell seconds D — default 3.0, range 0–10 step 0.5 (0 = tap-to-count). */
  dwellSec: number;
  /** Milestone interval Z — default 19, range 1–19 (D2): the visual cue
      (and, with stepSound, the bell) every Z counts. */
  zInterval: number;
  /** "Sound when finished" — the completion chime at zero (FR-45.3). */
  finishSound: boolean;
  /** "Sound each Z mentions" — the milestone bell (FR-45.2). Neither
      sound ever disables the visual cue (FR-45.6). */
  stepSound: boolean;
  /** "Vibrate each N mentions" (FR-46.4) — a third channel, never the only
      one. Off stills every vibration: the hold-ready tick, the buzz every N
      and the longer one at the end. */
  hapticOn: boolean;
  /** N of "Vibrate each N mentions", 1–19 (default 19) — its own count,
      apart from the bell's Z. */
  hapticInterval: number;
  /** Ambient soundtrack: 0 = off, 1–6 = /soundtracks/track-NN.mp3 (looped). */
  soundtrack: number;
  /** Ambient soundtrack volume, 0–1 (default 0.45). */
  soundtrackVol: number;
  /**
   * Microphone sensitivity, 0–1 (default 0.5). 1 = picks up a whisper;
   * 0 = only a clear, out-loud voice (better in a noisy room).
   */
  micSensitivity: number;
}

/** The defaults — also the server-rendered shell values (FR-47.4). */
export const DEFAULT_SETTINGS: CounterSettings = {
  target: 95,
  dwellSec: 3,
  zInterval: 19,
  finishSound: true,
  stepSound: true,
  hapticOn: true,
  hapticInterval: 19,
  soundtrack: 0,
  soundtrackVol: 0.45,
  micSensitivity: 0.5,
};

/** Clamp helpers so a hand-edited/corrupt payload can never wedge the UI. */
const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

/** True when running in a browser whose given storage is usable. */
function storageAvailable(kind: 'localStorage' | 'sessionStorage'): boolean {
  try {
    return typeof window !== 'undefined' && !!window[kind];
  } catch {
    return false;
  }
}

/**
 * Load persisted settings, sanitized field-by-field against the defaults —
 * unknown/invalid values fall back rather than propagate (FR-49.2).
 */
export function loadCounterSettings(): CounterSettings {
  if (!storageAvailable('localStorage')) return { ...DEFAULT_SETTINGS };
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return { ...DEFAULT_SETTINGS };
    const parsed = JSON.parse(raw) as Partial<CounterSettings> & { soundOn?: unknown };
    // Earlier versions had one master Sound switch and allowed Z = 0 (no
    // milestones): carry a visitor's choice over to the two sound toggles.
    const oldSound = typeof parsed.soundOn === 'boolean' ? parsed.soundOn : undefined;
    return {
      target:
        typeof parsed.target === 'number' && Number.isFinite(parsed.target)
          ? clamp(Math.round(parsed.target), 20, 200)
          : DEFAULT_SETTINGS.target,
      dwellSec:
        typeof parsed.dwellSec === 'number' && Number.isFinite(parsed.dwellSec)
          ? clamp(Math.round(parsed.dwellSec * 2) / 2, 0, 10)
          : DEFAULT_SETTINGS.dwellSec,
      zInterval:
        typeof parsed.zInterval === 'number' && Number.isFinite(parsed.zInterval) && parsed.zInterval >= 1
          ? clamp(Math.round(parsed.zInterval), 1, 19)
          : DEFAULT_SETTINGS.zInterval,
      finishSound:
        typeof parsed.finishSound === 'boolean'
          ? parsed.finishSound
          : (oldSound ?? DEFAULT_SETTINGS.finishSound),
      stepSound:
        typeof parsed.stepSound === 'boolean'
          ? parsed.stepSound
          : oldSound !== undefined
            ? oldSound && parsed.zInterval !== 0
            : DEFAULT_SETTINGS.stepSound,
      hapticOn:
        typeof parsed.hapticOn === 'boolean' ? parsed.hapticOn : DEFAULT_SETTINGS.hapticOn,
      // Vibration used to follow the bell's Z: start a returning visitor there.
      hapticInterval:
        typeof parsed.hapticInterval === 'number' &&
        Number.isFinite(parsed.hapticInterval) &&
        parsed.hapticInterval >= 1
          ? clamp(Math.round(parsed.hapticInterval), 1, 19)
          : typeof parsed.zInterval === 'number' &&
              Number.isFinite(parsed.zInterval) &&
              parsed.zInterval >= 1
            ? clamp(Math.round(parsed.zInterval), 1, 19)
            : DEFAULT_SETTINGS.hapticInterval,
      soundtrack:
        typeof parsed.soundtrack === 'number' && Number.isFinite(parsed.soundtrack)
          ? clamp(Math.round(parsed.soundtrack), 0, 6)
          : DEFAULT_SETTINGS.soundtrack,
      soundtrackVol:
        typeof parsed.soundtrackVol === 'number' && Number.isFinite(parsed.soundtrackVol)
          ? clamp(parsed.soundtrackVol, 0, 1)
          : DEFAULT_SETTINGS.soundtrackVol,
      micSensitivity:
        typeof parsed.micSensitivity === 'number' && Number.isFinite(parsed.micSensitivity)
          ? clamp(parsed.micSensitivity, 0, 1)
          : DEFAULT_SETTINGS.micSensitivity,
    };
  } catch {
    return { ...DEFAULT_SETTINGS }; // corrupted JSON / blocked → defaults
  }
}

/** Persist settings across visits (localStorage, FR-47.1). */
export function saveCounterSettings(settings: CounterSettings): void {
  if (!storageAvailable('localStorage')) return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    /* quota / private mode: settings simply won't survive — acceptable */
  }
}

/**
 * Load the in-progress remaining count for TODAY, validated against the
 * current target: null (fresh visit / another day / invalid) → start at T.
 * A count saved on an earlier local day is stale by definition — that
 * day's partial reps already live in the practice history — so it is
 * never carried forward. (A legacy un-stamped value is treated as stale
 * too: a one-time fresh start at upgrade.)
 */
export function loadCounterCount(target: number, today: string): number | null {
  if (!storageAvailable('localStorage')) return null;
  try {
    const raw = window.localStorage.getItem(COUNT_KEY);
    if (raw === null) return null;
    const parsed = JSON.parse(raw) as unknown;
    if (
      !parsed ||
      typeof parsed !== 'object' ||
      typeof (parsed as { n?: unknown }).n !== 'number' ||
      (parsed as { d?: unknown }).d !== today
    ) {
      return null; // another day / legacy format / corrupt → fresh at T
    }
    const n = (parsed as { n: number }).n;
    if (!Number.isFinite(n)) return null;
    return clamp(Math.round(n), 0, target);
  } catch {
    return null;
  }
}

/** Persist the remaining count after every commit/reset, stamped with the
    local day ('YYYY-MM-DD') it belongs to (localStorage — survives launches). */
export function saveCounterCount(remaining: number, day: string): void {
  if (!storageAvailable('localStorage')) return;
  try {
    window.localStorage.setItem(COUNT_KEY, JSON.stringify({ n: remaining, d: day }));
  } catch {
    /* private mode: the count lives in memory for this page only */
  }
}
