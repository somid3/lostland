'use client';

/**
 * World program — the passages a visitor gathers for a devotional
 * gathering, in reading order. Kept on this device (localStorage), like
 * bookmarks; it reaches anyone else only inside its own share link
 * (routes.worldProgramHref), never through a server.
 */
import { useCallback, useEffect, useState } from 'react';

export const PROGRAM_KEY = 'lostland:world-program';
/** The key from when the section was called News: still read, so a program
 *  kept under it is not lost; the next change saves it under the new one. */
const OLD_KEY = 'lostland:news-program';
const CHANGED = 'lostland:world-program-changed';
/** The most passages a program, or a program link, holds. */
export const PROGRAM_MAX = 60;
/** A passage id, as in src/data/world/passages.json ("w-q1"). */
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Well-formed ids only, each once, at most PROGRAM_MAX. */
function clean(list: unknown[]): string[] {
  const ids = list.filter((id): id is string => typeof id === 'string' && ID.test(id));
  return [...new Set(ids)].slice(0, PROGRAM_MAX);
}

/** The ids a program link carries in its "p" value ("w-q1.w-p2"). */
export function parseProgram(value: string | null | undefined): string[] {
  return value ? clean(value.toLowerCase().split('.')) : [];
}

function read(): string[] {
  try {
    const raw = window.localStorage.getItem(PROGRAM_KEY) ?? window.localStorage.getItem(OLD_KEY);
    const list: unknown = raw ? JSON.parse(raw) : [];
    return Array.isArray(list) ? clean(list) : [];
  } catch {
    return []; // private mode / corrupt value: behave as empty
  }
}

function write(ids: string[]): void {
  try {
    window.localStorage.setItem(PROGRAM_KEY, JSON.stringify(clean(ids)));
  } catch {
    /* storage full or blocked — the change is simply not kept */
  }
  window.dispatchEvent(new Event(CHANGED));
}

export interface WorldProgramApi {
  /** Passage ids in reading order. Empty until mounted (hydration-safe). */
  ids: string[];
  /** False until the program has been read from this device. */
  ready: boolean;
  has: (id: string) => boolean;
  /** Adds the passage at the end, or takes it out if it is there. */
  toggle: (id: string) => void;
  remove: (id: string) => void;
  /** Moves a passage one place earlier (-1) or later (1). */
  move: (id: string, by: -1 | 1) => void;
  /** Replaces the whole program, e.g. with one opened from a link. */
  replace: (ids: string[]) => void;
}

export function useWorldProgram(): WorldProgramApi {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const sync = () => {
      setIds(read());
      setReady(true);
    };
    sync();
    window.addEventListener(CHANGED, sync);
    window.addEventListener('storage', sync); // another tab
    return () => {
      window.removeEventListener(CHANGED, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const has = useCallback((id: string) => ids.includes(id), [ids]);

  const toggle = useCallback((id: string) => {
    const list = read();
    write(list.includes(id) ? list.filter((x) => x !== id) : [...list, id]);
  }, []);

  const remove = useCallback((id: string) => write(read().filter((x) => x !== id)), []);

  const move = useCallback((id: string, by: -1 | 1) => {
    const list = read();
    const from = list.indexOf(id);
    const to = from + by;
    if (from < 0 || to < 0 || to >= list.length) return;
    [list[from], list[to]] = [list[to], list[from]];
    write(list);
  }, []);

  const replace = useCallback((next: string[]) => write(next), []);

  return { ids, ready, has, toggle, remove, move, replace };
}
