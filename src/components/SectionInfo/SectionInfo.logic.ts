/**
 * SectionInfo logic — whether the (i) is open: its own state when it
 * shows a note, or the section's when it opens something of its own.
 */
import { useCallback, useId, useState } from 'react';
import type { SectionInfoLogic, SectionInfoProps } from './SectionInfo.types';

export function useSectionInfoLogic({ open, onToggle }: Pick<SectionInfoProps, 'open' | 'onToggle'>): SectionInfoLogic {
  const [own, setOwn] = useState(false);
  const noteId = useId();
  const toggle = useCallback(() => (onToggle ? onToggle() : setOwn((v) => !v)), [onToggle]);
  return { isOpen: onToggle ? !!open : own, toggle, noteId };
}
