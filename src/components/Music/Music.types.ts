/**
 * Music types — the song catalog page: filters kept in the address,
 * counts per choice, and the sorted list.
 */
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
  q: string;
  sort: SortKey;
}

/** One choice of a filter group, with how many songs it would show. */
export interface FilterOption {
  value: string;
  label: string;
  count: number;
  selected: boolean;
  /** Zero songs: shown greyed (small groups) — big groups leave it out. */
  disabled: boolean;
  /** The "Unknown" choice (nothing written says it). */
  unknown: boolean;
}

export interface FilterGroup {
  field: FilterField;
  label: string;
  /** chips: several can be chosen; select: a drop-down, one at a time. */
  kind: 'chips' | 'select';
  options: FilterOption[];
}

export interface MusicLogic {
  /** The songs that match, in the chosen order. */
  songs: Song[];
  total: number;
  groups: FilterGroup[];
  query: MusicQuery;
  /** How many groups (and the search) narrow the list. */
  activeCount: number;
  /** The search box's own text (the address follows it). */
  searchText: string;
  setSearch: (text: string) => void;
  toggle: (field: FilterField, value: string) => void;
  choose: (field: FilterField, value: string) => void;
  setSort: (sort: SortKey) => void;
  clear: () => void;
  /** The narrow-screen filter panel. */
  panelOpen: boolean;
  togglePanel: () => void;
}
