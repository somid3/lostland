/**
 * Feast Cards — play-session state machine (client-side only, FR-8.3).
 * Adopted from the cleaner's refactored example (audit H-1) and extended
 * for v1's recap. Design goals:
 *
 *   1. ONE serializable object → sessionStorage survival (FR-14.1).
 *   2. Per-mode progress retention → the mode toggle stops being
 *      destructive (FR-14.2 — supersedes v0 FR-2.7). Explicit RESHUFFLED
 *      remains the only reset, current mode only (FR-14.3).
 *   3. Pure reducer → no Math.random, no React, no IO inside.
 *   4. random.drawnIds preserves DRAW ORDER and sorted.visitedIds preserves
 *      first-visit order → the end-of-deck recap (FR-20.4) is render-only.
 *   5. `answerShown` models two-tap trivia (FR-16.3) and persists (FR-14).
 *
 * Persistence lives in lib/session-storage.ts; React wiring lives in
 * PlayScreen.logic.ts. Animation state (dealSeq) deliberately does NOT live
 * here — restoring a session must not replay the deal-in animation (FR-14.4).
 *
 * State stores locale-invariant cardIds only, so switching language
 * mid-game keeps the game (FR-14.5).
 */

import type { Card } from '@/lib/types';

/** The two ways to play a deck (FR-2.3 random / FR-2.4 sorted). */
export type PlayMode = 'random' | 'sorted';

/** Bump when PlaySession's shape changes so stale saves are discarded. */
export const SESSION_VERSION = 1;

/** Random-mode progress. drawnIds preserves draw order (recap-ready). */
export interface RandomProgress {
  /** Ids of drawn cards, oldest first. */
  drawnIds: string[];
  /** Card currently on the table; null before the first draw. */
  activeCardId: string | null;
  /** True once the post-last-card "finish" happened (FR-2.6). */
  ended: boolean;
}

/** Sorted-mode progress — the card at `index` is always the presented card. */
export interface SortedProgress {
  /** 0-based position in the score-ascending order. */
  index: number;
  /** Card ids in FIRST-visit order (slider jumps may skip cards, FR-13). */
  visitedIds: string[];
  /** True once the user finished past the last card (FR-2.6). */
  ended: boolean;
}

/** The whole play state for one deck — exactly what sessionStorage saves. */
export interface PlaySession {
  version: typeof SESSION_VERSION;
  deckId: string;
  mode: PlayMode;
  /** Whether the presented card shows its content face (FR-3.4). */
  flipped: boolean;
  /** Two-tap trivia (FR-16): answer revealed for the presented card. */
  answerShown: boolean;
  random: RandomProgress;
  sorted: SortedProgress;
}

/**
 * Every state change is one explicit, serializable event. Actions carry the
 * cardIds they need so the reducer never has to look at deck data itself.
 */
export type PlaySessionAction =
  | { type: 'CARD_DRAWN'; cardId: string } // random: picked card hits the table
  | { type: 'REVISITED'; cardId: string } // random: step back/forward through cards ALREADY drawn
  | { type: 'STEPPED'; index: number; cardId: string } // sorted: step OR slider jump (FR-13.4)
  | { type: 'FINISHED' } // past the last card → end state (FR-2.6)
  | { type: 'FLIP_TOGGLED' } // FR-3.4 flip / flip back
  | { type: 'ANSWER_SHOWN' } // two-tap reveal (FR-16)
  | { type: 'MODE_CHANGED'; mode: PlayMode; sortedCardId?: string } // retains BOTH modes (FR-14.2)
  | { type: 'RESHUFFLED'; firstSortedCardId?: string } // resets the CURRENT mode only (FR-14.3)
  | { type: 'RESTORED'; session: PlaySession }; // validated storage snapshot

/** Fresh session: random mode, nothing drawn, sorted parked on card 1. */
export function createInitialSession(deckId: string): PlaySession {
  return {
    version: SESSION_VERSION,
    deckId,
    mode: 'random',
    flipped: false,
    answerShown: false,
    random: { drawnIds: [], activeCardId: null, ended: false },
    sorted: { index: 0, visitedIds: [], ended: false },
  };
}

/** Append an id to a first-visit list only if it is new. */
function markVisited(visitedIds: string[], cardId: string): string[] {
  return visitedIds.includes(cardId) ? visitedIds : [...visitedIds, cardId];
}

/** Pure transition function — no IO, no randomness, no React. */
export function playSessionReducer(
  state: PlaySession,
  action: PlaySessionAction,
): PlaySession {
  switch (action.type) {
    case 'CARD_DRAWN':
      // Dealt face-down (FR-2.3); draw order appended for the recap.
      return {
        ...state,
        flipped: false,
        answerShown: false,
        random: {
          ...state.random,
          drawnIds: [...state.random.drawnIds, action.cardId],
          activeCardId: action.cardId,
        },
      };

    case 'REVISITED':
      // Back/forward through the draw history: drawnIds (and so the
      // remaining count and the recap) never change — only which drawn card
      // is on the table. It arrives face-down, like every presented card.
      if (!state.random.drawnIds.includes(action.cardId)) return state;
      return {
        ...state,
        flipped: false,
        answerShown: false,
        random: { ...state.random, activeCardId: action.cardId },
      };

    case 'STEPPED':
      // Steps AND slider jumps present the target face-down (FR-13.4).
      return {
        ...state,
        flipped: false,
        answerShown: false,
        sorted: {
          ...state.sorted,
          index: action.index,
          visitedIds: markVisited(state.sorted.visitedIds, action.cardId),
        },
      };

    case 'FINISHED':
      // End-ness is PER MODE (v0 kept a single global flag — audit H-1).
      return state.mode === 'random'
        ? {
            ...state,
            flipped: false,
            answerShown: false,
            random: { ...state.random, ended: true },
          }
        : {
            ...state,
            flipped: false,
            answerShown: false,
            sorted: { ...state.sorted, ended: true },
          };

    case 'FLIP_TOGGLED': {
      const flipped = !state.flipped;
      // Flipping back down re-hides a revealed answer for the next look.
      return { ...state, flipped, answerShown: flipped ? state.answerShown : false };
    }

    case 'ANSWER_SHOWN':
      return { ...state, answerShown: true };

    case 'MODE_CHANGED': {
      // Progress of BOTH modes survives (FR-14.2); the re-presented card
      // arrives face-down, matching FR-2.3/2.4's presentation rule.
      // Entering sorted marks its current card visited (it is on the table).
      const sorted =
        action.mode === 'sorted' && action.sortedCardId
          ? {
              ...state.sorted,
              visitedIds: markVisited(state.sorted.visitedIds, action.sortedCardId),
            }
          : state.sorted;
      return { ...state, mode: action.mode, flipped: false, answerShown: false, sorted };
    }

    case 'RESHUFFLED':
      // "Shuffle & start over" — the only destructive action, current mode only.
      return state.mode === 'random'
        ? {
            ...state,
            flipped: false,
            answerShown: false,
            random: { drawnIds: [], activeCardId: null, ended: false },
          }
        : {
            ...state,
            flipped: false,
            answerShown: false,
            sorted: {
              index: 0,
              // Card 1 is immediately back on the table after a reshuffle.
              visitedIds: action.firstSortedCardId ? [action.firstSortedCardId] : [],
              ended: false,
            },
          };

    case 'RESTORED':
      // Adopt a snapshot that already passed isRestorable().
      return action.session;

    default: {
      // Exhaustiveness guard — a new action type fails to compile here.
      const exhausted: never = action;
      return exhausted;
    }
  }
}

/* ------------------------------------------------------------------ */
/* Pure helpers used by PlayScreen.logic.ts (and unit tests).           */
/* ------------------------------------------------------------------ */

/**
 * Uniform pick among not-yet-drawn cards (FR-2.3); null when exhausted.
 * Randomness is injected so the reducer stays pure and tests stay stable.
 */
export function pickRandomCard(
  cards: readonly Card[],
  drawnIds: readonly string[],
  rng: () => number = Math.random,
): Card | null {
  const drawn = new Set(drawnIds);
  const undrawn = cards.filter((card) => !drawn.has(card.cardId));
  if (undrawn.length === 0) return null;
  return undrawn[Math.floor(rng() * undrawn.length)];
}

/** The one card on the table for the current mode (FR-2.8), or null. */
export function activeCard(
  session: PlaySession,
  cards: readonly Card[],
  sortedCards: readonly Card[],
): Card | null {
  if (session.mode === 'sorted') {
    return sortedCards[session.sorted.index] ?? null;
  }
  if (session.random.activeCardId === null) return null;
  return cards.find((card) => card.cardId === session.random.activeCardId) ?? null;
}

/**
 * Whether a mode holds progress worth mentioning — drives the one-line
 * "Picking up where you left off." restore notice (FR-14.4).
 */
export function modeHasProgress(
  session: PlaySession,
  mode: PlayMode = session.mode,
): boolean {
  return mode === 'random'
    ? session.random.drawnIds.length > 0 || session.random.ended
    : session.sorted.index > 0 || session.sorted.visitedIds.length > 0 || session.sorted.ended;
}

/**
 * Validate an UNTRUSTED storage snapshot against the current deck, so a
 * stale, corrupted, or hand-edited save is discarded instead of crashing
 * play (FR-14.5 — ids and bounds are re-checked against TODAY's deck).
 */
export function isRestorable(
  snapshot: unknown,
  deckId: string,
  cards: readonly Card[],
): snapshot is PlaySession {
  if (typeof snapshot !== 'object' || snapshot === null) return false;
  const s = snapshot as Record<string, unknown>;
  if (s.version !== SESSION_VERSION || s.deckId !== deckId) return false;
  if (s.mode !== 'random' && s.mode !== 'sorted') return false;
  if (typeof s.flipped !== 'boolean' || typeof s.answerShown !== 'boolean') {
    return false;
  }

  const random = s.random as Partial<RandomProgress> | null | undefined;
  const sorted = s.sorted as Partial<SortedProgress> | null | undefined;
  if (!random || !sorted) return false;
  if (typeof random.ended !== 'boolean' || typeof sorted.ended !== 'boolean') {
    return false;
  }

  // Random progress: every drawn id must exist in TODAY's deck.
  const knownIds = new Set(cards.map((card) => card.cardId));
  const drawnIds = random.drawnIds;
  if (!Array.isArray(drawnIds)) return false;
  if (!drawnIds.every((id) => typeof id === 'string' && knownIds.has(id))) {
    return false;
  }
  const activeId = random.activeCardId;
  if (activeId === undefined) return false;
  if (activeId !== null && (typeof activeId !== 'string' || !drawnIds.includes(activeId))) {
    return false;
  }

  // Sorted progress: index in bounds, visited ids all known.
  if (typeof sorted.index !== 'number' || !Number.isInteger(sorted.index)) {
    return false;
  }
  if (sorted.index < 0 || sorted.index >= Math.max(cards.length, 1)) return false;
  const visitedIds = sorted.visitedIds;
  if (!Array.isArray(visitedIds)) return false;
  if (!visitedIds.every((id) => typeof id === 'string' && knownIds.has(id))) {
    return false;
  }

  return true;
}
