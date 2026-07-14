/** Props for ReadingOverlay — the full-screen reading mode (FR-15). */
import type { Card, Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface ReadingOverlayProps {
  /** Deck of the enlarged card (deckmark + score noun). */
  deck: Deck;
  /** The flipped card being read (locale-resolved). */
  card: Card;
  /** Locale for all overlay strings (FR-16.5). */
  locale: Locale;
  /**
   * Answer state is SHARED with the table card — one `answerShown` in the
   * session; revealing here marks the card revealed beneath (FR-15.4).
   */
  answerShown: boolean;
  onShowAnswer: () => void;
  /** Caption under the card: "Deck · Card K of N" (sorted) or deck name. */
  caption: string;
  /** Dismiss (✕ / scrim / Esc). Focus returns to the Enlarge control. */
  onClose: () => void;
}
