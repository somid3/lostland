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
 * The tag to hand to Intl for dates and relative times. The Serbian site is
 * written in Latin script, but plain "sr" makes Intl answer in Cyrillic.
 */
export function intlLocale(locale: Locale): string {
  return locale === 'sr' ? 'sr-Latn' : locale;
}

/** Intl instances are cheap to cache per locale (called in tight loops). */
const numberFormats: Partial<Record<Locale, Intl.NumberFormat>> = {};

/** Locale-conventional digits: en/es/pt/hi/sr → "16", fa → "۱۶", ar → "١٦". */
export function formatNumber(locale: Locale, value: number): string {
  const nf = (numberFormats[locale] ??= new Intl.NumberFormat(
    // fa-IR uses Extended Arabic-Indic (Persian) digits; ar is pinned to the
    // Eastern-Arabic ("arab") numbering system explicitly so FR-21.4 holds on
    // every ICU build. hi keeps Intl's default (Western digits — the
    // localization plan's documented choice); en/es/pt/sr group nothing
    // below 1000, and grouping is disabled anyway for our 1–317 range.
    locale === 'fa' ? 'fa-IR' : locale === 'ar' ? 'ar-u-nu-arab' : locale,
    { useGrouping: false },
  ));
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
