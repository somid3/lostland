/**
 * ThemeToggle types — the light / dark mode switch in the nav bar, and the
 * X beside it that hands the mode back to the time of day.
 */
export type Theme = 'light' | 'dark';

export interface ThemeToggleProps {
  /** Localized accessible name ("Switch between light and dark mode"). */
  label: string;
  /** Localized name and hover text of the X ("Back to automatic: light by day, dark at night in your time zone"). */
  autoLabel: string;
}

export interface ThemeToggleLogic {
  /** The mode on screen; null until mounted — the server shell never guesses it. */
  theme: Theme | null;
  /** Switch to the other mode and keep it: the visitor's own choice. */
  toggle: () => void;
  /** Forget the choice: the mode follows the local day and night again. */
  reset: () => void;
}
