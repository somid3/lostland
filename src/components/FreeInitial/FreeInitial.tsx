/**
 * FreeInitial — rendering only (strokes and timing in FreeInitial.logic.ts).
 * A Daily passage's first letter with no tile: three lines tall, written by
 * a broad pen stroke by stroke when it appears, then the ink settles. It is
 * a picture only (aria-hidden): the real letter stays in the text beside it
 * for reading aloud, copying and sharing. Remount it (a new key) to write
 * it again. Reduced motion shows the finished letter.
 */
import { penLetter } from './FreeInitial.logic';
import type { FreeInitialProps } from './FreeInitial.types';
import './FreeInitial.styles.css';

export const FreeInitial = ({ letter, tint }: FreeInitialProps) => {
  const pen = penLetter(letter) ?? penLetter(letter.normalize('NFD')[0]);
  if (!pen) return null;
  const [x, y, w, h] = pen.box;
  return (
    <svg
      className={`free-initial free-initial--${tint}`}
      viewBox={`${x} ${y} ${w} ${h}`}
      style={{ '--vy': y, '--vw': w, '--vh': h, '--ink-at': `${pen.inkAt}s` } as React.CSSProperties}
      aria-hidden="true"
      focusable="false"
    >
      {pen.strokes.map((stroke, i) => (
        <g key={i} transform={stroke.dx ? `translate(${stroke.dx} 0)` : undefined} style={{ '--t': `${stroke.delay}s`, '--d': `${stroke.duration}s` } as React.CSSProperties}>
          {pen.nib.map(([dx, dy], j) => (
            <path key={j} d={stroke.d} transform={`translate(${dx} ${dy})`} pathLength={1} />
          ))}
        </g>
      ))}
    </svg>
  );
};
