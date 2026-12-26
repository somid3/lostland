'use client';

/**
 * LanguageSwitcher — rendering only (logic in LanguageSwitcher.logic.ts).
 * The site's languages in the shared dropdown (components/LanguageMenu),
 * which Daily's "Read in" uses too: every site language by its own name
 * (FR-17.3), each a link to the current page in that language. It lives at
 * the header/playbar end corner.
 */
import { getLocaleInfo } from '@/i18n/config';
import { LanguageMenu } from '@/components/LanguageMenu';
import { useLanguageSwitcherLogic } from './LanguageSwitcher.logic';
import { useRecentMenu } from './LanguageSwitcher.recent';
import type { LanguageSwitcherProps } from './LanguageSwitcher.types';

export const LanguageSwitcher = ({ locale, label, recentLabel, allLabel, removeLabel }: LanguageSwitcherProps) => {
  const logic = useLanguageSwitcherLogic(locale);
  const menu = useRecentMenu(logic.items);
  const current = getLocaleInfo(locale);

  return (
    <LanguageMenu
      summary={
        <>
          <b>{current.label}</b> <span aria-hidden="true">⌄</span>
        </>
      }
      summaryLabel={`${label}: ${current.label}`}
      recent={menu.recent}
      rest={menu.rest}
      recentLabel={recentLabel}
      allLabel={allLabel}
      removeLabel={removeLabel}
    />
  );
};
