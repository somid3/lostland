/**
 * WorldProgram types — the devotional program page.
 */
import type { WorldPassage } from '@/data/world';
import type { Locale } from '@/i18n/config';

export interface WorldProgramProps {
  locale: Locale;
  /** Every World passage; the program names some of them by id. */
  passages: WorldPassage[];
}

/** One passage of the program, in reading order. */
export interface ProgramItem {
  passage: WorldPassage;
  /** "2 · Prayer", in the locale's digits and words. */
  label: string;
  first: boolean;
  last: boolean;
}
