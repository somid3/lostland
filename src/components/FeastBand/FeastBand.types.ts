/** Props for FeastBand — the date-aware "This Feast / Next Feast" hero (FR-35). */
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

/** One feast deck + its live card count (mirrors the gallery item shape). */
export interface FeastBandItem {
  deck: Deck;
  cardCount: number;
}

export interface FeastBandProps {
  /** Locale for labels, digits, and the deck links (FR-35.4). */
  locale: Locale;
  /**
   * ALL 19 feast decks in feastMonth order (locale-resolved, with counts) —
   * the client resolver picks the current/next pair from these after mount
   * (FR-35.2). Empty array → the band renders nothing (FR-35.5).
   */
  items: FeastBandItem[];
}

/** One rendered feature (current or next). */
export interface FeastFeatureView {
  /** Localized eyebrow ("This Feast" / "Next Feast"). */
  eyebrow: string;
  /** The featured feast deck + count. */
  item: FeastBandItem;
  /** Localized play-screen href. */
  href: string;
}
