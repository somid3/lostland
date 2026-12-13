/** AboutLetter — types for the About page: the family's letter to the
 *  world, framed by branches that grow when the page opens. */
import type { Locale } from '@/i18n/config';
import type { CornerPoint } from '@/components/HummingBird';
import type { BranchCorner } from '@/lib/about-branches';

export interface AboutLetterProps {
  /** The page's language: the letter's words follow it. */
  locale: Locale;
}

/** A piece of the letter: plain words, or a name kept as written (Latin
 *  script, left to right, isolated so it never scrambles a Persian or
 *  Arabic sentence). */
export interface LetterPart {
  text: string;
  name: boolean;
}

/** Where a corner sits; the page mirrors the top-left drawing to it. */
export type CornerPlace = 'tl' | 'tr' | 'bl' | 'br';

export interface PlacedCorner {
  place: CornerPlace;
  branches: BranchCorner;
}

/** Everything the page draws, ready to render. */
export interface AboutLetterView {
  /** Visually hidden heading, for screen readers and the outline. */
  title: string;
  letter: LetterPart[];
  hope: string;
  corners: PlacedCorner[];
  /** Where the hummingbird can sit, and when the branches have grown. */
  perches: CornerPoint[];
  grownAt: number;
}
