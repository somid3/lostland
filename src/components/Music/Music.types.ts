/**
 * Music types — the song catalog page: filters kept in the address,
 * counts per choice, and the sorted list.
 */
import type { RefObject } from 'react';
import type { Locale } from '@/i18n/config';
import type { Song } from '@/data/music';

export interface MusicProps {
  locale: Locale;
}

/** The filter groups, in the order the panel shows them. Each is also the
 *  name of its parameter in the address (?genre=folk,pop&lang=es). */
export type FilterField = 'genre' | 'voices' | 'instruments' | 'tempo' | 'mood' | 'length' | 'lang' | 'text';

export type SortKey = 'popular' | 'title' | 'length';

/** Everything the address holds: the chosen values of each group (any of
 *  them matches; groups combine), the search words, and the order. */
export interface MusicQuery {
  filters: Record<FilterField, string[]>;
  /** The groups that have a value, in the order they were first given one. */
  order: FilterField[];
  q: string;
  sort: SortKey;
}

/** One choice of a filter group, with how many songs it would show. */
export interface FilterOption {
  value: string;
  label: string;
  count: number;
  selected: boolean;
  /** Zero songs: shown greyed (short lists) — long lists leave it out. */
  disabled: boolean;
  /** The "Unknown" choice (nothing written says it). */
  unknown: boolean;
}

export interface FilterGroup {
  field: FilterField;
  label: string;
  options: FilterOption[];
  /** The chosen values' names, comma-separated ('' when none). */
  summary: string;
}

export interface MusicLogic {
  /** The songs that match, in the chosen order. */
  songs: Song[];
  total: number;
  /** In display order: groups with a value first. */
  groups: FilterGroup[];
  /** The row of filters (its reordering is animated). */
  rowRef: RefObject<HTMLDivElement | null>;
  query: MusicQuery;
  /** How many groups (and the search) narrow the list. */
  activeCount: number;
  /** The search box's own text (the address follows it). */
  searchText: string;
  setSearch: (text: string) => void;
  toggle: (field: FilterField, value: string) => void;
  /** Empty one group. */
  clearField: (field: FilterField) => void;
  /** While a drop-down is open the row keeps its order (so the list being
   *  ticked does not jump away); it moves when the drop-down closes. */
  holdRow: (open: boolean) => void;
  setSort: (sort: SortKey) => void;
  clear: () => void;
}
