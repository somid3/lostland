/**
 * SiteFooter logic — pure and server-safe. The footer's first line of
 * sections is the top bar's four, in the same order; its second line is
 * Music and Themes, which only the footer links to. Both come from
 * SectionNav's own lists, so the two can never drift apart. The footer has
 * no state, so it never needs 'use client'.
 */
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { moreSectionLinks, sectionLinks } from '@/components/SectionNav/SectionNav.logic';
import type { FooterSection } from '@/components/FooterSections';

/** Daily, Meditation, Feast Cards, Saved. The root layout doesn't know
 *  which page it wraps, so none is marked as current. */
export function footerSections(locale: Locale): FooterSection[] {
  return sectionLinks(locale, 'hub', getDictionary(locale)).map(({ id, href, label }) => ({ id, href, label }));
}

/** Music and Themes: the line under those, and their only links in the site's chrome. */
export function footerMoreSections(locale: Locale): FooterSection[] {
  return moreSectionLinks(locale, 'hub', getDictionary(locale)).map(({ id, href, label }) => ({ id, href, label }));
}

/** The row's accessible name ("Sections"), in the page's language. */
export function footerSectionsLabel(locale: Locale): string {
  return getDictionary(locale).nav.sectionsAria;
}
