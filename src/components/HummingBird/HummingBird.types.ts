/** HummingBird — types for the small bird that flies round the About
 *  page's letter, perching on the branches and hovering between them. */

/** A corner of the frame, as the About page names them. */
export type Corner = 'tl' | 'tr' | 'bl' | 'br';

/** A point in one corner's drawing (corner units, before mirroring). */
export interface CornerPoint {
  corner: Corner;
  x: number;
  y: number;
}

export interface HummingBirdProps {
  /** Level stretches of stem it can sit on, in every corner. */
  perches: CornerPoint[];
  /** When the branches have grown and the bird may come (s). */
  arriveAt: number;
}

/**
 * One stop of the tour:
 * - perch: sit on a branch on that side (the nth perch there, wrapping);
 * - hover: hang in the air at a place given as fractions of the frame;
 * - near: hover close to the viewer, large and in front of everything;
 * - behind: hover deep among a corner's branches, behind them;
 * - vine: hover by the newest growth of the slow vines on that side.
 */
export type Stop =
  | { kind: 'perch'; side: 'left' | 'right'; n: number }
  | { kind: 'hover'; fx: number; fy: number }
  | { kind: 'near'; fx: number; fy: number; scale: number }
  | { kind: 'behind'; corner: Corner; x: number; y: number }
  | { kind: 'vine'; side: 'left' | 'right' };

/** Where the bird is at a moment: frame pixels (its feet), size, layer. */
export interface Pose {
  x: number;
  y: number;
  scale: number;
  back: boolean;
}
