'use client';

/**
 * PlayControls — rendering only (labels in PlayControls.logic.ts).
 * The action row under the table (cleaner M-2): random mode gets the one
 * primary Draw button; sorted mode gets Previous · Card K of N · Next.
 * On phones this row becomes the sticky bottom action bar (FR-12.4 —
 * positioning lives in PlayScreen.styles.css, which owns .stage-controls).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import {
  canStepBack,
  drawButtonLabel,
  nextButtonLabel,
  stepIndicatorText,
} from './PlayControls.logic';
import type { PlayControlsProps } from './PlayControls.types';
import './PlayControls.styles.css';

export const PlayControls = (props: PlayControlsProps) => {
  const dict = getDictionary(props.locale);

  if (props.mode === 'random') {
    return (
      <button type="button" className="btn btn-primary" onClick={props.onDraw}>
        {drawButtonLabel(dict, props.drawnCount, props.remaining)}
      </button>
    );
  }

  return (
    <>
      <button
        type="button"
        className="btn btn-ghost"
        disabled={!canStepBack(props.index)}
        onClick={() => props.onStep(-1)}
      >
        {dict.play.previous}
      </button>
      <span className="step-indicator">
        {stepIndicatorText(props.locale, dict, props.displayIndex, props.total)}
      </span>
      <button type="button" className="btn btn-ghost" onClick={() => props.onStep(1)}>
        {nextButtonLabel(dict, props.index, props.total)}
      </button>
    </>
  );
};
