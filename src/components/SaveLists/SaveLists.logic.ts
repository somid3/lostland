'use client';

/**
 * SaveLists logic — the lists ticked in the panel (the default list, or on
 * Saved the list shown, to begin with), a new list made on the spot (ticked
 * at once), and Save, which writes the ticks. Nothing is saved until Save.
 * Escape or a tap outside closes without saving; the focus goes to the
 * first list when it opens, and back to the corner when it closes.
 */
import { useEffect, useId, useRef, useState } from 'react';
import type { FormEvent, RefObject } from 'react';
import { DEFAULT_LIST, useBookmarks } from '@/lib/bookmarks';
import type { SavedList } from '@/lib/bookmarks';
import type { SaveListsProps } from './SaveLists.types';

export interface SaveListsLogic {
  lists: SavedList[];
  isOn: (listId: string) => boolean;
  toggle: (listId: string, on: boolean) => void;
  newName: string;
  setNewName: (name: string) => void;
  addList: (e: FormEvent) => void;
  canSave: boolean;
  save: () => void;
  first: RefObject<HTMLInputElement | null>;
  panel: RefObject<HTMLDivElement | null>;
  uid: string;
}

export function useSaveListsLogic({ entry, scope, onClose, onSaved }: SaveListsProps): SaveListsLogic {
  const bookmarks = useBookmarks();
  const current = bookmarks.listsFor(entry);
  // the ticks begin from the lists the passage is in (read once the store
  // has loaded), plus the list shown on Saved, or else the default list
  const [picked, setPicked] = useState<string[] | null>(null);
  const draft = picked ?? [...new Set([...current, scope ?? (current.length ? '' : DEFAULT_LIST)])].filter(Boolean);
  const setDraft = (next: (d: string[]) => string[]) => setPicked(next(draft));
  const [newName, setNewName] = useState('');
  const first = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const uid = useId().replace(/:/g, '');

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
    isOn: (listId) => draft.includes(listId),
    toggle: (listId, on) => setDraft((d) => (on ? [...new Set([...d, listId])] : d.filter((l) => l !== listId))),
    newName,
    setNewName,
    addList: (e) => {
      e.preventDefault();
      const id = bookmarks.createList(newName);
      if (!id) return;
      setDraft((d) => [...d, id]);
      setNewName('');
    },
    canSave: draft.length > 0,
    save: () => {
      if (!draft.length) return;
      // into the new lists first, so the passage is never in none of them
      for (const id of draft) if (!current.includes(id)) bookmarks.setInList(entry, id, true);
      for (const id of current) if (!draft.includes(id)) bookmarks.setInList(entry, id, false);
      onSaved();
      onClose();
    },
    first,
    panel,
    uid,
  };
}
