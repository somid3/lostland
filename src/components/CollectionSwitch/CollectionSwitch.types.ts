/** Props for CollectionSwitch — the top-level collection control (FR-32.3). */
import type { DeckCollection } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface CollectionSwitchProps {
  /** Locale for the two segment labels + group aria (FR-36.1). */
  locale: Locale;
}

/** One rendered segment: label + selected + pre-bound handler (R-2). */
export interface SegmentView {
  key: DeckCollection;
  /** Localized segment label ("Game Decks" / "Nineteen-Day Feasts"). */
  label: string;
  selected: boolean;
  onSelect: () => void;
}
