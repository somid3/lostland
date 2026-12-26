/**
 * The languages this visitor has picked before, most recent first, kept in
 * this browser (localStorage) so every language list can show them at its
 * top. Two lists: the site's interface languages ('ui') and Daily's reading
 * languages ('reading'). A pick in one list is added to the other only when
 * that list offers the language (the caller says which code it has there).
 * The visitor can take a language out of a list again (forgetLanguage); that
 * leaves the other list as it is.
 * Only the visitor's own picks are kept — never a language chosen for them
 * (their country, their browser). With storage blocked, nothing is kept and
 * every list shows as it always has.
 */
import { useSyncExternalStore } from 'react';

export type LanguageList = 'ui' | 'reading';

const KEYS: Record<LanguageList, string> = {
  ui: 'lostland:recent-ui-languages',
  reading: 'lostland:recent-reading-languages',
};
/** Fired in this tab when a list changes (the storage event covers other tabs). */
const CHANGED = 'lostland:recent-languages';
const NONE: string[] = [];

function load(list: LanguageList): string | null {
  try {
    return window.localStorage.getItem(KEYS[list]);
  } catch {
    return null;
  }
}

// one parsed array per stored value, so React sees the same list until it changes
const parsed = new Map<string, string[]>();
function snapshot(list: LanguageList): string[] {
  const raw = load(list);
  if (!raw) return NONE;
  let codes = parsed.get(raw);
  if (!codes) {
    try {
      const value: unknown = JSON.parse(raw);
      codes = Array.isArray(value) ? value.filter((c): c is string => typeof c === 'string' && c.length > 0) : NONE;
    } catch {
      codes = NONE;
    }
    parsed.set(raw, codes);
  }
  return codes;
}

/** The list's languages, most recent first (browser only; empty on the server). */
export const recentLanguages = (list: LanguageList): string[] => (typeof window === 'undefined' ? NONE : snapshot(list));

function add(list: LanguageList, code: string): void {
  const next = [code, ...snapshot(list).filter((c) => c !== code)];
  try {
    window.localStorage.setItem(KEYS[list], JSON.stringify(next));
  } catch {
    /* storage blocked: not remembered */
  }
}

/**
 * Remembers a pick in `list`; `alsoAs` is the same language's code in the
 * other list, when that list offers it (null or undefined: it does not).
 */
export function rememberLanguage(list: LanguageList, code: string, alsoAs?: string | null): void {
  add(list, code);
  if (alsoAs) add(list === 'ui' ? 'reading' : 'ui', alsoAs);
  window.dispatchEvent(new Event(CHANGED));
}

/** Takes a language out of `list`, at the visitor's own request. */
export function forgetLanguage(list: LanguageList, code: string): void {
  const next = snapshot(list).filter((c) => c !== code);
  try {
    if (next.length) window.localStorage.setItem(KEYS[list], JSON.stringify(next));
    else window.localStorage.removeItem(KEYS[list]);
  } catch {
    /* storage blocked: nothing was kept */
  }
  window.dispatchEvent(new Event(CHANGED));
}

function subscribe(onChange: () => void): () => void {
  window.addEventListener(CHANGED, onChange);
  window.addEventListener('storage', onChange);
  return () => {
    window.removeEventListener(CHANGED, onChange);
    window.removeEventListener('storage', onChange);
  };
}

/** The list's languages, most recent first; empty until mounted (no mismatch with the server's page). */
export function useRecentLanguages(list: LanguageList): string[] {
  return useSyncExternalStore(
    subscribe,
    () => snapshot(list),
    () => NONE,
  );
}

/**
 * A language list parted into the languages used before (most recent first,
 * only those the list offers) and the rest in the list's own order.
 */
export function splitByRecent<T>(items: T[], codeOf: (item: T) => string, recent: string[]): { recent: T[]; rest: T[] } {
  const byCode = new Map(items.map((item) => [codeOf(item), item]));
  const used = recent.map((code) => byCode.get(code)).filter((item): item is T => item !== undefined);
  const shown = new Set(used);
  return { recent: used, rest: items.filter((item) => !shown.has(item)) };
}
