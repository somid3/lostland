/**
 * SiteFooter logic — pure and server-safe. The footer's sections are the
 * same six as the top bar, in the same order, taken from SectionNav's own
 * list so the two can never drift apart. The footer has no state, so it
 * never needs 'use client'.
 */
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { sectionLinks } from '@/components/SectionNav/SectionNav.logic';
import type { FooterSection } from '@/components/FooterSections';

/** Daily, Themes, Feast Cards, Meditation, Music, Saved. The root layout
 *  doesn't know which page it wraps, so none is marked as current. */
export function footerSections(locale: Locale): FooterSection[] {
  return sectionLinks(locale, 'hub', getDictionary(locale)).map(({ id, href, label }) => ({ id, href, label }));
}

/** The row's accessible name ("Sections"), in the page's language. */
export function footerSectionsLabel(locale: Locale): string {
  return getDictionary(locale).nav.sectionsAria;
}
