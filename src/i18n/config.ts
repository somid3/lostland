/**
 * Feast Cards — locale registry (FR-17.1/17.2, localization-plan.md §2).
 *
 * v2 (FR-21.1) completes the owner's six-language list: pt, hi, ar and sr
 * join en/es/fa. Each was added exactly as this file promised — one entry
 * here, one dictionary file, content files under src/data/i18n/<code>/ —
 * and NOTHING else (the localization plan's "content-only" test).
 *
 * Serbian ships in LATIN script (sr-Latn) per localization-plan-v2 §2 —
 * a documented, reversible decision; Cyrillic is a trivial content swap.
 */

/** Locale codes shipped in v2. `en` is the source language and fallback. */
export const LOCALE_CODES = ['en', 'es', 'fa', 'pt', 'hi', 'ar', 'sr'] as const;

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
];

/** The default / fallback locale (FR-17.2, FR-17.4). */
export const DEFAULT_LOCALE: Locale = 'en';

/** Cookie that remembers the visitor's language across visits (FR-17.2). */
export const LOCALE_COOKIE = 'ff-locale';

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
