/**
 * The interface text for one language.
 *
 * Synchronous on purpose, so client components can localize without async
 * plumbing. But this file imports only English: a browser should not
 * download every language to show one. The others arrive in two ways:
 *   - on the server, src/i18n/server-dictionary.ts registers all of them;
 *   - in the browser (and while client components are pre-rendered), the
 *     layout hands the page's own language to <DictionaryProvider>, which
 *     registers it before anything under it renders.
 * A language that was never registered falls back to English: a render
 * must never crash or show a raw key (FR-17.4).
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { en } from '@/i18n/dictionaries/en';

const DICTIONARIES: Partial<Record<Locale, Dictionary>> = { en };

/** Make a language's text available to getDictionary. */
export function registerDictionary(locale: Locale, dictionary: Dictionary): void {
  DICTIONARIES[locale] = dictionary;
}

/** UI strings for a locale; unknown input degrades to English. */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? en;
}
