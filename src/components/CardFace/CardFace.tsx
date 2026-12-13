/**
 * CardFace — rendering only (sizing policy in CardFace.logic.ts).
 * THE single implementation of the grayscale content face (cleaner H-3):
 * top deckmark strip, centered serif question, optional two-tap answer
 * block (FR-16), and the localized "ScoreNoun: N" corner at the bottom
 * inline-end — bottom-right in LTR, bottom-LEFT in fa (FR-17.7).
 *
 * Consumers: FlipCard's front face, the 404 joke card, and the reading
 * overlay (FR-15.2) — which is why this face must never be hand-copied.
 *
 * Sizing contract: fills its parent (100% × 100%); the PARENT owns the
 * dimensions (var(--card-w) × var(--card-h)) and any 3D machinery. The
 * reading overlay re-types the internals via a documented seam
 * (ReadingOverlay.styles.css) instead of scaling anything.
 */
import type { MouseEvent } from 'react';
import { isLongPrompt } from './CardFace.logic';
import type { CardFaceProps } from './CardFace.types';
import './CardFace.styles.css';

export const CardFace = (props: CardFaceProps) => {
  const {
    title,
    prompt,
    scoreText,
    answer,
    answerShown = false,
    onShowAnswer,
    showAnswerLabel,
    answerEyebrow,
    numberText,
    interactive = true,
  } = props;

  /** Second tap: reveal, never flip (FR-16.3). */
  const handleShowAnswer = (event: MouseEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    onShowAnswer?.();
  };

  return (
    <div className="card-face">
      {/* tiny deck reminder for when the phone is passed around */}
      <span className="face-deckmark">{title}</span>

      <p className={`face-prompt${isLongPrompt(prompt) ? ' is-long' : ''}`}>
        {prompt}
      </p>

      {/* two-tap trivia (FR-16.1): question first, answer unfolds on tap;
          the 234 non-trivia cards render nothing here (FR-16.2) */}
      {answer && (
        <div className={`face-answer-zone${answerShown ? ' is-shown' : ''}`}>
          {!answerShown && onShowAnswer && (
            <button
              type="button"
              className="face-answer-btn"
              onClick={handleShowAnswer}
              tabIndex={interactive ? 0 : -1}
            >
              {showAnswerLabel}
            </button>
          )}
          <div className="face-answer-reveal">
            <div>
              <span className="face-answer-eyebrow">{answerEyebrow}</span>
              <p className="face-answer-text">{answer}</p>
            </div>
          </div>
        </div>
      )}

      {/* the card's own number, opposite the score — decorative, so two
          cards drawn one after another never look identical */}
      {numberText && (
        <span className="face-number" aria-hidden="true">
          {numberText}
        </span>
      )}

      {/* exact localized corner format "ScoreNoun: N" (FR-3.5/FR-17.6) */}
      <span className="face-score">{scoreText}</span>
    </div>
  );
};
