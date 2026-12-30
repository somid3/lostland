'use client';

/**
 * ThemeToggle — rendering only (state in ThemeToggle.logic.ts).
 * One quiet round button showing the mode on screen: a sun in light mode, a
 * moon in dark mode. Pressing it switches to the other mode and keeps it.
 *
 * The icon also says who chose the mode. While the mode is the visitor's
 * own choice the icon is filled (a little yellow in the sun, a whiter moon)
 * and a small X sits beside it; the X hands the mode back to the time of
 * day. While the mode is automatic the icon is only an outline and the X is
 * gone.
 *
 * Both icons and the X are always in the markup, and CSS shows the right
 * ones from <html data-theme> and <html data-theme-choice>, so the server
 * shell and the first client render match.
 */
import { useThemeToggleLogic } from './ThemeToggle.logic';
import type { ThemeToggleProps } from './ThemeToggle.types';
import './ThemeToggle.styles.css';

export const ThemeToggle = ({ label, autoLabel }: ThemeToggleProps) => {
  const logic = useThemeToggleLogic();

  return (
    <span className="theme-switch">
      <button
        type="button"
        className="theme-toggle"
        aria-label={label}
        title={label}
        aria-pressed={logic.theme === null ? undefined : logic.theme === 'dark'}
        onClick={logic.toggle}
      >
        <svg className="tt-icon tt-sun" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle className="tt-disc" cx="8" cy="8" r="2.8" />
          <path d="M8 1.6v1.5M8 12.9v1.5M1.6 8h1.5M12.9 8h1.5M3.5 3.5l1 1M11.5 11.5l1 1M3.5 12.5l1-1M11.5 4.5l1-1" />
        </svg>
        <svg className="tt-icon tt-moon" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path className="tt-disc" d="M13.2 9.6A5.6 5.6 0 0 1 6.4 2.8a5.6 5.6 0 1 0 6.8 6.8Z" />
        </svg>
      </button>
      {/* shown by CSS only while <html data-theme-choice> is set */}
      <button type="button" className="theme-auto" aria-label={autoLabel} title={autoLabel} onClick={logic.reset}>
        <svg className="ta-icon" viewBox="0 0 10 10" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" aria-hidden="true">
          <path d="M2 2l6 6M8 2l-6 6" />
        </svg>
      </button>
    </span>
  );
};
