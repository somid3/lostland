'use client';

/**
 * LanguageSwitcher — the languages this visitor has picked before, shown
 * first (lib/recent-languages.ts). Kept apart from LanguageSwitcher.logic.ts:
 * it takes that hook's finished items and only parts and re-orders them,
 * adding "remember this pick" to each item's own handler, and "forget this
 * language" to the ones picked before.
 *
 * Forgetting a language takes it out of this list and, if it is the one the
 * proxy sends bare URLs to (the ff-locale cookie), removes that cookie too:
 * the visitor is back to the language of their first country, like someone
 * who never picked. The page they are on stays as it is.
 */
import { useEffect, useMemo } from 'react';
import { LOCALE_COOKIE, isLocale } from '@/i18n/config';
import { clearCookie, readCookie } from '@/lib/cookies';
import { dailyCodeFor } from '@/lib/daily-reading';
import { forgetLanguage, recentLanguages, rememberLanguage, splitByRecent, useRecentLanguages } from '@/lib/recent-languages';
import type { LanguageMenuItem } from './LanguageSwitcher.logic';

export interface RecentMenu {
  /** Languages picked before, most recent first (empty on a first visit). */
  recent: LanguageMenuItem[];
  /** The others, in the registry's order. */
  rest: LanguageMenuItem[];
}

function forget(code: string): void {
  // the cookie first: while it names this language, the list would take it back
  if (readCookie(LOCALE_COOKIE) === code) clearCookie(LOCALE_COOKIE);
  forgetLanguage('ui', code);
}

export function useRecentMenu(items: LanguageMenuItem[]): RecentMenu {
  const used = useRecentLanguages('ui');
  // a pick saved before this list existed is a saved language too: it joins
  // the list, so it shows with the others and can be removed
  useEffect(() => {
    const picked = readCookie(LOCALE_COOKIE);
    if (isLocale(picked) && !recentLanguages('ui').includes(picked)) rememberLanguage('ui', picked);
  }, []);
  return useMemo(() => {
    const remembering = items.map((item) => ({
      ...item,
      onPick: (e?: React.MouseEvent) => {
        // a site language Daily also reads in joins Daily's list too
        rememberLanguage('ui', item.code, dailyCodeFor(item.code));
        item.onPick(e);
      },
    }));
    const { recent, rest } = splitByRecent(remembering, (item) => item.code, used);
    return { recent: recent.map((item) => ({ ...item, onForget: () => forget(item.code) })), rest };
  }, [items, used]);
}
