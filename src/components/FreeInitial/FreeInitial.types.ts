/**
 * FreeInitial types — a Daily passage's first letter, written by hand.
 */
import type { InitialTint } from '@/lib/initials';
import type { Vines } from '@/lib/initial-vines';

export interface FreeInitialProps {
  /** The capital to write, with any accents ("A", "É", "Ø"). */
  letter: string;
  /** Ink: rose for a quote, blue for a prayer. */
  tint: InitialTint;
  /** Shown already written, with no pen: for print, where nothing is
   *  scrolled into view. */
  still?: boolean;
}

/** One stroke of the pen, timed. */
export interface PenStroke {
  /** The nib's centre line (capital height 100, y down). */
  d: string;
  /** Shift (an accent set over its letter, a sign before it). */
  dx: number;
  dy: number;
  /** Seconds from the start until the pen touches down. */
  delay: number;
  /** Seconds the stroke takes. */
  duration: number;
  /** The gold line laid down its middle once the ink is dry: start, length (s). */
  giltDelay: number;
  giltDuration: number;
}

/** The ornament on the square's light gold frame. */
export type FrameStyle = 'studs' | 'curls' | 'diamonds' | 'leaves';

/** A letter ready to draw. */
export interface PenLetter {
  strokes: PenStroke[];
  /** The ink's bounds in the letter's own units: x, y, width, height. */
  box: [number, number, number, number];
  /** SVG transform that sets the letter in the square. */
  place: string;
  /** Copies of each stroke, side by side along the nib's edge: [dx, dy]. */
  nib: [number, number][];
  /** When the ink settles (the strokes thicken): seconds from the start. */
  inkAt: number;
  /** The gold sprig beside the letter (the page corners' leaf): where, and when it shows. */
  sprig: { x: number; y: number; at: number };
  /** The frame's ornament, when its rule starts round, and when the ornament shows (s). */
  frame: FrameStyle;
  frameAt: number;
  ornamentAt: number;
  /** The scrollwork behind the letter. */
  vines: Vines;
  /** Width (letter units) of the clear band the vines keep round each stroke. */
  halo: number;
}

/** Scripts written with the visitor's own fonts, not our pen paths. */
export type GlyphScript = 'arabic' | 'devanagari' | 'thai' | 'ethiopic' | 'cjk';

/**
 * A letter of a script we have no pen paths for (Arabic, Persian, Hindi,
 * Thai, Amharic, Chinese, Japanese): set in the visitor's own font, so its
 * shape, joins and marks are right, and brought out by a pen sweeping
 * across it in the script's writing direction.
 */
export interface GlyphLetter {
  text: string;
  script: GlyphScript;
  rtl: boolean;
  /** The sweep that reveals the ink (square units), and how long it takes (s). */
  sweep: string;
  sweepTime: number;
  /** When the gold edge shows inside the letter (s). */
  giltAt: number;
  inkAt: number;
  frame: FrameStyle;
  frameAt: number;
  ornamentAt: number;
  vines: Vines;
}
