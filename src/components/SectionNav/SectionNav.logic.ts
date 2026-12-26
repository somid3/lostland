/**
 * SectionNav logic — pure, server-safe helpers (no React state; the nav
 * is static chrome and the active section arrives as a prop, so this
 * component never needs 'use client' itself — only the LanguageSwitcher
 * child is a client island).
 *
 * The section links, with the current one marked active, built from the
 * central route helpers so the nav can never drift from the real route
 * tree (FR-40.2): the four of the top bar, and the two only the footer has.
 */
import { dailyHref, feastCardsHref, meditationHref, musicHref, savedHref, worldHref } from '@/lib/routes';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import type { SectionId, SectionLink } from './SectionNav.types';

/**
 * The top bar's section links in display order: Daily, Meditation, Feast
 * Cards, Saved (the owner's choice, December 2026). The hub itself is not
 * listed here — the wordmark is the hub affordance (design-spec-v4 §1.2).
 */
export function sectionLinks(
  locale: Locale,
  active: SectionId,
  dict: Dictionary,
): SectionLink[] {
  return [
    {
      id: 'daily',
      label: dict.hub.dyTitle,
      href: dailyHref(locale),
      isActive: active === 'daily',
    },
    {
      id: 'meditation',
      label: dict.hub.trTitle,
      href: meditationHref(locale),
      isActive: active === 'meditation',
    },
    {
      id: 'feast-cards',
      label: dict.hub.ffTitle,
      href: feastCardsHref(locale),
      isActive: active === 'feast-cards',
    },
    {
      id: 'saved',
      label: dict.daily.saved,
      href: savedHref(locale),
      isActive: active === 'saved',
    },
  ];
}

/**
 * The sections that are not in the top bar: Music and Themes. Only the
 * footer links to them, on a line of their own under the four above
 * (SiteFooter). On their own pages no pill of the top bar is lit.
 */
export function moreSectionLinks(
  locale: Locale,
  active: SectionId,
  dict: Dictionary,
): SectionLink[] {
  return [
    {
      id: 'music',
      label: dict.music.title,
      href: musicHref(locale),
      isActive: active === 'music',
    },
    {
      id: 'world',
      label: dict.world.nav,
      href: worldHref(locale),
      isActive: active === 'world',
    },
  ];
}
