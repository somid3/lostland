/** Props for ModeToggle — the Random / Sorted segmented control (FR-2.3/2.4). */
import type { PlayMode } from '@/lib/play-session';
import type { Locale } from '@/i18n/config';

/**
 * PlayMode LIVES in lib/play-session.ts (cleaner M-3: a domain type must
 * not belong to a leaf widget — the session machine and storage need it
 * too). Re-exported here so existing import sites keep compiling.
 */
export type { PlayMode } from '@/lib/play-session';

export interface ModeToggleProps {
  /** Currently active mode. */
  mode: PlayMode;
  /** Deck's LOCALIZED score noun for the "Sorted by <Noun>" label (FR-4.2). */
  scoreNoun: string;
  /** Locale for the segment labels (FR-17.4). */
  locale: Locale;
  /** Called with the newly chosen mode (never re-fired for the active one). */
  onChange: (mode: PlayMode) => void;
}
