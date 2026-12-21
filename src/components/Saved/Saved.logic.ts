'use client';

/**
 * Saved logic — the visitor's saved passages (lib/bookmarks, kept on this
 * device), gathered in lists: which list is shown, making, renaming and
 * deleting lists, moving a passage or song up or down, and the share
 * sheet for any one passage.
 *
 * The folded corner unsaves a passage from the list shown, but the passage
 * stays on the page, its corner unfolded, so a mistaken tap can be undone
 * with another tap. It leaves the page only with the next visit. A World
 * program kept from before becomes a list of its own the first time Saved opens (lib/program-to-list).
 */
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { dirOf } from '@/data/daily-languages';
import { getDictionary } from '@/i18n/get-dictionary';
import { DEFAULT_LIST, inListOrder, listsOf, useBookmarks } from '@/lib/bookmarks';
import type { Bookmark } from '@/lib/bookmarks';
import type { CardSong } from '@/data/music/types';
import { useKeptSongs } from '@/lib/kept-songs';
import { tintFor } from '@/lib/initials';
import { moveProgramToList } from '@/lib/program-to-list';
import { savedPrintHref } from '@/lib/routes';
import type { ShareContent } from '@/lib/share-card';
import type { SavedProps } from './Saved.types';

export interface SavedListTab {
  id: string;
  name: string;
  count: number;
  current: boolean;
}

/** The small form for a list's name: a new list, or the shown one renamed. */
export interface NameForm {
  mode: 'new' | 'rename';
  value: string;
}

/** A passage on the page: saved in the list shown, or just unsaved. */
export interface SavedItem {
  item: Bookmark;
  /** Stable while it is unsaved and saved again (its id may change). */
  key: string;
  saved: boolean;
}

export interface SavedLogic {
  tabs: SavedListTab[];
  /** The list shown. */
  current: SavedListTab;
  isDefault: boolean;
  show: (id: string) => void;
  /** The passages in the list shown, in the visitor's order (newest first
   *  until they move one), with any just unsaved. */
  items: SavedItem[];
  /** Moves the passage at this place up (-1) or down (+1) in the list shown. */
  move: (index: number, delta: -1 | 1) => void;
  /** The printable devotional of the list shown (passages and songs). */
  printHref: string;
  /** True if the list shown has anything to print. */
  canPrint: boolean;
  /** The list shown, which the cards' corners save to and unsave from. */
  currentId: string;
  /** A card's corner took the passage out of the list shown: it stays on
   *  the page, unfolded, until the next visit. */
  keep: (item: Bookmark) => void;
  nameForm: NameForm | null;
  startNew: () => void;
  startRename: () => void;
  setName: (value: string) => void;
  submitName: (e: FormEvent) => void;
  cancelName: () => void;
  /** Delete list: the first tap arms it ("Confirm?"), the second deletes.
   *  A tap anywhere else, or another list shown, disarms it. */
  deleteArmed: boolean;
  deleteList: () => void;
  sharing: ShareContent | null;
  share: (item: Bookmark) => void;
  closeShare: () => void;
  /** A saved song's card, from /api/music (none while it loads, or if it
   *  has left the catalog). */
  songOf: (item: Bookmark) => CardSong | null;
}

/** The notice of passages saved before it was kept with them (all English). */
const NOTICE = '© Bahá’í International Community · bahai.org/library';

/** A saved passage's language and writing direction (English before languages were kept). */
export const savedLang = (item: Bookmark) => {
  const lang = item.lang ?? 'en';
  return { lang, dir: dirOf(lang) };
};

/** One passage, whatever its id: its words and their source. */
const keyOf = (b: Bookmark) => `${b.source}\n${b.text}`;

export function useSavedLogic({ locale }: SavedProps): SavedLogic {
  const dict = getDictionary(locale).daily;
  const bookmarks = useBookmarks();
  const [shown, setShown] = useState(DEFAULT_LIST);
  const [nameForm, setNameForm] = useState<NameForm | null>(null);
  const [sharing, setSharing] = useState<ShareContent | null>(null);
  // passages unsaved on this visit, each with the list it was taken from
  const [deleteArmed, setDeleteArmed] = useState(false);
  // a tap anywhere but the armed button disarms it
  useEffect(() => {
    if (!deleteArmed) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as Element).closest?.('.saved-delete')) setDeleteArmed(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setDeleteArmed(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [deleteArmed]);
  const [unsaved, setUnsaved] = useState<{ item: Bookmark; list: string }[]>([]);

  useEffect(() => moveProgramToList(dict.programList), [dict.programList]);

  const tabs: SavedListTab[] = bookmarks.lists.map((list) => ({
    id: list.id,
    name: list.name ?? dict.saved,
    count: bookmarks.items.filter((b) => listsOf(b).includes(list.id)).length,
    current: false,
  }));
  // a list deleted (here or in another tab) falls back to the default
  const currentId = tabs.some((t) => t.id === shown) ? shown : DEFAULT_LIST;
  for (const t of tabs) t.current = t.id === currentId;
  const current = tabs.find((t) => t.current) ?? tabs[0];

  const inList = bookmarks.items.filter((b) => listsOf(b).includes(currentId));
  const savedKeys = new Set(inList.map(keyOf));
  const order = bookmarks.order[currentId];
  const items: SavedItem[] = inListOrder(
    [
      ...inList.map((item) => ({ item, saved: true })),
      ...unsaved.filter((u) => u.list === currentId && !savedKeys.has(keyOf(u.item))).map((u) => ({ item: u.item, saved: false })),
    ].map((e) => ({ ...e, id: e.item.id, savedAt: e.item.savedAt })),
    order,
  ).map(({ item, saved }) => ({ item, saved, key: keyOf(item) }));
  /* the songs on the page, fetched by id (the catalog stays on the server) */
  const songIds = items.flatMap((e) => (e.item.kind === 'song' && e.item.songId ? [e.item.songId] : []));
  const songs = useKeptSongs(songIds);

  return {
    tabs,
    current,
    isDefault: currentId === DEFAULT_LIST,
    show: (id) => {
      setShown(id);
      setNameForm(null);
      setDeleteArmed(false);
    },
    items,
    move: (index, delta) => {
      const to = index + delta;
      if (to < 0 || to >= items.length) return;
      const ids = items.map((e) => e.item.id);
      [ids[index], ids[to]] = [ids[to], ids[index]];
      bookmarks.setOrder(currentId, ids);
    },
    printHref: savedPrintHref(locale, currentId),
    canPrint: items.some((e) => e.saved),
    currentId,
    keep: (item) => setUnsaved((list) => [...list.filter((u) => !(u.list === currentId && keyOf(u.item) === keyOf(item))), { item, list: currentId }]),
    nameForm,
    startNew: () => setNameForm({ mode: 'new', value: '' }),
    startRename: () => setNameForm({ mode: 'rename', value: current.name }),
    setName: (value) => setNameForm((f) => (f ? { ...f, value } : f)),
    submitName: (e) => {
      e.preventDefault();
      if (!nameForm || !nameForm.value.trim()) return;
      if (nameForm.mode === 'new') {
        const id = bookmarks.createList(nameForm.value);
        if (id) setShown(id);
      } else bookmarks.renameList(currentId, nameForm.value);
      setNameForm(null);
    },
    cancelName: () => setNameForm(null),
    deleteArmed,
    deleteList: () => {
      if (currentId === DEFAULT_LIST) return;
      if (!deleteArmed) return setDeleteArmed(true);
      setDeleteArmed(false);
      bookmarks.deleteList(currentId);
      setShown(DEFAULT_LIST);
    },
    sharing,
    share: (item) =>
      setSharing({
        text: item.text,
        author: item.author,
        source: item.source,
        art: item.art,
        notice: item.notice ?? NOTICE,
        // a Themes story is drawn like a quote
        tint: tintFor(item.kind === 'prayer' ? 'prayer' : 'quote'),
        ...savedLang(item),
      }),
    closeShare: useCallback(() => setSharing(null), []),
    songOf: (item) => (item.songId && songs?.get(item.songId)) || null,
  };
}
