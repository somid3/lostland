'use client';

/**
 * ScoreSlider logic — the score-proportional position model (tokens §5)
 * and all pointer/keyboard interactivity (FR-13).
 *
 * Why a CUSTOM slider: positions are proportional to card SCORES, so the
 * snap points are non-uniform — a native <input type="range"> cannot place
 * its thumb non-linearly (interaction-spec §2). Semantics follow the
 * WAI-ARIA APG slider pattern instead (FR-13.6).
 *
 * Drag contract (motion-spec §5): the thumb/tooltip/indicator track the
 * pointer LIVE; the CARD deals only on release — dragging across sixteen
 * positions must not deal sixteen cards.
 */
import { useCallback, useMemo, useRef, useState } from 'react';
import type { KeyboardEvent, PointerEvent } from 'react';
import type { Card } from '@/lib/types';
import type { ScoreSliderProps } from './ScoreSlider.types';

/** Per-card slider geometry: percent along the track, min/max labels. */
export interface SliderModel {
  min: number;
  max: number;
  /** Track percent (0–100) per sorted index — score-proportional. */
  pct: number[];
}

/**
 * Position the N sorted cards proportionally by score along the deck's
 * min→max range; ties spread symmetrically inside ±0.35 score-units so
 * every card stays individually reachable (tokens §5 formula).
 */
export function buildSliderModel(sortedCards: readonly Card[]): SliderModel {
  const min = sortedCards[0]?.score ?? 1;
  const max = sortedCards[sortedCards.length - 1]?.score ?? min;
  const span = Math.max(max - min, 1);

  // Group sorted indices by score (they are contiguous in sorted order).
  const groups = new Map<number, number[]>();
  sortedCards.forEach((card, index) => {
    const group = groups.get(card.score) ?? [];
    group.push(index);
    groups.set(card.score, group);
  });

  const pct = new Array<number>(sortedCards.length);
  const SPREAD = 0.7; // tie-group width in score units (±0.35)
  groups.forEach((group, score) => {
    group.forEach((cardIndex, tieSlot) => {
      const offset =
        group.length === 1 ? 0 : ((tieSlot + 1) / (group.length + 1) - 0.5) * SPREAD;
      const value = Math.min(Math.max(score + offset, min), max);
      pct[cardIndex] = ((value - min) / span) * 100;
    });
  });

  return { min, max, pct };
}

export interface ScoreSliderLogic {
  model: SliderModel;
  /** Index shown by thumb/tooltip: drag preview, else the committed index. */
  displayIndex: number;
  dragging: boolean;
  sliderRef: React.RefObject<HTMLDivElement | null>;
  onPointerDown: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerMove: (event: PointerEvent<HTMLDivElement>) => void;
  onPointerUp: (event: PointerEvent<HTMLDivElement>) => void;
  onKeyDown: (event: KeyboardEvent<HTMLDivElement>) => void;
}

export function useScoreSliderLogic(props: ScoreSliderProps): ScoreSliderLogic {
  const { sortedCards, currentIndex, onJump, onPreview } = props;
  const model = useMemo(() => buildSliderModel(sortedCards), [sortedCards]);

  const sliderRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<number | null>(null);
  const [dragging, setDragging] = useState(false);

  /** Pointer x → logical track percent (mirrored under RTL, FR-17.7). */
  const pctFromEvent = useCallback((event: PointerEvent<HTMLDivElement>): number => {
    const el = sliderRef.current;
    if (!el) return 0;
    const rect = el.getBoundingClientRect();
    const raw = Math.min(Math.max(((event.clientX - rect.left) / rect.width) * 100, 0), 100);
    return getComputedStyle(el).direction === 'rtl' ? 100 - raw : raw;
  }, []);

  /** Snap: the card whose track position is nearest the pointer (FR-13.2). */
  const nearestIndex = useCallback(
    (pctX: number): number => {
      let best = 0;
      let bestDistance = Number.POSITIVE_INFINITY;
      model.pct.forEach((position, index) => {
        const distance = Math.abs(position - pctX);
        if (distance < bestDistance) {
          bestDistance = distance;
          best = index;
        }
      });
      return best;
    },
    [model],
  );

  const startPreview = useCallback(
    (index: number) => {
      setPreview(index);
      onPreview(index); // live "Card K of N" sync (FR-13.5)
    },
    [onPreview],
  );

  const onPointerDown = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      sliderRef.current?.setPointerCapture(event.pointerId);
      setDragging(true);
      startPreview(nearestIndex(pctFromEvent(event)));
    },
    [nearestIndex, pctFromEvent, startPreview],
  );

  const onPointerMove = useCallback(
    (event: PointerEvent<HTMLDivElement>) => {
      if (!dragging) return;
      startPreview(nearestIndex(pctFromEvent(event)));
    },
    [dragging, nearestIndex, pctFromEvent, startPreview],
  );

  const onPointerUp = useCallback(() => {
    if (!dragging) return;
    setDragging(false);
    const target = preview;
    setPreview(null);
    onPreview(null);
    // Commit on release: the target deals in face-down (FR-13.4). A tap on
    // the track is the same down/up pair with zero movement.
    if (target !== null && target !== currentIndex) onJump(target, true);
  }, [dragging, preview, currentIndex, onJump, onPreview]);

  /** FR-13.6 keyboard map — LOGICAL direction in every locale. */
  const onKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      const last = sortedCards.length - 1;
      let target: number | null = null;
      switch (event.key) {
        case 'ArrowRight':
        case 'ArrowUp':
          target = Math.min(currentIndex + 1, last);
          break;
        case 'ArrowLeft':
        case 'ArrowDown':
          target = Math.max(currentIndex - 1, 0);
          break;
        case 'Home':
          target = 0;
          break;
        case 'End':
          target = last;
          break;
        default:
          return;
      }
      event.preventDefault();
      // Keyboard commits immediately, without the deal animation, so focus
      // stays planted on the slider (interaction-spec §2).
      if (target !== currentIndex) onJump(target, false);
    },
    [currentIndex, sortedCards.length, onJump],
  );

  return {
    model,
    displayIndex: preview ?? currentIndex,
    dragging,
    sliderRef,
    onPointerDown,
    onPointerMove,
    onPointerUp,
    onKeyDown,
  };
}
