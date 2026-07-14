'use client';

/**
 * DrawPile logic — thinning-stack math and localized counter copy
 * (cleaner L-4: the meter width math lives here, not in the TSX).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, formatNumber } from '@/i18n/format';
import type { DrawPileProps } from './DrawPile.types';

export interface DrawPileLogic {
  /** Ghost edges under the cover: >75% → 3 · >50% → 2 · >25% → 1 · ≤25% → 0. */
  ghostEdges: number;
  /** Meter fill width, e.g. "62.5%" (cleaner L-4). */
  meterWidth: string;
  /** Localized "X of N cards remaining" (FR-2.5/17.6). */
  counterText: string;
  /** Localized pile/chip aria-label. */
  ariaLabel: string;
  /** Count-badge digits printed on the pile (FR-12.5) — localized. */
  badgeText: string;
  /** Mobile chip line, localized "X of N left". */
  chipText: string;
}

export function useDrawPileLogic(props: DrawPileProps): DrawPileLogic {
  const { deck, remaining, total, locale } = props;
  const dict = getDictionary(locale);
  const ratio = total > 0 ? remaining / total : 0;

  return {
    // The pile visibly thins as the deck depletes (Zeigarnik/Goal-gradient).
    ghostEdges: ratio > 0.75 ? 3 : ratio > 0.5 ? 2 : ratio > 0.25 ? 1 : 0,
    meterWidth: `${ratio * 100}%`,
    counterText: fillTemplate(locale, dict.play.remainingLine, { remaining, total }),
    ariaLabel: fillTemplate(locale, dict.play.pileAria, { deck: deck.name, remaining }),
    badgeText: formatNumber(locale, remaining),
    chipText: fillTemplate(locale, dict.play.chipLeft, { remaining, total }),
  };
}
