/**
 * WorldIndex logic — pure, server-side: the World page's two columns, one
 * per force (disintegration, then integration). Each lists its themes, and
 * under a theme the events that belong to it with their dates. No
 * commentary.
 */
import { FORCES, eventsOf, localTitle, themesOfForce } from '@/data/world';
import type { Force } from '@/data/world';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { formatEventDates } from '@/lib/world-dates';
import { worldTopicHref } from '@/lib/routes';
import type { WorldIndexView } from './WorldIndex.types';

export function indexView(locale: Locale, dict: Dictionary): WorldIndexView {
  const words: Record<Force, { heading: string; note: string }> = {
    disintegration: { heading: dict.world.disintegration, note: dict.world.disintegrationNote },
    integration: { heading: dict.world.integration, note: dict.world.integrationNote },
  };
  return {
    columns: FORCES.map((force) => ({
      force,
      ...words[force],
      themes: themesOfForce(force).map((theme) => ({
        slug: theme.slug,
        title: localTitle(theme.title, locale),
        href: worldTopicHref(locale, theme.slug),
        events: eventsOf(theme.slug).map((event) => ({
          title: localTitle(event.title, locale),
          href: worldTopicHref(locale, event.slug),
          dates: formatEventDates(locale, dict, event),
        })),
      })),
    })),
  };
}
