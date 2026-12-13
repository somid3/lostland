'use client';

/**
 * WorldProgramChip — the way from any World page to the program, with the
 * number of passages in it (the badge Daily's Saved chip has). Rendering
 * only; a client island, since the program lives on this device.
 */
import Link from 'next/link';
import { getDictionary } from '@/i18n/get-dictionary';
import { WORLD_ICON } from '@/lib/world-icons';
import { worldProgramHref } from '@/lib/routes';
import { useWorldProgramChipLogic } from './WorldProgramChip.logic';
import type { WorldProgramChipProps } from './WorldProgramChip.types';
import '@/components/Daily/Daily.styles.css';
import './WorldProgramChip.styles.css';

export const WorldProgramChip = ({ locale }: WorldProgramChipProps) => {
  const dict = getDictionary(locale).world;
  const logic = useWorldProgramChipLogic(locale);

  return (
    <Link className="daily-chip wchip" href={worldProgramHref(locale)}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={WORLD_ICON.program} />
      </svg>
      {dict.program}
      {logic.count && <span className="daily-count">{logic.count}</span>}
    </Link>
  );
};
