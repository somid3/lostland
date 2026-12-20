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

export type FilterField =
  | 'genre'
  | 'voices'
  | 'instruments'
  | 'tempo'
  | 'mood'
  | 'length'
  | 'lang'
  | 'text'
  | 'author'
  | 'artist'
  | 'channel'
  | 'platform';

/** The Filters list groups them: how a song sounds, the words it sings,
 *  and the recording itself. */
export type FilterSection = 'sound' | 'words' | 'recording';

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
  section: FilterSection;
  label: string;
  options: FilterOption[];
  /** The chosen values' names, comma-separated ('' when none). */
  summary: string;
}

/** One chosen value, as the search box shows it. */
export interface FilterChip {
  field: FilterField;
  value: string;
  fieldLabel: string;
  label: string;
}

/** A choice whose name matches what is typed, offered as a filter. */
export interface FilterSuggestion extends FilterChip {
  count: number;
}

export interface MusicLogic {
  /** The songs that match, in the chosen order. */
  songs: Song[];
  total: number;
  /** Every filter, in its fixed order. */
  groups: FilterGroup[];
  /** The chosen values, in the order their groups were first used. */
  chips: FilterChip[];
  /** Filters that match the typed words (none under two letters). */
  suggestions: FilterSuggestion[];
  query: MusicQuery;
  /** How many chosen values (and the search) narrow the list. */
  activeCount: number;
  /** The search box's own text (the address follows it). */
  searchText: string;
  setSearch: (text: string) => void;
  toggle: (field: FilterField, value: string) => void;
  /** Add one value and empty the typed words (a suggestion was picked). */
  pick: (field: FilterField, value: string) => void;
  /** Empty one group. */
  clearField: (field: FilterField) => void;
  setSort: (sort: SortKey) => void;
  /** Empty every filter and search for these words alone. */
  searchOnly: (text: string) => void;
  clear: () => void;
}
