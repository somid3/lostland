/**
 * WorldTopicView types — a theme's or an event's page.
 */
import type { SongLink } from '@/components/WorldCard';
import type { WorldPassage, WorldTopic } from '@/data/world';
import type { Locale } from '@/i18n/config';

export interface WorldTopicViewProps {
  locale: Locale;
  topic: WorldTopic;
}

export type TopicGroupId = 'quotes' | 'prayers' | 'stories';

/** Everything the page shows, worked out by WorldTopicView.logic.ts. */
export interface TopicView {
  title: string;
  /** The force the theme belongs to, linked to its column on the World page. */
  force: { label: string; href: string };
  /** An event's theme, linked; null on a theme's own page. */
  theme: { title: string; href: string } | null;
  /** An event's dates; null on a theme's page. */
  dates: string | null;
  /** A theme's events, linked; empty on an event's page. */
  events: { title: string; href: string }[];
  /** The theme's passages by kind; kinds without passages are left out. */
  groups: { id: TopicGroupId; title: string; cards: { passage: WorldPassage; songs: SongLink[] | null }[] }[];
}
