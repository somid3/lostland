/**
 * Daily types — the quote + prayer for today's Bahá'í date.
 */
import type { Locale } from '@/i18n/config';

export interface DailyProps {
  locale: Locale;
}

/** One sacred text exactly as published (public/data/daily/*.json). */
export interface DailyText {
  /** Paragraphs, verbatim from the Bahá'í Reference Library. */
  paras: string[];
  author: string;
  /** Work (and section) the text is taken from. */
  source: string;
  /** True when the quote is the opening paragraph of a longer passage. */
  excerpt?: boolean;
}

/** The three prayers a day offers, by length. */
export const PRAYER_LENGTHS = ['short', 'medium', 'long'] as const;
export type PrayerLength = (typeof PRAYER_LENGTHS)[number];

/** One day as stored in public/data/daily/*.json. */
export interface DailyDay {
  quote: DailyText;
  prayers: Record<PrayerLength, DailyText>;
  /** Set when a prayer revealed for this very day is not the medium one:
   *  that length is shown first instead. */
  first?: PrayerLength;
  /** Older files (still in an offline cache) held a single prayer. */
  prayer?: DailyText;
}

/** The quote and the prayer on screen. */
export interface DailyPair {
  quote: DailyText;
  prayer: DailyText;
}

/** Which day of the Bahá'í year "today" is. */
export interface BahaiDay {
  bahaiYear: number;
  /** 1–19, or null during Ayyám-i-Há (the intercalary days). */
  month: number | null;
  /** Day within the month (1–19) or within Ayyám-i-Há (1–5). */
  day: number;
}
