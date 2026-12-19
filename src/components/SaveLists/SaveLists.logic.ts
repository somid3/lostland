'use client';

/**
 * SaveLists logic — which lists the passage is in, ticking it in or out of
 * each, and a new list made on the spot (the passage goes straight in).
 * Escape closes; the focus goes to the first list when it opens.
 */
import { useEffect, useRef, useState } from 'react';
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
}

export function useSaveListsLogic({ entry, onClose }: SaveListsProps): SaveListsLogic {
  const bookmarks = useBookmarks();
  const [newName, setNewName] = useState('');
  const first = useRef<HTMLInputElement>(null);
  const inLists = bookmarks.listsFor(entry);

  useEffect(() => {
    first.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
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
  };
}
