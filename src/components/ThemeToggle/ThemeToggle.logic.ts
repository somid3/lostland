'use client';

/**
 * ThemeToggle logic — the mode lives on <html data-theme>, written before
 * first paint by the inline script in the root layout (lib/theme-auto: the
 * stored choice, else light by day and dark by night in the visitor's time
 * zone). <html data-theme-choice> is there only while the visitor's own
 * choice holds.
 *
 * This hook mirrors the mode into state after mount, flips it on click and
 * remembers that choice in localStorage, and forgets it when the X is
 * pressed. While nothing is chosen it keeps the page in step with the hour:
 * a page left open through sunset turns dark by itself.
 */
import { useCallback, useEffect, useState } from 'react';
import { THEME_STORAGE_KEY, autoTheme } from '@/lib/theme-auto';
import type { Theme, ThemeToggleLogic } from './ThemeToggle.types';

/** How often an open page checks whether day has turned to night. */
const AUTO_CHECK_MS = 60_000;

/** The choice for this page view when storage is closed (private mode). */
let unsavedChoice: Theme | null = null;

function readChoice(): Theme | null {
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return v === 'light' || v === 'dark' ? v : unsavedChoice;
  } catch {
    return unsavedChoice; // private mode / storage disabled
  }
}

/** Put the choice (or, with none, the hour's own mode) on <html>; returns the mode on screen. */
function show(choice: Theme | null): Theme {
  const root = document.documentElement;
  const theme = choice ?? autoTheme();
  if (root.dataset.theme !== theme) root.dataset.theme = theme;
  if (choice) {
    if (root.dataset.themeChoice !== choice) root.dataset.themeChoice = choice;
  } else {
    delete root.dataset.themeChoice;
  }
  return theme;
}

export function useThemeToggleLogic(): ThemeToggleLogic {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    // the choice may change in another tab, and the hour changes by itself
    const sync = () => setTheme(show(readChoice()));
    sync();
    const timer = window.setInterval(sync, AUTO_CHECK_MS);
    document.addEventListener('visibilitychange', sync);
    window.addEventListener('storage', sync);
    return () => {
      window.clearInterval(timer);
      document.removeEventListener('visibilitychange', sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const toggle = useCallback(() => {
    const next: Theme = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    unsavedChoice = null;
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      unsavedChoice = next; // the choice still holds for this page view
    }
    setTheme(show(next));
  }, []);

  const reset = useCallback(() => {
    unsavedChoice = null;
    try {
      window.localStorage.removeItem(THEME_STORAGE_KEY);
    } catch {
      /* nothing was stored */
    }
    setTheme(show(null));
  }, []);

  return { theme, toggle, reset };
}
