'use client';

/**
 * ModeToggle — rendering only (guard logic in ModeToggle.logic.ts).
 * v2 adopts the cleaner's R-2 exemplar: identical output to the shipped v1
 * component, but the click handlers are the pre-bound `logic.selectRandom` /
 * `logic.selectSorted` from the hook — no inline arrow functions remain in
 * the TSX (v0 finding L-3).
 *
 * Two buttons in a labelled group; aria-pressed marks the active mode.
 * v1+: switching modes NO LONGER resets progress (FR-14.2) — the toggle is
 * safe, so no confirm is needed; labels are localized (FR-17.4).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { useModeToggleLogic } from './ModeToggle.logic';
import type { ModeToggleProps } from './ModeToggle.types';
import './ModeToggle.styles.css';

export const ModeToggle = (props: ModeToggleProps) => {
  const { mode, scoreNoun, locale } = props;
  const logic = useModeToggleLogic(props);
  const dict = getDictionary(locale);

  return (
    <div className="mode-toggle" role="group" aria-label={dict.play.modeGroupAria}>
      <button type="button" aria-pressed={mode === 'random'} onClick={logic.selectRandom}>
        {dict.play.modeRandom}
      </button>
      <button type="button" aria-pressed={mode === 'sorted'} onClick={logic.selectSorted}>
        {fillTemplate(locale, dict.play.modeSorted, { noun: scoreNoun })}
      </button>
    </div>
  );
};
