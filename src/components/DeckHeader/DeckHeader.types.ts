/** Props for DeckHeader — the deck identity block on the play screen (FR-2.1/2.2). */
import type { ReactNode } from 'react';
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface DeckHeaderProps {
  /** The deck being played (locale-resolved name/description/noun). */
  deck: Deck;
  /** Live card count from the repository — never hard-coded (FR-1.4). */
  cardCount: number;
  /** Locale for the meta-line templates (FR-17.6). */
  locale: Locale;
  /**
   * Slot rendered under the meta lines — PlayScreen puts the ModeToggle
   * here (composition over configuration; the header stays generic).
   */
  children?: ReactNode;
}
