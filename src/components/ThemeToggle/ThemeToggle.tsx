'use client';

/**
 * ThemeToggle — rendering only (state in ThemeToggle.logic.ts).
 * One quiet round button: a moon in light mode, a sun in dark mode. Both
 * icons are always in the markup and CSS shows the right one from
 * <html data-theme>, so the server shell and the first client render match.
 */
import { useThemeToggleLogic } from './ThemeToggle.logic';
import type { ThemeToggleProps } from './ThemeToggle.types';
import './ThemeToggle.styles.css';

export const ThemeToggle = ({ label }: ThemeToggleProps) => {
  const logic = useThemeToggleLogic();

  return (
    <button
      type="button"
      className="theme-toggle"
      aria-label={label}
      title={label}
      aria-pressed={logic.theme === null ? undefined : logic.theme === 'dark'}
      onClick={logic.toggle}
    >
      <svg className="tt-icon tt-moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M13.2 9.6A5.6 5.6 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z" />
      </svg>
      <svg className="tt-icon tt-sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <circle cx="8" cy="8" r="2.8" />
        <path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1 1M11.5 11.5l1 1M3.5 12.5l1-1M11.5 4.5l1-1" />
      </svg>
    </button>
  );
};
