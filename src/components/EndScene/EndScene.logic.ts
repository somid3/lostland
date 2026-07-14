/**
 * EndScene logic — copy + fan constants for the quiet grayscale
 * celebration. Pure functions (server-safe by convention D-2).
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { fillTemplate } from '@/i18n/format';

/** Localized "All N cards have hit the table — …" line. */
export function endCopy(locale: Locale, dict: Dictionary, total: number): string {
  return fillTemplate(locale, dict.end.copy, { n: total });
}

/** Fan rotations for the five white card backs (designer spec). */
export const FAN_ROTATIONS = [-26, -13, 0, 13, 26];
