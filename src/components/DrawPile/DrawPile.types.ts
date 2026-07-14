/** Props for DrawPile — the face-down deck you draw from (FR-2.3/2.5). */
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface DrawPileProps {
  /** Deck whose cover tops the pile. */
  deck: Deck;
  /** Cards not yet drawn. */
  remaining: number;
  /** Total cards in the deck. */
  total: number;
  /** Clicking the pile (or its mobile chip) draws — Fitts's Law target. */
  onDraw: () => void;
  /** Locale for the counter/aria templates (FR-17.6). */
  locale: Locale;
}
