'use client';

/**
 * FreeInitial — rendering only (strokes, timing and placing in
 * FreeInitial.logic.ts). A Daily passage's first letter with no tile: it
 * stands in a square three lines of text tall, written by a broad pen
 * stroke by stroke once it is scrolled into view; then the ink settles, a
 * thin gold line is laid down each stroke, vines with leaves and small
 * flowers grow round the letter, a very light gold frame with a small
 * ornament is traced round the square and a gold sprig opens beside the
 * letter, all after the cards' gilt corners. It is a picture only
 * (aria-hidden): the real letter stays in the text beside it for reading
 * aloud, copying and sharing. Remount it (a new key) to write it again.
 * Reduced motion shows it finished.
 */
import { useId } from 'react';
import { penLetter, SQUARE, useWriteWhenSeen } from './FreeInitial.logic';
import type { FrameStyle, FreeInitialProps } from './FreeInitial.types';
import './FreeInitial.styles.css';

/* the corners' leaf: three petals and a dot, pointing up from 0 0 */
const Leaf = () => (
  <>
    <path d="M0 0C1.4-1.2 1.6-3 0-4.8-1.6-3-1.4-1.2 0 0Z" />
    <path d="M0 0C1.2-.2 2.4-.9 2.9-2.1 2-2 1.1-1.4 0 0Z" />
    <path d="M0 0C-1.2-.2-2.4-.9-2.9-2.1-2-2-1.1-1.4 0 0Z" />
    <circle cy="1.4" r=".8" />
  </>
);

/* a leaf pointing along +x, 1.2 long; a five-petalled flower of radius 1 */
const LEAF = 'M0 0C.3-.42.75-.42 1.2 0 .75.42.3.42 0 0Z';
const PETALS = [0, 72, 144, 216, 288].map((a) => {
  const r = (a * Math.PI) / 180;
  return [+(Math.cos(r) * 0.55).toFixed(3), +(Math.sin(r) * 0.55).toFixed(3)];
});

/* each frame's ornament, drawn for the top left corner (and the top edge)
   of the 160 square; the page turns it to the other three */
const ORNAMENT: Record<FrameStyle, React.ReactNode> = {
  // a second, finer rule inside, with a gold stud between the two
  studs: (
    <>
      <path className="free-initial-fine" d="M9 9H151" />
      <circle cx="6.5" cy="6.5" r="1.4" />
    </>
  ),
  // the corners' inner curve, ending in a curl, with a dot
  curls: (
    <>
      <path className="free-initial-fine" d="M4 26V18A14 14 0 0 1 18 4H26c2 0 3.3 1.2 3.3 2.8 0 1.2-.9 2-2 2-.9 0-1.5-.7-1.5-1.4" />
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  // a small lozenge at the middle of each side, and a dot in each corner
  diamonds: (
    <>
      <path d="M80 0.5L83.5 4 80 7.5 76.5 4Z" />
      <circle cx="9" cy="9" r="1.2" />
    </>
  ),
  // the leaf in each corner, pointing out
  leaves: (
    <g transform="translate(13 13) rotate(-45) scale(1.9)">
      <Leaf />
    </g>
  ),
};

export const FreeInitial = ({ letter, tint }: FreeInitialProps) => {
  const { ref, seen } = useWriteWhenSeen<SVGSVGElement>();
  const id = useId().replace(/:/g, '');
  const gold = `free-initial-gold${id}`;
  const frameGold = `free-initial-frame${id}`;
  const clear = `free-initial-clear${id}`;
  const pen = penLetter(letter) ?? penLetter(letter.normalize('NFD')[0]);
  if (!pen) return null;
  const [x, y, w, h] = pen.box;
  return (
    <svg
      ref={ref}
      className={`free-initial free-initial--${tint}${seen ? ' is-writing' : ''}`}
      viewBox={`0 0 ${SQUARE} ${SQUARE}`}
      style={{ '--ink-at': `${pen.inkAt}s`, '--sprig-at': `${pen.sprig.at}s`, '--frame-at': `${pen.frameAt}s`, '--ornament-at': `${pen.ornamentAt}s` } as React.CSSProperties}
      aria-hidden="true"
      focusable="false"
    >
      {/* gold leaf catching the light, as on the gilt corners */}
      <defs>
        {[
          [gold, x, y, x + w, y + h],
          [frameGold, 0, 0, SQUARE, SQUARE],
        ].map(([key, x1, y1, x2, y2]) => (
          <linearGradient key={key} id={String(key)} gradientUnits="userSpaceOnUse" x1={x1} y1={y1} x2={x2} y2={y2}>
            <stop offset="0" style={{ stopColor: 'var(--gold-700)' }} />
            <stop offset="0.25" style={{ stopColor: 'var(--gold-500)' }} />
            <stop offset="0.4" style={{ stopColor: 'var(--gold-300)' }} />
            <stop offset="0.55" style={{ stopColor: 'var(--gold-400)' }} />
            <stop offset="0.75" style={{ stopColor: 'var(--gold-500)' }} />
            <stop offset="1" style={{ stopColor: 'var(--gold-700)' }} />
          </linearGradient>
        ))}
        {/* the vines keep clear of the letter: masked out round its strokes */}
        <mask id={clear} maskUnits="userSpaceOnUse" x="0" y="0" width={SQUARE} height={SQUARE}>
          <rect width={SQUARE} height={SQUARE} fill="#fff" />
          <g transform={pen.place} stroke="#000" strokeWidth={pen.halo} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {pen.strokes.map((stroke, i) => (
              <path key={i} d={stroke.d} transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} />
            ))}
            <circle cx={pen.sprig.x + 5} cy={pen.sprig.y - 5} r="12" fill="#000" stroke="none" />
          </g>
        </mask>
      </defs>
      {/* vines, leaves and flowers behind the letter */}
      <g className="free-initial-vines" mask={`url(#${clear})`}>
        <g className="free-initial-stems" stroke={`url(#${frameGold})`}>
          {pen.vines.stems.map((stem, i) => (
            <path key={i} d={stem.d} pathLength={1} style={{ '--t': `${stem.at}s`, '--d': `${stem.time}s` } as React.CSSProperties} />
          ))}
        </g>
        {pen.vines.leaves.map((leaf, i) => (
          <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.size})`}>
            <path className="free-initial-leaf" d={LEAF} style={{ '--t': `${leaf.at}s` } as React.CSSProperties} />
          </g>
        ))}
        {pen.vines.flowers.map((flower, i) => (
          <g key={i} transform={`translate(${flower.x} ${flower.y}) rotate(${flower.turn}) scale(${flower.r})`}>
            <g className="free-initial-flower" style={{ '--t': `${flower.at}s` } as React.CSSProperties}>
              {PETALS.map(([px, py], j) => (
                <circle key={j} cx={px} cy={py} r="0.42" />
              ))}
              <circle className="free-initial-flower-heart" r="0.26" />
            </g>
          </g>
        ))}
      </g>
      {/* the square's very light gold frame and its ornament */}
      <g className="free-initial-frame" stroke={`url(#${frameGold})`} fill={`url(#${frameGold})`}>
        <path className="free-initial-rule" d={`M4 4H${SQUARE - 4}V${SQUARE - 4}H4Z`} pathLength={1} />
        <g className="free-initial-ornament">
          {[0, 90, 180, 270].map((turn) => (
            <g key={turn} transform={turn ? `rotate(${turn} ${SQUARE / 2} ${SQUARE / 2})` : undefined}>
              {ORNAMENT[pen.frame]}
            </g>
          ))}
        </g>
      </g>
      <g transform={pen.place}>
        {pen.strokes.map((stroke, i) => (
          <g key={i} className="free-initial-ink" transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} style={{ '--t': `${stroke.delay}s`, '--d': `${stroke.duration}s` } as React.CSSProperties}>
            {pen.nib.map(([dx, dy], j) => (
              <path key={j} d={stroke.d} transform={`translate(${dx} ${dy})`} pathLength={1} />
            ))}
          </g>
        ))}
        <g className="free-initial-gilt" stroke={`url(#${gold})`}>
          {pen.strokes.map((stroke, i) => (
            <path key={i} d={stroke.d} transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} pathLength={1} style={{ '--t': `${stroke.giltDelay}s`, '--d': `${stroke.giltDuration}s` } as React.CSSProperties} />
          ))}
        </g>
        {/* the sprig, leaning out to the top right */}
        <g transform={`translate(${pen.sprig.x} ${pen.sprig.y}) rotate(45) scale(3)`} fill={`url(#${gold})`}>
          <g className="free-initial-sprig">
            <Leaf />
          </g>
        </g>
      </g>
    </svg>
  );
};
