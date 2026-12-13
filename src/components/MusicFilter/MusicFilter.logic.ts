'use client';

/**
 * MusicFilter logic — opening and closing one filter drop-down, and its
 * keyboard: Enter/Space (or ↓) on the button opens it and focuses the
 * first choice; ↑/↓, Home and End move between choices; Space ticks one;
 * Escape closes it and gives focus back to the button. A click or focus
 * outside closes it too.
 *
 * On a wide screen the popup hangs under its button; if that would run
 * off the screen it is aligned to the button's other edge. On a narrow
 * screen CSS turns it into a sheet from the bottom.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { FocusEvent, KeyboardEvent } from 'react';
import type { FilterGroup } from '@/components/Music/Music.types';
import type { MusicFilterLogic } from './MusicFilter.types';

const FOCUSABLE = 'input:not(:disabled), button';

export function useMusicFilterLogic(group: FilterGroup, onOpenChange: (open: boolean) => void): MusicFilterLogic {
  const [open, setOpenState] = useState(false);
  const setOpen = useCallback(
    (next: boolean) => {
      setOpenState(next);
      onOpenChange(next);
    },
    [onOpenChange],
  );
  const id = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const popupRef = useRef<HTMLDivElement | null>(null);

  const close = useCallback(() => {
    setOpen(false);
    buttonRef.current?.focus();
  }, [setOpen]);

  /* a press anywhere outside closes it (without stealing focus) */
  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [open, setOpen]);

  /* first focus inside, once, when it opens */
  useEffect(() => {
    if (!open) return;
    const first = popupRef.current?.querySelector<HTMLElement>('input:not(:disabled)');
    first?.focus({ preventScroll: true });
  }, [open]);

  /* keep the popup on screen: flip to the button's other edge if needed
     (measured again whenever the row may have moved it) */
  useLayoutEffect(() => {
    const pop = popupRef.current;
    if (!open || !pop) return;
    delete pop.dataset.align;
    const r = pop.getBoundingClientRect();
    if (r.right > window.innerWidth - 8 || r.left < 8) pop.dataset.align = 'end';
  }, [open, group.summary]);

  const onButtonKey = useCallback(
    (e: KeyboardEvent<HTMLButtonElement>) => {
      if (e.key === 'ArrowDown' && !open) {
        e.preventDefault();
        setOpen(true);
      }
    },
    [open, setOpen],
  );

  const onPopupKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        e.stopPropagation();
        close();
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key)) return;
      /* only what is shown ("Done" is hidden on wide screens) */
      const items = [...(popupRef.current?.querySelectorAll<HTMLElement>(FOCUSABLE) ?? [])].filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!items.length) return;
      e.preventDefault();
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : e.key === 'ArrowDown'
              ? (at + 1) % items.length
              : (at - 1 + items.length) % items.length;
      items[next].focus();
    },
    [close],
  );

  const onBlur = useCallback(
    (e: FocusEvent<HTMLDivElement>) => {
      const to = e.relatedTarget as Node | null;
      if (open && to && !wrapRef.current?.contains(to)) setOpen(false);
    },
    [open, setOpen],
  );

  const active = group.summary !== '';
  return {
    open,
    buttonId: `${id}-btn`,
    popupId: `${id}-pop`,
    wrapRef,
    buttonRef,
    popupRef,
    toggleOpen: useCallback(() => setOpen(!open), [open, setOpen]),
    close,
    onButtonKey,
    onPopupKey,
    onBlur,
    buttonText: active ? group.summary : group.label,
    buttonLabel: active ? `${group.label}: ${group.summary}` : group.label,
    active,
  };
}
