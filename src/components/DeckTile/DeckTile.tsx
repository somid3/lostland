/**
 * DeckTile — rendering only (helpers in DeckTile.logic.ts).
 * One Living Shelf unit at game scale (FR-12): the stacked-deck ghosts +
 * moving cover (video or Ken Burns), then eyebrow, name, description,
 * count pill. The whole tile is a single link to the localized play route
 * (FR-1.5). Game and feast decks share this tile (FR-32.4).
 *
 * v3 (FR-30): the tile is CALM at rest — no breathing, no entrance stagger
 * (the per-tile --i/--breathe-delay style vars are gone). The stacked-deck
 * reveal and cover motion are driven purely by the FR-30 CSS states
 * (desktop hover/keyboard-focus reveal; touch always-on; OS reduce-motion
 * static) in DeckTile.styles.css.
 */
import Link from 'next/link';
import { DeckCover } from '@/components/DeckCover';
import { videoSrcFor } from '@/data/video-manifest';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, formatCardCount } from '@/i18n/format';
import { deckHref, kenBurnsVariant, tileEyebrow } from './DeckTile.logic';
import type { DeckTileProps } from './DeckTile.types';
import './DeckTile.styles.css';

export const DeckTile = ({ deck, cardCount, locale, lazy }: DeckTileProps) => {
  const dict = getDictionary(locale);

  return (
    <Link
      className="deck-tile"
      href={deckHref(locale, deck.deckId)}
      /* FR-22: locale-invariant category VALUE — CategoryChips filters on it
         (chips are scoped to the game grid; harmless on feast tiles) */
      data-cat={deck.category}
    >
      {/* stacked ghosts behind the cover = the physical deck (FR-1.3);
          hidden at desktop rest, revealed on hover/focus, always-on for
          touch — all in DeckTile.styles.css (FR-30) */}
      <span className="deck-stack">
        <span className="ghost g1 card-blank" aria-hidden="true" />
        <span className="ghost g2 card-blank" aria-hidden="true" />
        <span className="ghost g3 card-blank" aria-hidden="true" />
        <DeckCover
          deck={deck}
          lazy={lazy}
          alt={fillTemplate(locale, dict.card.coverAlt, { deck: deck.name })}
          kenBurns={kenBurnsVariant(deck.sortOrder)}
          videoSrc={videoSrcFor(deck.deckId)}
          motion
        />
      </span>

      {/* eyebrow: localized category (game) or "Feast N" (feast — FR-32.3) */}
      <span className="tile-cat">{tileEyebrow(deck, locale, dict)}</span>
      <span className="tile-name">{deck.name}</span>
      <span className="tile-desc">{deck.description}</span>
      <span className="tile-count">{formatCardCount(locale, dict, cardCount)}</span>
    </Link>
  );
};
