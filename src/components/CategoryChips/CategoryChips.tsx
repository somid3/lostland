'use client';

/**
 * CategoryChips — rendering only (filter behavior in CategoryChips.logic.ts).
 * The v2 shelf navigation (FR-22): a single row of grayscale category chips
 * between the tagline and the deck grid. Each chip is a real button with
 * aria-pressed; the selected chip is filled ink — the same "selected"
 * language the mode-toggle already speaks (designer §1.2, Jakob's Law).
 * Counts are decorative chrome (aria-hidden); the label carries meaning.
 * The row mirrors automatically in RTL (flex + logical properties —
 * zero new RTL CSS, FR-21.4/22.4).
 */
import { useCategoryChipsLogic } from './CategoryChips.logic';
import type { CategoryChipsProps } from './CategoryChips.types';
import './CategoryChips.styles.css';

export const CategoryChips = (props: CategoryChipsProps) => {
  const logic = useCategoryChipsLogic(props);

  return (
    <nav className="cat-chips" aria-label={logic.navAria}>
      {logic.chips.map((chip) => (
        <button
          key={chip.key}
          type="button"
          className={`cat-chip${chip.selected ? ' is-selected' : ''}`}
          aria-pressed={chip.selected}
          onClick={chip.onSelect}
        >
          <span className="chip-label">{chip.label}</span>
          {/* decorative count — the label alone carries meaning (FR-22.3) */}
          <span className="chip-count" aria-hidden="true">
            {chip.count}
          </span>
        </button>
      ))}
    </nav>
  );
};
