'use client';
/**
 * SectionInfo logic — whether the (i)'s dialog is open. Escape closes it, and
 * focus goes back to the (i) so a keyboard visitor stays where they were.
 * The X closes the whole description for good: the choice is kept by
 * lib/hidden-taglines, and the stylesheet does the hiding.
 */
import { useCallback, useEffect, useId, useRef, useState } from 'react';
import { hideTagline, type TaglineId } from '@/lib/hidden-taglines';
import type { SectionInfoLogic } from './SectionInfo.types';

export function useSectionInfoLogic(hideId?: TaglineId): SectionInfoLogic {
  const [isOpen, setIsOpen] = useState(false);
  const titleId = useId();
  const buttonRef = useRef<HTMLButtonElement>(null);

  const close = useCallback(() => {
    setIsOpen(false);
    buttonRef.current?.focus();
  }, []);
  const toggle = useCallback(() => setIsOpen((v) => !v), []);
  const hide = useCallback(() => {
    if (hideId) hideTagline(hideId);
  }, [hideId]);

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [isOpen, close]);

  return { isOpen, toggle, close, hide, titleId, buttonRef };
}
