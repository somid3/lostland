'use client';

/**
 * CategoryChips logic — selection state + the client-side filter (FR-22).
 *
 * ARCHITECTURE NOTE (documented seam): the shelf's game tiles are SERVER
 * rendered (v1's praised client/server split, protected). Filtering is
 * pure navigation chrome (FR-22.6), so instead of re-rendering the grid on
 * the client, this hook toggles `hidden` on the server-rendered tiles by
 * their locale-invariant [data-cat] — exactly the designer's canonical
 * `ffApplyFilter` (ff-v2-data.js). React never re-renders those static
 * server nodes on this page, so the attributes are never fought over; a
 * client-side return to the gallery re-renders fresh tiles, which simply
 * resets the filter (FR-22.6 says it need not persist).
 *
 * v3 (FR-30.7/FR-32.3): the quiet check now consults ONLY the OS
 * reduce-motion setting (the calm toggle and its body class are deleted),
 * and the filter is scoped to the GAME grid — the five gameplay chips
 * never touch the feast collection (its section is a sibling grid the
 * CollectionSwitch owns). v3 also fixes tester B-1: chip counts render in
 * locale digits via formatNumber (Eastern-Arabic in ar/fa).
 *
 * Re-lay (FR-22.5): survivors get a fresh `--fi` visible-index and the
 * grid re-runs the `is-filtering` keyframe — opacity/transform only,
 * restaggered over the visible set, skipped under OS reduce-motion.
 *
 * Fold honesty (cleaner R-4 / FR-27.4): the first EAGER_TILE_COUNT visible
 * tiles are promoted to eager loading after each filter, so a filtered
 * shelf paints instantly and never shows a blank tile.
 */
import { useCallback, useMemo, useState } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { formatNumber } from '@/i18n/format';
import { EAGER_TILE_COUNT } from '@/components/GalleryView/GalleryView.logic';
import type { DeckCategory } from '@/lib/types';
import type { CategoryChipsProps, ChipKey, ChipView } from './CategoryChips.types';

/** Chip order (FR-22.1): All + the five curated categories. */
export const CHIP_ORDER: readonly ChipKey[] = [
  'all',
  'Icebreakers',
  'Discussion',
  'Party Games',
  'Knowledge',
  'Reflection',
];

/** OS reduce-motion check — the ONLY motion switch in v3 (FR-30.7). */
function isMotionQuiet(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * The designer's ffApplyFilter, adapted to the app DOM: hide non-matches,
 * restagger survivors, keep the eager/lazy fold honest, re-run the re-lay.
 * Pure DOM routine — called only from the select handlers (client-only).
 * Scoped to the GAME grid (FR-32.3): feast tiles are never touched.
 */
function applyFilter(selected: ChipKey): void {
  const grid = document.querySelector<HTMLElement>(
    '.deck-grid[data-collection="game"]',
  );
  if (!grid) return;

  let shown = 0;
  grid.querySelectorAll<HTMLElement>('.deck-tile[data-cat]').forEach((tile) => {
    const match = selected === 'all' || tile.dataset.cat === selected;
    tile.hidden = !match;
    if (!match) return;
    tile.style.setProperty('--fi', String(shown)); // restagger VISIBLE set
    // Fold honesty (R-4): first EAGER_TILE_COUNT visible posters load eager.
    // the day and night posters (only the one shown is fetched when lazy)
    tile.querySelectorAll<HTMLImageElement>('img.cover-art').forEach((img) => {
      img.loading = shown < EAGER_TILE_COUNT ? 'eager' : 'lazy';
    });
    shown += 1;
  });

  // Smooth re-lay unless the OS asks for reduced motion (FR-22.5/FR-30.7).
  grid.classList.remove('is-filtering');
  if (!isMotionQuiet()) {
    void grid.offsetWidth; // reflow so the keyframe restarts cleanly
    grid.classList.add('is-filtering');
  }
}

export interface CategoryChipsLogic {
  /** Localized aria-label for the <nav> row. */
  navAria: string;
  /** Chips in display order, each with its pre-bound handler (R-2). */
  chips: ChipView[];
}

export function useCategoryChipsLogic(props: CategoryChipsProps): CategoryChipsLogic {
  const { locale, categories } = props;
  const dict = getDictionary(locale);
  const [selected, setSelected] = useState<ChipKey>('all');

  /** Select + filter — one handler factory, pre-bound per chip below. */
  const select = useCallback((key: ChipKey) => {
    setSelected(key);
    applyFilter(key);
  }, []);

  // Counts derive from the same items array the server grid rendered —
  // they can never disagree with the tiles (FR-22.1). Rendered in locale
  // digits (B-1 fix): «الكل ٢٠», not "الكل 20".
  const chips = useMemo<ChipView[]>(
    () =>
      CHIP_ORDER.map((key) => ({
        key,
        label: key === 'all' ? dict.categories.all : dict.categories[key],
        count: formatNumber(
          locale,
          key === 'all'
            ? categories.length
            : categories.filter((c: DeckCategory) => c === key).length,
        ),
        selected: key === selected,
        onSelect: () => select(key), // bound HERE, not in the TSX (R-2)
      })),
    [categories, dict, locale, selected, select],
  );

  return { navAria: dict.gallery.chipsAria, chips };
}
