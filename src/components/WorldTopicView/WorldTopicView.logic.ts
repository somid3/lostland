/**
 * WorldTopicView logic — pure, server-side: turns a theme or an event into
 * what its page shows. An event shows its theme's passages; songs come
 * from Daily's song list, found by the passage's place in Daily's source
 * (its `daily` ref), as Daily finds its own texts' songs.
 */
import type { SongLink } from '@/components/WorldCard';
import { PLAYERS, PLAYER_NAMES } from '@/data/daily-songs';
import { eventsOf, localTitle, passagesOf } from '@/data/world';
import type { WorldPassage, WorldTopic, PassageKind } from '@/data/world';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { songsFor as dailySongs } from '@/lib/daily-texts';
import { formatEventDates } from '@/lib/world-dates';
import { worldHref, worldTopicHref } from '@/lib/routes';
import type { TopicGroupId, TopicView } from './WorldTopicView.types';

/** The groups in page order: quotes, then prayers, then stories. */
const GROUPS: { id: TopicGroupId; kind: PassageKind }[] = [
  { id: 'quotes', kind: 'quote' },
  { id: 'prayers', kind: 'prayer' },
  { id: 'stories', kind: 'story' },
];

/** The sung versions of a passage, with a link per music service: the songs
 *  of the same words in Daily, found by their place in Daily's source. */
export function songsFor(passage: WorldPassage): SongLink[] | null {
  if (!passage.daily) return null;
  const found = dailySongs({ paras: passage.paras, ref: passage.daily }, 'en');
  if (!found.length) return null;
  return found.map(({ song }) => ({
    artist: song.artist,
    title: song.title,
    links: PLAYERS.flatMap((id) => {
      const href = song[id];
      return href ? [{ name: PLAYER_NAMES[id], href }] : [];
    }),
  }));
}

export function topicView(locale: Locale, dict: Dictionary, topic: WorldTopic): TopicView {
  const { theme } = topic;
  const passages = passagesOf(theme.slug);
  const event = topic.kind === 'event' ? topic.event : null;

  return {
    title: localTitle(event ? event.title : theme.title, locale),
    force: { label: dict.world[theme.force], href: `${worldHref(locale)}#windex-${theme.force}` },
    theme: event ? { title: localTitle(theme.title, locale), href: worldTopicHref(locale, theme.slug) } : null,
    dates: event ? formatEventDates(locale, dict, event) : null,
    events: event
      ? []
      : eventsOf(theme.slug).map((e) => ({ title: localTitle(e.title, locale), href: worldTopicHref(locale, e.slug) })),
    groups: GROUPS.map((group) => ({
      id: group.id,
      title: dict.world[group.id],
      cards: passages
        .filter((p) => p.kind === group.kind)
        .map((passage) => ({ passage, songs: songsFor(passage) })),
    })).filter((group) => group.cards.length > 0),
  };
}
