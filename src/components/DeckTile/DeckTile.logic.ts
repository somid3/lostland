/**
 * DeckTile logic — presentation helpers kept out of the TSX.
 * Pure functions (server-safe): the tile renders on the server.
 *
 * v3 (FR-30.2): the entrance-stagger/breathing-phase style helper is GONE
 * with the ambient motion itself — a resting tile carries no per-tile
 * animation variables anymore. v3 adds the feast eyebrow (FR-32.3): feast
 * tiles read "Feast N" (localized word + locale digits) instead of a
 * gameplay category.
 */
import type { KenBurnsVariant } from '@/components/DeckCover';
import type { Deck } from '@/lib/types';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { formatNumber } from '@/i18n/format';
import { deckHref as sharedDeckHref } from '@/lib/routes';

/**
 * Locale-prefixed route to a deck's play screen (FR-1.5, FR-17.2).
 * v4 (FR-40.2): delegates to the CENTRAL lib/routes builder — play now
 * lives under /[locale]/feast-cards/deck/[deckId]. Re-exported here so the
 * tile keeps its established import surface.
 */
export function deckHref(locale: Locale, deckId: string): string {
  return sharedDeckHref(locale, deckId);
}

/**
 * Ken Burns variant by curated position: sortOrder % 4 cycles a/b/c/d so
 * neighboring tiles never pan in sync (motion-spec §3). On desktop the pan
 * is paused at rest and runs only on hover/focus (FR-30.3, DeckTile CSS).
 */
export function kenBurnsVariant(sortOrder: number): KenBurnsVariant {
  return (['a', 'b', 'c', 'd'] as const)[((sortOrder % 4) + 4) % 4];
}

/**
 * The tile eyebrow (FR-32.3): feast decks show "Feast N" (localized word,
 * locale-conventional digits — Eastern-Arabic in ar/fa via formatNumber);
 * game decks keep their localized category label (FR-23).
 */
export function tileEyebrow(deck: Deck, locale: Locale, dict: Dictionary): string {
  if (deck.collection === 'feast' && deck.feastMonth) {
    return `${dict.feast.word} ${formatNumber(locale, deck.feastMonth)}`;
  }
  return dict.categories[deck.category];
}
