'use client';

/**
 * CollectionSwitch — rendering only (behavior in CollectionSwitch.logic.ts).
 * The v3 top-level landing-page control (FR-32.3): a grayscale two-segment
 * group ABOVE the category-chip row — Game Decks · Nineteen-Day Feasts.
 * Selected segment = filled ink, the exact "selected" language the chips
 * and the v1 mode-toggle already speak (Jakob's Law, designer §2.1). Real
 * buttons with aria-pressed inside role="group"; keyboard-operable; the
 * row mirrors automatically in RTL (logical properties — no new RTL CSS).
 */
import { useCollectionSwitchLogic } from './CollectionSwitch.logic';
import type { CollectionSwitchProps } from './CollectionSwitch.types';
import './CollectionSwitch.styles.css';

export const CollectionSwitch = (props: CollectionSwitchProps) => {
  const logic = useCollectionSwitchLogic(props);

  return (
    <div className="collection-switch-wrap">
      <div className="collection-switch" role="group" aria-label={logic.groupAria}>
        {logic.segments.map((seg) => (
          <button
            key={seg.key}
            type="button"
            className="collection-seg"
            aria-pressed={seg.selected}
            onClick={seg.onSelect}
          >
            {seg.label}
          </button>
        ))}
      </div>
    </div>
  );
};
