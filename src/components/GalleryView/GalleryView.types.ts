/** Props for GalleryView — the whole Living Shelf screen (FR-1, FR-11/12, v3 FR-32/35). */
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

/** One gallery entry: a deck plus its live card count (FR-1.4). */
export interface GalleryItem {
  deck: Deck;
  cardCount: number;
}

export interface GalleryViewProps {
  /** The 20 game decks in curated sortOrder (FR-1.6), locale-resolved. */
  gameItems: GalleryItem[];
  /** The 19 feast decks in feastMonth order (FR-32.2), locale-resolved. */
  feastItems: GalleryItem[];
  /** Rendered locale (drives copy, links, and the switcher). */
  locale: Locale;
}
