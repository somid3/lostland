/**
 * WorldCard types — one World passage and what can be done with it.
 */
import type { ReactNode } from 'react';
import type { WorldPassage } from '@/data/world';
import type { Locale } from '@/i18n/config';

/** A sung version of the passage (from Daily's song list), ready to show. */
export interface SongLink {
  artist: string;
  title: string;
  /** One link per music service that carries it, by service name. */
  links: { name: string; href: string }[];
}

export interface WorldCardProps {
  locale: Locale;
  passage: WorldPassage;
  /** Sung versions, or null for none (no music button). */
  songs: SongLink[] | null;
  /** Shown above the words where kinds are mixed ("2 · Prayer" in a
   *  program); a theme page groups the kinds under headings instead. */
  label?: string;
  /** Replaces the card's own tools (the program page's move and remove). */
  tools?: ReactNode;
}
