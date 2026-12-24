'use client';

/**
 * LanguageSwitcher — rendering only (logic in LanguageSwitcher.logic.ts).
 * Compact <details> popover listing every site language by its own name
 * (FR-17.3). Grayscale, current locale bolded with a ✓. Lives at the
 * header/playbar end corner. Each item carries its own lang+dir so every
 * script (Latin, Arabic, Devanagari, Chinese…) renders and aligns natively in
 * the system stacks. The list is capped at about seven and a half rows:
 * a longer one scrolls, with a "more" bar under it that says so.
 */
import Link from 'next/link';
import { getLocaleInfo } from '@/i18n/config';
import { useLanguageSwitcherLogic } from './LanguageSwitcher.logic';
import type { LanguageMenuItem } from './LanguageSwitcher.logic';
import { useRecentMenu } from './LanguageSwitcher.recent';
import type { LanguageSwitcherProps } from './LanguageSwitcher.types';
import './LanguageSwitcher.styles.css';

const Item = ({ item }: { item: LanguageMenuItem }) => (
  <Link href={item.href} lang={item.code} dir={item.dir} aria-current={item.isCurrent ? 'true' : undefined} onClick={item.onPick}>
    <span>{item.label}</span>
    {item.isCurrent && <span aria-hidden="true">✓</span>}
  </Link>
);

/**
 * Languages the visitor has picked before come first, most recent first,
 * then a thin rule and the rest in their usual order; each part is a
 * labelled group for screen readers. On a first visit: the plain list.
 */
export const LanguageSwitcher = ({ locale, label, recentLabel, allLabel }: LanguageSwitcherProps) => {
  const logic = useLanguageSwitcherLogic(locale);
  const menu = useRecentMenu(logic.items);
  const current = getLocaleInfo(locale);

  return (
    <details className="lang-switch" ref={logic.detailsRef}>
      <summary aria-label={`${label}: ${current.label}`}>
        <b>{current.label}</b> <span aria-hidden="true">⌄</span>
      </summary>
      <div className={`lang-menu${logic.overflows ? ' lang-menu--scroll' : ''}`}>
        <div className="lang-list" ref={logic.listRef} onScroll={logic.onMeasure}>
          {menu.recent.length ? (
            <>
              <div role="group" aria-label={recentLabel}>
                {menu.recent.map((item) => (
                  <Item key={item.code} item={item} />
                ))}
              </div>
              <hr className="lang-divider" />
              <div role="group" aria-label={allLabel}>
                {menu.rest.map((item) => (
                  <Item key={item.code} item={item} />
                ))}
              </div>
            </>
          ) : (
            menu.rest.map((item) => <Item key={item.code} item={item} />)
          )}
        </div>
        {/* for the eye and the pointer only: the keyboard and screen readers
            reach every language through the links themselves */}
        {logic.overflows && (
          <button type="button" className="lang-more" aria-hidden="true" tabIndex={-1} disabled={logic.atEnd} onClick={logic.onMore}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
    </details>
  );
};
