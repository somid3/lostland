/** Props for DeckTile — one Living Shelf unit (FR-1.2/1.3, FR-11/12, v3 FR-30/32). */
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface DeckTileProps {
  /** Deck metadata (already locale-resolved by the repository). Game AND
   *  feast decks render through this one tile (FR-32.4). */
  deck: Deck;
  /** Live card count from the repository — never hard-coded (FR-1.4). */
  cardCount: number;
  /** Locale for the tile link + localized copy (FR-17.2). */
  locale: Locale;
  /** Lazy-load the cover poster for below-the-fold tiles (FR-10.5). */
  lazy?: boolean;
}
