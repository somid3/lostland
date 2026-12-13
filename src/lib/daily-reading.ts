/**
 * The language Daily's texts are read in — chosen apart from the site's
 * language, in this order:
 *  1. the visitor's own choice from the "Read in" menu, kept on this device
 *     (localStorage) for later visits;
 *  2. else their country's main language (the `lostland-geo-lang` cookie,
 *     set from the visitor's IP by src/proxy.ts), when Daily has it;
 *  3. else the site's language, when Daily has it;
 *  4. else English.
 * Only the visitor's own choice is ever saved.
 */
import { DAILY_LANGUAGES } from '@/data/daily-languages';
import { isLocale } from '@/i18n/config';
import { recentLanguages, rememberLanguage } from '@/lib/recent-languages';

export const READ_LANG_KEY = 'lostland:daily-lang';
export const GEO_COOKIE = 'lostland-geo-lang';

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

function cookie(name: string): string | null {
  const hit = document.cookie.split(/;\s*/).find((c) => c.startsWith(`${name}=`));
  if (!hit) return null;
  try {
    return decodeURIComponent(hit.slice(name.length + 1));
  } catch {
    return null;
  }
}

/** The reading language on this device (browser only). */
export function readingLanguage(locale: string): string {
  try {
    const saved = dailyCodeFor(window.localStorage.getItem(READ_LANG_KEY));
    if (saved) return saved;
  } catch {
    /* storage blocked: fall through */
  }
  return dailyCodeFor(cookie(GEO_COOKIE)) ?? defaultReadingLanguage(locale);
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

/** The site language a Daily language is also offered as, if any ("pt" → pt; "cs" → none). */
const siteLocaleFor = (code: string): string | null => {
  const base = code.split('-')[0].toLowerCase();
  return isLocale(base) ? base : null;
};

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
