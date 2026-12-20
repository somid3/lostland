'use client';

/**
 * The folded corner's saving, for cards that are not passages (a song on
 * Music and Saved). It does what PassageCard.logic does for the writings:
 *
 *  - Not saved: the corner opens the "Save to" panel (the default list
 *    ticked to begin with); with only the default list it saves at once.
 *  - Saved: the corner takes it out of the first list it is in (on Saved,
 *    the list shown), and a short note that fades says which list.
 */
import { useCallback, useEffect, useState } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Locale } from '@/i18n/config';
import { DEFAULT_LIST, useBookmarks } from '@/lib/bookmarks';
import type { NewBookmark } from '@/lib/bookmarks';

/** How long the note stays before it is gone (it fades at the end). */
const NOTE_MS = 2600;

export interface SaveCorner {
  saved: boolean;
  /** Pressed just now: the corner turns over in motion. */
  turning: boolean;
  label: string;
  onCorner: () => void;
  /** The entry the "Save to" panel is open for. */
  panelEntry: NewBookmark | null;
  closePanel: () => void;
  onSaved: () => void;
  note: { text: string; key: number } | null;
}

export function useSaveCorner(
  entry: NewBookmark,
  { locale, scope, onUnsaved }: { locale: Locale; scope?: string; onUnsaved?: (listId: string) => void },
): SaveCorner {
  const dict = getDictionary(locale).daily;
  const bookmarks = useBookmarks();
  const [open, setOpen] = useState(false);
  const [turning, setTurning] = useState(false);
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);

  const inLists = bookmarks.listsFor(entry);
  const several = bookmarks.lists.length > 1;
  const saved = scope ? inLists.includes(scope) : inLists.length > 0;

  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), NOTE_MS);
    return () => window.clearTimeout(t);
  }, [note]);

  return {
    saved,
    turning,
    label: saved ? dict.changeLists : dict.bookmark,
    onCorner: () => {
      if (!saved) {
        if (several) return setOpen((o) => !o);
        setTurning(true);
        bookmarks.setInList(entry, scope ?? DEFAULT_LIST, true);
        return;
      }
      const from = scope ?? bookmarks.lists.map((l) => l.id).find((id) => inLists.includes(id)) ?? DEFAULT_LIST;
      const list = bookmarks.lists.find((l) => l.id === from);
      setTurning(true);
      bookmarks.setInList(entry, from, false);
      if (several) setNote({ text: dict.removedFrom.replace('{name}', list?.name ?? dict.saved), key: Date.now() });
      onUnsaved?.(from);
    },
    panelEntry: several && open ? entry : null,
    closePanel: useCallback(() => setOpen(false), []),
    onSaved: () => setTurning(true),
    note,
  };
}
