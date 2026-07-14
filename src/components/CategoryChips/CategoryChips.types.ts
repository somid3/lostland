/** Props for CategoryChips — the shelf-navigation filter row (FR-22/23). */
import type { DeckCategory } from '@/lib/types';
import type { Locale } from '@/i18n/config';

/** The chip filter value: a real category, or the "All" default. */
export type ChipKey = DeckCategory | 'all';

export interface CategoryChipsProps {
  /** Locale for the translated labels + row aria (FR-22.4/FR-23). */
  locale: Locale;
  /**
   * Category of every tile on the shelf, in grid order — the SAME items
   * array the server grid renders, so chip counts can never drift from
   * the tiles (FR-22.1: data already on every tile, no schema change).
   */
  categories: DeckCategory[];
}

/** One rendered chip: label + count + pre-bound select handler (R-2). */
export interface ChipView {
  key: ChipKey;
  /** Localized label (FR-23) — the value used for filtering stays `key`. */
  label: string;
  /** Deck count as decorative chrome (aria-hidden, FR-22.3) — already
   *  formatted in locale digits (v3 B-1 fix: «٢٠» in ar, «۲۰» in fa). */
  count: string;
  selected: boolean;
  onSelect: () => void;
}
