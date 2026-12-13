'use client';

/**
 * ShareSheet logic — builds the share card once the sheet opens, then
 * exports it as a PNG or a short looping video and hands the file to the
 * device's share sheet (download where sharing files is not supported).
 * The card is drawn in the light or dark mode on screen (lib/share-theme),
 * and redrawn if that mode changes while the sheet is open.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { cardToPng, cardToVideo, createShareCard, shareFile, videoFormat } from '@/lib/share-card';
import type { ShareCard } from '@/lib/share-card';
import { currentShareTheme, sharePalette, watchShareTheme } from '@/lib/share-theme';
import type { ShareTheme } from '@/lib/share-theme';
import type { ShareSheetProps } from './ShareSheet.types';

export interface ShareSheetLogic {
  /** The preview mounts the card's canvas into this element. */
  previewRef: React.RefObject<HTMLDivElement | null>;
  ready: boolean;
  busy: boolean;
  canVideo: boolean;
  shareImage: () => void;
  shareVideo: () => void;
  onScrimClick: (e: React.MouseEvent) => void;
}

export function useShareSheetLogic({ content, filename, onClose }: ShareSheetProps): ShareSheetLogic {
  const previewRef = useRef<HTMLDivElement | null>(null);
  const cardRef = useRef<ShareCard | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const [canVideo, setCanVideo] = useState(false);
  const [theme, setTheme] = useState<ShareTheme | null>(null);

  // follow the mode on screen: the visitor's choice, else the OS setting
  useEffect(() => {
    setTheme(currentShareTheme());
    return watchShareTheme(setTheme);
  }, []);

  useEffect(() => {
    if (!theme) return;
    let cancelled = false;
    setCanVideo(videoFormat() !== null);
    createShareCard(content, sharePalette()).then((card) => {
      if (cancelled) return;
      cardRef.current = card;
      previewRef.current?.replaceChildren(card.canvas);
      setReady(true);
    });
    return () => {
      cancelled = true;
    };
  }, [content, theme]);

  // Escape closes; the page behind does not scroll while the sheet is open
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = overflow;
    };
  }, [onClose]);

  const run = useCallback(
    async (make: (card: ShareCard) => Promise<{ blob: Blob; ext: string }>) => {
      const card = cardRef.current;
      if (!card || busy) return;
      setBusy(true);
      try {
        const { blob, ext } = await make(card);
        await shareFile(blob, `${filename}.${ext}`, content.author);
      } catch {
        /* nothing to share — leave the sheet open so they can try the image */
      } finally {
        setBusy(false);
      }
    },
    [busy, content.author, filename],
  );

  return {
    previewRef,
    ready,
    busy,
    canVideo,
    shareImage: () => run(async (card) => ({ blob: await cardToPng(card), ext: 'png' })),
    shareVideo: () => run((card) => cardToVideo(card)),
    onScrimClick: (e) => {
      if (e.target === e.currentTarget) onClose();
    },
  };
}
