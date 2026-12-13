'use client';

/**
 * WorldCard logic — the passage's place in the program (lib/world-program),
 * its bookmark in Saved (lib/bookmarks, the same store Daily uses), the
 * share sheet, and the song list. All kept on this device.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { FEAST_DECKS } from '@/data/feast-decks';
import { bahaiDayForDate } from '@/lib/bahai-calendar.mjs';
import { useBookmarks } from '@/lib/bookmarks';
import type { NewBookmark } from '@/lib/bookmarks';
import { useWorldProgram } from '@/lib/world-program';
import { shareNotice } from '@/lib/world-share';
import type { InitialTint } from '@/lib/initials';
import type { ShareContent } from '@/lib/share-card';
import type { WorldCardProps } from './WorldCard.types';

export interface WorldCardLogic {
  /** Rose for quotes and stories, blue for prayers (as on Daily). */
  tint: InitialTint;
  inProgram: boolean;
  toggleProgram: () => void;
  saved: boolean;
  toggleSaved: () => void;
  sharing: ShareContent | null;
  share: () => void;
  closeShare: () => void;
  songOpen: boolean;
  openSong: () => void;
  closeSong: () => void;
  /** The Listen button, which gets the focus back when the list closes. */
  songButton: RefObject<HTMLButtonElement | null>;
}

/** This Bahá'í month's scene — the one Daily shows today — for the top of
 *  a shared picture (Ayyám-i-Há borrows Mulk's, as on Daily). */
function monthArt(): string | null {
  const day = bahaiDayForDate(new Date());
  if (!day) return null;
  const month = day.month ?? 18;
  return FEAST_DECKS.find((deck) => deck.feastMonth === month)?.coverImage ?? null;
}

export function useWorldCardLogic({ passage }: WorldCardProps): WorldCardLogic {
  const program = useWorldProgram();
  const bookmarks = useBookmarks();
  const [sharing, setSharing] = useState<ShareContent | null>(null);
  const [songOpen, setSongOpen] = useState(false);
  const songButton = useRef<HTMLButtonElement>(null);
  const closeSong = useCallback(() => {
    setSongOpen(false);
    requestAnimationFrame(() => songButton.current?.focus());
  }, []);

  // saved as Daily saves: the paragraphs joined by blank lines, with the
  // one-line citation, so a passage Daily also shows is saved only once
  const text = passage.paras.join('\n\n');
  const { author, source } = passage.short;
  const tint: InitialTint = passage.kind === 'prayer' ? 'blue' : 'rose';

  // Escape closes the song list
  useEffect(() => {
    if (!songOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && closeSong();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [songOpen, closeSong]);

  const entry = (): NewBookmark => ({
    text,
    author,
    source,
    kind: passage.kind,
    partial: passage.excerpt,
    art: monthArt(),
    dateLabel: '',
    notice: shareNotice(passage.url),
    url: passage.url,
  });

  return {
    tint,
    inProgram: program.has(passage.id),
    toggleProgram: () => program.toggle(passage.id),
    saved: bookmarks.has({ text, source }),
    toggleSaved: () => bookmarks.toggle(entry()),
    sharing,
    share: () => setSharing({ text, author, source, art: monthArt(), notice: shareNotice(passage.url), tint }),
    closeShare: useCallback(() => setSharing(null), []),
    songOpen,
    openSong: () => setSongOpen(true),
    closeSong,
    songButton,
  };
}
