/** Props for ScoreSlider — sorted mode's interactive scrubber (FR-13). */
import type { Card } from '@/lib/types';
import type { Locale } from '@/i18n/config';

export interface ScoreSliderProps {
  /** The deck's full sorted line (score asc, cardId tie-break, FR-2.4). */
  sortedCards: Card[];
  /** Committed 0-based sorted index (single source of truth, FR-13.5). */
  currentIndex: number;
  /** LOCALIZED score noun — labels, tooltip, aria (FR-17.6). */
  scoreNoun: string;
  /** Locale for numerals + templates. */
  locale: Locale;
  /**
   * Commit a jump (drag release / track tap / keyboard). The target card
   * arrives FACE-DOWN (FR-13.4); `animate` false for keyboard commits so
   * focus stays put with no re-deal motion (interaction-spec §2).
   */
  onJump: (index: number, animate: boolean) => void;
  /**
   * Live preview while dragging: index under the pointer, or null when the
   * drag ends — keeps "Card K of N" in sync during the drag (FR-13.5).
   */
  onPreview: (index: number | null) => void;
}
