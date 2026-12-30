import type { ReactNode } from 'react';

/** One line of the box: what it is the source of (bold), a link, a note. */
export interface SourceRow {
  key: string;
  /** What this source gives (Music: "Plays"), or the work itself (Daily, Themes). */
  uses?: ReactNode;
  /** Quiet words before the link (Daily: a copyright line that carries an address). */
  lead?: ReactNode;
  url?: string;
  /** The link's text; the address, shortened, when not given. */
  shown?: ReactNode;
  note?: ReactNode;
  /** Language and direction of the row's words, when not the page's. */
  lang?: string;
  dir?: 'ltr' | 'rtl';
}

export interface SourceBoxProps {
  id?: string;
  /** "Sources" (Music) or "Source" (a passage). */
  title: string;
  rows: SourceRow[];
  /** The tiny flag, at the end of the title's line. */
  flag?: ReactNode;
  className?: string;
}
