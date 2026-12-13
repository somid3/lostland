'use client';

/**
 * WorldProgramChip logic — how many passages the program on this device
 * holds, in the locale's digits; nothing until it has been read.
 */
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/i18n/format';
import { useWorldProgram } from '@/lib/world-program';

export interface WorldProgramChipLogic {
  /** "3" (fa "۳"), or null for an empty program. */
  count: string | null;
}

export function useWorldProgramChipLogic(locale: Locale): WorldProgramChipLogic {
  const { ids } = useWorldProgram();
  return { count: ids.length > 0 ? formatNumber(locale, ids.length) : null };
}
