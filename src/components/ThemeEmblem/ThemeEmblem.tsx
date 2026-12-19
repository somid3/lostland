'use client';

/**
 * ThemeEmblem — a small picture of one theme, the size of Daily's
 * illuminated letters, in the hand of the Feast Cards scenes: a pastel sky
 * (a night one in dark mode), a few large soft shapes with white glows,
 * and no small details: they are seen at 84px. It comes in once when it is seen, then
 * keeps a gentle motion of its own (a bird's wings, a swaying lantern), as
 * the Feast Cards covers do. Only themes have one; their events do not.
 * Our own drawings: no figures from the writings, no sacred symbols.
 *
 *  war-and-peace              a dove with an olive sprig over a sword laid
 *                             down in the grass
 *  natural-disasters          the storm cloud moves off; a rainbow over
 *                             calm water, a little boat
 *  persecution-and-injustice  a lamp that keeps burning before a barred
 *                             window at dusk
 *  prejudice-and-racism       two hands of different colours meet; a heart
 *  oneness-of-humankind       people of every colour gather in one circle
 *  global-cooperation         a globe in a ring of gold, lanterns above
 *  equality-of-women-and-men  a bird in flight, one wing rose, one blue
 *  science-and-religion       a telescope on a hill turns up to a bright
 *                             star at dusk
 *
 * Timing sits on each part (--d delay, --t length; --l when its loop
 * starts); the motions are in ThemeEmblem.styles.css. Rendering only.
 */
import type { CSSProperties, ReactNode } from 'react';
import { useThemeEmblemLogic } from './ThemeEmblem.logic';
import type { ThemeEmblemProps } from './ThemeEmblem.types';
import './ThemeEmblem.styles.css';

type Vars = Record<string, string | number>;
/** Entry delay and length in seconds, plus other custom properties. */
const at = (d: number, t: number, more: Vars = {}) =>
  ({ '--d': `${d}s`, '--t': `${t}s`, ...Object.fromEntries(Object.entries(more).map(([k, v]) => [k, typeof v === 'number' ? `${v}s` : v])) }) as CSSProperties;
/** When a loop starts (seconds), and optionally its length. */
const loop = (l: number, len?: number) => ({ '--l': `${l}s`, ...(len ? { '--len': `${len}s` } : {}) }) as CSSProperties;


/** A bird in flight, seen from the side, its two wings in two colours
 *  (the far wing behind the body, the near one in front). */
const Bird = ({ far, near }: { far: string; near: string }) => (
  <>
    <g className="te-flap" style={{ ...loop(2.2), '--o': '30% 100%' } as CSSProperties}>
      <path d="M50 52C52 38 60 28 73 23C69 34 65 44 61 53Z" fill={far} />
    </g>
    <path d="M30 57L14 50L19 58L14 66L31 61Z" fill="#fffaf1" stroke="#d9c2a6" strokeWidth="1" strokeLinejoin="round" />
    <path d="M28 58C34 50 48 48 58 50C61 45 67 43 72 45C76 46 78 49 78 51L84 52.5L78 54C76 59 68 63 58 63C46 64 34 63 28 58Z" fill="#fffaf1" stroke="#d9c2a6" strokeWidth="1" strokeLinejoin="round" />
    <path d="M78 50.8L85 52.5L78 54.2Z" fill="#f0a65a" />
    <circle cx="72.5" cy="48.6" r="1.5" fill="#4b3a36" />
    <g className="te-flap" style={{ ...loop(2.2), '--o': '100% 100%' } as CSSProperties}>
      <path d="M47 56C43 42 33 31 19 27C23 40 31 52 40 61Z" fill={near} />
    </g>
  </>
);

/** The scenes, inside the frame (clipped to its rounded square). */
const SCENES: Record<string, (id: string) => ReactNode> = {
  'war-and-peace': (id) => (
    <>
      <g className="te-pulse" style={loop(1.6)}>
        <circle cx="70" cy="34" r="20" fill={`url(#te-glow-${id})`} />
      </g>
      <circle cx="70" cy="34" r="8" className="te-sun" />
      <path d="M0 72Q28 60 52 68T100 64V100H0Z" className="te-hill-far" />
      <path d="M0 82Q34 74 60 82T100 80V100H0Z" className="te-hill-near" />
      {/* the sword, laid down in the grass */}
      <g className="te-rise" style={at(0.35, 0.6)}>
        <path d="M18 84H40" stroke="#a7a8b4" strokeWidth="2.8" strokeLinecap="round" />
        <path d="M40.5 80V88" stroke="#7b655f" strokeWidth="2.4" strokeLinecap="round" />
        <path d="M41 84H46" stroke="#7b655f" strokeWidth="2.2" strokeLinecap="round" />
      </g>
      {/* the dove flies in with its sprig, then rides the air */}
      <g className="te-fly" style={at(0.6, 1.0, { '--x': '-34px', '--y': '10px' })}>
        <g className="te-bob" style={loop(1.8)}>
          <path d="M50 46C54 42 62 42 66 45C70 44 73 45 75 47C72 48 70 49 68 50C64 54 56 54 52 51C49 50 48 48 50 46Z" fill="#fffaf1" />
          <g className="te-flap" style={{ ...loop(1.8, 1.1), '--o': '20% 100%' } as CSSProperties}>
            <path d="M56 46C57 38 63 33 70 32C67 36 65 41 62 46Z" fill="#ffffff" />
          </g>
          <circle cx="71" cy="46.3" r=".7" fill="#4b3a36" />
          <path d="M74.6 46.6L77.4 47.6L74.6 48.2Z" fill="#f0a65a" />
          <path d="M76.5 48.2Q79 50 81.5 50.6" stroke="#4d8064" strokeWidth=".9" fill="none" strokeLinecap="round" />
          <path d="M78.4 49.2C79.6 47.6 81.2 47.6 82 48.4C80.8 49.6 79.4 49.8 78.4 49.2Z" fill="#58826a" />
          <path d="M80 50.4C81.4 49.6 82.8 50 83.2 51C81.8 51.6 80.6 51.4 80 50.4Z" fill="#58826a" />
        </g>
      </g>
    </>
  ),

  'natural-disasters': () => (
    <>
      {/* the rainbow is drawn once the storm has moved off */}
      <g fill="none" strokeLinecap="round" strokeWidth="3.4">
        <path className="te-draw" pathLength={1} style={at(1.0, 0.9)} d="M16 74A34 34 0 0 1 84 74" stroke="#f6a6a6" />
        <path className="te-draw" pathLength={1} style={at(1.1, 0.9)} d="M19.4 74A30.6 30.6 0 0 1 80.6 74" stroke="#ffd27a" />
        <path className="te-draw" pathLength={1} style={at(1.2, 0.9)} d="M22.8 74A27.2 27.2 0 0 1 77.2 74" stroke="#a7d48c" />
        <path className="te-draw" pathLength={1} style={at(1.3, 0.9)} d="M26.2 74A23.8 23.8 0 0 1 73.8 74" stroke="#8fc3e8" />
      </g>
      <g className="te-drift-slow" style={loop(2)}>
        <g fill="#ffffff" opacity=".9">
          <ellipse cx="26" cy="24" rx="9" ry="4" />
          <ellipse cx="22" cy="21.5" rx="5" ry="4" />
          <ellipse cx="29" cy="20.6" rx="5.6" ry="4.4" />
        </g>
      </g>
      {/* the storm cloud, gone by the end */}
      <g className="te-leave" style={at(0.3, 1.1, { '--x': '30px' })}>
        <g fill="#9394a0">
          <ellipse cx="60" cy="30" rx="18" ry="8" />
          <ellipse cx="52" cy="24" rx="10" ry="8" />
          <ellipse cx="66" cy="22" rx="11" ry="9" />
        </g>
        <path d="M56 38L52 46H56L53 53" stroke="#ffd27a" strokeWidth="1.6" fill="none" strokeLinejoin="round" />
      </g>
      {/* calm water, its small waves sliding */}
      <path d="M0 74H100V100H0Z" fill="#6393cb" />
      <g className="te-slide" style={loop(0.2, 6)}>
        <path d="M0 78Q6 76 12 78T24 78T36 78T48 78T60 78T72 78T84 78T96 78T108 78T120 78T132 78" stroke="#a9c8ee" strokeWidth="1.4" fill="none" />
        <path d="M-6 86Q0 84 6 86T18 86T30 86T42 86T54 86T66 86T78 86T90 86T102 86T114 86T126 86" stroke="#8db5e4" strokeWidth="1.2" fill="none" />
      </g>
      <g className="te-bob" style={loop(0.8, 3.6)}>
        <path d="M43 73H59L56 78H46Z" fill="#b06d3a" />
        <path d="M51 73V61" stroke="#705e59" strokeWidth="1" />
        <path d="M51.6 62L58 71.4H51.6Z" fill="#fffaf1" />
      </g>
    </>
  ),

  'persecution-and-injustice': (id) => (
    <>
      {/* the wall, and the window's arch of evening sky */}
      <rect x="0" y="0" width="100" height="100" className="te-wall" />
      <path d="M30 84V44A20 20 0 0 1 70 44V84Z" fill={`url(#te-sky-in-${id})`} />
      <g className="te-rise" style={at(0.3, 0.6)}>
        <g stroke="#6d5a54" strokeWidth="2.4" strokeLinecap="round">
          <path d="M40 26V84M50 24V84M60 26V84M31 58H69" />
        </g>
      </g>
      <rect x="22" y="84" width="56" height="4.5" rx="2" fill="#a8927f" />
      {/* the lamp: its glow and flame keep moving, never put out */}
      <g className="te-pop" style={at(0.9, 0.6, { '--o': '50% 100%' })}>
        <g className="te-pulse" style={loop(1.6)}>
          <circle cx="50" cy="72" r="18" fill={`url(#te-glow-warm-${id})`} />
        </g>
        <path d="M40 84C40 78 60 78 60 84Z" fill="#c08a3e" />
        <path d="M58 81.4C61 80.6 63 79 64 77" stroke="#c08a3e" strokeWidth="1.6" fill="none" strokeLinecap="round" />
        <g className="te-flicker" style={{ ...loop(1.5), '--o': '50% 100%' } as CSSProperties}>
          <path d="M50 79C45.5 79 44.6 74 47 70.6C48.6 68.4 50 66.6 50 63C52.6 66 55 69.8 54 74C53.4 77 52 79 50 79Z" fill="#ffb84d" />
          <path d="M50 78.4C48 78.4 47.4 76 48.6 74C49.4 72.8 50 72 50 70C51.4 71.6 52.4 73.6 51.8 75.6C51.4 77.2 50.8 78.4 50 78.4Z" fill="#fff1b8" />
        </g>
      </g>
    </>
  ),

  'prejudice-and-racism': (id) => (
    <>
      <g className="te-pulse" style={loop(1.8)}>
        <circle cx="50" cy="56" r="26" fill={`url(#te-glow-${id})`} />
      </g>
      <g transform="translate(0 12)">
        <g className="te-fly" style={at(0.3, 0.9, { '--x': '-18px', '--y': '0px' })}>
          <path d="M0 50H22C26 44 32 42 40 42H50C53 42 53 47 50 47H43C48 47 51 50 51 53C51 57 47 60 41 60H22H0Z" fill="#8a5a3c" />
          <path d="M0 49H21V61H0Z" fill="#6393cb" />
        </g>
        <g className="te-fly" style={at(0.3, 0.9, { '--x': '18px', '--y': '0px' })}>
          <path d="M100 56H78C74 62 68 64 60 64H50C47 64 47 59 50 59H57C52 59 49 56 49 53C49 49 53 46 59 46H78H100Z" fill="#f1c9a5" />
          <path d="M100 45H79V57H100Z" fill="#943751" />
        </g>
      </g>
      <g className="te-pop" style={at(1.2, 0.45)}>
        <g className="te-float" style={loop(1.8)}>
          <path d="M50 40C42 33.6 44.6 27.4 50 31.8C55.4 27.4 58 33.6 50 40Z" fill="#e86a7a" />
        </g>
      </g>
    </>
  ),

  'oneness-of-humankind': (id) => {
    const heads = ['#8a5a3c', '#f1c9a5', '#c68e62', '#5c3b28', '#e8b896', '#a8714b'];
    const robes = ['#943751', '#6393cb', '#4d8064', '#765fac', '#e9a13b', '#3aa0b8'];
    return (
      <>
        <g className="te-pulse" style={loop(1.8)}>
          <circle cx="50" cy="51" r="22" fill={`url(#te-glow-${id})`} />
        </g>
        {heads.map((head, i) => {
          const a = (i / heads.length) * Math.PI * 2 - Math.PI / 2;
          const x = +(50 + Math.cos(a) * 25).toFixed(2);
          const y = +(49 + Math.sin(a) * 21).toFixed(2);
          const dx = Math.round(Math.cos(a * 2.3 + i) * 24);
          const dy = Math.round(Math.sin(a * 1.7 + i * 2) * 20);
          return (
            <g key={i} transform={`translate(${x} ${y}) scale(1.6)`}>
              <g className="te-gather" style={at(0.15 + (i % 5) * 0.09, 0.9, { '--x': `${dx}px`, '--y': `${dy}px` })}>
                <g className="te-bob" style={{ ...loop(1.6 + i * 0.12, 3.2) }}>
                  <path d="M-4.6 7.4Q0-1.6 4.6 7.4Z" fill={robes[i]} />
                  <circle cy="-2.4" r="2.9" fill={head} />
                </g>
              </g>
            </g>
          );
        })}
        <g transform="translate(50 51)">
          <g className="te-pop" style={at(1.3, 0.5)}>
            <path className="te-twinkle te-spark" style={loop(2)} d="M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z" />
          </g>
        </g>
      </>
    );
  },

  'global-cooperation': (id) => (
    <>
      {/* lanterns on their strings, swaying */}
      {[
        [26, 22, '#ff8a3d', 0],
        [50, 15, '#ffc94d', 0.4],
        [74, 24, '#3aa0b8', 0.8],
      ].map(([x, len, colour, d]) => (
        <g key={`${x}`} className="te-drop" style={at(0.2 + Number(d) * 0.5, 0.7)}>
          <g className="te-hang" style={{ ...loop(1.4 + Number(d), 6) }}>
            <path d={`M${x} 0V${len}`} stroke="#c9b48a" strokeWidth=".6" />
            <rect x={Number(x) - 6} y={Number(len)} width="12" height="13" rx="5" fill={String(colour)} />
            <rect x={Number(x) - 3.4} y={Number(len) - 1.2} width="6.8" height="2" rx="1" fill="#5a4a46" />
            <path d={`M${Number(x) - 5} ${Number(len) + 6.5}H${Number(x) + 5}`} stroke="#ffffff" strokeOpacity=".35" strokeWidth=".6" />
          </g>
        </g>
      ))}
      <g className="te-pop" style={at(0.4, 0.7)}>
        <circle cx="50" cy="66" r="30" fill={`url(#te-glow-warm-${id})`} opacity=".7" />
        <circle cx="50" cy="66" r="21" fill="#2e6b8a" />
        <g clipPath={`url(#te-globe-${id})`}>
          <g className="te-turn" style={loop(1.2, 14)}>
            {[0, 46].map((off) => (
              <g key={off} fill="#8cc67c" transform={`translate(${off} 0)`}>
                <path d="M30 56C35 52 41 54 42 59C43 64 38 66 35 70C32 73 28 70 29 65C29.6 61 27 59 30 56Z" />
                <path d="M47 50C52 48 58 51 57 55C56 58 52 58 50 61C48 63 45 60 46 57C46.4 54.6 44.6 52 47 50Z" />
                <path d="M52 68C56 66 61 68 60 73C59 77 55 79 52 77C50 75 49.4 70 52 68Z" />
                <path d="M64 58C67 57 70 59 69 62C68 64 65 64 64 62Z" />
              </g>
            ))}
          </g>
        </g>
        <circle cx="50" cy="66" r="24.5" fill="none" stroke="#ffc94d" strokeWidth="2.4" />
      </g>
    </>
  ),

  'equality-of-women-and-men': (id) => (
    <>
      <g className="te-pulse" style={loop(1.8)}>
        <circle cx="50" cy="48" r="24" fill={`url(#te-glow-${id})`} />
      </g>
      <g className="te-drift-slow" style={loop(1)}>
        <g fill="#ffffff" opacity=".85">
          <ellipse cx="20" cy="78" rx="10" ry="4" />
          <ellipse cx="17" cy="75.4" rx="5" ry="4" />
          <ellipse cx="84" cy="22" rx="8" ry="3.4" />
          <ellipse cx="86" cy="19.6" rx="4.6" ry="3.4" />
        </g>
      </g>
      {/* rises tilted, then finds its balance */}
      <g className="te-fly" style={at(0.3, 0.8, { '--x': '0px', '--y': '16px' })}>
        <g className="te-balance" style={at(0.9, 1.1)}>
          <g className="te-bob" style={loop(2.2, 4)}>
            <Bird far="#7aa6dc" near="#e58a9a" />
          </g>
        </g>
      </g>
    </>
  ),

  'science-and-religion': (id) => (
    <>
      {/* a bright star at dusk, and a telescope on a hill that turns up
          to find it: looking closely, and looking up */}
      <g className="te-pulse" style={loop(1.6)}>
        <circle cx="72" cy="27" r="20" fill={`url(#te-glow-${id})`} />
      </g>
      <g transform="translate(72 27) scale(2.2)">
        <g className="te-pop" style={at(0.2, 0.5)}>
          <path className="te-star" d="M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z" />
        </g>
      </g>
      <path d="M0 80Q42 68 100 77V100H0Z" className="te-hill-far" />
      <g className="te-rise" style={at(0.3, 0.6)}>
        <path d="M36 61L25 81M36 61L47 81M36 61V81" stroke="#4b3a36" strokeWidth="2.6" strokeLinecap="round" />
        <g transform="rotate(-40 36 60)">
          <g className="te-aim" style={at(0.8, 1.0, { '--o': '45% 54%' })}>
            <rect x="17" y="57" width="6" height="6" rx="1.5" fill="#b06d3a" />
            <rect x="22" y="55" width="33" height="10" rx="3" fill="#e9a13b" />
            <rect x="53" y="53.5" width="6" height="13" rx="2" fill="#b06d3a" />
          </g>
        </g>
        <circle cx="36" cy="61" r="2.4" fill="#4b3a36" />
      </g>
      <path className="te-draw te-beam" pathLength={1} style={at(1.7, 0.6)} d="M55 44L66 32" />
    </>
  ),
};

export const ThemeEmblem = ({ slug, className }: ThemeEmblemProps) => {
  const logic = useThemeEmblemLogic();
  const scene = SCENES[slug];
  if (!scene) return null;
  return (
    <svg
      ref={logic.ref}
      className={`theme-emblem ${logic.state}${className ? ` ${className}` : ''}`}
      data-theme-slug={slug}
      viewBox="0 0 100 100"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id={`te-sky-${slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--te-a)' }} />
          <stop offset="0.6" style={{ stopColor: 'var(--te-b)' }} />
          <stop offset="1" style={{ stopColor: 'var(--te-c)' }} />
        </linearGradient>
        <clipPath id={`te-clip-${slug}`}>
          <rect x="4" y="4" width="92" height="92" rx="14" />
        </clipPath>
        <radialGradient id={`te-glow-${slug}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#fff" stopOpacity="0.95" />
          <stop offset="0.45" stopColor="#fff" stopOpacity="0.5" />
          <stop offset="1" stopColor="#fff" stopOpacity="0" />
        </radialGradient>
        <radialGradient id={`te-glow-warm-${slug}`} cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffe9a8" stopOpacity="0.9" />
          <stop offset="1" stopColor="#ffd77a" stopOpacity="0" />
        </radialGradient>
        <linearGradient id={`te-sky-in-${slug}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" style={{ stopColor: 'var(--te-in-a)' }} />
          <stop offset="1" style={{ stopColor: 'var(--te-in-b)' }} />
        </linearGradient>
        <clipPath id={`te-globe-${slug}`}>
          <circle cx="50" cy="66" r="21" />
        </clipPath>
      </defs>
      <g className="te-in" style={at(0, 0.6)}>
        <g clipPath={`url(#te-clip-${slug})`}>
          <rect x="0" y="0" width="100" height="100" fill={`url(#te-sky-${slug})`} />
          {scene(slug)}
        </g>
      </g>
    </svg>
  );
};
