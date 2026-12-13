/**
 * Daily types — the quote + prayer for today's Bahá'í date, in the
 * language the visitor reads in.
 */
import type { Locale } from '@/i18n/config';
import type { TextRef } from '@/lib/daily-texts';

export interface DailyProps {
  locale: Locale;
}

/** One sacred text exactly as published (public/data/daily/<lang>/*.json). */
export interface DailyText {
  /** Paragraphs, verbatim from the official source. */
  paras: string[];
  author: string;
  /** Work (and section) the text is taken from, as its source names it. */
  source: string;
  /** True when the text is part of a longer passage (its opening paragraph, say). */
  excerpt?: boolean;
  /** Its place in its source: work, section, and the paragraphs shown. */
  ref?: TextRef;
  /** Its language: the year's, unless the file marks another (an Arabic original in the Persian year). */
  lang?: string;
  /** Its source's credit id, when not the language's usual one. */
  cr?: string;
  /** The page (or PDF) it was taken from, when a reader can open it. */
  u?: string;
}

/** The three prayers a day offers, by length. */
export const PRAYER_LENGTHS = ['short', 'medium', 'long'] as const;
export type PrayerLength = (typeof PRAYER_LENGTHS)[number];

/** One day as stored in public/data/daily/<lang>/*.json. */
export interface DailyDay {
  quote: DailyText;
  prayers: Record<PrayerLength, DailyText>;
  /** Set when a prayer revealed for this very day is not the medium one:
   *  that length is shown first instead. */
  first?: PrayerLength;
  /** Older files (still in an offline cache) held a single prayer. */
  prayer?: DailyText;
}

/** A month's file: its language and its days. */
export interface DailyFile {
  lang: string;
  days: DailyDay[];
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
