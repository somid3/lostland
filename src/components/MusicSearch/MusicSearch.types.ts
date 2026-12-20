/**
 * MusicSearch types — the Music page's one box: typed words, the chosen
 * filters as chips, and the Filters list that holds every filter and each
 * one's choices.
 */
import type { ChangeEvent, KeyboardEvent, PointerEvent, RefObject } from 'react';
import type { FilterField, FilterGroup, FilterOption, FilterSection, MusicLogic } from '@/components/Music/Music.types';
import type { Locale } from '@/i18n/config';

export interface MusicSearchProps {
  locale: Locale;
  /** The page's own logic: the box only shows and changes it. */
  music: MusicLogic;
}

/** One choice offered under the empty box to try. */
export interface TryChoice {
  field: FilterField;
  value: string;
  label: string;
  fieldLabel: string;
}

/** The filters of one section of the list. */
export interface FilterSectionView {
  section: FilterSection;
  groups: FilterGroup[];
}

export interface MusicSearchLogic {
  wrapRef: RefObject<HTMLDivElement | null>;
  inputRef: RefObject<HTMLInputElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  panelRef: RefObject<HTMLDivElement | null>;
  /** ids tying the input, the suggestions and the Filters list together */
  panelId: string;
  listId: string;
  optionId: (index: number) => string;

  /** The box is in use (drawn with its dark outline). */
  engaged: boolean;
  /** The Filters list is open. */
  open: boolean;
  /** Narrow screens show one level at a time: true once a filter is opened. */
  drilled: boolean;
  /** Narrow screens: the first level was come back to (it slides in). */
  returned: boolean;
  sections: FilterSectionView[];
  /** The filter whose choices are shown. */
  active: FilterGroup;
  /** Language only: the visitor's own languages, shown first above a line. */
  pinned: FilterOption[];
  /** Its (other) choices, narrowed by the words typed above a long list. */
  options: FilterOption[];
  /** Long lists get a field to narrow them. */
  canNarrow: boolean;
  narrow: string;
  setNarrow: (e: ChangeEvent<HTMLInputElement>) => void;

  /** The typed words' matching filters are shown. */
  suggesting: boolean;
  /** The highlighted suggestion (-1: none, so Enter adds nothing). */
  highlighted: number;

  focusInput: () => void;
  onInputChange: (e: ChangeEvent<HTMLInputElement>) => void;
  onInputKey: (e: KeyboardEvent<HTMLInputElement>) => void;
  onInputFocus: () => void;
  onBoxPointerDown: (e: PointerEvent<HTMLDivElement>) => void;
  togglePanel: () => void;
  closePanel: () => void;
  /** Pointing at a filter with a mouse, or focusing it, shows its choices. */
  showField: (field: FilterField) => void;
  onFieldPointer: (e: PointerEvent<HTMLButtonElement>, field: FilterField) => void;
  /** Pressing one opens it (the second level on narrow screens). */
  openField: (field: FilterField) => void;
  back: () => void;
  onPanelKey: (e: KeyboardEvent<HTMLDivElement>) => void;
  pickSuggestion: (index: number) => void;
  setHighlighted: (index: number) => void;
  /** Remove a chip (it shrinks away first). */
  removeChip: (field: FilterField, value: string) => void;
  /** Tick or untick a choice; `row` is where a new chip flies from. */
  tickOption: (row: HTMLElement | null, field: FilterField, value: string, adding: boolean) => void;
  /** Choices to try, shown under the box while nothing is chosen or typed. */
  tries: TryChoice[];
}
