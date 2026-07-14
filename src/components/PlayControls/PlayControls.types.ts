/**
 * Props for PlayControls — the row under the table (cleaner M-2).
 * Discriminated union (interface segregation): random mode needs only
 * draw fields; sorted only step fields.
 */
import type { Locale } from '@/i18n/config';

interface PlayControlsBase {
  locale: Locale;
}

export interface RandomControlsProps extends PlayControlsBase {
  mode: 'random';
  /** Cards drawn so far (0 → "Draw card" label). */
  drawnCount: number;
  /** Cards left (0 → the warm finish label). */
  remaining: number;
  /** Draw OR finish — the logic layer decides which (v0 behavior). */
  onDraw: () => void;
}

export interface SortedControlsProps extends PlayControlsBase {
  mode: 'sorted';
  /** Committed sorted index (Previous disabled at 0). */
  index: number;
  /**
   * Index the indicator SHOWS — tracks the slider preview live during a
   * drag (FR-13.5); equals `index` otherwise.
   */
  displayIndex: number;
  total: number;
  /** Step ±1; stepping past the last card finishes (FR-2.6). */
  onStep: (delta: 1 | -1) => void;
}

export type PlayControlsProps = RandomControlsProps | SortedControlsProps;
