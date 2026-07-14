'use client';

/**
 * ScoreSlider — rendering only (model + interactivity in .logic.ts).
 * Sorted mode's ramp grown into a real scrubber (owner O-3, FR-13):
 * labels row → track (v0 gradient ramp, kept) → one tick per card at its
 * score-proportional position → the thumb (the v0 pre-flip score dot,
 * customer ruling S-1, promoted to a control) → drag tooltip.
 *
 * ARIA: WAI-APG slider pattern (role=slider, valuemin/max/now, localized
 * valuetext "Card K of N — Noun S") — see logic file for why a native
 * range input cannot express these non-uniform positions.
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, formatNumber, formatScoreCorner } from '@/i18n/format';
import { useScoreSliderLogic } from './ScoreSlider.logic';
import type { ScoreSliderProps } from './ScoreSlider.types';
import './ScoreSlider.styles.css';

export const ScoreSlider = (props: ScoreSliderProps) => {
  const { sortedCards, scoreNoun, locale } = props;
  const logic = useScoreSliderLogic(props);
  const dict = getDictionary(locale);

  const total = sortedCards.length;
  const shown = logic.displayIndex;
  const shownCard = sortedCards[shown];
  const thumbPct = logic.model.pct[shown];

  // Tooltip speaks the intensity being chosen — same template as the
  // score corner ("Spiciness: 7" / «تندی: ۷»), FR-17.6.
  const tipText = formatScoreCorner(locale, dict, scoreNoun, shownCard.score);
  const valueText = fillTemplate(locale, dict.slider.valueText, {
    k: shown + 1,
    n: total,
    noun: scoreNoun,
    s: shownCard.score,
  });

  return (
    <div className="slider-zone">
      <div className="slider-labels" aria-hidden="true">
        <span>
          {scoreNoun} {formatNumber(locale, logic.model.min)}
        </span>
        <span>{formatNumber(locale, logic.model.max)}</span>
      </div>

      <div
        ref={logic.sliderRef}
        className={`ff-slider${logic.dragging ? ' is-dragging' : ''}`}
        role="slider"
        tabIndex={0}
        aria-orientation="horizontal"
        aria-valuemin={1}
        aria-valuemax={total}
        aria-valuenow={shown + 1}
        aria-valuetext={valueText}
        aria-label={fillTemplate(locale, dict.slider.ariaLabel, { noun: scoreNoun })}
        onPointerDown={logic.onPointerDown}
        onPointerMove={logic.onPointerMove}
        onPointerUp={logic.onPointerUp}
        onPointerCancel={logic.onPointerUp}
        onKeyDown={logic.onKeyDown}
      >
        <span className="track" aria-hidden="true" />
        {/* one snap tick per card; the presented card's tick hides under
            the thumb (tokens §5) */}
        {logic.model.pct.map((position, index) =>
          index === shown ? null : (
            <span
              key={sortedCards[index].cardId}
              className="tick"
              aria-hidden="true"
              style={{ insetInlineStart: `${position}%` }}
            />
          ),
        )}
        <span
          className="thumb"
          aria-hidden="true"
          style={{ insetInlineStart: `${thumbPct}%` }}
        />
        <span
          className="slider-tip"
          aria-hidden="true"
          style={{ insetInlineStart: `${thumbPct}%` }}
        >
          {tipText}
        </span>
      </div>
    </div>
  );
};
