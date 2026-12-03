/**
 * Hub logic — pure, server-safe helpers (the hub is a fully static page,
 * FR-41.6: no runtime data, no client state).
 *
 * Builds the two entry-card view models from the dictionary + the central
 * route helpers, so the hub can never drift from the real route tree.
 */
import { dailyHref, feastCardsHref, meditationHref } from '@/lib/routes';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import type { HubCard } from './Hub.types';

/**
 * The rooms, in display order: Feast Cards (the deck experience),
 * Meditation (the devotional counter), then Daily (a quote and a prayer
 * for today's Bahá'í date). The counter card carries
 * the disambiguating kicker ("A devotional aid") so the coined name never
 * reads as the trademarked program (design-spec-v4 §1.1 / D1).
 */
export function hubCards(locale: Locale, dict: Dictionary): HubCard[] {
  return [
    {
      id: 'feast-cards',
      kicker: null,
      title: dict.hub.ffTitle,
      description: dict.hub.ffDesc,
      enter: dict.hub.ffEnter,
      href: feastCardsHref(locale),
    },
    {
      id: 'meditation',
      kicker: dict.hub.trKicker,
      title: dict.hub.trTitle,
      description: dict.hub.trDesc,
      enter: dict.hub.trEnter,
      href: meditationHref(locale),
    },
    {
      id: 'daily',
      kicker: null,
      title: dict.hub.dyTitle,
      description: dict.hub.dyDesc,
      enter: dict.hub.dyEnter,
      href: dailyHref(locale),
    },
  ];
}
