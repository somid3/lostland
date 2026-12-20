'use client';

/**
 * PassageCard logic — the folded corner, the same on Daily, Themes and
 * Saved (they give the card the passage, as a bookmark entry):
 *
 *  - Not saved: the corner opens the "Save to" panel, floating over the
 *    card's top right (nothing on the page moves). The visitor ticks lists
 *    (the default list is ticked to begin with) and presses Save.
 *  - Saved: the corner takes the passage out of the first list it is in (on
 *    Saved, the list shown), at once, and a short note that fades says
 *    which list ("Removed from “Patience”"). Still in another list, the
 *    corner stays folded; another tap takes it out of the next.
 *  - With only the default list there is nothing to choose and nothing to
 *    name: the corner saves and unsaves at once, with no panel and no note.
 */
import { useCallback, useEffect, useState } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { DEFAULT_LIST, useBookmarks } from '@/lib/bookmarks';
import type { NewBookmark } from '@/lib/bookmarks';
import type { FlagTarget } from '@/lib/flag';
import type { PassageCardProps } from './PassageCard.types';

/** How long the note stays before it is gone (it fades at the end). */
const NOTE_MS = 2600;

export interface PassageCardLogic {
  saved: boolean;
  turning: boolean;
  saveLabel: string;
  onCorner: () => void;
  /** The passage the panel is open for (the card's, or Daily's selection). */
  panelEntry: (NewBookmark & { savedAt?: number }) | null;
  /** The lists ticked to begin with, and the list shown on Saved. */
  scope: string | undefined;
  closePanel: () => void;
  /** Save was pressed in the panel: the corner turns over in motion. */
  onSaved: () => void;
  /** The fading note, keyed so a second one starts afresh. */
  note: { text: string; key: number } | null;
  /** The source (and the tiny flag) are shown: the (i) was tapped. */
  sourceOpen: boolean;
  toggleSource: () => void;
  sourceLabel: string;
  /** What the tiny flag reports. */
  flagTarget: Omit<FlagTarget, 'from'>;
}

const keyOf = (e: { text: string; source: string }) => `${e.source}\n${e.text}`;

export function usePassageCardLogic(props: PassageCardProps): PassageCardLogic {
  const { entry, scope, onUnsaved, pick, onPickClose, locale } = props;
  const dict = getDictionary(locale).daily;
  const bookmarks = useBookmarks();
  const [open, setOpen] = useState(false);
  const [turnKey, setTurnKey] = useState('');
  const [note, setNote] = useState<{ text: string; key: number } | null>(null);
  // the passage whose source is open: another passage in the card (a new
  // day, another language) starts with its source closed
  const [sourceFor, setSourceFor] = useState('');

  const inLists = entry ? bookmarks.listsFor(entry) : [];
  const several = bookmarks.lists.length > 1;
  const { setInList } = bookmarks;
  const saved = scope ? inLists.includes(scope) : inLists.length > 0;
  const key = entry ? keyOf(entry) : '';

  // the note goes by itself
  useEffect(() => {
    if (!note) return;
    const t = window.setTimeout(() => setNote(null), NOTE_MS);
    return () => window.clearTimeout(t);
  }, [note]);

  const closePanel = useCallback(() => {
    setOpen(false);
    onPickClose?.();
  }, [onPickClose]);

  // Daily's selected words, with only the default list: saved straight in
  useEffect(() => {
    if (!pick || several) return;
    setInList(pick, DEFAULT_LIST, true);
    onPickClose?.();
  }, [pick, several, setInList, onPickClose]);

  return {
    saved,
    turning: !!key && turnKey === key,
    saveLabel: saved ? dict.changeLists : dict.bookmark,
    onCorner: () => {
      if (!entry) return;
      if (!saved) {
        if (several) return setOpen((o) => !o);
        setTurnKey(key);
        bookmarks.setInList(entry, scope ?? DEFAULT_LIST, true);
        return;
      }
      // out of the first list it is in, in the visitor's order of lists
      const from = scope ?? bookmarks.lists.map((l) => l.id).find((id) => inLists.includes(id)) ?? DEFAULT_LIST;
      const list = bookmarks.lists.find((l) => l.id === from);
      setTurnKey(key);
      bookmarks.setInList(entry, from, false);
      if (several) setNote({ text: dict.removedFrom.replace('{name}', list?.name ?? dict.saved), key: Date.now() });
      onUnsaved?.(from);
    },
    panelEntry: several ? (pick ?? (open ? entry : null)) : null,
    scope,
    closePanel,
    onSaved: () => setTurnKey(key),
    note,
    sourceOpen: !!key && sourceFor === key,
    toggleSource: () => setSourceFor((open) => (open === key ? '' : key)),
    sourceLabel: dict.sourceLabel,
    /** What the tiny flag reports: the passage's first words, its author
     *  and source, in the language it is shown in. */
    flagTarget: {
      type: 'text',
      kind: entry.kind,
      title: entry.text,
      by: entry.author,
      ref: entry.source,
      lang: entry.lang ?? props.lang,
    },
  };
}
