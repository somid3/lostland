'use client';

/**
 * SaveLists logic — which lists the passage is in, ticking it in or out of
 * each, and a new list made on the spot (the passage goes straight in).
 * Escape or a tap outside the panel closes it; the focus goes to the first
 * list when it opens, and back to the corner when it closes.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import { useBookmarks } from '@/lib/bookmarks';
import type { SavedList } from '@/lib/bookmarks';
import type { SaveListsProps } from './SaveLists.types';

export interface SaveListsLogic {
  lists: SavedList[];
  isIn: (listId: string) => boolean;
  setIn: (listId: string, on: boolean) => void;
  newName: string;
  setNewName: (name: string) => void;
  addList: (e: FormEvent) => void;
  first: RefObject<HTMLInputElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  uid: string;
}

export function useSaveListsLogic({ entry, onClose }: SaveListsProps): SaveListsLogic {
  const bookmarks = useBookmarks();
  const [newName, setNewName] = useState('');
  const first = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');
  const inLists = bookmarks.listsFor(entry);

  useEffect(() => {
    const corner = panel.current?.parentElement?.querySelector<HTMLButtonElement>('.daily-save');
    first.current?.focus({ preventScroll: true });
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      onClose();
      corner?.focus();
    };
    // a tap anywhere else closes it (the corner closes it by itself)
    const onDown = (e: PointerEvent) => {
      const t = e.target as Node;
      if (panel.current?.contains(t) || corner?.contains(t)) return;
      onClose();
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('pointerdown', onDown);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('pointerdown', onDown);
    };
  }, [onClose]);

  return {
    lists: bookmarks.lists,
    isIn: (listId) => inLists.includes(listId),
    setIn: (listId, on) => bookmarks.setInList(entry, listId, on),
    newName,
    setNewName,
    addList: (e) => {
      e.preventDefault();
      const id = bookmarks.createList(newName);
      if (!id) return;
      bookmarks.setInList(entry, id, true);
      setNewName('');
    },
    first,
    panel,
    uid,
  };
}
