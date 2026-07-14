/**
 * DeckHeader logic — copy helpers for the identity block.
 * Pure functions, no hook: DeckHeader holds no state of its own (the
 * server-component-compatible form of the logic-file convention, D-2).
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { formatCardCount } from '@/i18n/format';

/**
 * "16 cards" localized (cleaner L-1: v0's play header hardcoded
 * `${total} cards` and would have printed "1 cards"; v1 also localizes
 * digits — fa shows ۱۶).
 */
export function cardCountText(
  locale: Locale,
  dict: Dictionary,
  cardCount: number,
): string {
  return formatCardCount(locale, dict, cardCount);
}
