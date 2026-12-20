import type { ReactNode, RefObject } from 'react';

/** One line of the dialog: a small glyph (a 16×16 path, from INFO_ICON) and what it does. */
export interface SectionInfoTip {
  icon: string;
  text: string;
}

export interface SectionInfoProps {
  /** The section's one-line description; the (i) sits at its end. */
  tagline: ReactNode;
  /** The tagline paragraph's own class (daily-tagline, music-tagline, …). */
  className: string;
  /** The (i)'s spoken name and tooltip. */
  label: string;
  /** The dialog's heading ("How to use Daily"). */
  title: string;
  /** A short description of the section, under the heading. */
  intro: string;
  /** What the section can do, one line each. */
  tips: SectionInfoTip[];
  /** The dialog's Close button. */
  closeLabel: string;
}

export interface SectionInfoLogic {
  isOpen: boolean;
  toggle: () => void;
  close: () => void;
  titleId: string;
  /** The (i), so focus goes back to it when the dialog closes. */
  buttonRef: RefObject<HTMLButtonElement | null>;
}
