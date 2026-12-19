'use client';

/**
 * WorldCard logic — the passage's bookmark in Saved (lib/bookmarks, the
 * same store Daily uses) and the lists it is in, the share sheet, and the
 * song list. All kept on this device.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import type { RefObject } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { DEFAULT_LIST, useBookmarks } from '@/lib/bookmarks';
import type { NewBookmark } from '@/lib/bookmarks';
import { moveProgramToList } from '@/lib/program-to-list';
import { monthArt, worldBookmark } from '@/lib/world-bookmark';
import { shareNotice } from '@/lib/world-share';
import type { InitialTint } from '@/lib/initials';
import type { ShareContent } from '@/lib/share-card';
import type { WorldCardProps } from './WorldCard.types';

export interface WorldCardLogic {
  /** Rose for quotes and stories, blue for prayers (as on Daily). */
  tint: InitialTint;
  saved: boolean;
  /** True just after Save was pressed: the corner turns over in motion. */
  turning: boolean;
  /** Saves to the default list (if new) and opens the list picker. */
  openSave: () => void;
  /** The passage as Saved keeps it, while the list picker is open. */
  picking: NewBookmark | null;
  closePicker: () => void;
  sharing: ShareContent | null;
  share: () => void;
  closeShare: () => void;
  songOpen: boolean;
  openSong: () => void;
  closeSong: () => void;
  /** The Listen button, which gets the focus back when the list closes. */
  songButton: RefObject<HTMLButtonElement | null>;
}

export function useWorldCardLogic({ locale, passage }: WorldCardProps): WorldCardLogic {
  const bookmarks = useBookmarks();
  const [picking, setPicking] = useState<NewBookmark | null>(null);
  const [turning, setTurning] = useState(false);
  const [sharing, setSharing] = useState<ShareContent | null>(null);
  const [songOpen, setSongOpen] = useState(false);
  const songButton = useRef<HTMLButtonElement>(null);
  const closeSong = useCallback(() => {
    setSongOpen(false);
    requestAnimationFrame(() => songButton.current?.focus());
  }, []);

  // a program kept from before becomes a saved list (once)
  useEffect(() => moveProgramToList(getDictionary(locale).daily.programList), [locale]);

  // saved as Daily saves (lib/world-bookmark), so it is saved only once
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

  return {
    tint,
    saved: bookmarks.has({ text, source }),
    turning,
    // as on Daily: saving opens the lists panel; unsaving takes the passage
    // out of the default list, opening the panel only if it is in others
    openSave: () => {
      const entry = worldBookmark(passage);
      if (!bookmarks.has(entry)) {
        setTurning(true);
        bookmarks.save(entry);
        setPicking(entry);
        return;
      }
      const others = bookmarks.listsFor(entry).filter((l) => l !== DEFAULT_LIST);
      bookmarks.setInList(entry, DEFAULT_LIST, false);
      setPicking(others.length ? entry : null);
    },
    picking,
    closePicker: useCallback(() => setPicking(null), []),
    sharing,
    share: () => setSharing({ text, author, source, art: monthArt(), notice: shareNotice(passage.url), tint }),
    closeShare: useCallback(() => setSharing(null), []),
    songOpen,
    openSong: () => setSongOpen(true),
    closeSong,
    songButton,
  };
}
