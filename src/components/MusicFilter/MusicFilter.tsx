'use client';

/**
 * MusicFilter — one filter of the Music page: a compact button that shows
 * the field name, or the chosen values comma-separated, and opens a
 * labelled group of checkboxes with their counts. Rendering only (logic
 * in MusicFilter.logic.ts).
 */
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { useMusicFilterLogic } from './MusicFilter.logic';
import type { MusicFilterProps } from './MusicFilter.types';
import './MusicFilter.styles.css';

export const MusicFilter = ({ group, locale, onToggle, onClear, onOpenChange }: MusicFilterProps) => {
  const dict = getDictionary(locale).music;
  const logic = useMusicFilterLogic(group, onOpenChange);

  return (
    <div className={`mfilter${logic.open ? ' is-open' : ''}`} ref={logic.wrapRef} onBlur={logic.onBlur}>
      <button
        type="button"
        id={logic.buttonId}
        ref={logic.buttonRef}
        className={`mfilter-btn${logic.active ? ' is-on' : ''}`}
        aria-expanded={logic.open}
        aria-controls={logic.popupId}
        aria-label={logic.buttonLabel}
        title={logic.buttonLabel}
        onClick={logic.toggleOpen}
        onKeyDown={logic.onButtonKey}
      >
        <span className="mfilter-text" dir="auto">
          {logic.buttonText}
        </span>
        <svg className="mfilter-caret" viewBox="0 0 10 6" aria-hidden="true">
          <path d="M1 1l4 4 4-4" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </button>

      {logic.open && (
        <>
          {/* narrow screens: a dim layer behind the bottom sheet */}
          <div className="mfilter-scrim" aria-hidden="true" />
          <div
            id={logic.popupId}
            ref={logic.popupRef}
            className="mfilter-pop"
            role="group"
            aria-labelledby={`${logic.popupId}-title`}
            onKeyDown={logic.onPopupKey}
          >
            <div className="mfilter-head">
              <span className="mfilter-title" id={`${logic.popupId}-title`}>
                {group.label}
              </span>
              {logic.active && (
                <button type="button" className="mfilter-clear" onClick={onClear}>
                  {dict.clearOne}
                </button>
              )}
            </div>
            <ul className="mfilter-list">
              {group.options.map((o) => (
                <li key={o.value}>
                  <label className={`mfilter-opt${o.unknown ? ' is-unknown' : ''}${o.disabled ? ' is-disabled' : ''}`}>
                    <input type="checkbox" checked={o.selected} disabled={o.disabled} onChange={() => onToggle(o.value)} />
                    <span className="mfilter-name" dir="auto">
                      {o.label}
                    </span>
                    <span className="mfilter-n">{formatNumber(locale, o.count)}</span>
                  </label>
                </li>
              ))}
            </ul>
            <button type="button" className="mfilter-done" onClick={logic.close}>
              {dict.done}
            </button>
          </div>
        </>
      )}
    </div>
  );
};
