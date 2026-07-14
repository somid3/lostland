/**
 * DeckHeader — rendering only (copy helpers in DeckHeader.logic.ts).
 * The deck identity block extracted from PlayScreen (cleaner M-2):
 * category eyebrow, deck name, description, "N cards · ranked by Noun"
 * meta line, and the optional how-to-play line (FR-2.1/2.2) — all
 * locale-resolved (FR-17.4). The `children` slot hosts the ModeToggle.
 */
import { getDictionary } from '@/i18n/get-dictionary';
/* v3 seam: the tile's eyebrow rule is the single source of truth (game =
   localized category, feast = "Feast N" — FR-32.3), reused here exactly
   like CategoryChips reuses GalleryView's EAGER_TILE_COUNT. */
import { tileEyebrow } from '@/components/DeckTile/DeckTile.logic';
import { cardCountText } from './DeckHeader.logic';
import type { DeckHeaderProps } from './DeckHeader.types';
import './DeckHeader.styles.css';

export const DeckHeader = ({ deck, cardCount, locale, children }: DeckHeaderProps) => {
  const dict = getDictionary(locale);

  return (
    <header className="deck-head">
      {/* eyebrow — LOCALIZED (FR-23/AC-v2-6: no English word may sit
          inside a translated screen); feast decks read "Feast N" here
          too, matching their gallery tile (FR-32.4). */}
      <span className="deck-cat">{tileEyebrow(deck, locale, dict)}</span>
      <h1>{deck.name}</h1>
      <p className="deck-desc">{deck.description}</p>

      {/* count is live from the repository; noun per deck (FR-2.1/FR-4.2) */}
      <p className="deck-meta">
        {cardCountText(locale, dict, cardCount)}&nbsp;&middot;&nbsp;
        {dict.play.rankedByLabel} <strong>{deck.scoreNoun}</strong>
      </p>

      {/* one short line for game decks only (FR-2.2) */}
      {deck.howToPlay && (
        <p className="deck-howto">
          <b>{dict.play.howToPlayLabel}</b> &mdash; {deck.howToPlay}
        </p>
      )}

      {children}
    </header>
  );
};
