'use client';

/**
 * LanguageSwitcher logic — same-page locale hrefs + persistence + popover
 * hygiene (FR-17.2/17.3), for every site language (FR-21.8).
 *
 * Switching stays on the CURRENT page (same deck) by swapping only the
 * locale segment of the path, and never resets play state — the session
 * lives in sessionStorage under locale-invariant cardIds (FR-14.5).
 *
 * v2: the hook returns fully-derived menu ITEMS (href, lang, dir, current
 * flag, pre-bound pick handler) so the TSX is a pure map with no inline
 * arrows (cleaner R-2). The list has a height cap; when it holds more
 * languages than fit, `overflows` turns on the "more" bar under it.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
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
  /** Persist cookie + close popover; pre-bound per item (R-2). Keeps
   *  the page's query string (the flag form's subject, Music's filters). */
  onPick: (e?: React.MouseEvent) => void;
}

export interface LanguageSwitcherLogic {
  /** All locales in display order, ready to render. */
  items: LanguageMenuItem[];
  /** True when the list is taller than its height cap, so it scrolls. */
  overflows: boolean;
  /** True once the list is scrolled to its last language. */
  atEnd: boolean;
  /** The scrolling list of languages. */
  listRef: React.RefObject<HTMLDivElement | null>;
  /** Re-measure the list (on scroll, and when the menu opens). */
  onMeasure: () => void;
  /** The "more" bar: scroll down by most of one screenful of the list. */
  onMore: () => void;
  /** <details> ref — closed on outside click / Escape. */
  detailsRef: React.RefObject<HTMLDetailsElement | null>;
}

export function useLanguageSwitcherLogic(currentLocale: Locale): LanguageSwitcherLogic {
  const pathname = usePathname() ?? '/';
  const router = useRouter();
  const detailsRef = useRef<HTMLDetailsElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const [overflows, setOverflows] = useState(false);
  const [atEnd, setAtEnd] = useState(false);

  const onMeasure = useCallback(() => {
    const list = listRef.current;
    if (!list || !list.clientHeight) return;
    setOverflows(list.scrollHeight > list.clientHeight + 1);
    setAtEnd(list.scrollTop + list.clientHeight >= list.scrollHeight - 2);
  }, []);

  const onMore = useCallback(() => {
    const list = listRef.current;
    if (!list) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    // one row short of a full screenful, so the last row seen stays in view
    list.scrollBy({ top: list.clientHeight - 34, behavior: calm ? 'auto' : 'smooth' });
  }, []);

  // the list can only be measured while the menu is open
  useEffect(() => {
    const details = detailsRef.current;
    if (!details) return;
    details.addEventListener('toggle', onMeasure);
    window.addEventListener('resize', onMeasure);
    return () => {
      details.removeEventListener('toggle', onMeasure);
      window.removeEventListener('resize', onMeasure);
    };
  }, [onMeasure]);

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
   * Save the pick + close the popover before navigation (FR-17.2). This is
   * the only place a language is saved: opening a page in another language
   * never changes it. The proxy sends bare "/" here on later visits.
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
    if (detailsRef.current) detailsRef.current.open = false;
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

  // Close the popover on outside pointerdown or Escape (popover etiquette).
  useEffect(() => {
    const onPointerDown = (event: PointerEvent) => {
      const details = detailsRef.current;
      if (details?.open && !details.contains(event.target as Node)) {
        details.open = false;
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && detailsRef.current?.open) {
        detailsRef.current.open = false;
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, []);

  return {
    items,
    overflows,
    atEnd,
    listRef,
    onMeasure,
    onMore,
    detailsRef,
  };
}
