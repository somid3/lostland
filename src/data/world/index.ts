/**
 * The World Today — the themes, events and passages of the World section
 * (/[locale]/world). Plain files in the project, like Daily's texts: no
 * database and no admin page.
 *
 * The page sets two columns side by side, the pair of processes the
 * writings name: forces of disintegration (what divides and tears down)
 * and forces of integration (what unites and builds up). Every theme and
 * every event carries its `force`; an event has its theme's.
 *
 *   themes.json    universal themes: a slug, a force and a title per language
 *   events.json    events, each mapped to one theme, with its dates
 *                  ("2022-02-24", "2026-03" or "1979"; `to` only for an
 *                  event with an end)
 *   passages.json  quotes, prayers and stories, word for word from an
 *                  official source: its author, its place in the source
 *                  (work, then section and paragraph), a link to that
 *                  place, and a short citation in Daily's style for share
 *                  pictures and Saved
 *
 * Themes and passages are many to many: a passage lists every theme it
 * speaks to (`themes`, at least one), and a theme shows every passage that
 * lists it. The first theme listed is the one the passage was first picked
 * for; a theme page shows its own first-picked passages first, then the
 * ones tagged later, so adding a tag never reshuffles an existing page.
 * An event belongs to one theme and shows that theme's passages. A
 * sentence that deserves other themes than its paragraph is its own
 * passage (`excerpt`), with the same source and place. Titles follow the
 * visitor's language (English where a translation is missing); passages
 * are always shown in English, as published. Check the files with
 * `npm run validate:world` after any change.
 */
import type { Locale } from '@/i18n/config';
import eventsJson from './events.json';
import passagesJson from './passages.json';
import themesJson from './themes.json';

export type PassageKind = 'quote' | 'prayer' | 'story';
export const PASSAGE_KINDS: readonly PassageKind[] = ['quote', 'prayer', 'story'];

/** The site a passage is taken from; it decides the notice shown with it. */
export type Publisher = 'bahai.org' | 'bahaiworld.bahai.org' | 'reference.bahai.org' | 'bic.org';

/** A title in each interface language; English is always there. */
export type LocalText = { en: string } & Partial<Record<Locale, string>>;

/** The two processes the page sets side by side. */
export type Force = 'disintegration' | 'integration';
export const FORCES: readonly Force[] = ['disintegration', 'integration'];

export interface WorldTheme {
  slug: string;
  force: Force;
  title: LocalText;
}

export interface WorldEvent {
  slug: string;
  /** The force of its theme. */
  force: Force;
  /** The theme whose passages the event shows. */
  theme: string;
  title: LocalText;
  /** ISO date, month or year: "2022-02-24", "2026-03", "1979". */
  from: string;
  /** Set only when the event has an end. */
  to?: string;
}

export interface WorldPassage {
  /** Stable id, used in program links ("w-q1"). Never reuse a retired id. */
  id: string;
  /** Every theme the passage speaks to; the first is the one it was first picked for. */
  themes: string[];
  kind: PassageKind;
  /** The paragraphs, word for word from the source. */
  paras: string[];
  author: string;
  /** The work, and the place in it: section, then paragraph. */
  work: string;
  place: string;
  /** Opens that place in the source (the paragraph, where it has a link). */
  url: string;
  publisher: Publisher;
  /** True when the passage is a run of whole sentences from a paragraph. */
  excerpt: boolean;
  /** One-line credit for share pictures and Saved, in Daily's style. */
  short: { author: string; source: string };
  /** The same words in Daily, where Daily shows them (public/data/daily/en,
   *  a text's ref): how the passage finds its songs. */
  daily?: { w: string; s: string };
}

export const WORLD_THEMES = themesJson as WorldTheme[];
export const WORLD_EVENTS = eventsJson as WorldEvent[];
export const WORLD_PASSAGES = passagesJson as WorldPassage[];

/** A theme or an event: both have their page at /[locale]/world/[slug]. */
export type WorldTopic =
  | { kind: 'theme'; slug: string; theme: WorldTheme }
  | { kind: 'event'; slug: string; theme: WorldTheme; event: WorldEvent };

export function findTopic(slug: string): WorldTopic | null {
  const theme = WORLD_THEMES.find((t) => t.slug === slug);
  if (theme) return { kind: 'theme', slug, theme };
  const event = WORLD_EVENTS.find((e) => e.slug === slug);
  const ofEvent = event && WORLD_THEMES.find((t) => t.slug === event.theme);
  return event && ofEvent ? { kind: 'event', slug, theme: ofEvent, event } : null;
}

/** Every theme and event slug (the pages built ahead of time). */
export const topicSlugs = (): string[] => [...WORLD_THEMES.map((t) => t.slug), ...WORLD_EVENTS.map((e) => e.slug)];

/** The themes of one force, in file order. */
export const themesOfForce = (force: Force): WorldTheme[] => WORLD_THEMES.filter((t) => t.force === force);

export const eventsOf = (theme: string): WorldEvent[] => WORLD_EVENTS.filter((e) => e.theme === theme);

/** The passages that list a theme: those first picked for it, then the ones
 *  tagged with it later, each group in the order of its file. */
export function passagesOf(theme: string): WorldPassage[] {
  const mine = WORLD_PASSAGES.filter((p) => p.themes.includes(theme));
  return [...mine.filter((p) => p.themes[0] === theme), ...mine.filter((p) => p.themes[0] !== theme)];
}

/** A title in the visitor's language, or in English. */
export const localTitle = (text: LocalText, locale: Locale): string => text[locale] ?? text.en;
