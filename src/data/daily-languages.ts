/**
 * Daily — the languages its quotes and prayers can be read in, each with
 * the official source its texts come from.
 *
 * Every language here has its own year of texts in
 * public/data/daily/<code>/ and is offered in Daily's "Read in" menu
 * under its own name. The reading language is chosen apart from the
 * site's language.
 *
 * The list itself, daily-languages.json, is written by a full build
 * (scripts/build-daily.mjs) from the language readers: each
 * scripts/daily/<code>.mjs describes its language (name, direction,
 * credits). English comes first; the rest follow by their own names.
 *
 * Sources are official only: the Bahá'í World Centre (bahai.org/library
 * and its language editions), a National Spiritual Assembly, or its
 * publishing trust. Texts are taken verbatim; each card credits its
 * source with a link, and the share image carries the notice.
 */
import LIST from './daily-languages.json';
import { dirOf } from './text-direction';

/** Where a language's texts come from, as the page and share image credit it. */
export interface DailyCredit {
  /** The library's own name, in its language. */
  name: string;
  /** Who publishes it (the institution behind the site). */
  publisher: string;
  url: string;
  /** Short form of the address, for the share image ("bahai.org/library"). */
  label: string;
  /** The copyright line, as the source gives it. */
  notice: string;
  /** An address shown, linked, beside the copyright line in a text's (i) (Ukrainian: bahai.ua/writings-ua/). */
  noticeUrl?: string;
}

export interface DailyLanguage {
  /** BCP 47 code: the data folder and the texts' lang attribute. */
  code: string;
  /** The language's own name, as the "Read in" menu shows it. */
  name: string;
  dir: 'ltr' | 'rtl';
  /** The credit most of its texts carry. */
  credit: string;
  credits: Record<string, DailyCredit>;
  /** A link the source's terms ask to be clear with every text: shown under the texts, not only in a text's (i). */
  siteLink?: { name: string; url: string; label: string };
}

// the JSON's own inferred type names each language's credit ids; the shape is the same
export const DAILY_LANGUAGES = LIST as unknown as DailyLanguage[];

export { dirOf };

export const dailyLanguage = (code: string): DailyLanguage | undefined => DAILY_LANGUAGES.find((l) => l.code === code);
