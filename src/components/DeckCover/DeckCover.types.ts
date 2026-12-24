/** Props for DeckCover — the 5:8 colorful face of a deck (FR-1.2/FR-7/FR-11). */
import type { Deck } from '@/lib/types';

/** Ken Burns pan/zoom variants (motion-spec §3); 'off' = static poster. */
export type KenBurnsVariant = 'a' | 'b' | 'c' | 'd' | 'off';

export interface DeckCoverProps {
  /** The deck whose cover to render. */
  deck: Deck;
  /** Lazy-load the poster (below-the-fold gallery tiles, FR-10.5). */
  lazy?: boolean;
  /** Localized alt text (FR-10.2/17.4); falls back to the deck name. */
  alt?: string;
  /**
   * Ken Burns idle variant — assigned by sortOrder % 4 on the shelf so
   * neighbors never move in sync (FR-11.4). The play screen passes 'off':
   * pile and face-down card stay static imagery (FR-11.5).
   */
  kenBurns?: KenBurnsVariant;
  /**
   * Looping cover-video source (gallery only, FR-11.3). Poster renders
   * instantly; the clip crossfades in when playable AND in-viewport, and
   * ANY failure silently falls back to Ken Burns (FR-11.4).
   */
  videoSrc?: string;
  /**
   * Lay the month's moving layer over a month scene (snow, motes, petals:
   * lib/scene-motion.ts), as Daily's hero does. It plays only while the cover
   * is on screen. Game-deck covers have no layer of their own and get none.
   */
  motion?: boolean;
}
