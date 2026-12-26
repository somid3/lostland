/**
 * Feast Cards — locale registry (FR-17.1/17.2, localization-plan.md §2).
 *
 * v2 (FR-21.1) completes the owner's six-language list: pt, hi, ar and sr
 * join en/es/fa. Each was added exactly as this file promised — one entry
 * here, one dictionary file, content files under src/data/i18n/<code>/ —
 * and NOTHING else (the localization plan's "content-only" test).
 *
 * December 2026: twenty more languages, the most spoken ones the site did
 * not have yet, listed after the first seven from most speakers to fewest.
 * Their text was machine-translated and awaits review by native readers.
 * Chinese (zh) is in simplified characters.
 *
 * Serbian ships in LATIN script (sr-Latn) per localization-plan-v2 §2 —
 * a documented, reversible decision; Cyrillic is a trivial content swap.
 */

/** The site's languages. `en` is the source language and fallback. */
export const LOCALE_CODES = [
  'en', 'es', 'fa', 'pt', 'hi', 'ar', 'sr',
  'zh', 'fr', 'bn', 'ru', 'ur', 'id', 'de', 'ja', 'mr', 'te', 'tr', 'ta', 'vi', 'fil', 'ko', 'ha', 'sw', 'it', 'pa', 'gu',
] as const;

/** A supported locale code. */
export type Locale = (typeof LOCALE_CODES)[number];

/** Registry entry: code + native name (switcher label) + writing direction. */
export interface LocaleInfo {
  code: Locale;
  /** Native name shown in the language switcher (FR-17.3). */
  label: string;
  /** Writing direction — drives `<html dir>` and all logical CSS (FR-17.7). */
  dir: 'ltr' | 'rtl';
}

/** All locales, in switcher display order (FR-21.8). */
export const LOCALES: LocaleInfo[] = [
  { code: 'en', label: 'English', dir: 'ltr' },
  { code: 'es', label: 'Español', dir: 'ltr' },
  { code: 'fa', label: 'فارسی', dir: 'rtl' },
  { code: 'pt', label: 'Português', dir: 'ltr' },
  { code: 'hi', label: 'हिन्दी', dir: 'ltr' },
  { code: 'ar', label: 'العربية', dir: 'rtl' },
  { code: 'sr', label: 'Srpski', dir: 'ltr' },
  { code: 'zh', label: '中文', dir: 'ltr' },
  { code: 'fr', label: 'Français', dir: 'ltr' },
  { code: 'bn', label: 'বাংলা', dir: 'ltr' },
  { code: 'ru', label: 'Русский', dir: 'ltr' },
  { code: 'ur', label: 'اردو', dir: 'rtl' },
  { code: 'id', label: 'Bahasa Indonesia', dir: 'ltr' },
  { code: 'de', label: 'Deutsch', dir: 'ltr' },
  { code: 'ja', label: '日本語', dir: 'ltr' },
  { code: 'mr', label: 'मराठी', dir: 'ltr' },
  { code: 'te', label: 'తెలుగు', dir: 'ltr' },
  { code: 'tr', label: 'Türkçe', dir: 'ltr' },
  { code: 'ta', label: 'தமிழ்', dir: 'ltr' },
  { code: 'vi', label: 'Tiếng Việt', dir: 'ltr' },
  { code: 'fil', label: 'Filipino', dir: 'ltr' },
  { code: 'ko', label: '한국어', dir: 'ltr' },
  { code: 'ha', label: 'Hausa', dir: 'ltr' },
  { code: 'sw', label: 'Kiswahili', dir: 'ltr' },
  { code: 'it', label: 'Italiano', dir: 'ltr' },
  { code: 'pa', label: 'ਪੰਜਾਬੀ', dir: 'ltr' },
  { code: 'gu', label: 'ગુજરાતી', dir: 'ltr' },
];

/** The default / fallback locale (FR-17.2, FR-17.4). */
export const DEFAULT_LOCALE: Locale = 'en';

/**
 * Cookie holding the language the visitor picked in the language menu
 * (FR-17.2). Only the menu writes it: opening a page in another language
 * never changes it. src/proxy.ts sends bare URLs ("/") to this language
 * and renews the cookie, same value, on each page load.
 */
export const LOCALE_COOKIE = 'ff-locale';

/** Lifetime of the cookies above and below, in seconds: one year. */
export const LOCALE_COOKIE_MAX_AGE = 60 * 60 * 24 * 365;

/**
 * Header on the language menu's own request right after a pick: it asks
 * the proxy to write the picked cookie again from the server, since
 * Safari keeps cookies written by scripts for 7 days at most.
 */
export const LOCALE_PICK_HEADER = 'x-lostland-pick';

/**
 * Cookie holding the main language (lowercase BCP 47, e.g. "de", "sw",
 * "zh-hant") of the country the visitor first came from. Readable by page
 * scripts: Daily reads its texts in it, until the reader picks a language,
 * when the site doesn't have that language and Daily does
 * (src/lib/daily-reading.ts). Its value is set on the first visit and never
 * changed, so a trip abroad doesn't change it; the proxy writes the same
 * value again on each page load, so it doesn't run out.
 */
export const GEO_LANG_COOKIE = 'lostland-geo-lang';

/**
 * Cookie holding that country (ISO 3166-1 code), so the site's language
 * guess stays the same when the visitor travels. Its value is set on the
 * first visit and renewed like the one above; httpOnly.
 */
export const GEO_COUNTRY_COOKIE = 'lostland-geo-country';

/* v3 (FR-30.1): the "Calm the shelf" toggle and its CALM_STORAGE_KEY are
   REMOVED — calm is now the permanent resting default and the OS
   prefers-reduced-motion setting is the only motion switch. */

/** Type guard: is this string one of the supported locale codes? */
export function isLocale(value: string | undefined | null): value is Locale {
  return !!value && (LOCALE_CODES as readonly string[]).includes(value);
}

/** Registry lookup with `en` fallback (never throws — middleware guards). */
export function getLocaleInfo(code: string): LocaleInfo {
  return LOCALES.find((l) => l.code === code) ?? LOCALES[0];
}
