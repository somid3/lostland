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
   * Rest at the dealt tilt (−3.2°, mirrored in RTL) and straighten while
   * flipped — the FR-12.5 "as it landed" pile/dealt distinction.
   */
  tilted?: boolean;
  /** Two-tap trivia state + handler (FR-16); ignored for non-trivia cards. */
  answerShown?: boolean;
  onShowAnswer?: () => void;
}
