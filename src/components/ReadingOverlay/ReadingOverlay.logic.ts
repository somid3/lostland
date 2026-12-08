'use client';

/**
 * ReadingOverlay logic — dialog behavior (FR-15.3):
 *   - initial focus on ✕; Tab/Shift-Tab trapped among the overlay's
 *     controls (✕ ⇄ Show answer);
 *   - Esc closes; scrim click (target === scrim) closes;
 *   - body scroll locked while open (class, styles in the CSS file).
 * Focus RETURN to the Enlarge trigger is the caller's job (it owns the
 * trigger ref) — invoked via onClose.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { MouseEvent } from 'react';
import type { ReadingOverlayProps } from './ReadingOverlay.types';

export interface ReadingOverlayLogic {
  overlayRef: React.RefObject<HTMLDivElement | null>;
  closeRef: React.RefObject<HTMLButtonElement | null>;
  onScrimClick: (event: MouseEvent<HTMLDivElement>) => void;
  /** The share sheet for this prompt. */
  sharing: boolean;
  openShare: () => void;
  closeShare: () => void;
}

export function useReadingOverlayLogic(props: ReadingOverlayProps): ReadingOverlayLogic {
  const { onClose } = props;
  const overlayRef = useRef<HTMLDivElement>(null);
  const closeRef = useRef<HTMLButtonElement>(null);

  // Scrim tap dismisses — only when the scrim ITSELF was hit (FR-15.3).
  const onScrimClick = useCallback(
    (event: MouseEvent<HTMLDivElement>) => {
      if (event.target === overlayRef.current) onClose();
    },
    [onClose],
  );

  useEffect(() => {
    const overlay = overlayRef.current;
    // Body scroll lock while open (FR-15.3).
    document.body.classList.add('overlay-open');
    // Initial focus: the close button (interaction-spec §3).
    closeRef.current?.focus();

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        if (document.querySelector('.share-scrim')) return; // the share sheet closes first
        event.preventDefault();
        onClose();
        return;
      }
      if (event.key !== 'Tab' || !overlay) return;
      // Focus trap: cycle among the overlay's focusable controls.
      const focusable = overlay.querySelectorAll<HTMLElement>('button');
      if (focusable.length === 0) return;
      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.body.classList.remove('overlay-open');
    };
  }, [onClose]);

  // Share this prompt as a picture (the shared ShareSheet does the work).
  const [sharing, setSharing] = useState(false);
  const openShare = useCallback(() => setSharing(true), []);
  const closeShare = useCallback(() => setSharing(false), []);

  return { overlayRef, closeRef, onScrimClick, sharing, openShare, closeShare };
}
