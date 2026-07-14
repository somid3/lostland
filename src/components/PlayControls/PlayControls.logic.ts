/**
 * PlayControls logic — every button label lives here (cleaner M-2: the
 * "Finish ›" ternary leaves the TSX), localized via the dictionaries.
 * Pure functions — the component itself stays presentational.
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { fillTemplate } from '@/i18n/format';

/** Random-mode primary label: Draw card → Draw next card → warm finish. */
export function drawButtonLabel(
  dict: Dictionary,
  drawnCount: number,
  remaining: number,
): string {
  if (drawnCount === 0) return dict.play.drawCard;
  if (remaining === 0) return dict.play.drawFinish;
  return dict.play.drawNext;
}

/** "Card K of N" (localized digits; tracks the slider preview, FR-13.5). */
export function stepIndicatorText(
  locale: Locale,
  dict: Dictionary,
  displayIndex: number,
  total: number,
): string {
  return fillTemplate(locale, dict.play.cardOf, { k: displayIndex + 1, n: total });
}

/** Next becomes "Finish ›" on the last card (FR-2.6). */
export function nextButtonLabel(dict: Dictionary, index: number, total: number): string {
  return index === total - 1 ? dict.play.finish : dict.play.next;
}

/** Previous is disabled on card 1. */
export function canStepBack(index: number): boolean {
  return index > 0;
}
