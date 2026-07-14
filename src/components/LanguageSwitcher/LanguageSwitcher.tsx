'use client';

/**
 * LanguageSwitcher — rendering only (logic in LanguageSwitcher.logic.ts).
 * Compact <details> popover listing native locale names (FR-17.3), now all
 * seven (FR-21.8): English · Español · فارسی · Português · हिन्दी ·
 * العربية · Srpski. Grayscale, current locale bolded with a ✓. Lives at
 * the header/playbar end corner. Each item carries its own lang+dir so
 * Latin / Persian / Arabic / Devanagari all render and align natively in
 * the system stacks; at seven entries the menu scrolls behind mask fades
 * instead of outgrowing a 390px header (designer chrome note §4).
 */
import Link from 'next/link';
import { getLocaleInfo } from '@/i18n/config';
import { useLanguageSwitcherLogic } from './LanguageSwitcher.logic';
import type { LanguageSwitcherProps } from './LanguageSwitcher.types';
import './LanguageSwitcher.styles.css';

export const LanguageSwitcher = ({ locale, label }: LanguageSwitcherProps) => {
  const logic = useLanguageSwitcherLogic(locale);
  const current = getLocaleInfo(locale);

  return (
    <details className="lang-switch" ref={logic.detailsRef}>
      <summary aria-label={`${label}: ${current.label}`}>
        <b>{current.label}</b> <span aria-hidden="true">⌄</span>
      </summary>
      <div className={`lang-menu${logic.menuScrolls ? ' lang-menu--7' : ''}`}>
        {logic.items.map((item) => (
          <Link
            key={item.code}
            href={item.href}
            lang={item.code}
            dir={item.dir}
            aria-current={item.isCurrent ? 'true' : undefined}
            onClick={item.onPick}
          >
            <span>{item.label}</span>
            {item.isCurrent && <span aria-hidden="true">✓</span>}
          </Link>
        ))}
      </div>
    </details>
  );
};
