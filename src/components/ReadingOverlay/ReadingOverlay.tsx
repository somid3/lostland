'use client';

/**
 * ReadingOverlay — rendering only (dialog behavior in .logic.ts).
 * Full-screen grayscale reading mode (FR-15): deep-ink scrim, a 5:8 card
 * at min(88vw, 460px) re-rendering the SHARED CardFace (FR-15.2 — the 3D
 * flip scene is never transform-scaled), caption beneath, fixed ✕.
 * Rendered through a portal so no transformed ancestor can capture the
 * fixed positioning. On the dark scrim the card is the ONLY bright object
 * (Von Restorff); focus rings are white (tokens §4).
 */
import { createPortal } from 'react-dom';
import { CardFace } from '@/components/CardFace';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { formatScoreCorner } from '@/i18n/format';
import { useReadingOverlayLogic } from './ReadingOverlay.logic';
import type { ReadingOverlayProps } from './ReadingOverlay.types';
import './ReadingOverlay.styles.css';

export const ReadingOverlay = (props: ReadingOverlayProps) => {
  const { deck, card, locale, answerShown, onShowAnswer, caption, onClose } = props;
  const logic = useReadingOverlayLogic(props);
  const dict = getDictionary(locale);

  return createPortal(
    <div
      ref={logic.overlayRef}
      className="reading-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={dict.reading.dialogAria}
      onClick={logic.onScrimClick}
    >
      <button
        ref={logic.closeRef}
        type="button"
        className="overlay-close"
        aria-label={dict.reading.closeAria}
        onClick={onClose}
      >
        ✕
      </button>
      {/* share this prompt as a picture */}
      <button type="button" className="overlay-share" aria-label={dict.daily.share} onClick={logic.openShare}>
        <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M8 10V2.5M5 5l3-3 3 3M3 9v4.5h10V9" />
        </svg>
      </button>

      {/* the reading card: same CardFace, reading-size type via the
          .reading-card seam (FR-15.1) — quiz included (FR-15.4/16.5) */}
      <div className="reading-card">
        <CardFace
          title={deck.name}
          prompt={card.question}
          scoreText={formatScoreCorner(locale, dict, deck.scoreNoun, card.score)}
          answer={card.answer}
          answerShown={answerShown}
          onShowAnswer={onShowAnswer}
          showAnswerLabel={dict.card.showAnswer}
          answerEyebrow={dict.card.answerEyebrow}
        />
      </div>

      <p className="reading-caption">{caption}</p>

      {logic.sharing && (
        <ShareSheet
          locale={locale}
          content={{ text: card.question, author: deck.name, source: dict.hub.ffTitle, art: deck.coverImage ?? null, dayScene: true, notice: 'lostland.com' }}
          filename={`lostland-${deck.deckId}`}
          onClose={logic.closeShare}
        />
      )}
    </div>,
    document.body,
  );
};
