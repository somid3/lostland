'use client';

/**
 * PlayScreen logic — React wiring around the pure session machine
 * (cleaner Phase 3, FR-14): useReducer + hydrate-on-mount + persist-on-
 * change + derived values + gesture handlers.
 *
 * Deliberate split of concerns:
 *   - lib/play-session.ts  : pure reducer + validation (no React, no IO)
 *   - lib/session-storage  : sessionStorage adapter (browser guards)
 *   - here                 : effects, animation state, view derivations
 *
 * dealSeq is React-local and NEVER persisted: it bumps only on user
 * gestures, so a restored session renders settled — no deal-in replay,
 * a previously flipped card returns face-up (FR-14.4).
 *
 * v2 additions:
 *   - FR-25 discoverability: `enlargeFirst` drives the one-time labeled
 *     pill + teach hint on the first flip of a session; "seen" flips true
 *     once the user enlarges OR flips face-up a second time, and persists
 *     for the evening (sessionStorage flag, lib/session-storage).
 *   - Cleaner R-3 (opportunistic): `hint`, `caption` and
 *     `showDealAnimation` are derived HERE so PlayScreen.tsx is 100%
 *     declarative — zero view-string ternaries left in the TSX.
 *
 * One click per card: every card a gesture brings to the table — a draw,
 * back/forward through drawn cards, a sorted step or slider jump — is
 * still dealt face-down, then turns itself face-up the moment it lands
 * (`autoFlipId` + FlipCard's `onLanded`), with the same flip a tap gives.
 * Until then it already counts as face-up for the hint, the nudge and the
 * FR-25 teach state, so none of them flicker. A mode switch and "Shuffle &
 * start over" still present their card face-down. React-local, never
 * persisted: a restored table shows the card as it was saved.
 */
import { useCallback, useEffect, useReducer, useRef, useState } from 'react';
import type { Card } from '@/lib/types';
import type { PlayMode, PlaySession } from '@/lib/play-session';
import {
  activeCard,
  createInitialSession,
  isRestorable,
  modeHasProgress,
  pickRandomCard,
  playSessionReducer,
} from '@/lib/play-session';
import {
  hasSeenEnlargeHint,
  loadSessionSnapshot,
  markEnlargeHintSeen,
  saveSession,
} from '@/lib/session-storage';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { getLocaleInfo } from '@/i18n/config';
import type { PlayScreenProps } from './PlayScreen.types';

/** How long the restore note lingers before leaving the a11y tree. */
const RESTORE_NOTE_MS = 4600; // CSS fades it at 4000ms + 400ms animation

/** Face-up flips before the teaching pill retires (FR-25.2: "second card"). */
const TEACH_FLIP_LIMIT = 2;

export interface PlayScreenLogic {
  mode: PlayMode;
  active: Card | null;
  flipped: boolean;
  answerShown: boolean;
  ended: boolean;
  remaining: number;
  total: number;
  drawnCount: number;
  sortedIndex: number;
  /** Indicator index — tracks the slider preview live (FR-13.5). */
  displayIndex: number;
  /** The table card's own number in its deck (1-based), shown as "No. N". */
  cardNumber: number | undefined;
  /** Remount key part: bump = play the deal-in animation. */
  dealSeq: number;
  /** R-3: TSX passes this straight to FlipCard's `dealt` prop. */
  showDealAnimation: boolean;
  /** FR-14.6: deck exhausted while the last card is still face-down. */
  isNudge: boolean;
  /** FR-25: first-flip teaching state — pill + teach hint while true. */
  enlargeFirst: boolean;
  /** R-3: the flip-hint line, fully resolved (teach > back / nudge > reveal). */
  hint: string;
  /** R-3: reading-overlay caption ("Deck · Card K of N" in sorted mode). */
  caption: string;
  /** One quiet line after a restore (FR-14.4); auto-expires. */
  showRestoreNote: boolean;
  /** Recap prompts in play order for the end state (FR-20.4). */
  recapPrompts: string[];
  /** Reading mode open? (FR-15 — view state, never persisted) */
  overlayOpen: boolean;
  /** Table panel (auto-scroll target) + Enlarge control (focus return). */
  panelRef: React.RefObject<HTMLElement | null>;
  enlargeRef: React.RefObject<HTMLButtonElement | null>;
  draw: () => void;
  /** Side arrows + ←/→ keys: is there a card behind the current one? */
  canGoBack: boolean;
  /** Show the previous card (draw history in random, order in sorted). */
  goBack: () => void;
  /** Show the next card — moves ahead through the history, then draws. */
  goForward: () => void;
  stepBy: (delta: 1 | -1) => void;
  jumpTo: (index: number, animate: boolean) => void;
  setPreview: (index: number | null) => void;
  toggleFlip: () => void;
  /** FlipCard landed: a newly presented card now turns itself face-up. */
  onCardLanded: () => void;
  showAnswer: () => void;
  changeMode: (mode: PlayMode) => void;
  shuffle: () => void;
  openOverlay: () => void;
  closeOverlay: () => void;
}

export function usePlayScreenLogic(props: PlayScreenProps): PlayScreenLogic {
  const { locale, deck, cards, sortedCards } = props;
  const total = cards.length;
  const dict = getDictionary(locale);

  const [session, dispatch] = useReducer(
    playSessionReducer,
    deck.deckId,
    createInitialSession,
  );
  const [hydrated, setHydrated] = useState(false);
  const [showRestoreNote, setShowRestoreNote] = useState(false);
  const [dealSeq, setDealSeq] = useState(0);
  const [preview, setPreviewState] = useState<number | null>(null);
  const [overlayOpen, setOverlayOpen] = useState(false);
  // FR-25 "seen" starts false on the server; the hydrate effect below adopts
  // the sessionStorage truth post-mount (no hydration mismatch).
  const [enlargeSeen, setEnlargeSeen] = useState(false);
  // One click per card: the cardId of a newly presented card that turns
  // itself face-up once it has landed; null when nothing is waiting to flip.
  const [autoFlipId, setAutoFlipId] = useState<string | null>(null);

  const panelRef = useRef<HTMLElement>(null);
  const enlargeRef = useRef<HTMLButtonElement>(null);
  const autoScrolledRef = useRef(false);
  const faceUpFlipsRef = useRef(0); // FR-25: retire the pill on flip #2

  /* ---- hydrate once from sessionStorage (FR-14.1) ------------------- */
  useEffect(() => {
    const snapshot = loadSessionSnapshot(deck.deckId);
    // Unknown ids / bad bounds / stale versions are discarded silently:
    // the table simply starts fresh (FR-14.5).
    if (isRestorable(snapshot, deck.deckId, cards)) {
      dispatch({ type: 'RESTORED', session: snapshot });
      const hadProgress =
        modeHasProgress(snapshot, 'random') || modeHasProgress(snapshot, 'sorted');
      if (hadProgress) {
        setShowRestoreNote(true);
        autoScrolledRef.current = true; // a resumed table never auto-scrolls
      }
    }
    // FR-25: adopt the evening's teach flag in the same pass, so a
    // restored face-up card never flashes the pill when already seen.
    setEnlargeSeen(hasSeenEnlargeHint());
    setHydrated(true);
    // Runs once per mount: deck data is immutable server props.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [deck.deckId]);

  /* ---- persist every committed change (FR-14.1) --------------------- */
  useEffect(() => {
    if (hydrated) saveSession(session);
  }, [session, hydrated]);

  /* ---- restore-note lifetime: CSS fades at 4s; drop from DOM after --- */
  useEffect(() => {
    if (!showRestoreNote) return;
    const timer = setTimeout(() => setShowRestoreNote(false), RESTORE_NOTE_MS);
    return () => clearTimeout(timer);
  }, [showRestoreNote]);

  /** Any interaction dismisses the restore note early (FR-14.4) and
      cancels a pending auto-flip: the newer gesture always wins. */
  const interact = useCallback(() => {
    setShowRestoreNote(false);
    setAutoFlipId(null);
  }, []);

  /** FR-25: the teaching moment happened — never show it again tonight. */
  const retireEnlargeTeach = useCallback(() => {
    setEnlargeSeen(true);
    markEnlargeHintSeen();
  }, []);

  /** FR-25: count a face-UP flip; the second one retires the teach pill. */
  const countFaceUp = useCallback(() => {
    faceUpFlipsRef.current += 1;
    if (faceUpFlipsRef.current >= TEACH_FLIP_LIMIT) retireEnlargeTeach();
  }, [retireEnlargeTeach]);

  /** One click per card: the card just presented turns itself face-up once
      it has landed (onCardLanded). It counts as face-up from now on — for
      FR-25 too — so the hint line settles at once instead of changing
      again when the card lands. */
  const flipOnLanding = useCallback(
    (cardId: string) => {
      setAutoFlipId(cardId);
      countFaceUp();
    },
    [countFaceUp],
  );

  /** FR-12.4: ONE auto-scroll aligns the table on the first mobile draw. */
  const autoScrollOnce = useCallback(() => {
    if (autoScrolledRef.current) return;
    autoScrolledRef.current = true;
    if (typeof window === 'undefined' || window.innerWidth >= 700) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    panelRef.current?.scrollIntoView({
      behavior: reduced ? 'auto' : 'smooth',
      block: 'start',
    });
  }, []);

  /* ---- gestures ------------------------------------------------------ */

  /** FR-2.3 — uniform pick among the undrawn; the last press finishes.
      One click: the card is dealt face-down, then turns itself face-up
      once it has landed. */
  const draw = useCallback(() => {
    interact();
    const next = pickRandomCard(cards, session.random.drawnIds);
    if (!next) {
      dispatch({ type: 'FINISHED' }); // "That was the last card — finish"
      return;
    }
    dispatch({ type: 'CARD_DRAWN', cardId: next.cardId });
    setDealSeq((n) => n + 1);
    flipOnLanding(next.cardId);
    autoScrollOnce();
  }, [cards, session.random.drawnIds, interact, flipOnLanding, autoScrollOnce]);

  /** Sorted jump — slider, keys, or buttons (FR-13.4): the card arrives
      face-down, then turns itself face-up once it has landed. */
  const jumpTo = useCallback(
    (index: number, animate: boolean) => {
      interact();
      if (index < 0 || index >= total) return;
      const card = sortedCards[index];
      dispatch({ type: 'STEPPED', index, cardId: card.cardId });
      if (animate) setDealSeq((n) => n + 1);
      flipOnLanding(card.cardId);
      setPreviewState(null);
      autoScrollOnce();
    },
    [total, sortedCards, interact, flipOnLanding, autoScrollOnce],
  );

  /** Previous/Next; stepping past the last card finishes (FR-2.6). */
  const stepBy = useCallback(
    (delta: 1 | -1) => {
      interact();
      const next = session.sorted.index + delta;
      if (next >= total) {
        dispatch({ type: 'FINISHED' });
        return;
      }
      jumpTo(next, true);
    },
    [session.sorted.index, total, jumpTo, interact],
  );

  /* ---- side arrows + ←/→ keys: a different card ---------------------- */

  // Where the table card sits in the random draw history (-1 before a draw).
  const historyIndex =
    session.random.activeCardId === null
      ? -1
      : session.random.drawnIds.indexOf(session.random.activeCardId);

  /** Show a card that was already drawn: dealt in face-down, then it turns
      itself face-up once it has landed. */
  const revisit = useCallback(
    (cardId: string) => {
      interact();
      dispatch({ type: 'REVISITED', cardId });
      setDealSeq((n) => n + 1);
      flipOnLanding(cardId);
    },
    [interact, flipOnLanding],
  );

  /** Back: the previously drawn card (random) or the previous in order (sorted). */
  const goBack = useCallback(() => {
    if (session.mode === 'sorted') {
      if (session.sorted.index > 0) stepBy(-1);
      return;
    }
    if (historyIndex > 0) revisit(session.random.drawnIds[historyIndex - 1]);
  }, [session.mode, session.sorted.index, session.random.drawnIds, historyIndex, stepBy, revisit]);

  /** Forward: retrace the history first; at its end, draw a new card (random)
      — past the last card both modes finish, exactly like the main button. */
  const goForward = useCallback(() => {
    if (session.mode === 'sorted') {
      stepBy(1);
      return;
    }
    const ids = session.random.drawnIds;
    if (historyIndex >= 0 && historyIndex < ids.length - 1) {
      revisit(ids[historyIndex + 1]);
    } else {
      draw();
    }
  }, [session.mode, session.random.drawnIds, historyIndex, stepBy, revisit, draw]);

  /** FR-3.4 — the same gesture flips the card both ways. */
  const toggleFlip = useCallback(() => {
    interact();
    // FR-25: count face-UP flips — except a card about to flip itself, already
    // counted when it was presented (a tap before it lands just turns it
    // over a moment sooner).
    if (!session.flipped && autoFlipId === null) countFaceUp();
    dispatch({ type: 'FLIP_TOGGLED' });
  }, [interact, session.flipped, autoFlipId, countFaceUp]);

  /** The dealt card has landed: the card just presented turns itself
      face-up with the same flip a tap gives (one click brings AND reveals
      it). A card shown any other way — a mode switch, a reshuffle — stays
      face-down as before. */
  const onCardLanded = useCallback(() => {
    if (autoFlipId === null) return;
    setAutoFlipId(null);
    if (activeCard(session, cards, sortedCards)?.cardId === autoFlipId && !session.flipped) {
      dispatch({ type: 'FLIP_TOGGLED' });
    }
  }, [autoFlipId, session, cards, sortedCards]);

  /** FR-16 — second tap reveals the answer (persists via the session). */
  const showAnswer = useCallback(() => dispatch({ type: 'ANSWER_SHOWN' }), []);

  /** FR-14.2 — switching RETAINS both modes' progress; no deal-in replay. */
  const changeMode = useCallback(
    (mode: PlayMode) => {
      interact();
      setOverlayOpen(false);
      dispatch({
        type: 'MODE_CHANGED',
        mode,
        sortedCardId:
          mode === 'sorted' ? sortedCards[session.sorted.index]?.cardId : undefined,
      });
    },
    [sortedCards, session.sorted.index, interact],
  );

  /** FR-14.3 — "Shuffle & start over": the ONLY reset, current mode only. */
  const shuffle = useCallback(() => {
    interact();
    dispatch({ type: 'RESHUFFLED', firstSortedCardId: sortedCards[0]?.cardId });
    // Sorted restarts on card 1 → deal it in fresh; random has no card yet.
    if (session.mode === 'sorted') setDealSeq((n) => n + 1);
  }, [sortedCards, session.mode, interact]);

  /* ---- reading mode (FR-15) — view state only ------------------------ */
  const openOverlay = useCallback(() => {
    retireEnlargeTeach(); // FR-25: enlarging once = lesson learned
    setOverlayOpen(true);
  }, [retireEnlargeTeach]);
  const closeOverlay = useCallback(() => {
    setOverlayOpen(false);
    enlargeRef.current?.focus(); // focus returns to the trigger (FR-15.3)
  }, []);

  /* ---- derivations ---------------------------------------------------- */
  const active = activeCard(session, cards, sortedCards);
  const ended = session.mode === 'random' ? session.random.ended : session.sorted.ended;
  const canGoBack =
    !ended && (session.mode === 'sorted' ? session.sorted.index > 0 : historyIndex > 0);

  /* ---- ←/→ keys: the same back/forward as the side arrows ------------- */
  // Latest handlers in a ref, so the listener binds once and never goes stale.
  const navRef = useRef({ goBack, goForward, ended, overlayOpen });
  navRef.current = { goBack, goForward, ended, overlayOpen };
  const rtl = getLocaleInfo(locale).dir === 'rtl';
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
      const nav = navRef.current;
      if (nav.ended || nav.overlayOpen) return; // reading mode keeps its card
      // Leave arrows alone where they already mean something: text fields,
      // the score slider (it steps by key itself), an open language menu.
      const target = event.target as HTMLElement | null;
      if (
        target?.closest(
          'input, textarea, select, [contenteditable="true"], [role="slider"], details[open]',
        )
      ) {
        return;
      }
      event.preventDefault();
      // Right-to-left locales read the deck the other way: ← is "next".
      const forward = (event.key === 'ArrowRight') !== rtl;
      if (forward) nav.goForward();
      else nav.goBack();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [rtl]);
  const drawnCount = session.random.drawnIds.length;
  const remaining = total - drawnCount;

  // A card waiting to flip itself counts as face-up already: it turns over
  // the moment it lands, so the hint line never flashes "tap to reveal".
  const faceUp = session.flipped || autoFlipId !== null;

  // FR-14.6: exhausted deck, last card still face-down → one-line nudge.
  const isNudge =
    session.mode === 'random' &&
    !ended &&
    remaining === 0 &&
    active !== null &&
    !faceUp;

  // FR-25: teaching state — face-up, and the lesson not yet learned.
  const enlargeFirst = faceUp && !enlargeSeen;

  // R-3: the hint line, fully resolved here (teach wins while face-up).
  const hint = faceUp
    ? enlargeFirst
      ? dict.play.hintTeach
      : dict.play.hintBack
    : isNudge
      ? dict.play.nudge
      : dict.play.hintReveal;

  // R-3: reading-mode caption — "Deck · Card K of N" in sorted mode,
  // deck name alone in random (interaction-spec §3).
  const caption =
    session.mode === 'sorted'
      ? `${deck.name} · ${fillTemplate(locale, dict.play.cardOf, {
          k: session.sorted.index + 1,
          n: total,
        })}`
      : deck.name;

  // FR-20.4 recap: played QUESTIONS in play order, straight off the session.
  const byId = (id: string): Card | undefined => cards.find((c) => c.cardId === id);
  const recapIds =
    session.mode === 'random' ? session.random.drawnIds : session.sorted.visitedIds;
  const recapPrompts = recapIds
    .map((id) => byId(id)?.question)
    .filter((q): q is string => !!q);

  // The table card's own number: its 1-based place in the deck's stable
  // cardId order, like a numbered tarot card. Same card, same number — in
  // both modes, going back, and after a restore.
  const cardIndex = active ? cards.findIndex((c) => c.cardId === active.cardId) : -1;
  const cardNumber = cardIndex >= 0 ? cardIndex + 1 : undefined;

  return {
    mode: session.mode,
    active,
    flipped: session.flipped,
    answerShown: session.answerShown,
    ended,
    remaining,
    total,
    drawnCount,
    sortedIndex: session.sorted.index,
    displayIndex: preview ?? session.sorted.index,
    cardNumber,
    dealSeq,
    showDealAnimation: dealSeq > 0,
    isNudge,
    enlargeFirst,
    hint,
    caption,
    showRestoreNote,
    recapPrompts,
    overlayOpen,
    panelRef,
    enlargeRef,
    draw,
    canGoBack,
    goBack,
    goForward,
    stepBy,
    jumpTo,
    setPreview: setPreviewState,
    toggleFlip,
    onCardLanded,
    showAnswer,
    changeMode,
    shuffle,
    openOverlay,
    closeOverlay,
  };
}

/** Re-exported for consumers that only need the type. */
export type { PlaySession };
