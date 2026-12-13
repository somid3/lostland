'use client';

/**
 * FreeInitial — rendering only (strokes and timing in FreeInitial.logic.ts).
 * A Daily passage's first letter with no tile: three lines tall, written by
 * a broad pen stroke by stroke once it is scrolled into view, then the ink
 * settles; then a thin gold line is laid down each stroke and a small gold
 * sprig opens beside it, like the cards' gilt corners. It is
 * a picture only (aria-hidden): the real letter stays in the text beside it
 * for reading aloud, copying and sharing. Remount it (a new key) to write
 * it again. Reduced motion shows the finished letter.
 */
import { useId } from 'react';
import { penLetter, useWriteWhenSeen } from './FreeInitial.logic';
import type { FreeInitialProps } from './FreeInitial.types';
import './FreeInitial.styles.css';

export const FreeInitial = ({ letter, tint }: FreeInitialProps) => {
  const { ref, seen } = useWriteWhenSeen<SVGSVGElement>();
  const gold = `free-initial-gold${useId().replace(/:/g, '')}`;
  const pen = penLetter(letter) ?? penLetter(letter.normalize('NFD')[0]);
  if (!pen) return null;
  const [x, y, w, h] = pen.box;
  return (
    <svg
      ref={ref}
      className={`free-initial free-initial--${tint}${seen ? ' is-writing' : ''}`}
      viewBox={`${x} ${y} ${w} ${h}`}
      style={{ '--vy': y, '--vw': w, '--vh': h, '--ink-at': `${pen.inkAt}s`, '--sprig-at': `${pen.sprig.at}s` } as React.CSSProperties}
      aria-hidden="true"
      focusable="false"
    >
      {pen.strokes.map((stroke, i) => (
        <g key={i} className="free-initial-ink" transform={stroke.dx ? `translate(${stroke.dx} 0)` : undefined} style={{ '--t': `${stroke.delay}s`, '--d': `${stroke.duration}s` } as React.CSSProperties}>
          {pen.nib.map(([dx, dy], j) => (
            <path key={j} d={stroke.d} transform={`translate(${dx} ${dy})`} pathLength={1} />
          ))}
        </g>
      ))}
      {/* gold leaf catching the light, as on the gilt corners */}
      <defs>
        <linearGradient id={gold} gradientUnits="userSpaceOnUse" x1={x} y1={y} x2={x + w} y2={y + h}>
          <stop offset="0" style={{ stopColor: 'var(--gold-700)' }} />
          <stop offset="0.25" style={{ stopColor: 'var(--gold-500)' }} />
          <stop offset="0.4" style={{ stopColor: 'var(--gold-300)' }} />
          <stop offset="0.55" style={{ stopColor: 'var(--gold-400)' }} />
          <stop offset="0.75" style={{ stopColor: 'var(--gold-500)' }} />
          <stop offset="1" style={{ stopColor: 'var(--gold-700)' }} />
        </linearGradient>
      </defs>
      <g className="free-initial-gilt" stroke={`url(#${gold})`}>
        {pen.strokes.map((stroke, i) => (
          <path key={i} d={stroke.d} transform={stroke.dx ? `translate(${stroke.dx} 0)` : undefined} pathLength={1} style={{ '--t': `${stroke.giltDelay}s`, '--d': `${stroke.giltDuration}s` } as React.CSSProperties} />
        ))}
      </g>
      {/* the corners' leaf: three petals and a dot, leaning out to the top right */}
      <g transform={`translate(${pen.sprig.x} ${pen.sprig.y}) rotate(45) scale(3)`} fill={`url(#${gold})`}>
        <g className="free-initial-sprig">
          <path d="M0 0C1.4-1.2 1.6-3 0-4.8-1.6-3-1.4-1.2 0 0Z" />
          <path d="M0 0C1.2-.2 2.4-.9 2.9-2.1 2-2 1.1-1.4 0 0Z" />
          <path d="M0 0C-1.2-.2-2.4-.9-2.9-2.1-2-2-1.1-1.4 0 0Z" />
          <circle cy="1.4" r=".8" />
        </g>
      </g>
    </svg>
  );
};
