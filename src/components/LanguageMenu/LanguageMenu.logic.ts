'use client';

/**
 * LanguageMenu logic — the popover's own manners, the same for every
 * language list: it closes on a pick, on a press outside it and on Escape,
 * and its list has a height cap; when it holds more languages than fit,
 * `overflows` turns on the "more" bar under it.
 *
 * The hook returns the entries with their handlers already bound, so the
 * TSX is a pure map with no inline arrows.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { LanguageMenuEntry } from './LanguageMenu.types';

export interface LanguageMenuLogic {
  /** The languages picked before and the rest, each closing the menu when picked. */
  recent: LanguageMenuEntry[];
  rest: LanguageMenuEntry[];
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
  /** <details> ref — closed on a pick, an outside press or Escape. */
  detailsRef: React.RefObject<HTMLDetailsElement | null>;
}

export function useLanguageMenuLogic(recent: LanguageMenuEntry[], rest: LanguageMenuEntry[]): LanguageMenuLogic {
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
  // a language forgotten or picked moves between the two parts: measure again
  useEffect(onMeasure, [onMeasure, recent.length, rest.length]);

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

  /** A pick closes the menu; of the other mouse buttons only the middle one picks (it opens a link in a new tab). */
  const closing = useCallback(
    (entry: LanguageMenuEntry): LanguageMenuEntry => ({
      ...entry,
      onPick: (e?: React.MouseEvent) => {
        if (e?.type === 'auxclick' && e.button !== 1) return;
        entry.onPick(e);
        if (detailsRef.current) detailsRef.current.open = false;
      },
    }),
    [],
  );

  return {
    recent: useMemo(() => recent.map(closing), [recent, closing]),
    rest: useMemo(() => rest.map(closing), [rest, closing]),
    overflows,
    atEnd,
    listRef,
    onMeasure,
    onMore,
    detailsRef,
  };
}
