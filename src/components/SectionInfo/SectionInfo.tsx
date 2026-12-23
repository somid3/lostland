'use client';
/**
 * SectionInfo — a section's description with a quiet (i) at its end, the
 * same on every section (Daily, Meditation, Themes, Feast Cards, Music, Saved).
 * The (i) opens a floating card: a heading, a short description of the
 * section, then what it can do, one line each with a small glyph. A tap
 * outside the card, Close or Escape closes it.
 *
 * With `hideId` the description sits in a thin rounded frame with an X after
 * the (i); the X closes the description, (i) and all, for good on this device.
 */
import { createPortal } from 'react-dom';
import { useSectionInfoLogic } from './SectionInfo.logic';
import type { SectionInfoProps } from './SectionInfo.types';
import './SectionInfo.styles.css';

const Glyph = ({ d }: { d: string }) => (
  <svg
    viewBox="0 0 16 16"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.5"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d={d} />
  </svg>
);

export const SectionInfo = ({
  tagline,
  className,
  label,
  title,
  intro,
  tips,
  closeLabel,
  hideId,
  hideLabel,
}: SectionInfoProps) => {
  const logic = useSectionInfoLogic(hideId);
  const infoButton = (
    <button
      ref={logic.buttonRef}
      type="button"
      className={`section-info-btn${logic.isOpen ? ' is-open' : ''}`}
      aria-expanded={logic.isOpen}
      aria-haspopup="dialog"
      aria-label={label}
      title={label}
      onClick={logic.toggle}
    >
      i
    </button>
  );
  return (
    <>
      {hideId ? (
        <p className={className} data-tagline={hideId}>
          <span className="section-info-pill">
            <span className="section-info-text">{tagline}</span>
            {infoButton}
            <button
              type="button"
              className="section-info-hide"
              aria-label={hideLabel}
              title={hideLabel}
              onClick={logic.hide}
            >
              <Glyph d="M4 4l8 8M12 4l-8 8" />
            </button>
          </span>
        </p>
      ) : (
        <p className={className}>
          {tagline}
          {infoButton}
        </p>
      )}
      {/* drawn into <body>, so no section's own layers (Music's birds) cover it */}
      {logic.isOpen &&
        createPortal(
          <div className="section-info-scrim" onClick={logic.close}>
            <div
              className="section-info-dialog"
              role="dialog"
              aria-modal="true"
              aria-labelledby={logic.titleId}
              onClick={(e) => e.stopPropagation()}
            >
              <h2 id={logic.titleId}>{title}</h2>
              <p className="section-info-intro">{intro}</p>
              <ul>
                {tips.map((tip) => (
                  <li key={tip.text}>
                    <span className="section-info-icon">
                      <Glyph d={tip.icon} />
                    </span>
                    {tip.text}
                  </li>
                ))}
              </ul>
              <button
                type="button"
                className="section-info-close"
                autoFocus
                onClick={logic.close}
              >
                {closeLabel}
              </button>
            </div>
          </div>,
          document.body,
        )}
    </>
  );
};
