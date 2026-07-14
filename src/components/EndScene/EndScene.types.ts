/** Props for EndScene — the every-card-played state (FR-2.6, FR-20.4). */
import type { Locale } from '@/i18n/config';

export interface EndSceneProps {
  /** Total cards that hit the table. */
  total: number;
  /**
   * Recap (FR-20.4): the session's played QUESTIONS in play order (draw
   * order in random; first-visit order in sorted). Render-only — computed
   * off the session arrays. Trivia entries are the question only.
   */
  playedPrompts: string[];
  /** Locale for the copy (FR-17.4). */
  locale: Locale;
  /** Reset for the CURRENT mode only (FR-14.3). */
  onShuffle: () => void;
}
