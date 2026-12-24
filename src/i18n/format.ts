/**
 * Feast Cards — locale-aware formatting helpers (FR-17.6).
 *
 * All counter strings, the "ScoreNoun: N" corner, and "Card K of N" are
 * locale TEMPLATES, never string concatenation. Numbers are rendered with
 * the locale's conventional numerals via Intl.NumberFormat — Persian shows
 * ‎۱۶, not 16 (localization-plan.md §5).
 *
 * Pure functions, no React — usable from server components, client
 * components, and scripts alike.
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';

/**
 * Languages whose words Intl cannot be trusted with. Chrome ships no Hausa
 * data at all (it would answer in the browser's own language) and only part
 * of Punjabi's (a date comes out as "M12 23, Wed"), while the server has
 * both in full, so the page and its pre-rendered copy would disagree. Until
 * browsers catch up, their dates, day counts and short numbers are written
 * the English way, the same everywhere.
 */
const NO_BROWSER_DATA: Partial<Record<Locale, string>> = { ha: 'en', pa: 'en' };

/**
 * The tag to hand to Intl for dates and relative times. The Serbian site is
 * written in Latin script, but plain "sr" makes Intl answer in Cyrillic.
 */
export function intlLocale(locale: Locale): string {
  return locale === 'sr' ? 'sr-Latn' : (NO_BROWSER_DATA[locale] ?? locale);
}

/** Intl instances are cheap to cache per locale (called in tight loops). */
const numberFormats: Partial<Record<Locale, Intl.NumberFormat>> = {};

/**
 * The tag every number is formatted with. fa-IR uses Extended Arabic-Indic
 * (Persian) digits; ar is pinned to the Eastern-Arabic ("arab") numbering
 * system explicitly so FR-21.4 holds on every ICU build. hi keeps Intl's
 * default (Western digits — the localization plan's documented choice).
 */
function numberTag(locale: Locale): string {
  return locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-u-nu-arab' : (NO_BROWSER_DATA[locale] ?? locale);
}

/** Locale-conventional digits: en/es/pt/hi/sr → "16", fa → "۱۶", ar → "١٦". */
export function formatNumber(locale: Locale, value: number): string {
  const nf = (numberFormats[locale] ??= new Intl.NumberFormat(
    // en/es/pt/sr group nothing below 1000, and grouping is disabled anyway
    // for our 1–317 range.
    numberTag(locale),
    { useGrouping: false },
  ));
  return nf.format(value);
}

const countFormats: Partial<Record<Locale, Intl.NumberFormat>> = {};

/** A count that can run to thousands (Music's 19,997 songs), grouped the
 *  locale's way, in the same digits as formatNumber: "19,997" / "19.997" /
 *  "۱۹٬۹۹۷". Years and the counter's 1–317 stay with formatNumber. */
export function formatCount(locale: Locale, value: number): string {
  const nf = (countFormats[locale] ??= new Intl.NumberFormat(numberTag(locale)));
  return nf.format(value);
}

const tenthsFormats: Partial<Record<Locale, Intl.NumberFormat>> = {};

/**
 * One decimal place, always shown, in the same digits as formatNumber and
 * the locale's own decimal mark: "2.0" / "2,0" (es/pt/sr) / "۲٫۰" / "٢٫٠".
 */
export function formatTenths(locale: Locale, value: number): string {
  const nf = (tenthsFormats[locale] ??= new Intl.NumberFormat(numberTag(locale), {
    minimumFractionDigits: 1,
    maximumFractionDigits: 1,
    useGrouping: false,
  }));
  return nf.format(value);
}

/**
 * Fill a "{placeholder}" template. Number values are localized digits;
 * strings pass through verbatim. Unknown placeholders are left visible so
 * a template bug is caught by eye (and by the content validator), never
 * silently swallowed.
 */
export function fillTemplate(
  locale: Locale,
  template: string,
  vars: Record<string, string | number>,
): string {
  return template.replace(/\{(\w+)\}/g, (whole, key: string) => {
    const value = vars[key];
    if (value === undefined) return whole;
    return typeof value === 'number' ? formatNumber(locale, value) : value;
  });
}

/** "1 card" / "N cards" with per-locale plural forms (FR-17.6). */
export function formatCardCount(
  locale: Locale,
  dict: Dictionary,
  count: number,
): string {
  const template = count === 1 ? dict.play.cardCountOne : dict.play.cardCountOther;
  return fillTemplate(locale, template, { n: count });
}

/** The exact score-corner text, e.g. "Spiciness: 7" / «تندی: ۷» (FR-4.3/17.6). */
export function formatScoreCorner(
  locale: Locale,
  dict: Dictionary,
  scoreNoun: string,
  score: number,
): string {
  return fillTemplate(locale, dict.card.scoreCorner, { noun: scoreNoun, n: score });
}

/**
 * "tomorrow", "in 4 days" — a day count ahead in the locale's own words and
 * digits, capitalized where the script has capitals (it opens a line).
 */
export function formatInDays(locale: Locale, days: number): string {
  const tag = locale === 'sr' ? 'sr-Latn' : numberTag(locale);
  const text = new Intl.RelativeTimeFormat(tag, { numeric: 'auto' }).format(days, 'day');
  return text.charAt(0).toLocaleUpperCase(intlLocale(locale)) + text.slice(1);
}
