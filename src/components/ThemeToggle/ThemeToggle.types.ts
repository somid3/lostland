/**
 * ThemeToggle types — the light / dark mode button shared by both
 * sections (the nav bar and the play screen's playbar).
 */
export type Theme = 'light' | 'dark';

export interface ThemeToggleProps {
  /** Localized accessible name ("Switch between light and dark mode"). */
  label: string;
}

export interface ThemeToggleLogic {
  /** null until mounted — the server shell never guesses the theme. */
  theme: Theme | null;
  toggle: () => void;
}
