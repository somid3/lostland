'use client';

/**
 * Bookmarks — passages the visitor saved for later (Daily quotes, prayers,
 * or a selected part of one; Themes quotes, prayers and stories) and songs
 * from Music, gathered
 * in lists. Kept on this device only (localStorage), like every other
 * Lostland preference; nothing is sent anywhere.
 *
 * Every passage is kept once, under the old key (lostland:bookmarks), with
 * the ids of the lists it is in; a passage saved before there were lists
 * has none written and is in the default list. The lists the visitor made
 * are kept under lostland:saved-lists. A passage that leaves its last list
 * is forgotten.
 *
 * Each list's order, once the visitor has moved a passage up or down, is
 * kept under lostland:saved-order ({ listId: [bookmark ids] }). A passage
 * not in it (saved since) comes first, newest first, as before.
 */
import { useCallback, useEffect, useState } from 'react';

export interface Bookmark {
  id: string;
  /** The saved words, exactly as shown (paragraphs joined by blank lines). */
  text: string;
  author: string;
  source: string;
  /** 'story' comes only from World, 'song' only from Music. */
  kind: 'quote' | 'prayer' | 'story' | 'song';
  /** True when only part of the text was selected (or, from World, when
   *  the passage is an excerpt of its paragraph). */
  partial: boolean;
  /** The month scene shown with it (used again when sharing). */
  art: string | null;
  /** e.g. "11 Qawl 183 B.E." — the day it was read ('' from World). */
  dateLabel: string;
  /** The language it was read in (BCP 47). Unset in passages saved before
   *  Daily had other languages: those are English. */
  lang?: string;
  /** The small print its shared picture carries (its source's notice). */
  notice?: string;
  /** World only: the passage's place in its source, linked from Saved. */
  url?: string;
  /** Music only: the song's id in the catalog, by which Saved shows its card. */
  songId?: string;
  savedAt: number;
  /** The lists it is in. Unset in passages saved before there were lists:
   *  those are in the default list only. */
  lists?: string[];
}

export type NewBookmark = Omit<Bookmark, 'id' | 'savedAt' | 'lists'>;

/** A list the visitor made. The default list is not stored: it is always
 *  there, called "Saved" in the site's language unless renamed. */
export interface SavedList {
  id: string;
  /** null: the default list's name in the site's language. */
  name: string | null;
}

/** The default list: every passage is saved here unless taken out. */
export const DEFAULT_LIST = 'saved';
export const LISTS_KEY = 'lostland:saved-lists';
/** The longest a list's name may be. */
export const LIST_NAME_MAX = 60;

export const BOOKMARKS_KEY = 'lostland:bookmarks';
export const ORDER_KEY = 'lostland:saved-order';
const CHANGED = 'lostland:bookmarks-changed';

function read(): Bookmark[] {
  try {
    const raw = window.localStorage.getItem(BOOKMARKS_KEY);
    const list = raw ? (JSON.parse(raw) as Bookmark[]) : [];
    return Array.isArray(list) ? list : [];
  } catch {
    return []; // private mode / corrupt value: behave as empty
  }
}

function write(list: Bookmark[]): void {
  try {
    window.localStorage.setItem(BOOKMARKS_KEY, JSON.stringify(list));
  } catch {
    /* storage full or blocked — the bookmark simply is not kept */
  }
  window.dispatchEvent(new Event(CHANGED));
}

const same = (a: { text: string; source: string }, b: { text: string; source: string }) =>
  a.text === b.text && a.source === b.source;

/** The lists a saved passage is in. */
export const listsOf = (b: Bookmark): string[] => b.lists ?? [DEFAULT_LIST];

const newId = () => `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

/** The default list first, then the visitor's own, oldest first. */
function readLists(): SavedList[] {
  let own: SavedList[] = [];
  try {
    const raw = window.localStorage.getItem(LISTS_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : [];
    if (Array.isArray(parsed))
      own = parsed.filter(
        (l): l is SavedList =>
          !!l && typeof l === 'object' && typeof (l as SavedList).id === 'string' && (typeof (l as SavedList).name === 'string' || (l as SavedList).name === null),
      );
  } catch {
    /* private mode / corrupt value: only the default list */
  }
  const def = own.find((l) => l.id === DEFAULT_LIST) ?? { id: DEFAULT_LIST, name: null };
  return [def, ...own.filter((l) => l.id !== DEFAULT_LIST)];
}

function writeLists(lists: SavedList[]): void {
  try {
    // the default list is written only once it has a name of its own
    const keep = lists.filter((l) => l.id !== DEFAULT_LIST || l.name !== null);
    window.localStorage.setItem(LISTS_KEY, JSON.stringify(keep));
  } catch {
    /* storage full or blocked — the change is simply not kept */
  }
  window.dispatchEvent(new Event(CHANGED));
}

type ListOrder = Record<string, string[]>;

function readOrder(): ListOrder {
  try {
    const raw = window.localStorage.getItem(ORDER_KEY);
    const parsed: unknown = raw ? JSON.parse(raw) : {};
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? (parsed as ListOrder) : {};
  } catch {
    return {}; // private mode / corrupt value: newest first
  }
}

function writeOrder(order: ListOrder): void {
  try {
    window.localStorage.setItem(ORDER_KEY, JSON.stringify(order));
  } catch {
    /* storage full or blocked — the order is simply not kept */
  }
  window.dispatchEvent(new Event(CHANGED));
}

/**
 * Sorts a list's passages into the visitor's order: those never placed
 * (saved since the last move) first, newest first, then the placed ones.
 */
export function inListOrder<T extends { id: string; savedAt: number }>(items: T[], order: string[] | undefined): T[] {
  const at = new Map((order ?? []).map((id, i) => [id, i]));
  return [...items].sort((a, b) => {
    const ia = at.get(a.id);
    const ib = at.get(b.id);
    if (ia === undefined && ib === undefined) return b.savedAt - a.savedAt;
    if (ia === undefined) return -1;
    if (ib === undefined) return 1;
    return ia - ib;
  });
}

const tidyName = (name: string) => name.replace(/\s+/g, ' ').trim().slice(0, LIST_NAME_MAX);

/**
 * Adds a list and returns its id ('' for an empty name). Outside a hook so
 * that a one-off move (lib/program-to-list) can use it.
 */
export function createList(name: string): string {
  const clean = tidyName(name);
  if (!clean) return '';
  const id = `l-${newId()}`;
  writeLists([...readLists(), { id, name: clean }]);
  return id;
}

/**
 * Puts the passage in a list (saving it if it is new) or takes it out. A
 * passage put back after being taken out keeps the time it was first saved
 * (its savedAt), so it returns to its place rather than to the top.
 */
export function setInList(entry: NewBookmark & { savedAt?: number; id?: string }, listId: string, on: boolean): void {
  const all = read();
  const existing = all.find((b) => same(b, entry));
  if (!existing) {
    if (on) {
      // a passage put back keeps its id too, and so its place in a list's order
      const added: Bookmark = { ...entry, id: entry.id ?? newId(), savedAt: entry.savedAt ?? Date.now(), lists: [listId] };
      // newest first, so a passage put back sits where it was
      write([...all, added].sort((a, b) => b.savedAt - a.savedAt));
    }
    return;
  }
  const now = listsOf(existing);
  const next = on ? [...new Set([...now, listId])] : now.filter((l) => l !== listId);
  write(next.length ? all.map((b) => (b.id === existing.id ? { ...b, lists: next } : b)) : all.filter((b) => b.id !== existing.id));
}

export interface BookmarksApi {
  /** Every saved passage, newest first. Empty until mounted (hydration-safe). */
  items: Bookmark[];
  /** The lists, the default first. Only the default until mounted. */
  lists: SavedList[];
  /** True if the passage is in any list. */
  has: (entry: { text: string; source: string }) => boolean;
  /** The lists the passage is in (none if it is not saved). */
  listsFor: (entry: { text: string; source: string }) => string[];
  /** Saves the passage in the default list (if it is not saved yet). */
  save: (entry: NewBookmark) => void;
  /** Puts the passage in a list, or takes it out of one. */
  setInList: (entry: NewBookmark & { savedAt?: number }, listId: string, on: boolean) => void;
  /** Takes a saved passage out of one list. */
  removeFromList: (id: string, listId: string) => void;
  /** Adds a list; returns its id ('' if the name is empty). */
  createList: (name: string) => string;
  renameList: (id: string, name: string) => void;
  /** Deletes a list (never the default); passages in no other list go too. */
  deleteList: (id: string) => void;
  /** Each list's order, as the visitor arranged it (bookmark ids). */
  order: ListOrder;
  /** Keeps a list's order: the bookmark ids, top first. */
  setOrder: (listId: string, ids: string[]) => void;
}

export function useBookmarks(): BookmarksApi {
  const [items, setItems] = useState<Bookmark[]>([]);
  const [lists, setLists] = useState<SavedList[]>([{ id: DEFAULT_LIST, name: null }]);
  const [order, setOrderState] = useState<ListOrder>({});

  useEffect(() => {
    const sync = () => {
      setItems(read());
      setLists(readLists());
      setOrderState(readOrder());
    };
    sync();
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', sync); // another tab
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const has = useCallback((entry: { text: string; source: string }) => items.some((b) => same(b, entry)), [items]);

  const listsFor = useCallback(
    (entry: { text: string; source: string }) => {
      const found = items.find((b) => same(b, entry));
      return found ? listsOf(found) : [];
    },
    [items],
  );

  const save = useCallback((entry: NewBookmark) => {
    if (!read().some((b) => same(b, entry))) setInList(entry, DEFAULT_LIST, true);
  }, []);

  const removeFromList = useCallback((id: string, listId: string) => {
    const all = read();
    const found = all.find((b) => b.id === id);
    if (found) setInList(found, listId, false);
  }, []);

  const renameList = useCallback((id: string, name: string) => {
    const clean = tidyName(name);
    if (!clean) return;
    writeLists(readLists().map((l) => (l.id === id ? { ...l, name: clean } : l)));
  }, []);

  const deleteList = useCallback((id: string) => {
    if (id === DEFAULT_LIST) return;
    writeLists(readLists().filter((l) => l.id !== id));
    const { [id]: _gone, ...rest } = readOrder();
    void _gone;
    writeOrder(rest);
    const kept: Bookmark[] = [];
    for (const b of read()) {
      const next = listsOf(b).filter((l) => l !== id);
      if (next.length) kept.push(next.length === listsOf(b).length ? b : { ...b, lists: next });
    }
    write(kept);
  }, []);

  const setOrder = useCallback((listId: string, ids: string[]) => {
    writeOrder({ ...readOrder(), [listId]: ids });
  }, []);

  return { items, lists, has, listsFor, save, setInList, removeFromList, createList, renameList, deleteList, order, setOrder };
}
