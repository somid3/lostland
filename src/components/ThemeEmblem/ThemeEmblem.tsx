'use client';

/**
 * ThemeEmblem — a small picture, the size of Daily's illuminated letters,
 * that sums up one theme in a few seconds of drawing. Only themes have
 * one; their events do not. Our own drawings, in the site's ink and gold.
 *
 *  war-and-peace              a sword breaks; an olive branch grows instead
 *  natural-disasters          a wave curls, then settles into calm water
 *  persecution-and-injustice  a flame that keeps burning behind bars
 *  prejudice-and-racism       two hands of different colours meet
 *  oneness-of-humankind       scattered dots gather into one circle
 *  global-cooperation         a globe whose parts are linked
 *  equality-of-women-and-men  a bird whose two wings come to balance
 *  science-and-religion       a bird, each wing drawn differently, takes off
 *
 * Every timed part carries its delay and length (--d, --t) on the element;
 * the motions themselves are in ThemeEmblem.styles.css. Rendering only.
 */
import type { CSSProperties, ReactNode } from 'react';
import { useThemeEmblemLogic } from './ThemeEmblem.logic';
import type { ThemeEmblemProps } from './ThemeEmblem.types';
import './ThemeEmblem.styles.css';

/** Delay and length, in seconds, plus any other custom properties. */
const at = (d: number, t: number, more: Record<string, string> = {}) => ({ '--d': `${d}s`, '--t': `${t}s`, ...more }) as CSSProperties;

/** A leaf: its base at the origin, pointing right. */
const LEAF = 'M0 0C3-5 9-6 14-4C10 0 5 2 0 0Z';

const WING = 'M47 52C38 40 26 35 11 39C21 44 29 50 33 59C38 56 43 55 47 56Z';
const WING_R = 'M53 52C62 40 74 35 89 39C79 44 71 50 67 59C62 56 57 55 53 56Z';

const DRAWINGS: Record<string, ReactNode> = {
  'war-and-peace': (
    <>
      <g className="te-ink">
        <g className="te-break-low">
          <path className="te-draw" pathLength={1} style={at(0.15, 0.6)} d="M36 64L53 47" />
          <path className="te-draw" pathLength={1} style={at(0.45, 0.3)} d="M29 57L43 71" />
          <path className="te-draw" pathLength={1} style={at(0.6, 0.25)} d="M36 64L27 73" />
          <circle className="te-pop" style={at(0.75, 0.25)} cx="25" cy="75" r="2.6" />
        </g>
        <path className="te-draw te-break-high" pathLength={1} style={at(0.3, 0.45)} d="M53 47L70 30" />
      </g>
      <g className="te-leaf-ink">
        <path className="te-draw" pathLength={1} style={at(1.55, 0.8)} d="M28 77C40 67 52 52 72 27" />
        {[
          [37, 69, -95, 1.9],
          [41, 65, 0, 2.0],
          [48, 58, -100, 2.1],
          [52, 53, -5, 2.2],
          [58, 46, -105, 2.3],
          [62, 40, -10, 2.4],
        ].map(([x, y, r, d]) => (
          <g key={`${x}`} transform={`translate(${x} ${y}) rotate(${r})`}>
            <path className="te-pop te-leaf" style={at(d, 0.35)} d={LEAF} />
          </g>
        ))}
        <circle className="te-pop te-fruit" style={at(2.55, 0.3)} cx="70" cy="34" r="2.4" />
      </g>
    </>
  ),

  'natural-disasters': (
    <>
      <path className="te-draw te-water te-settle" pathLength={1} style={at(0.15, 0.9)} d="M12 70C24 70 28 44 46 36C60 30 72 38 68 48C65 55 55 54 55 47" />
      <path className="te-draw te-water" pathLength={1} style={at(1.4, 0.7)} d="M16 62C28 58 40 66 52 62S76 58 84 62" />
      <path className="te-draw te-water te-thin" pathLength={1} style={at(1.65, 0.6)} d="M28 72C38 69 48 75 58 72S70 69 74 72" />
      <circle className="te-rise te-sun" style={at(2.0, 0.7)} cx="50" cy="40" r="7" />
    </>
  ),

  'persecution-and-injustice': (
    <>
      <g className="te-flicker" style={at(1.5, 0.55)}>
        <path className="te-pop te-flame" style={at(0.15, 0.6, { '--o': '50% 100%' })} d="M50 77C38 77 34 65 40 55C43 50 46 47 46 39C52 45 54 49 53 55C56 52 58 49 58 45C64 53 66 61 62 69C60 74 55 77 50 77Z" />
        <path className="te-pop te-flame-heart" style={at(0.45, 0.5, { '--o': '50% 100%' })} d="M50 75C45 75 43 69 46 64C48 61 50 59 50 55C53 59 55 63 54 68C53 72 52 75 50 75Z" />
      </g>
      <g className="te-ink">
        <path className="te-draw" pathLength={1} style={at(0.75, 0.3)} d="M24 18H76" />
        {[30, 43, 57, 70].map((x, i) => (
          <path key={x} className="te-draw" pathLength={1} style={at(0.9 + i * 0.12, 0.4)} d={`M${x} 18V84`} />
        ))}
        <path className="te-draw" pathLength={1} style={at(1.35, 0.3)} d="M24 84H76" />
      </g>
    </>
  ),

  'prejudice-and-racism': (
    <>
      <g className="te-slide" style={at(0.15, 0.95, { '--x': '-16px' })}>
        <path className="te-hand te-hand-a" d="M6 50H22C26 44 32 42 40 42H50C53 42 53 47 50 47H43C48 47 51 50 51 53C51 57 47 60 41 60H22H6Z" />
        <path className="te-ink-line" d="M22 50V60" />
      </g>
      <g className="te-slide" style={at(0.15, 0.95, { '--x': '16px' })}>
        <path className="te-hand te-hand-b" d="M94 56H78C74 62 68 64 60 64H50C47 64 47 59 50 59H57C52 59 49 56 49 53C49 49 53 46 59 46H78H94Z" />
        <path className="te-ink-line" d="M78 46V56" />
      </g>
      <g className="te-spark">
        {['M50 34V26', 'M43 36L38 31', 'M57 36L62 31'].map((d, i) => (
          <path key={d} className="te-draw" pathLength={1} style={at(1.25 + i * 0.12, 0.35)} d={d} />
        ))}
      </g>
    </>
  ),

  'oneness-of-humankind': (
    <>
      {Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
        const x = +(50 + Math.cos(a) * 26).toFixed(2);
        const y = +(50 + Math.sin(a) * 26).toFixed(2);
        // each starts somewhere of its own, out towards the edge
        const dx = Math.round(Math.cos(a * 2.3 + i) * 22);
        const dy = Math.round(Math.sin(a * 1.7 + i * 2) * 22);
        return (
          <circle
            key={i}
            className={`te-gather te-people-${i % 4}`}
            style={at(0.1 + (i % 6) * 0.08, 1.0, { '--x': `${dx}px`, '--y': `${dy}px` })}
            cx={x}
            cy={y}
            r="3.6"
          />
        );
      })}
      <circle className="te-draw te-gold-line" pathLength={1} style={at(1.45, 0.8)} cx="50" cy="50" r="26" transform="rotate(-90 50 50)" />
      <circle className="te-pop te-sun" style={at(2.1, 0.4)} cx="50" cy="50" r="4.5" />
    </>
  ),

  'global-cooperation': (
    <>
      <g className="te-ink">
        <circle className="te-draw" pathLength={1} style={at(0.1, 0.8)} cx="50" cy="50" r="28" transform="rotate(-90 50 50)" />
      </g>
      <g className="te-ink te-thin">
        <ellipse className="te-draw" pathLength={1} style={at(0.55, 0.6)} cx="50" cy="50" rx="12" ry="28" />
        <path className="te-draw" pathLength={1} style={at(0.7, 0.5)} d="M22 50H78" />
        <path className="te-draw" pathLength={1} style={at(0.8, 0.5)} d="M27 36C40 40 60 40 73 36" />
        <path className="te-draw" pathLength={1} style={at(0.9, 0.5)} d="M27 64C40 60 60 60 73 64" />
      </g>
      <g className="te-gold-line">
        {['M36 38Q49 24 62 34', 'M62 34Q74 44 68 57', 'M68 57Q57 70 43 65', 'M43 65Q30 64 30 53', 'M30 53Q29 43 36 38', 'M36 38Q54 46 68 57'].map((d, i) => (
          <path key={d} className="te-draw" pathLength={1} style={at(1.55 + i * 0.12, 0.45)} d={d} />
        ))}
      </g>
      {[
        [36, 38],
        [62, 34],
        [68, 57],
        [43, 65],
        [30, 53],
      ].map(([x, y], i) => (
        <circle key={`${x}`} className="te-pop te-sun" style={at(1.25 + i * 0.07, 0.3)} cx={x} cy={y} r="3" />
      ))}
    </>
  ),

  'equality-of-women-and-men': (
    <g className="te-balance" style={at(0.9, 1.2)}>
      <path className="te-pop te-wing te-wing-a" style={at(0.35, 0.5, { '--o': '100% 80%' })} d={WING} />
      <path className="te-pop te-wing te-wing-b" style={at(0.35, 0.5, { '--o': '0% 80%' })} d={WING_R} />
      <g className="te-ink">
        <path className="te-draw" pathLength={1} style={at(0.1, 0.45)} d="M50 47C54 47 55 58 50 66C45 58 46 47 50 47Z" />
        <circle className="te-pop" style={at(0.3, 0.3)} cx="50" cy="42" r="3.6" />
      </g>
    </g>
  ),

  'science-and-religion': (
    <g className="te-lift" style={at(2.0, 0.8)}>
      {/* the left wing ruled and measured, the right one flowing */}
      <g className="te-ink te-thin">
        {['M47 54L34 40', 'M34 40L11 40', 'M11 40L33 59', 'M33 59L47 56', 'M34 40L33 59', 'M22 40L33 59'].map((d, i) => (
          <path key={d} className="te-draw" pathLength={1} style={at(0.5 + i * 0.13, 0.35)} d={d} />
        ))}
        {[
          [34, 40],
          [11, 40],
          [33, 59],
        ].map(([x, y], i) => (
          <circle key={`${x}`} className="te-pop te-node" style={at(1.3 + i * 0.08, 0.25)} cx={x} cy={y} r="1.8" />
        ))}
      </g>
      <g className="te-gold-line">
        <path className="te-draw" pathLength={1} style={at(0.5, 0.9)} d={WING_R} />
        <path className="te-draw" pathLength={1} style={at(0.9, 0.6)} d="M56 53C64 46 72 43 82 42" />
        <path className="te-draw" pathLength={1} style={at(1.1, 0.55)} d="M58 55C64 51 69 50 74 50" />
      </g>
      <g className="te-ink">
        <path className="te-draw" pathLength={1} style={at(0.1, 0.45)} d="M50 47C54 47 55 58 50 66C45 58 46 47 50 47Z" />
        <circle className="te-pop" style={at(0.3, 0.3)} cx="50" cy="42" r="3.6" />
      </g>
    </g>
  ),
};

export const ThemeEmblem = ({ slug, className }: ThemeEmblemProps) => {
  const logic = useThemeEmblemLogic();
  const drawing = DRAWINGS[slug];
  if (!drawing) return null;
  return (
    <svg
      ref={logic.ref}
      className={`theme-emblem ${logic.state}${className ? ` ${className}` : ''}`}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <rect className="te-frame te-draw" pathLength={1} style={at(0, 0.9)} x="4" y="4" width="92" height="92" rx="12" />
      {drawing}
    </svg>
  );
};
