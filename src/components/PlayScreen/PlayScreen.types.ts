/** Props for PlayScreen — the /[locale]/deck/[deckId] experience (FR-2/3/4). */
import type { Card, Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface PlayScreenProps {
  /** Rendered locale (drives every string + the back link, FR-17). */
  locale: Locale;
  /** The deck being played (locale-resolved). */
  deck: Deck;
  /** All cards, stable cardId order (repository listCards). */
  cards: Card[];
  /**
   * Cards pre-ordered by score ascending, ties by cardId — produced by the
   * repository's listCardsByScore (the future DynamoDB GSI2 query, FR-2.4).
   * Order is locale-invariant; texts are localized.
   */
  sortedCards: Card[];
}
