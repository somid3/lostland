'use client';

/**
 * DrawPile — rendering only (math in DrawPile.logic.ts).
 * The face-down deck on the table: tap it (or the Draw button below the
 * panel) to deal. v1 additions (FR-12.5, FR-12.4):
 *   - remaining-count BADGE printed on the pile's top inline-end corner
 *     (aria-hidden — the pile button's label already carries the number);
 *   - a compact PILE CHIP that replaces the full pile mid-loop on phones
 *     (CSS swaps them; the chip is still a draw button).
 * v3 (FR-30.2): the pile is CALM at rest — the v1 idle "breathing" is
 * removed with the calm toggle (quiet is the permanent default).
 */
import { DeckCover } from '@/components/DeckCover';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { useDrawPileLogic } from './DrawPile.logic';
import type { DrawPileProps } from './DrawPile.types';
import './DrawPile.styles.css';

export const DrawPile = (props: DrawPileProps) => {
  const { deck, remaining, onDraw, locale } = props;
  const logic = useDrawPileLogic(props);
  const dict = getDictionary(locale);
  const coverAlt = fillTemplate(locale, dict.card.coverAlt, { deck: deck.name });

  return (
    <>
      <div className="pile-zone">
        {remaining > 0 ? (
          <button type="button" className="pile" aria-label={logic.ariaLabel} onClick={onDraw}>
            {/* ghost edges render back-to-front beneath the cover */}
            {logic.ghostEdges >= 3 && <span className="ghost p3 card-blank" aria-hidden="true" />}
            {logic.ghostEdges >= 2 && <span className="ghost p2 card-blank" aria-hidden="true" />}
            {logic.ghostEdges >= 1 && <span className="ghost p1 card-blank" aria-hidden="true" />}
            {/* table imagery stays put — no Ken Burns, no video (FR-11.5); a
                month scene keeps its own quiet moving layer, as on Daily */}
            <DeckCover deck={deck} kenBurns="off" alt={coverAlt} motion />
            {/* count badge (FR-12.5 device #2) — decorative twin of the label */}
            <span className="pile-badge" aria-hidden="true">
              {logic.badgeText}
            </span>
          </button>
        ) : (
          <div className="pile-empty">{dict.play.deckEmpty}</div>
        )}

        <p className="pile-count">{logic.counterText}</p>
        <div className="pile-meter" aria-hidden="true">
          <span style={{ width: logic.meterWidth }} />
        </div>
      </div>

      {/* mobile mid-loop chip (FR-12.4): mini stack + "X of N left" + meter;
          hidden ≥700px and pre-draw via PlayScreen's layout rules */}
      {remaining > 0 && (
        <button type="button" className="pile-chip" aria-label={logic.ariaLabel} onClick={onDraw}>
          <span className="mini-stack" aria-hidden="true">
            <span className="ghost m1" />
            <span className="ghost m2" />
            <DeckCover deck={deck} kenBurns="off" alt={coverAlt} />
          </span>
          <span className="chip-text">
            <span className="chip-count">{logic.chipText}</span>
            <span className="chip-meter">
              <span style={{ width: logic.meterWidth }} />
            </span>
          </span>
        </button>
      )}
    </>
  );
};
