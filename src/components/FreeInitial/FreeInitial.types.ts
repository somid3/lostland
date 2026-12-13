/**
 * FreeInitial types — a Daily passage's first letter, written by hand.
 */
import type { InitialTint } from '@/lib/initials';

export interface FreeInitialProps {
  /** The capital to write, with any accents ("A", "É", "Ø"). */
  letter: string;
  /** Ink: rose for a quote, blue for a prayer. */
  tint: InitialTint;
}

/** One stroke of the pen, timed. */
export interface PenStroke {
  /** The nib's centre line (capital height 100, y down). */
  d: string;
  /** Shift along x (an accent set over its letter). */
  dx: number;
  /** Seconds from the start until the pen touches down. */
  delay: number;
  /** Seconds the stroke takes. */
  duration: number;
}

/** A letter ready to draw. */
export interface PenLetter {
  strokes: PenStroke[];
  /** viewBox: x, y, width, height. */
  box: [number, number, number, number];
  /** Copies of each stroke, side by side along the nib's edge: [dx, dy]. */
  nib: [number, number][];
  /** When the ink settles (the strokes thicken): seconds from the start. */
  inkAt: number;
}
