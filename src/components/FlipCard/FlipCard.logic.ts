'use client';

/**
 * FlipCard logic — keyboard handling, localized aria copy (cleaner L-6),
 * the card's number text, and the "landed" report after the deal-in.
 *
 * The flip state stays CONTROLLED by the parent so a newly presented card
 * always arrives face-down (FR-2.3/2.4). The keydown handler only fires for
 * the card element itself (target guard) so Enter/Space on the inner
 * "Show answer" button can never flip the card (FR-16.3).
 *
 * Landing: the parent may turn a freshly drawn card face-up by itself, but
 * only once the deal-in entrance has finished, so the flip never fights the
 * slide. `onLanded` fires exactly once per mounted card: on the entrance's
 * own animationend, or straight after mount when there is no entrance to
 * wait for — a settled card (no deal-in) or reduced motion, where the
 * global kill switch removes the animation and the reveal becomes instant.
 */
import { useCallback, useEffect, useRef } from 'react';
import type { AnimationEvent, KeyboardEvent } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import type { FlipCardProps } from './FlipCard.types';

export interface FlipCardLogic {
  /** State-aware, localized label for the card button (FR-10.3). */
  ariaLabel: string;
  /** Enter/Space flips (Space scroll prevented) — FR-3.4/FR-10.3. */
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
  /** On the deal wrapper: its own entrance ended → the card has landed. */
  onAnimationEnd: (event: AnimationEvent<HTMLDivElement>) => void;
  /** "No. 12" in the locale's digits; '' when the card carries no number. */
  numberText: string;
}

export function useFlipCardLogic(props: FlipCardProps): FlipCardLogic {
  const { deck, flipped, onToggle, locale, dealt, onLanded, number } = props;
  const dict = getDictionary(locale);

  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      // Only the card surface flips — never a child control (FR-16.3).
      if (event.target !== event.currentTarget) return;
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        onToggle();
      }
    },
    [onToggle],
  );

  /* ---- landing: report it once per mounted card ---------------------- */
  const landedRef = useRef(false);
  const land = useCallback(() => {
    if (landedRef.current) return;
    landedRef.current = true;
    onLanded?.();
  }, [onLanded]);

  const onAnimationEnd = useCallback(
    (event: AnimationEvent<HTMLDivElement>) => {
      // The wrapper's own deal-in only — never an animation bubbling up
      // from inside the card.
      if (event.target === event.currentTarget) land();
    },
    [land],
  );

  // No entrance to wait for: landed at once (the ref keeps it to once).
  useEffect(() => {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!dealt || reduced) land();
  }, [dealt, land]);

  const template = flipped ? dict.play.cardAriaFaceUp : dict.play.cardAriaFaceDown;
  return {
    ariaLabel: fillTemplate(locale, template, { deck: deck.name }),
    onKeyDown,
    onAnimationEnd,
    numberText:
      number === undefined ? '' : fillTemplate(locale, dict.card.cardNumber, { n: number }),
  };
}
