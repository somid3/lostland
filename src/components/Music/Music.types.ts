/**
 * Music types — the song catalog page: filters kept in the address,
 * counts per choice, and the sorted list, fetched a page at a time from
 * /api/music (MusicAnswer).
 */
import type { RefCallback } from 'react';
import type { Locale } from '@/i18n/config';
import type { CardSong } from '@/data/music/types';

/** One of the most popular songs, for the songbirds (made on the server). */
export interface TopSong {
  id: string;
  title: string;
  artist: string;
  popularity: number;
}

export interface MusicProps {
  locale: Locale;
  /** How many songs the catalog holds (made on the server, for the first paint). */
  total: number;
  /** The 300 most popular songs, which the songbirds pick from (made on the server). */
  top: TopSong[];
}

/** The filter groups, in the order the panel shows them. Each is also the
 *  name of its parameter in the address (?kind=sung_prayer&lang=es). Only
 *  groups that every song can have a value for are offered. */

export type FilterField = 'kind' | 'length' | 'lang' | 'text' | 'author' | 'artist' | 'channel' | 'platform';

/** The Filters list groups them: what the song is and how long, the words
 *  it sings, and the recording itself. */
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

/** One group as /api/music sends it. */
export interface AnswerGroup {
  field: FilterField;
  options: FilterOption[];
  /** Choices left out of a long list (they are found by typing). */
  more: number;
}

/** One answer of /api/music: a page of the matching songs, and every
 *  group's choices counted for the query. */
export interface MusicAnswer {
  songs: CardSong[];
  /** Where this page starts among the matching songs. */
  offset: number;
  /** How many songs match. */
  matched: number;
  /** How many songs the catalog holds. */
  total: number;
  groups: AnswerGroup[];
  /** Choices whose name holds the typed words (`q`), offered as filters. */
  suggestions: FilterSuggestion[];
}

export interface FilterGroup {
  field: FilterField;
  section: FilterSection;
  label: string;
  options: FilterOption[];
  /** Choices left out of a long list (they are found by typing). */
  more: number;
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
  /** The matching songs loaded so far, in the chosen order. */
  songs: CardSong[];
  /** How many songs match (more may be loaded on scrolling). */
  matched: number;
  total: number;
  /** An answer for the address as it is now has arrived. */
  ready: boolean;
  /** A request is on its way (the list shown may be the last query's). */
  loading: boolean;
  /** The request failed (offline, or the server did not answer). */
  failed: boolean;
  /** More matching songs than are loaded. */
  hasMore: boolean;
  /** Put on the element after the list: when it comes near, more load. */
  moreRef: RefCallback<HTMLElement>;
  /** Try the last request again. */
  retry: () => void;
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
  /** Empty every filter and search for these words alone (with one song,
   *  by its id, asked for first and marked when it arrives). */
  searchOnly: (text: string, song?: string) => void;
  clear: () => void;
}
