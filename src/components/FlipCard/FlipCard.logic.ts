'use client';

/**
 * FlipCard logic — keyboard handling and localized aria copy (cleaner L-6).
 *
 * The flip state stays CONTROLLED by the parent so a newly presented card
 * always arrives face-down (FR-2.3/2.4). The keydown handler only fires for
 * the card element itself (target guard) so Enter/Space on the inner
 * "Show answer" button can never flip the card (FR-16.3).
 */
import { useCallback } from 'react';
import type { KeyboardEvent } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import type { FlipCardProps } from './FlipCard.types';

export interface FlipCardLogic {
  /** State-aware, localized label for the card button (FR-10.3). */
  ariaLabel: string;
  /** Enter/Space flips (Space scroll prevented) — FR-3.4/FR-10.3. */
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

export function useFlipCardLogic(props: FlipCardProps): FlipCardLogic {
  const { deck, flipped, onToggle, locale } = props;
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

  const template = flipped ? dict.play.cardAriaFaceUp : dict.play.cardAriaFaceDown;
  return {
    ariaLabel: fillTemplate(locale, template, { deck: deck.name }),
    onKeyDown,
  };
}
