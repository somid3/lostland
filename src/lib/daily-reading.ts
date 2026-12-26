/**
 * The language Daily's texts are read in — chosen apart from the site's
 * language, in this order:
 *  1. the visitor's own choice from the "Read in" menu, kept on this device
 *     (localStorage) for later visits;
 *  2. else the language of the country they first came from, when Daily has
 *     it and the site itself does not (Czech, Dutch, Thai …): the site could
 *     only greet them in another language, Daily need not;
 *  3. else the site's language (the interface's), when Daily has it. Where
 *     the site has the country's language, this is the country's language,
 *     or the one the browser chose among those the country reads;
 *  4. else English.
 * A visitor who has picked a site language in the language menu has said
 * what they read, so for them 3 comes before 2.
 *
 * The country is the one of the first visit, kept by src/proxy.ts in a
 * cookie that it renews, so a trip abroad doesn't change the language. Of
 * the reading language itself, only the visitor's own choice is saved.
 */
import { DAILY_LANGUAGES } from '@/data/daily-languages';
import { GEO_LANG_COOKIE, LOCALE_COOKIE, isLocale } from '@/i18n/config';
import { readCookie } from '@/lib/cookies';
import { forgetLanguage, recentLanguages, rememberLanguage } from '@/lib/recent-languages';

export const READ_LANG_KEY = 'lostland:daily-lang';

/** Tags that name a Daily language under another code (lowercase). */
const ALIASES: Record<string, string> = {
  prs: 'fa', // Dari, the Persian of Afghanistan
  no: 'nb', // Norwegian: Daily's texts are in Bokmål
  nn: 'nb',
  zh: 'zh-hans', // Chinese in simplified characters (never for the tags below)
};
/** Chinese in traditional characters: its readers are not sent to the simplified texts. */
const TRADITIONAL = /^zh-(hant|tw|hk|mo)(-|$)/;

/**
 * The Daily language a BCP 47 tag ("pt-br", "ar", "zh-hans") is read in, if
 * Daily has it: the tag itself, else its language alone ("pt"), each also
 * under another name it goes by. Tags are matched without regard to case.
 */
export function dailyCodeFor(tag: string | null | undefined): string | null {
  if (!tag) return null;
  const t = tag.trim().toLowerCase();
  const base = t.split('-')[0];
  for (const c of [t, ALIASES[t], base, TRADITIONAL.test(t) ? undefined : ALIASES[base]]) {
    const hit = c && DAILY_LANGUAGES.find((l) => l.code.toLowerCase() === c);
    if (hit) return hit.code;
  }
  return null;
}

/** The reading language before anything on the device is known (server render, first paint). */
export const defaultReadingLanguage = (locale: string): string => dailyCodeFor(locale) ?? 'en';

/** The site language a Daily language is also offered as, if any ("pt" → pt; "cs" → none). */
const siteLocaleFor = (code: string): string | null => {
  const base = code.split('-')[0].toLowerCase();
  return isLocale(base) ? base : null;
};

/**
 * The reading language when the visitor has not chosen one in "Read in":
 * `country` is the main language of the country of their first visit (a BCP
 * 47 tag), `picked` whether they have picked a site language in the menu.
 */
export function readingLanguageFor(locale: string, country: string | null, picked: boolean): string {
  const site = dailyCodeFor(locale);
  // where the site has the country's language, the site's own choice already stands for it
  const home = country && !siteLocaleFor(country) ? dailyCodeFor(country) : null;
  return (picked ? site ?? home : home ?? site) ?? 'en';
}

/** The reading language on this device (browser only). */
export function readingLanguage(locale: string): string {
  try {
    const saved = dailyCodeFor(window.localStorage.getItem(READ_LANG_KEY));
    if (saved) return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return readingLanguageFor(locale, readCookie(GEO_LANG_COOKIE), isLocale(readCookie(LOCALE_COOKIE)));
}

/** Keeps the visitor's own choice for later visits, and in their list of languages used. */
export function saveReadingLanguage(code: string): void {
  try {
    window.localStorage.setItem(READ_LANG_KEY, code);
  } catch {
    /* not remembered — still applies for this visit */
  }
  rememberLanguage('reading', code, siteLocaleFor(code));
}

/**
 * Forgets a reading language at the visitor's request: it leaves their list
 * of languages used and, if it is the saved choice, that goes too, so Daily
 * reads in the language it would start a new visitor in.
 */
export function forgetReadingLanguage(code: string): void {
  try {
    if (dailyCodeFor(window.localStorage.getItem(READ_LANG_KEY)) === code) window.localStorage.removeItem(READ_LANG_KEY);
  } catch {
    /* storage blocked: nothing was saved */
  }
  forgetLanguage('reading', code);
}

/**
 * A choice saved before the list of languages used existed starts that list
 * (only the visitor's own choice is ever saved, so it counts as a pick).
 */
export function startRecentReadingLanguages(): void {
  if (recentLanguages('reading').length) return;
  let saved: string | null = null;
  try {
    saved = dailyCodeFor(window.localStorage.getItem(READ_LANG_KEY));
  } catch {
    return;
  }
  if (saved) rememberLanguage('reading', saved);
}

/** A month's file of Daily texts in a language. */
export function dailyFileUrl(lang: string, month: number | null): string {
  const file = month === null ? 'ayyam-i-ha' : `month-${String(month).padStart(2, '0')}`;
  return `/data/daily/${lang}/${file}.json`;
}
