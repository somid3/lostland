'use client';

/**
 * Saved logic — the visitor's saved passages (lib/bookmarks, kept on this
 * device), gathered in lists: which list is shown, making, renaming and
 * deleting lists, taking a passage out of the list shown, and the share
 * sheet for any one passage. A World program kept from before becomes a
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

export interface SavedLogic {
  tabs: SavedListTab[];
  /** The list shown. */
  current: SavedListTab;
  isDefault: boolean;
  show: (id: string) => void;
  /** The passages in the list shown, newest first. */
  items: Bookmark[];
  removeFromList: (id: string) => void;
  nameForm: NameForm | null;
  startNew: () => void;
  startRename: () => void;
  setName: (value: string) => void;
  submitName: (e: FormEvent) => void;
  cancelName: () => void;
  deleteList: () => void;
  /** The passage whose lists are being changed (its folded corner). */
  picking: Bookmark | null;
  openLists: (item: Bookmark) => void;
  closePicker: () => void;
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

export function useSavedLogic({ locale }: SavedProps): SavedLogic {
  const dict = getDictionary(locale).daily;
  const bookmarks = useBookmarks();
  const [shown, setShown] = useState(DEFAULT_LIST);
  const [nameForm, setNameForm] = useState<NameForm | null>(null);
  const [sharing, setSharing] = useState<ShareContent | null>(null);
  const [picking, setPicking] = useState<Bookmark | null>(null);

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

  return {
    tabs,
    current,
    isDefault: currentId === DEFAULT_LIST,
    show: (id) => {
      setShown(id);
      setNameForm(null);
    },
    items: bookmarks.items.filter((b) => listsOf(b).includes(currentId)),
    removeFromList: (id) => bookmarks.removeFromList(id, currentId),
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
    deleteList: () => {
      if (currentId === DEFAULT_LIST) return;
      if (!window.confirm(dict.deleteListConfirm.replace('{name}', current.name))) return;
      bookmarks.deleteList(currentId);
      setShown(DEFAULT_LIST);
    },
    picking,
    openLists: setPicking,
    closePicker: useCallback(() => setPicking(null), []),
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
