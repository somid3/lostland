/**
 * PassageCard types — one passage of the writings, set as a page of an old
 * book. Daily, Themes and Saved all use it, so the writings look the same
 * wherever they are shown.
 */
import type { SourceRow } from '@/components/SourceBox';
import type { HTMLAttributes, ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import type { NewBookmark } from '@/lib/bookmarks';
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
  locale: Locale;
  /** The passage as it is saved. The card saves and unsaves it itself
   *  (PassageCard.logic), the same everywhere. */
  entry: NewBookmark & { savedAt?: number };
  /** On Saved: the list shown. The corner is folded while the passage is in
   *  it, and unsaving takes it out of that list. */
  scope?: string;
  /** The passage was taken out of a list (Saved keeps it on the page). */
  onUnsaved?: (listId: string) => void;
  /** Daily: a selection of the passage's words to save, which opens the
   *  card's panel for it; onPickClose when the panel closes. */
  pick?: NewBookmark | null;
  onPickClose?: () => void;
  /** Under the label (Daily's prayer lengths). */
  beforeText?: ReactNode;
  /** Before a paragraph's words (Daily's ♪ beside the first sung line). */
  paraStart?: (i: number) => ReactNode;
  /** A paragraph's words, wrapped as needed (Daily lights sung words). */
  paraWords?: (i: number, words: string) => ReactNode;
  /** Extra attributes for the words' box (Daily: data-daily-text, is-lit). */
  textProps?: HTMLAttributes<HTMLDivElement> & Record<`data-${string}`, string>;
  /** The section's own tool buttons at the start of the credit row (share,
   *  listen, remove …). The card adds the (i) after them. */
  tools: ReactNode;
  /** The author, at the end of the credit row, in the passage's language. */
  author: string;
  /** The source and its library, tucked behind the (i): shown in a box
   *  under the credit, with the tiny flag, once the (i) is tapped. The same
   *  box as Music's (SourceBox), on Daily, Themes and Saved. */
  sources: SourceRow[];
  /** A box of the section's own under the credit row, before the source
   *  (Daily: the song's links, once its ♪ is tapped). */
  panel?: ReactNode;
  /** After the card, inside the page (dialogs that belong to it). */
  children?: ReactNode;
}
