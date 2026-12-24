/**
 * Route "/[locale]/feast-cards" — Deck Gallery, the Living Shelf (FR-1,
 * FR-11, FR-12, v3 FR-32/35; RELOCATED verbatim from /[locale] by the v4
 * restructure, FR-40.1 — behavior unchanged, only the address moved).
 * Server component: reads the locale-resolved repository and renders the
 * gallery with BOTH collections — the 20 game decks and the 19
 * Nineteen-Day-Feast decks (FR-32.1) — plus the feast items the client-side
 * This/Next band resolves against (FR-35). Card counts are always derived
 * from seed data (FR-1.4).
 */
import type { Metadata } from 'next';
import { GalleryView } from '@/components/GalleryView';
import { getDictionary } from '@/i18n/server-dictionary';
import { getCardCount, listDecksByCollection } from '@/lib/repository';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import type { Deck } from '@/lib/types';

interface GalleryPageProps {
  params: Promise<{ locale: string }>;
}

/** Localized browser title, e.g. "Feast Cards — Lostland". */
export async function generateMetadata({ params }: GalleryPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: `${getDictionary(locale).hub.ffTitle} — Lostland` };
}

/** Attach the live card count to each deck (FR-1.4). */
const withCount = (deck: Deck) => ({ deck, cardCount: getCardCount(deck.deckId) });

export default async function GalleryPage({ params }: GalleryPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  // Curated sortOrder per collection (future DynamoDB GSI1 queries,
  // FR-1.6/FR-32.1), already localized with per-field English fallback
  // (FR-17.4). Feast order 21–39 ≡ feastMonth 1–19 (FR-32.2).
  const gameItems = listDecksByCollection('game', locale).map(withCount);
  const feastItems = listDecksByCollection('feast', locale).map(withCount);

  return <GalleryView gameItems={gameItems} feastItems={feastItems} locale={locale} />;
}
