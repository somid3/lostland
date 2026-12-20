import type { ReactNode } from 'react';

export interface SectionInfoProps {
  /** The section's one-line description; the (i) sits at its end. */
  tagline: ReactNode;
  /** The tagline paragraph's own class (daily-tagline, music-tagline, …). */
  className: string;
  /** The (i)'s spoken name and tooltip. */
  label: string;
  /** A short note shown under the tagline while the (i) is open. */
  note?: ReactNode;
  /** Instead of a note: the (i) opens something of the section's own
   *  (Daily's floating tips card), which says whether it is open. */
  open?: boolean;
  onToggle?: () => void;
}

export interface SectionInfoLogic {
  isOpen: boolean;
  toggle: () => void;
  noteId: string;
}
