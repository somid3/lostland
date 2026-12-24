/**
 * Route "/[locale]/feast-cards/deck/[deckId]" — the Game Table (FR-2/3/4,
 * FR-12/13/14; RELOCATED verbatim from /[locale]/deck/[deckId] by the v4
 * restructure, FR-40.1 — the middleware 308s old bookmarks here, FR-40.3).
 * Server component: loads the locale-resolved deck + cards from the
 * repository and hands plain objects to the interactive PlayScreen client
 * component. Unknown deckIds render the localized Not Found state (FR-10.1).
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { PlayScreen } from '@/components/PlayScreen';
import { SectionNav } from '@/components/SectionNav';
import { getDeck, listCards, listCardsByScore, listDecks } from '@/lib/repository';
import { LOCALES, isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';
import { fillTemplate } from '@/i18n/format';

interface DeckPageProps {
  params: Promise<{ locale: string; deckId: string }>;
}

/** Pre-render all locale × deck routes at build time (7 × 39 = 273). */
export function generateStaticParams(): { locale: string; deckId: string }[] {
  return LOCALES.flatMap((l) =>
    listDecks().map((deck) => ({ locale: l.code, deckId: deck.deckId })),
  );
}

/** Per-deck, per-locale browser title, e.g. "Hot Seat — Feast Cards". */
export async function generateMetadata({ params }: DeckPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const dict = getDictionary(locale);
  const deck = getDeck(p.deckId, locale);
  return {
    title: deck
      ? fillTemplate(locale, dict.meta.deckTitle, { deck: deck.name })
      : dict.meta.notFoundTitle,
  };
}

export default async function DeckPage({ params }: DeckPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const deck = getDeck(p.deckId, locale);
  if (!deck) {
    notFound(); // unknown deckId → [locale]/not-found.tsx (FR-10.1)
  }

  return (
    <>
      {/* the same tab bar as every page; the deck's own "← All decks" sits under it */}
      <SectionNav locale={locale} active="feast-cards" variant="full" />
      <PlayScreen
      locale={locale}
      deck={deck}
      cards={listCards(deck.deckId, locale)}
      /* score-ascending order comes from the repository — the future
         DynamoDB GSI2 query — not from client-side sorting (FR-8.1). */
      sortedCards={listCardsByScore(deck.deckId, locale)}
      />
    </>
  );
}
