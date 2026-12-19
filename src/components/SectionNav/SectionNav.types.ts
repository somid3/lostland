/**
 * SectionNav types — the v4 cross-section navigation (FR-41.2/41.3/41.4).
 */
import type { Locale } from '@/i18n/config';

/** The navigable places; drives the active pill + hrefs. */
export type SectionId = 'hub' | 'feast-cards' | 'meditation' | 'daily' | 'world' | 'music' | 'saved';

/**
 * The three chrome placements (design-spec-v4 §1.2):
 *   'full' — the slim bar: wordmark → hub | section links | switcher (hub).
 *   'min'  — the most restrained bar: wordmark → hub + switcher only
 *            (the counter — nothing competes with the circle, FR-41.3).
 *   'fold' — ONLY the two section links, no bar: composed INSIDE the
 *            gallery's existing shelf header (never a second bar there).
 */
export type SectionNavVariant = 'full' | 'min' | 'fold';

export interface SectionNavProps {
  locale: Locale;
  /** Which place the user is on — that link renders as the ink-fill pill. */
  active: SectionId;
  variant: SectionNavVariant;
}

/** One fully-derived section link — the TSX renders it verbatim. */
export interface SectionLink {
  id: SectionId;
  label: string;
  href: string;
  isActive: boolean;
}
