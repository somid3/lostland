/**
 * PassageCard types — one passage of the writings, set as a page of an old
 * book. Daily, Themes and Saved all use it, so the writings look the same
 * wherever they are shown.
 */
import type { HTMLAttributes, ReactNode } from 'react';
import type { InitialStyle } from '@/lib/initials';

export interface PassageCardProps {
  /** Ids inside the card start with this (its label, its source …). */
  id: string;
  /** Prayers have their own size and blue ink; quotes and stories share
   *  the quote's look (with the opening quotation mark for quotes only). */
  kind: 'quote' | 'prayer' | 'story';
  /** The small heading above the words ("Quote", "Prayer · 3 Masá'il"). */
  label: ReactNode;
  /** The words, one string per paragraph, exactly as published. */
  paras: readonly string[];
  lang: string;
  dir: 'ltr' | 'rtl';
  /** How the first letter is drawn: written by a pen (the default) or a
   *  painted tile. Only a capital is illuminated: a selection saved from
   *  mid-sentence keeps its own words. */
  initialStyle?: InitialStyle;
  /** True while the passage is saved: the top right corner is folded. */
  saved: boolean;
  /** True just after Save was pressed: the corner turns over in motion. */
  turning?: boolean;
  /** The folded corner: saves (or opens the lists for) the passage. */
  onSave: () => void;
  saveLabel: string;
  /** Under the label (Daily's prayer lengths). */
  beforeText?: ReactNode;
  /** Before a paragraph's words (Daily's ♪ beside the first sung line). */
  paraStart?: (i: number) => ReactNode;
  /** A paragraph's words, wrapped as needed (Daily lights sung words). */
  paraWords?: (i: number, words: string) => ReactNode;
  /** Extra attributes for the words' box (Daily: data-daily-text, is-lit). */
  textProps?: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string>;
  /** The small tool buttons at the start of the credit row. */
  tools: ReactNode;
  /** The author and source, at the end of the credit row. */
  credit: ReactNode;
  /** The lists panel (SaveLists), shown hanging from the corner when open. */
  lists?: ReactNode;
  /** After the card, inside the page (dialogs that belong to it). */
  children?: ReactNode;
}
