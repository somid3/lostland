/**
 * Feast Cards — centralized route builders (v4 FR-40.2, architecture-routing §3).
 *
 * v4 restructures the app into sections: the hub lives at /[locale], the whole
 * deck experience moved under /[locale]/feast-cards, and the new devotional
 * counter lives at /[locale]/meditation. EVERY internal link is built
 * here so a future move touches exactly one file (the v3 lesson: deckHref
 * lived in DeckTile.logic and FeastBand inlined the same string twice).
 *
 * Pure functions, no React — usable from server components, client
 * components, middleware, and scripts alike.
 */
import type { Locale } from '@/i18n/config';
import { flagQuery } from './flag';
import type { FlagTarget } from './flag';

/** The app home. Since Daily became the landing page, this IS Daily. */
export function hubHref(locale: Locale): string {
  return `/${locale}`;
}

/** The Feast Cards deck gallery (the v3 landing, relocated — FR-40.1). */
export function feastCardsHref(locale: Locale): string {
  return `/${locale}/feast-cards`;
}

/** A deck's play screen, now nested under the feast-cards section. */
export function deckHref(locale: Locale, deckId: string): string {
  return `/${locale}/feast-cards/deck/${deckId}`;
}

/** The Meditation devotional counter (FR-42.1; formerly /transcendental). */
export function meditationHref(locale: Locale): string {
  return `/${locale}/meditation`;
}

/** Daily — a quote and a prayer for each day of the Bahá'í year. It is the
 *  landing page; the old /[locale]/daily address redirects here. */
export function dailyHref(locale: Locale): string {
  return hubHref(locale);
}

/** Saved — the visitor's bookmarked passages (kept on this device). */
export function savedHref(locale: Locale): string {
  return `/${locale}/saved`;
}

/** A saved list printed as a devotional: one passage a page, numbered in
 *  the list's order, on white. The list is read after mount (?list=). */
export function savedPrintHref(locale: Locale, listId: string): string {
  return `/${locale}/saved/print?list=${encodeURIComponent(listId)}`;
}

/** Themes (the section once called World) — passages from the Bahá’í
 *  writings for the themes and events of our time. The function keeps its
 *  old name; the address is /themes. */
export function worldHref(locale: Locale): string {
  return `/${locale}/themes`;
}

/** A theme or event page (the two share /themes/[slug]). */
export function worldTopicHref(locale: Locale, slug: string): string {
  return `/${locale}/themes/${slug}`;
}

/** "Download source code" — how to get Lostland's code and host a copy.
 *  Linked from the quiet line at the bottom of every page. */
export function sourceHref(locale: Locale): string {
  return `/${locale}/source`;
}

/** Music — every recording of the writings set to music in the song
 *  catalog, with filters kept in the address (?kind=sung_prayer&lang=es …). */
export function musicHref(locale: Locale): string {
  return `/${locale}/music`;
}

/** Music, searched for one song and opened on its card (?song= puts it first and marks it;
 *  the page drops it from the address once the card is shown). */
/** Music's Alláh-u-Abhá recordings (the Meditation type), linked from the
 *  Meditation page. */
export function musicMeditationHref(locale: Locale): string {
  return `/${locale}/music?kind=meditation`;
}

export function musicSongHref(locale: Locale, title: string, id: string): string {
  return `/${locale}/music?${new URLSearchParams({ q: title, song: id })}`;
}

/** About — a short letter of love from the family behind Lostland.
 *  Linked only from the quiet line at the bottom of every page. */
export function aboutHref(locale: Locale): string {
  return `/${locale}/about`;
}

/** "Flag" — the form where a visitor says why a passage, song or card
 *  should be looked at again. What is flagged rides in the query string
 *  (src/lib/flag.ts); nothing about the visitor does. */
export function flagHref(locale: Locale, target: FlagTarget): string {
  return `/${locale}/flag?${flagQuery(target)}`;
}
