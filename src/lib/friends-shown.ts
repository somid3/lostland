/**
 * Whether Daily shows its animals — the visitor's choice, made with the paw
 * beside the text sizes and kept on this device. They are shown until
 * somebody puts them away.
 */
import { useSyncExternalStore } from 'react';

/** Never rename: it holds visitors' choices. Only 'off' is ever stored. */
const STORAGE_KEY = 'lostland:daily-friends';

const listeners = new Set<() => void>();
/** The choice for this visit, when storage is blocked. */
let here: boolean | null = null;

function read(): boolean {
  if (here !== null) return here;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    return true;
  }
}

function subscribe(onChange: () => void): () => void {
  // also when the choice is made in another tab
  const onStorage = (e: StorageEvent) => {
    if (e.key !== STORAGE_KEY) return;
    here = null;
    onChange();
  };
  listeners.add(onChange);
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(onChange);
    window.removeEventListener('storage', onStorage);
  };
}

export function showFriends(shown: boolean): void {
  here = shown;
  try {
    if (shown) window.localStorage.removeItem(STORAGE_KEY);
    else window.localStorage.setItem(STORAGE_KEY, 'off');
  } catch {
    /* not remembered — still applies for this visit */
  }
  listeners.forEach((tell) => tell());
}

const always = () => true;
/** True on the server and in the first render, then the visitor's choice. */
export const useFriendsShown = (): boolean => useSyncExternalStore(subscribe, read, always);
