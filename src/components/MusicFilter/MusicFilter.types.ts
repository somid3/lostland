/**
 * MusicFilter types — one filter of the Music page as a compact drop-down
 * of checkboxes.
 */
import type { RefObject, KeyboardEvent, FocusEvent } from 'react';
import type { FilterGroup } from '@/components/Music/Music.types';
import type { Locale } from '@/i18n/config';

export interface MusicFilterProps {
  group: FilterGroup;
  locale: Locale;
  onToggle: (value: string) => void;
  onClear: () => void;
  /** Told when the drop-down opens or closes (the row holds still meanwhile). */
  onOpenChange: (open: boolean) => void;
}

export interface MusicFilterLogic {
  open: boolean;
  /** ids tying the button, the popup and its heading together */
  buttonId: string;
  popupId: string;
  wrapRef: RefObject<HTMLDivElement | null>;
  buttonRef: RefObject<HTMLButtonElement | null>;
  popupRef: RefObject<HTMLDivElement | null>;
  toggleOpen: () => void;
  /** Close, and give focus back to the button. */
  close: () => void;
  onButtonKey: (e: KeyboardEvent<HTMLButtonElement>) => void;
  onPopupKey: (e: KeyboardEvent<HTMLDivElement>) => void;
  /** Focus leaving the whole filter closes it. */
  onBlur: (e: FocusEvent<HTMLDivElement>) => void;
  /** Button text: the field name, or the chosen names comma-separated. */
  buttonText: string;
  /** Accessible name and tooltip: field name and every chosen value. */
  buttonLabel: string;
  active: boolean;
}
