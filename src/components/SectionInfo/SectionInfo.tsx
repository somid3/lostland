'use client';
/**
 * SectionInfo — a section's description with a quiet (i) at its end, the
 * same on every section (Daily, Meditation, Themes, Music, Feast Cards).
 * The (i) opens a short note under the line, or, on Daily, the floating
 * tips card the section draws itself.
 */
import { useSectionInfoLogic } from './SectionInfo.logic';
import type { SectionInfoProps } from './SectionInfo.types';
import './SectionInfo.styles.css';

export const SectionInfo = ({ tagline, className, label, note, open, onToggle }: SectionInfoProps) => {
  const logic = useSectionInfoLogic({ open, onToggle });
  return (
    <>
      <p className={className}>
        {tagline}
        <button
          type="button"
          className={`section-info-btn${logic.isOpen ? ' is-open' : ''}`}
          aria-expanded={logic.isOpen}
          aria-controls={note ? logic.noteId : undefined}
          aria-haspopup={note ? undefined : 'dialog'}
          aria-label={label}
          title={label}
          onClick={logic.toggle}
        >
          i
        </button>
      </p>
      {note && (
        <p id={logic.noteId} className="section-info-note" hidden={!logic.isOpen}>
          {note}
        </p>
      )}
    </>
  );
};
