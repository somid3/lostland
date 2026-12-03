'use client';

/**
 * ThemeToggle logic — the theme lives on <html data-theme>, written before
 * first paint by the inline script in the root layout (stored choice, else
 * the OS preference). This hook mirrors it into state after mount, flips it
 * on click, and remembers an explicit choice in localStorage. Until the
 * visitor chooses, the page keeps following the OS setting live.
 */
import { useCallback, useEffect, useState } from 'react';
import type { Theme, ThemeToggleLogic } from './ThemeToggle.types';

/** Shared with the inline script in app/[locale]/layout.tsx. */
export const THEME_STORAGE_KEY = 'lostland:theme';

function readStored(): Theme | null {
  try {
    const v = window.localStorage.getItem(THEME_STORAGE_KEY);
    return v === 'light' || v === 'dark' ? v : null;
  } catch {
    return null; // private mode / storage disabled
  }
}

export function useThemeToggleLogic(): ThemeToggleLogic {
  const [theme, setTheme] = useState<Theme | null>(null);

  useEffect(() => {
    const root = document.documentElement;
    setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');

    // no explicit choice yet → keep following the OS setting
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    const onSystem = (e: MediaQueryListEvent) => {
      if (readStored()) return;
      const next: Theme = e.matches ? 'dark' : 'light';
      root.dataset.theme = next;
      setTheme(next);
    };
    mq.addEventListener('change', onSystem);
    return () => mq.removeEventListener('change', onSystem);
  }, []);

  const toggle = useCallback(() => {
    const root = document.documentElement;
    const next: Theme = root.dataset.theme === 'dark' ? 'light' : 'dark';
    root.dataset.theme = next;
    setTheme(next);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* the choice still holds for this page view */
    }
  }, []);

  return { theme, toggle };
}
