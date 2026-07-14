'use client';

/**
 * CollectionSwitch logic — selection state + the client-side collection
 * filter (v3, FR-32.3).
 *
 * ARCHITECTURE NOTE (documented seam — the v2 CategoryChips pattern): both
 * collections' tiles are SERVER-rendered inside two sibling grids tagged
 * [data-collection="game" | "feast"] (GalleryView). Switching collections
 * is pure navigation chrome, so instead of re-rendering grids on the
 * client, this hook toggles `hidden` on the two static sections and sets
 * `body.collection-feast` (which hides the gameplay chip row via CSS —
 * feast decks carry no gameplay categories, FR-32.6: never a mixed or
 * empty grid). React never re-renders those server nodes on this page, so
 * the attributes are never fought over; client-side navigation back to
 * the gallery re-renders fresh (Game Decks selected) exactly like the
 * chips reset (FR-22.6 precedent). All DOM work stays in this logic file.
 */
import { useCallback, useMemo, useState } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import type { DeckCollection } from '@/lib/types';
import type { CollectionSwitchProps, SegmentView } from './CollectionSwitch.types';

/** Segment order: game first (the default view), then the feasts. */
const SEGMENT_ORDER: readonly DeckCollection[] = ['game', 'feast'];

/**
 * Show exactly one collection's grid; hide the other. Pure DOM routine
 * (client-only, called from the select handler). The chip row visibility
 * is CSS-driven off body.collection-feast (CollectionSwitch.styles.css).
 */
function applyCollection(selected: DeckCollection): void {
  document
    .querySelectorAll<HTMLElement>('.deck-grid[data-collection]')
    .forEach((grid) => {
      grid.hidden = grid.dataset.collection !== selected;
    });
  document.body.classList.toggle('collection-feast', selected === 'feast');
}

export interface CollectionSwitchLogic {
  /** Localized aria-label for the role="group" wrapper. */
  groupAria: string;
  /** The two segments with pre-bound handlers (R-2 convention). */
  segments: SegmentView[];
}

export function useCollectionSwitchLogic(
  props: CollectionSwitchProps,
): CollectionSwitchLogic {
  const dict = getDictionary(props.locale);
  const [selected, setSelected] = useState<DeckCollection>('game');

  /** Select + reveal — one handler factory, pre-bound per segment below. */
  const select = useCallback((key: DeckCollection) => {
    setSelected(key);
    applyCollection(key);
  }, []);

  const segments = useMemo<SegmentView[]>(
    () =>
      SEGMENT_ORDER.map((key) => ({
        key,
        label: key === 'game' ? dict.feast.collectionGame : dict.feast.collectionFeasts,
        selected: key === selected,
        onSelect: () => select(key), // bound HERE, not in the TSX (R-2)
      })),
    [dict, selected, select],
  );

  return { groupAria: dict.feast.chooseAria, segments };
}
