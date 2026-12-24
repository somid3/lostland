/**
 * TranscendentalCounter types — the v4 devotional counter (FR-42..FR-47).
 * Also home of the hook's return contract (TranscendentalCounterLogic),
 * so the .logic.ts file stays within the 500-line master limit while
 * keeping every field documented.
 */
import type * as React from 'react';
import type { Locale } from '@/i18n/config';
import type { CounterSettings } from '@/lib/counter-storage';

export interface TranscendentalCounterProps {
  locale: Locale;
}

/**
 * The press-hold resting states (counter-spec §2.1). COMMIT/CANCEL are
 * transient actions on release, not resting states. 'done' is derived:
 * remaining === 0.
 */
export type CounterUiState = 'idle' | 'holding' | 'armed' | 'done';

/** The visual counterpart of each ding (FR-46.1) — '' when quiet. */
export type CueKind = '' | 'milestone' | 'completion';

/**
 * THE SACRED PHRASE (Decision D9, FR-48.2, counter-spec §5).
 * "Alláh-u-Abhá" — the Greatest Name, "God is the Most Glorious" — is a
 * proper Name: exact transliteration + diacritics, with the Arabic-script
 * form shown respectfully alongside. It is INVARIANT in every locale
 * (never "translated"; only the meaning gloss localizes), which is why it
 * lives here as a constant and NOT in the dictionaries. Presented as the
 * utterance being recited — never a score, never animated comically.
 */
export const SACRED_PHRASE = {
  translit: 'Alláh-u-Abhá',
  arabic: 'اللّٰه أبهى',
} as const;

/** Slider bounds (Decisions D6/D7) — one place, used by TSX + logic. */
export const TARGET_MIN = 20;
export const TARGET_MAX = 200;
export const DWELL_MIN = 0; // 0 = tap-to-count (no hold); readout shows "Tap"
export const DWELL_MAX = 10;
export const DWELL_STEP = 0.5;
/** Z bounds (Decision D2): a sound / visual cue every 1–19 counts. */
export const Z_MIN = 1;
export const Z_MAX = 19;

/** Ambient soundtrack display names (invariant) — track N plays
    /soundtracks/track-NN.mp3 (5-minute seamless nature-recording loops). */
export const SOUNDTRACK_NAMES = [
  'Ocean Coast',
  'Wind & Water',
  'Water Stream',
  'Forest Ambiance',
  'Frog Pond',
  'Morning Calm',
] as const;
/** The two quick-set chips (D6): a Váḥid and the daily ninety-five. */
export const QUICK_TARGETS = [19, 95] as const;

/** One fully-derived quick-set chip (v2 R-2: the TSX renders verbatim). */
export interface QuickChip {
  value: number;
  /** Locale digits (١٩ / ۹۵ / 95 …). */
  label: string;
  isOn: boolean;
}

/**
 * The hook's return contract — everything the rendering TSX needs, fully
 * derived (no view logic in the component; nextjs-cleaner M-2/R-3).
 */
export interface TranscendentalCounterLogic {
  /** Resting UI state — 'done' derived from remaining === 0. */
  uiState: CounterUiState;
  /** Remaining count N, raw + locale digits (FR-43.1 formatNumber). */
  remaining: number;
  remainingDisplay: string;
  /** Persisted settings (defaults until mount — hydration-safe). */
  settings: CounterSettings;
  /** Locale readouts: target digits, "3.5 s", Z digits. */
  targetReadout: string;
  dwellReadout: string;
  zReadout: string;
  /** The word after the Z stepper ("mentions", or "mention" at 1). */
  zUnit: string;
  /** "Vibrate each N mentions": N in locale digits, and the word after it. */
  hapticReadout: string;
  hapticUnit: string;
  /** The 19/95 quick-set chips, fully derived (labels in locale digits). */
  quickChips: QuickChip[];
  /** Localized word under the number (idle/holding/armed; '' when done). */
  stateWord: string;
  /** "{t} said" for the DONE caption. */
  doneSaidText: string;
  /** Slider fill fractions 0..1 (drives the styled rails). */
  targetFraction: number;
  dwellFraction: number;
  /** The active ding cue ('' | milestone | completion) — FR-46.1. */
  cue: CueKind;
  /** True when the OS asks for reduced motion (FR-46.2). */
  reduceMotion: boolean;
  /** aria-live announcement (commit / milestone / completion only). */
  liveMessage: string;
  /** Ref to the SVG progress circle — the rAF loop paints it. */
  ringRef: React.RefObject<SVGCircleElement | null>;
  /** The canvas over the scene behind the dial that carries its moving layer. */
  sceneRef: React.RefObject<HTMLCanvasElement | null>;
  /** Press-hold handlers for the circle button (pointer + Space). */
  onPointerDown: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerUp: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onPointerCancel: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onLostPointerCapture: (e: React.PointerEvent<HTMLButtonElement>) => void;
  onKeyDown: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  onKeyUp: (e: React.KeyboardEvent<HTMLButtonElement>) => void;
  onContextMenu: (e: React.MouseEvent) => void;
  /** Settings actions (FR-43, FR-45.6, FR-46.4). */
  setTarget: (t: number) => void;
  setDwell: (s: number) => void;
  stepZ: (delta: number) => void;
  stepHaptic: (delta: number) => void;
  toggleFinishSound: () => void;
  toggleStepSound: () => void;
  toggleHaptic: () => void;
  setSoundtrack: (n: number) => void;
  setSoundtrackVol: (v: number) => void;
  /** Volume slider visibility: a track is on AND not a mobile device. */
  showVolumeSlider: boolean;
  /** Listen mode: mic-based auto-counting (utterance detection, on-device). */
  micOn: boolean;
  micErr: boolean;
  /** No microphone on this device: a "No microphone found" bar replaces the button. */
  noMic: boolean;
  toggleMic: () => void;
  /** The (i) privacy note beside the mic button. */
  micInfoOpen: boolean;
  toggleMicInfo: () => void;
  /** Mic sensitivity 0–1 (whisper ↔ out loud), live while listening. */
  setMicSensitivity: (v: number) => void;
  /** Post-session journal: written note + an explicitly recorded clip. */
  journalText: string;
  journalClipUrl: string | null;
  journalRecording: boolean;
  updateJournal: (text: string) => void;
  toggleJournalRecording: () => void;
  deleteJournalRecording: () => void;
  /** Restart: remaining back to the chosen target (small ghost button). */
  reset: () => void;
}

/** The scene behind the dial, by day (scripts/build-meditation-scene.mjs); its night is lib/scene-mode's nightArt. */
export const MEDITATION_SCENE = '/images/scenes/meditation.svg';
