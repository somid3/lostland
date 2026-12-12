'use client';

/**
 * FlipCard — rendering only (logic in FlipCard.logic.ts).
 * A 5:8 game-scale playing card: colorful cover face-down, the shared
 * CardFace face-up (cleaner H-3). The content lives on the backface-hidden
 * front face — aria-hidden while face-down — so it is never readable until
 * the user flips (FR-3.3).
 *
 * Structure note: the deal-in entrance animates a WRAPPER so its keyframes
 * never fight the persistent dealt-tilt transform on .ff-scene (FR-12.5).
 * The wrapper's animationend is the "landed" signal (see FlipCard.logic).
 *
 * Each card can carry its own small number ("No. 12") on BOTH sides, so
 * cards dealt one after another never look identical.
 *
 * Known ARIA trade-off (documented in implementation-notes.md): trivia
 * cards render a real "Show answer" button inside the role="button" card,
 * exactly like the designer's reference mockup. Click/keyboard isolation
 * is enforced (stopPropagation + keydown target guard, FR-16.3).
 */
import { CardFace } from '@/components/CardFace';
import { DeckCover } from '@/components/DeckCover';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, formatScoreCorner } from '@/i18n/format';
import { useFlipCardLogic } from './FlipCard.logic';
import type { FlipCardProps } from './FlipCard.types';
import './FlipCard.styles.css';

export const FlipCard = (props: FlipCardProps) => {
  const {
    deck,
    card,
    flipped,
    onToggle,
    locale,
    dealt,
    tilted,
    answerShown,
    onShowAnswer,
  } = props;
  const logic = useFlipCardLogic(props);
  const dict = getDictionary(locale);

  const sceneClass =
    'ff-scene' +
    (tilted ? ' is-dealt' : '') +
    (tilted && flipped ? ' is-straight' : '');

  return (
    <div
      className={`deal-wrap${dealt ? ' deal-in' : ''}`}
      onAnimationEnd={logic.onAnimationEnd}
    >
      <div className={sceneClass}>
        <div
          className={`ff-card${flipped ? ' is-flipped' : ''}`}
          role="button"
          tabIndex={0}
          aria-pressed={flipped}
          aria-label={logic.ariaLabel}
          onClick={onToggle}
          onKeyDown={logic.onKeyDown}
        >
          {/* face-down side: the deck's cover — static imagery only on the
              table (FR-11.5: no Ken Burns, no video on the play screen) */}
          <div className="ff-face ff-face--back">
            <DeckCover
              deck={deck}
              kenBurns="off"
              alt={fillTemplate(locale, dict.card.coverAlt, { deck: deck.name })}
            />
            {/* the same small number on the back: a new card already looks
                different while it is still sliding in (decorative) */}
            {logic.numberText && (
              <span className="ff-back-number" aria-hidden="true">
                {logic.numberText}
              </span>
            )}
          </div>

          {/* content side: the shared grayscale face (FR-3.2, cleaner H-3);
              hidden from AT until flipped (FR-3.3) */}
          <div className="ff-face ff-face--front" aria-hidden={!flipped}>
            <CardFace
              title={deck.name}
              prompt={card.question}
              scoreText={formatScoreCorner(locale, dict, deck.scoreNoun, card.score)}
              answer={card.answer}
              answerShown={answerShown}
              onShowAnswer={onShowAnswer}
              showAnswerLabel={dict.card.showAnswer}
              answerEyebrow={dict.card.answerEyebrow}
              numberText={logic.numberText}
              interactive={flipped}
            />
          </div>
        </div>
      </div>
    </div>
  );
};
