/**
 * SectionNav logic — pure, server-safe helpers (no React state; the nav
 * is static chrome and the active section arrives as a prop, so this
 * component never needs 'use client' itself — only the LanguageSwitcher
 * child is a client island).
 *
 * v4 FR-41.2: the two section links (Feast Cards / Transcendental) with the
 * current one marked active, built from the central route helpers so the
 * nav can never drift from the real route tree (FR-40.2).
 */
import { dailyHref, feastCardsHref, meditationHref, musicHref, savedHref, worldHref } from '@/lib/routes';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import type { SectionId, SectionLink } from './SectionNav.types';

/**
 * The section links in display order. The hub itself is not listed here —
 * the wordmark is the hub affordance (design-spec-v4 §1.2); on the hub
 * neither pill is active (mockup hub-v4).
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
      id: 'world',
      label: dict.world.nav,
      href: worldHref(locale),
      isActive: active === 'world',
    },
    {
      id: 'feast-cards',
      label: dict.hub.ffTitle,
      href: feastCardsHref(locale),
      isActive: active === 'feast-cards',
    },
    {
      id: 'meditation',
      label: dict.hub.trTitle,
      href: meditationHref(locale),
      isActive: active === 'meditation',
    },
    {
      id: 'music',
      label: dict.music.title,
      href: musicHref(locale),
      isActive: active === 'music',
    },
  ];
}

/** Saved — the visitor's own passages, a section of its own that sits at
 *  the bar's end beside the light/dark button and the language menu. */
export function savedLink(locale: Locale, active: SectionId, dict: Dictionary): SectionLink {
  return { id: 'saved', label: dict.daily.saved, href: savedHref(locale), isActive: active === 'saved' };
}
