'use client';

/** The paw beside Daily's text sizes: puts the day's animals away, or brings them back. */
import type { PawButtonProps } from './DailyFriends.types';

export const PawButton = ({ shown, onToggle, label }: PawButtonProps) => (
  <button type="button" className={`daily-chip daily-chip--icon daily-paw${shown ? '' : ' is-off'}`} aria-label={label} title={label} onClick={onToggle}>
    <svg viewBox="0 0 16 16" aria-hidden="true">
      <g className="daily-paw-print" fill="currentColor">
        <ellipse cx="3" cy="7.3" rx="1.5" ry="1.9" transform="rotate(-22 3 7.3)" />
        <ellipse cx="6.2" cy="4" rx="1.5" ry="2" />
        <ellipse cx="9.8" cy="4" rx="1.5" ry="2" />
        <ellipse cx="13" cy="7.3" rx="1.5" ry="1.9" transform="rotate(22 13 7.3)" />
        <path d="M8 7.4c2 0 4 2.2 4 4.2 0 1.4-1 2-2 2s-1.300-.4-2-.4-1 .4-2 .4-2-.6-2-2c0-2 2-4.200 4-4.200z" />
      </g>
      {!shown && <path d="M2.200 2.200L13.800 13.800" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />}
    </svg>
  </button>
);
