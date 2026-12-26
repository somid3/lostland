/**
 * LanguageMenu — the dropdown of languages: the site's in the header
 * (LanguageSwitcher) and Daily's "Read in". One look and one behaviour for
 * both; each host supplies its languages and what picking one does.
 */
import type { ReactNode } from 'react';

/** One language in the list. */
export interface LanguageMenuEntry {
  /** BCP 47 code: the row's key and its `lang`, so each script renders natively. */
  code: string;
  /** The language's own name. */
  label: string;
  dir: 'ltr' | 'rtl';
  /** The language shown now: bold, with a ✓. */
  isCurrent: boolean;
  /** A page to open: the row is a link. Without it the row is a button. */
  href?: string;
  /** Picking the language. A link's click event is passed on, so the host can take over the navigation. */
  onPick: (e?: React.MouseEvent) => void;
  /** Only on a language this browser keeps: its × forgets it. */
  onForget?: () => void;
}

export interface LanguageMenuProps {
  /** What the closed menu shows (the current language). */
  summary: ReactNode;
  /** The trigger's name for screen readers ("Language: English"). */
  summaryLabel: string;
  /** Extra class on the trigger, when a host draws it its own way (Daily's chip). */
  summaryClassName?: string;
  /** Extra class on the whole menu, for the host's placement. */
  className?: string;
  /** Languages picked before, most recent first: shown on top, each with its ×. */
  recent: LanguageMenuEntry[];
  /** The others, in the list's own order. */
  rest: LanguageMenuEntry[];
  /** Screen-reader name of the group of languages picked before ("Recently used"). */
  recentLabel: string;
  /** Screen-reader name of the group of the other languages ("All languages"). */
  allLabel: string;
  /** Name of the × beside a language picked before; {name} is the language ("Remove {name}"). */
  removeLabel: string;
}
