'use client';

/**
 * LanguageSwitcher — the languages this visitor has picked before, shown
 * first (lib/recent-languages.ts). Kept apart from LanguageSwitcher.logic.ts:
 * it takes that hook's finished items and only parts and re-orders them,
 * adding "remember this pick" to each item's own handler.
 */
import { useMemo } from 'react';
import { dailyCodeFor } from '@/lib/daily-reading';
import { rememberLanguage, splitByRecent, useRecentLanguages } from '@/lib/recent-languages';
import type { LanguageMenuItem } from './LanguageSwitcher.logic';

export interface RecentMenu {
  /** Languages picked before, most recent first (empty on a first visit). */
  recent: LanguageMenuItem[];
  /** The others, in the registry's order. */
  rest: LanguageMenuItem[];
}

export function useRecentMenu(items: LanguageMenuItem[]): RecentMenu {
  const used = useRecentLanguages('ui');
  return useMemo(() => {
    const remembering = items.map((item) => ({
      ...item,
      onPick: (e?: React.MouseEvent) => {
        // a site language Daily also reads in joins Daily's list too
        rememberLanguage('ui', item.code, dailyCodeFor(item.code));
        item.onPick(e);
      },
    }));
    return splitByRecent(remembering, (item) => item.code, used);
  }, [items, used]);
}
