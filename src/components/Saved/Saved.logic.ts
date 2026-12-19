'use client';

/**
 * Saved logic — the visitor's saved passages (lib/bookmarks, kept on this
 * device), gathered in lists: which list is shown, making, renaming and
 * deleting lists, taking a passage out of the list shown, and the share
 * sheet for any one passage.
 *
 * The folded corner unsaves a passage from the list shown, but the passage
 * stays on the page, its corner unfolded, so a mistaken tap can be undone
 * with another tap. It leaves the page only with the next visit (or the
 * trash button, which takes it away at once). A World program kept from before becomes a
 * list of its own the first time Saved opens (lib/program-to-list).
 */
import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { dirOf } from '@/data/daily-languages';
import { getDictionary } from '@/i18n/get-dictionary';
import { DEFAULT_LIST, listsOf, useBookmarks } from '@/lib/bookmarks';
import type { Bookmark } from '@/lib/bookmarks';
import { tintFor } from '@/lib/initials';
import { moveProgramToList } from '@/lib/program-to-list';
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
  /** The passages in the list shown, newest first, with any just unsaved. */
  items: SavedItem[];
  /** The list shown, which the cards' corners save to and unsave from. */
  currentId: string;
  /** A card's corner took the passage out of the list shown: it stays on
   *  the page, unfolded, until the next visit. */
  keep: (item: Bookmark) => void;
  /** The trash button: takes the passage off the page at once. */
  removeFromList: (entry: SavedItem) => void;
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
}

/** The notice of passages saved before it was kept with them (all English). */
const NOTICE = '© Bahá’í International Community · bahai.org/library · lostland.com';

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
  const items: SavedItem[] = [
    ...inList.map((item) => ({ item, saved: true })),
    ...unsaved.filter((u) => u.list === currentId && !savedKeys.has(keyOf(u.item))).map((u) => ({ item: u.item, saved: false })),
  ]
    .sort((a, b) => b.item.savedAt - a.item.savedAt)
    .map((e) => ({ ...e, key: keyOf(e.item) }));
  const forget = (key: string) => setUnsaved((list) => list.filter((u) => !(u.list === currentId && keyOf(u.item) === key)));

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
    currentId,
    keep: (item) => setUnsaved((list) => [...list.filter((u) => !(u.list === currentId && keyOf(u.item) === keyOf(item))), { item, list: currentId }]),
    removeFromList: ({ item, key, saved }) => {
      if (saved) bookmarks.removeFromList(item.id, currentId);
      forget(key);
    },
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
  };
}
