/**
 * WorldIndex types — the Themes page: two columns of themes, each with its
 * events.
 */
import type { Force } from '@/data/world';
import type { Locale } from '@/i18n/config';

export interface WorldIndexProps {
  locale: Locale;
}

/** An event, linked, with its dates. */
export interface WorldIndexEvent {
  title: string;
  href: string;
  dates: string;
}

/** A theme, linked, with the events that belong to it. */
export interface WorldIndexTheme {
  /** Picks its small animated picture (ThemeEmblem). */
  slug: string;
  title: string;
  href: string;
  events: WorldIndexEvent[];
}

/** One column: the themes of a force, with the heading and the plain line
 *  under it. */
export interface WorldIndexColumn {
  force: Force;
  heading: string;
  note: string;
  themes: WorldIndexTheme[];
}

export interface WorldIndexView {
  /** In the order of FORCES; the first starts at the reading side. */
  columns: WorldIndexColumn[];
}
