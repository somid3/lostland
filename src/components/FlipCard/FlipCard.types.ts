/** Props for FlipCard — the 5:8 two-faced playing card (FR-3, FR-12/16). */
import type { Card, Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface FlipCardProps {
  /** Deck the card belongs to (cover art, name, score noun). */
  deck: Deck;
  /** The card being presented; content hidden until flipped (FR-3.3). */
  card: Card;
  /** Controlled flip state — the play screen resets it on every new card. */
  flipped: boolean;
  /** Toggle handler (click / Enter / Space — FR-3.4, FR-10.3). */
  onToggle: () => void;
  /** Locale for aria copy + the score-corner template (FR-17). */
  locale: Locale;
  /** Play the deal-in entrance animation (card slid off the pile). */
  dealt?: boolean;
  /**
   * Called once per dealt card when it has landed: when the deal-in ends,
   * or at once when there is no entrance to wait for (a settled card, or
   * reduced motion). The play screen uses it to turn the card face-up.
   */
  onLanded?: () => void;
  /**
   * The card's own number in its deck (1-based), printed small as
   * "No. N" on the face and on the back. Omitted → no number.
   */
  number?: number;
  /**
   * Rest at the dealt tilt (−3.2°, mirrored in RTL) and straighten while
   * flipped — the FR-12.5 "as it landed" pile/dealt distinction.
   */
  tilted?: boolean;
  /** Two-tap trivia state + handler (FR-16); ignored for non-trivia cards. */
  answerShown?: boolean;
  onShowAnswer?: () => void;
}
