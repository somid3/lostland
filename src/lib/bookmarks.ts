'use client';

/**
 * Bookmarks — passages the visitor saved for later (Daily quotes, prayers,
 * or a selected part of one; World quotes, prayers and stories). Kept on
 * this device only (localStorage), like every other Lostland preference;
 * nothing is sent anywhere.
 */
import { useCallback, useEffect, useState } from 'react';

export interface Bookmark {
  id: string;
  /** The saved words, exactly as shown (paragraphs joined by blank lines). */
  text: string;
  author: string;
  source: string;
  /** 'story' comes only from World. */
  kind: 'quote' | 'prayer' | 'story';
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
  savedAt: number;
}

export type NewBookmark = Omit<Bookmark, 'id' | 'savedAt'>;

export const BOOKMARKS_KEY = 'lostland:bookmarks';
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

export interface BookmarksApi {
  /** Newest first. Empty until mounted (hydration-safe). */
  items: Bookmark[];
  has: (entry: { text: string; source: string }) => boolean;
  /** Saves the passage, or removes it if it is already saved. */
  toggle: (entry: NewBookmark) => void;
  remove: (id: string) => void;
}

export function useBookmarks(): BookmarksApi {
  const [items, setItems] = useState<Bookmark[]>([]);

  useEffect(() => {
    const sync = () => setItems(read());
    sync();
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', sync); // another tab
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const has = useCallback((entry: { text: string; source: string }) => items.some((b) => same(b, entry)), [items]);

  const toggle = useCallback((entry: NewBookmark) => {
    const list = read();
    const existing = list.find((b) => same(b, entry));
    if (existing) write(list.filter((b) => b.id !== existing.id));
    else write([{ ...entry, id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`, savedAt: Date.now() }, ...list]);
  }, []);

  const remove = useCallback((id: string) => write(read().filter((b) => b.id !== id)), []);

  return { items, has, toggle, remove };
}
