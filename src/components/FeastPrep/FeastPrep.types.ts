/**
 * FeastPrep types — the "next Feast" countdown and notepad on Daily.
 */
import type { Locale } from '@/i18n/config';

export interface FeastPrepProps {
  locale: Locale;
}

/** Where the visitor reads their own email: a webmail, or the device's app. */
export type MailApp = 'gmail' | 'yahoo' | 'outlook' | 'device';

/** The Feast being prepared for, resolved from the visitor's local date. */
export interface UpcomingFeast {
  /** Month name with diacritics, e.g. "Masá’il" — never translated. */
  name: string;
  /** Its Feast Cards deck, for the "open the cards" link. */
  deckId: string;
  /** Whole days from today to the first day of the month (0 = today). */
  days: number;
  /** "in 3 days" / "tomorrow" / "today", in the site's language. */
  relative: string;
  /**
   * The same phrase split around its number for the badge — "in" / "3" /
   * "days" — or null when the language says it in a word ("tomorrow").
   */
  count: { before: string; number: string; after: string } | null;
  /** The first day of the month, written out in the site's language. */
  dateLabel: string;
}
