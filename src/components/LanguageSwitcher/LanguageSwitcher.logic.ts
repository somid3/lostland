'use client';

/**
 * LanguageSwitcher logic — same-page locale hrefs + persistence (FR-17.2/
 * 17.3), for every site language (FR-21.8).
 *
 * Switching stays on the CURRENT page (same deck) by swapping only the
 * locale segment of the path, and never resets play state — the session
 * lives in sessionStorage under locale-invariant cardIds (FR-14.5).
 *
 * The hook returns fully-derived menu ITEMS (href, lang, dir, current flag,
 * pre-bound pick handler). The popover itself (open and close, the height
 * cap, the × of a saved language) is LanguageMenu's, shared with Daily's
 * "Read in".
 */
import { useCallback, useMemo } from 'react';
import { usePathname, useRouter } from 'next/navigation';
import {
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_PICK_HEADER,
  LOCALES,
  isLocale,
} from '@/i18n/config';
import type { Locale } from '@/i18n/config';

/** One fully-derived menu entry — the TSX renders it verbatim. */
export interface LanguageMenuItem {
  code: Locale;
  /** Native name (FR-17.3). */
  label: string;
  /** Item-level lang+dir so every script renders/aligns natively (§4). */
  dir: 'ltr' | 'rtl';
  /** Current page's path under this locale (same deck, same screen). */
  href: string;
  isCurrent: boolean;
  /** Persist the cookie; pre-bound per item (R-2). Keeps
   *  the page's query string (the flag form's subject, Music's filters). */
  onPick: (e?: React.MouseEvent) => void;
  /** Only on a language picked before: forget it (LanguageSwitcher.recent.ts). */
  onForget?: () => void;
}

export interface LanguageSwitcherLogic {
  /** All locales in display order, ready to render. */
  items: LanguageMenuItem[];
}

export function useLanguageSwitcherLogic(currentLocale: Locale): LanguageSwitcherLogic {
  const pathname = usePathname() ?? '/';
  const router = useRouter();

  /** Current page's path with only the locale segment swapped. */
  const hrefFor = useCallback(
    (code: Locale) => {
      const segments = pathname.split('/');
      // Path is always /<locale>/… here; replace the locale segment only.
      if (isLocale(segments[1])) segments[1] = code;
      else segments.splice(1, 0, code); // defensive: un-prefixed path
      return segments.join('/') || `/${code}`;
    },
    [pathname],
  );

  /**
   * Save the pick before navigation (FR-17.2). This is
   * the only place a language is saved: opening a page in another language
   * never changes it. From then on the proxy sends every page the visitor
   * opens to this language; it lets this link through because the cookie is
   * written before the page is asked for.
   */
  const onPick = useCallback((code: Locale, href: string, e?: React.MouseEvent) => {
    document.cookie = `${LOCALE_COOKIE}=${code};path=/;max-age=${LOCALE_COOKIE_MAX_AGE};samesite=lax`;
    // Safari keeps a cookie written by a script for 7 days at most. This
    // quiet request lets the proxy write the same pick from the server,
    // where it lasts the full year.
    fetch(href, {
      method: 'HEAD',
      headers: { [LOCALE_PICK_HEADER]: '1' },
      cache: 'no-store',
      keepalive: true,
    }).catch(() => {});
    // the same page in the other language, with its query string (read
    // now: Music rewrites it as filters change). A modified click (new
    // tab) is left to the browser.
    const search = window.location.search;
    if (search && e && !e.defaultPrevented && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      router.push(`${href}${search}`);
    }
  }, [router]);

  // Derive the full menu once per path/locale change; handlers pre-bound.
  const items = useMemo<LanguageMenuItem[]>(
    () =>
      LOCALES.map((info) => {
        const href = hrefFor(info.code);
        return {
          code: info.code,
          label: info.label,
          dir: info.dir,
          href,
          isCurrent: info.code === currentLocale,
          onPick: (e?: React.MouseEvent) => onPick(info.code, href, e), // bound HERE, not in the TSX (R-2)
        };
      }),
    [currentLocale, hrefFor, onPick],
  );

  return { items };
}
