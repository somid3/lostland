'use client';

/**
 * ModeToggle logic — v2 purity upgrade (cleaner R-2, exemplar adopted).
 *
 * Same behaviour as v1, but PRE-BINDS one handler per segment so the TSX
 * carries no inline arrow (`onClick={() => logic.select('random')}` becomes
 * `onClick={logic.selectRandom}`) — "event handlers belong in the logic
 * file" honored to the letter (v0 finding L-3 → cleaner R-2).
 *
 * The no-op guard is unchanged: re-clicking the active segment never fires
 * a change. In v1+ switching retains progress anyway (FR-14.2) — the guard
 * just keeps change events honest.
 */
import { useCallback } from 'react';
import type { ModeToggleProps, PlayMode } from './ModeToggle.types';

export interface ModeToggleLogic {
  /** Select random mode (no-op when already active). */
  selectRandom: () => void;
  /** Select sorted mode (no-op when already active). */
  selectSorted: () => void;
}

export function useModeToggleLogic(props: ModeToggleProps): ModeToggleLogic {
  const { mode, onChange } = props;

  // Single guarded transition, reused by both pre-bound handlers.
  const select = useCallback(
    (next: PlayMode) => {
      if (next !== mode) onChange(next);
    },
    [mode, onChange],
  );

  return {
    selectRandom: useCallback(() => select('random'), [select]),
    selectSorted: useCallback(() => select('sorted'), [select]),
  };
}
