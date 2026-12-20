/**
 * Feast Cards — animated SVG deck covers (the soft pastel set).
 *
 *   node scripts/build-svg-covers.mjs      (or: npm run covers:svg)
 *
 * Writes one self-contained animated SVG per game deck to
 * public/images/decks/<deckId>.svg. No network, no API key, no dependencies:
 * every cover is drawn here from a small shared kit (sky, clouds, hills, the
 * round "friend" mascot, sparkles) so the set stays one family.
 *
 * COLOUR: each deck gets its own THEME (sky + hills: peach dawn, butter
 * harvest, mint, lilac dusk, rose, green meadow, soft night…) and its
 * objects and characters draw on the whole pastel palette below. What keeps
 * the set readable is constant across themes: light grounds, mid-tone
 * objects, and dark-ink faces.
 *
 * All motion is CSS inside each file, so it plays when the cover is used as
 * an <img> and stops under prefers-reduced-motion. No text on the art.
 *
 * Every cover also gets a night version in public/images/decks/night/,
 * shown in dark mode (see "night" below).
 *
 * welcome-circle.svg was drawn by hand first and is NOT produced here; its
 * night version is made from it.
 */
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { FEAST_SCENES, paintFeast } from './feast-painted.mjs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'decks');

/* ---------- palette: soft pastels + one mid tone each, dark ink for faces ---------- */
const W = '#ffffff';
const INK = '#3b4668'; // eyes, mouths, tiny outlines — the contrast anchor
// sky blue
const B1 = '#eef7ff';
const B2 = '#cfe6fb';
const B3 = '#a9d3f8';
const B4 = '#8fc1f0';
const B5 = '#6fa8e0';
const B6 = '#4d86c4';
// lilac / plum
const LAV = '#e4dcff';
const LAV2 = '#bcaef2';
const PLUM = '#9a86dc';
// mint / teal
const MINT = '#cbf2e4';
const MINT2 = '#8fd6bd';
const TEAL = '#5fc0b4';
const TEAL2 = '#3f9f95';
// peach / coral
const PEACH = '#ffdcc8';
const PEACH2 = '#f8b296';
const CORAL = '#ef8f86';
// butter / gold
const BUTTER = '#fff1b8';
const BUTTER2 = '#f7d56e';
const GOLD = '#e7b64a';
// rose
const ROSE = '#ffd6e3';
const ROSE2 = '#f39fbd';
// sage / leaf
const SAGE = '#d4edc6';
const SAGE2 = '#a3d69d';
const LEAF = '#6fbd7f';
// wood
const WOOD = '#d2ab86';
const WOOD2 = '#a9825f';

const STEM = '#6dbb86';
const CHEEK = '#f7b5c9';
const LEMON = '#fffbe2';

/**
 * Per-deck worlds. sky: top → middle → horizon; far / near: hill gradients
 * (top, bottom); front: the translucent foreground swell.
 */
const THEMES = {
  sky: { sky: ['#f4fbff', '#d6ecfd', '#b4d8f8'], far: ['#c3e0fa', '#a9d0f5'], near: ['#a8d3f3', '#86bdea'], front: '#7fb6e6' },
  meadow: { sky: ['#f4fbff', '#dcf0ff', '#c4e4fb'], far: ['#d6efc8', '#bfe3b0'], near: ['#b2dca2', '#93cc8a'], front: '#7fbf7a' },
  peach: { sky: ['#fff9f3', '#ffe8da', '#ffd4c1'], far: ['#dcedcd', '#c4e2b4'], near: ['#b6dcb0', '#97cc95'], front: '#86c08f' },
  butter: { sky: ['#fffdf2', '#fff3cc', '#ffe3ad'], far: ['#d8edc4', '#c0e0a8'], near: ['#abd69c', '#8ec786'], front: '#79b97c' },
  mint: { sky: ['#f4fffb', '#dbf6ec', '#bdeedd'], far: ['#c3e7f3', '#a8d9ea'], near: ['#a0d3e6', '#82c3db'], front: '#70b4cf' },
  lilac: { sky: ['#faf6ff', '#ece2ff', '#d9cbfb'], far: ['#d3dbfb', '#bdc8f5'], near: ['#b3bff0', '#99a9e6'], front: '#8b9bde' },
  rose: { sky: ['#fff7fa', '#ffe5ee', '#fbd0e0'], far: ['#e6dbfc', '#d4c7f7'], near: ['#cabef2', '#b4a6ea'], front: '#a697e2' },
  dawn: { sky: ['#fffaf0', '#ffe6d3', '#f9cfc8'], far: ['#d6d2f6', '#c1bbf0'], near: ['#aeb6ee', '#97a2e4'], front: '#8894d8' },
  night: { sky: ['#eeeaff', '#d8d0f8', '#bdb2ef'], far: ['#b8c3f0', '#a2b0ea'], near: ['#9fb0e8', '#8698dc'], front: '#7385cf' },
  // the Feast scenes' own glad worlds: warm skies over green land (winter: snow, but a warm sky)
  fSpring: { sky: ['#fff9ee', '#ffecd2', '#ffdcbc'], far: ['#cdeeb4', '#b4e29a'], near: ['#9fd88a', '#82c874'], front: '#6fbb68' },
  fSummer: { sky: ['#eefaff', '#d6f0ff', '#bfe6fb'], far: ['#c8ecb0', '#afe098'], near: ['#96d483', '#7cc46d'], front: '#66b464' },
  fGold: { sky: ['#fffbea', '#fff1c8', '#ffe2a8'], far: ['#d6eeb4', '#c0e49c'], near: ['#a6d98a', '#8ccc74'], front: '#78bf6a' },
  fRose: { sky: ['#fff7f3', '#ffe6e3', '#ffd6d4'], far: ['#d4efbe', '#bee4a6'], near: ['#a6db92', '#8dce7d'], front: '#76bf70' },
  fAutumn: { sky: ['#fff8ec', '#ffe8c8', '#ffd3a0'], far: ['#e3e2a6', '#d2d28c'], near: ['#bcd47e', '#a3c76a'], front: '#e3ac5e' },
  fDusk: { sky: ['#fff0d6', '#ffd2ae', '#f8aea0'], far: ['#bfe0a0', '#a7d48c'], near: ['#8cc67c', '#74b56e'], front: '#5ea468' },
  fTwilight: { sky: ['#8e86d8', '#c19ad6', '#ffc2a2'], far: ['#a9d394', '#92c682'], near: ['#7fbd76', '#68ad6c'], front: '#56a066' },
  fWinter: { sky: ['#fff6ee', '#ffe4d4', '#ffcdbb'], far: ['#eef6fc', '#dceaf6'], near: ['#f5f9fd', '#e4eff8'], front: '#d2e6f4' },
};

/** The theme of the scene currently being drawn (set by the write loop). */
let T = THEMES.sky;

/* ---------- night: the game decks for dark mode ----------
 * Each game deck is drawn a second time with NIGHT on and written to
 * public/images/decks/night/. The kit swaps what the night changes (the sun
 * becomes a full moon, drifting clouds become small drifting star clusters,
 * birds go to roost, butterflies become fireflies), a star field is laid
 * over the sky, and then every colour in the file is passed through
 * moonlit(): darker, quieter and a little bluer. Colours wrapped in lit()
 * are light sources (moon, lanterns, lit windows, stars) and the night sky
 * itself; they keep their exact value. The month scenes are painted scenes
 * with their own kit and their own night (scripts/feast-painted.mjs). */
let NIGHT = false;
/** A Feast scene is being drawn (its birds need the wing beat). */
let FEAST = false;
/** The scene keeps its (faint) clouds at night: weather is its subject. */
let KEEP_CLOUDS = false;

const full = (hex) => (hex.length === 4 ? `#${hex[1]}${hex[1]}${hex[2]}${hex[2]}${hex[3]}${hex[3]}` : hex).toLowerCase();
/** A light source: unchanged by day, and left alone by the moonlight pass at night. */
const lit = (hex) => (NIGHT ? `@${full(hex).slice(1)}` : hex);
const rgbOf = (hex) => [1, 3, 5].map((i) => parseInt(full(hex).slice(i, i + 2), 16) / 255);
const hexOf = (rgb) => `#${rgb.map((v) => Math.round(Math.max(0, Math.min(1, v)) * 255).toString(16).padStart(2, '0')).join('')}`;
const mix = (a, b, k) => {
  const [x, y] = [rgbOf(a), rgbOf(b)];
  return hexOf(x.map((v, i) => v + (y[i] - v) * k));
};

/** Day colour → its moonlit self: lower, a little softer, washed with night blue (never through red); hues stay, so night is the same place. */
function moonlit(hex) {
  const [r, g, b] = rgbOf(hex);
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;
  if (max !== min) {
    const dd = max - min;
    s = l > 0.5 ? dd / (2 - max - min) : dd / (max + min);
    h = max === r ? (g - b) / dd + (g < b ? 6 : 0) : max === g ? (b - r) / dd + 2 : (r - g) / dd + 4;
    h /= 6;
  }
  s *= 0.72;
  const L = 0.14 + l * 0.55;
  const q = L < 0.5 ? L * (1 + s) : L + s - L * s;
  const p = 2 * L - q;
  const ch = (t) => {
    t = (t + 1) % 1;
    return t < 1 / 6 ? p + (q - p) * 6 * t : t < 1 / 2 ? q : t < 2 / 3 ? p + (q - p) * (2 / 3 - t) * 6 : p;
  };
  return mix(hexOf([ch(h + 1 / 3), ch(h), ch(h - 1 / 3)]), '#2b3266', 0.22);
}

/** Recolour a whole night file; lit() colours come back untouched. */
const moonlight = (svg) =>
  svg.replace(/#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})(?![0-9a-zA-Z])/g, (m) => moonlit(m)).replace(/@([0-9a-f]{6})/g, '#$1');

/** A star's colour: the day hue, mostly white, and lit. */
const starlight = (c) => lit(mix(full(c), '#ffffff', 0.6));

/** Night skies: deep blue-violet, each keeping a breath of its day theme at the horizon. */
const NIGHT_SKY = {
  sky: ['#11142e', '#1d2350', '#2f3a6c'],
  meadow: ['#10152c', '#1c264b', '#2b3c62'],
  peach: ['#13132e', '#22224f', '#3d3463'],
  butter: ['#12142d', '#20244c', '#3a3a62'],
  mint: ['#0f152c', '#1a284b', '#25415f'],
  lilac: ['#13122f', '#221f52', '#352f6c'],
  rose: ['#14122f', '#25204f', '#3f3166'],
  dawn: ['#13122e', '#251f50', '#43345f'],
  night: ['#0f1029', '#1b1b47', '#2e2b63'],
  fSpring: ['#13132e', '#232550', '#3d3a66'],
  fSummer: ['#10152e', '#1c2752', '#2c3f6c'],
  fGold: ['#12142d', '#21264e', '#3b3c64'],
  fRose: ['#14122f', '#26214f', '#423368'],
  fAutumn: ['#14132c', '#25224b', '#433860'],
  fDusk: ['#13122e', '#25204f', '#45355f'],
  fTwilight: ['#0e0f2a', '#1d1c4a', '#322e66'],
  fWinter: ['#11142e', '#1f2552', '#364272'],
};

/** Night halos: moonlight is softer and cooler than the sun; lamps glow warm. */
const NIGHT_GLOWS = `<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="@e6e4ff" stop-opacity="0.55"/><stop offset="0.45" stop-color="@d8d6ff" stop-opacity="0.22"/><stop offset="1" stop-color="@d8d6ff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="@ffe9a8" stop-opacity="0.9"/><stop offset="1" stop-color="@ffd77a" stop-opacity="0"/>
    </radialGradient>`;

/* ---------- shared defs + animation sheet ---------- */
const defs = () => `
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${T.sky[0]}"/><stop offset="0.55" stop-color="${T.sky[1]}"/><stop offset="1" stop-color="${T.sky[2]}"/>
    </linearGradient>
    ${NIGHT ? NIGHT_GLOWS : `<radialGradient id="halo" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff"/><stop offset="0.45" stop-color="#fff" stop-opacity="0.85"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="glow" cx="0.5" cy="0.5" r="0.5">
      <stop offset="0" stop-color="#fff" stop-opacity="0.95"/><stop offset="1" stop-color="#fff" stop-opacity="0"/>
    </radialGradient>`}
    <linearGradient id="hillFar" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.far[0]}"/><stop offset="1" stop-color="${T.far[1]}"/></linearGradient>
    <linearGradient id="hillNear" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${T.near[0]}"/><stop offset="1" stop-color="${T.near[1]}"/></linearGradient>
    <g id="cloud"><ellipse rx="34" ry="13"/><ellipse cx="-16" cy="-9" rx="16" ry="12"/><ellipse cx="8" cy="-13" rx="20" ry="15"/><ellipse cx="26" cy="-5" rx="14" ry="10"/></g>
    <path id="spark" d="M0-6 Q1-1 6 0 Q1 1 0 6 Q-1 1 -6 0 Q-1-1 0-6Z"/>
    <path id="heart" d="M0 6 C-9 -1 -6 -8 0 -3 C6 -8 9 -1 0 6Z"/>
  </defs>
  <style>
    .bob { animation: bob 4.6s ease-in-out infinite; }
    .blink { animation: blink 5.2s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .drift { animation: drift 46s linear infinite; }
    .drift.slow { animation-duration: 64s; }
    .pulse { animation: pulse 5s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .twinkle { animation: twinkle 3.8s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .sway { animation: sway 7s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    .hang { animation: sway 6s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 0; }
    .float { animation: float 7s ease-in-out infinite; }
    .rise { animation: rise 7s ease-in infinite; opacity: 0; }
    .spin { animation: spin 6s linear infinite; transform-box: fill-box; transform-origin: center; }
    .spin.slow { animation-duration: 80s; }
    .march { animation: march 3s linear infinite; }
    .draw { stroke-dasharray: 100; animation: draw 7s ease-in-out infinite; }
    .seq { animation: seq 9.5s linear infinite; transform-box: fill-box; transform-origin: center; opacity: 0.45; }
    .pan { animation: pan 9s ease-in-out infinite; }
    .slide { animation: slide 26s linear infinite; }
    .orbit { animation: orbit 18s linear infinite; }
    .beam { animation: beam 6s ease-in-out infinite; }
    .flap { animation: flap 0.9s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
    .shoot { stroke-dasharray: 34 300; animation: shoot 6s ease-out infinite; }
    .pop { animation: pop 6s ease-in-out infinite; transform-box: fill-box; transform-origin: center; }
${FEAST ? `    .wing { animation: wing 0.9s ease-in-out infinite; transform-box: fill-box; transform-origin: 50% 100%; }
    @keyframes wing { 0%,100% { transform: scaleY(1); } 50% { transform: scaleY(-0.5); } }
` : ''}    @keyframes bob { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-5px); } }
    @keyframes blink { 0%,44%,50%,100% { transform: scaleY(1); } 47% { transform: scaleY(0.1); } }
    @keyframes drift { from { transform: translateX(-110px); } to { transform: translateX(410px); } }
    @keyframes pulse { 0%,100% { transform: scale(0.9); opacity: 0.75; } 50% { transform: scale(1.12); opacity: 1; } }
    @keyframes twinkle { 0%,100% { transform: scale(0.5); opacity: 0.25; } 50% { transform: scale(1); opacity: 1; } }
    @keyframes sway { 0%,100% { transform: rotate(-4deg); } 50% { transform: rotate(4deg); } }
    @keyframes float { 0%,100% { transform: translateY(0); } 50% { transform: translateY(-10px); } }
    @keyframes rise { 0% { transform: translateY(0); opacity: 0; } 15% { opacity: 1; } 80% { opacity: 0.9; } 100% { transform: translateY(-170px); opacity: 0; } }
    @keyframes spin { to { transform: rotate(360deg); } }
    @keyframes march { to { stroke-dashoffset: -28; } }
    @keyframes draw { 0% { stroke-dashoffset: 100; } 60%,90% { stroke-dashoffset: 0; opacity: 1; } 100% { stroke-dashoffset: 0; opacity: 0; } }
    @keyframes seq { 0%,12%,100% { opacity: 0.45; transform: scale(0.8); } 6% { opacity: 1; transform: scale(1.3); } }
    @keyframes pan { 0%,100% { transform: translate(-22px, 4px); } 50% { transform: translate(18px, -4px); } }
    @keyframes slide { to { transform: translateX(-240px); } }
    @keyframes orbit { to { transform: rotate(360deg); } }
    @keyframes beam { 0%,100% { opacity: 0.28; } 50% { opacity: 0.44; } }
    @keyframes flap { 0%,100% { transform: scaleX(1); } 50% { transform: scaleX(0.35); } }
    @keyframes shoot { 0% { stroke-dashoffset: 334; opacity: 0; } 8% { opacity: 1; } 30% { stroke-dashoffset: 180; opacity: 0; } 100% { stroke-dashoffset: 180; opacity: 0; } }
    @keyframes pop { 0%,100% { transform: scale(0.85); opacity: 0.6; } 50% { transform: scale(1.05); opacity: 1; } }
    .rain { animation: rain 1.8s linear infinite; opacity: 0; }
    .fall { animation: fall 8s ease-in-out infinite; opacity: 0; }
    .ripple { animation: ripple 4s ease-out infinite; transform-box: fill-box; transform-origin: center; opacity: 0; }
    .drop { animation: drop 4s ease-in infinite; opacity: 0; }
    .sweep { animation: sweep 8s ease-in-out infinite; }
    .waft { animation: waft 14s ease-in-out infinite; }
    @keyframes rain { 0% { transform: translateY(0); opacity: 0; } 10% { opacity: 0.9; } 100% { transform: translateY(190px); opacity: 0; } }
    @keyframes fall { 0% { transform: translate(0, -10px) rotate(0); opacity: 0; } 12% { opacity: 1; } 100% { transform: translate(-40px, 190px) rotate(200deg); opacity: 0; } }
    @keyframes ripple { 0% { transform: scale(0.2); opacity: 0.9; } 100% { transform: scale(1.7); opacity: 0; } }
    @keyframes drop { 0% { transform: translateY(-60px); opacity: 0; } 8% { opacity: 1; } 30% { transform: translateY(96px); opacity: 1; } 31%,100% { transform: translateY(96px); opacity: 0; } }
    @keyframes sweep { 0%,100% { transform: rotate(-22deg); } 50% { transform: rotate(18deg); } }
    @keyframes waft { 0%,100% { transform: translateX(-24px); } 50% { transform: translateX(24px); } }
    @media (prefers-reduced-motion: reduce) {
      * { animation: none !important; }
      .rain, .fall { opacity: 0.8; }
      .ripple { opacity: 0.5; }
      .drift { transform: translateX(150px); }
      .rise { opacity: 0.9; }
      .seq { opacity: 1; }
      .draw { stroke-dasharray: none; }
      .shoot { opacity: 0; }
    }
  </style>`;

/* ---------- kit ---------- */
const use = (id, attrs = '') => `<use xlink:href="#${id}" href="#${id}" ${attrs}/>`;
const d = (s) => `style="animation-delay:${-s}s"`;

/* ---------- the night sky's stars (the game decks' night pass) ---------- */
const stars = (pts) =>
  pts.map(([x, y, delay = 0, r = 1.8, c = W]) => `<circle class="twinkle" ${d(delay)} cx="${x}" cy="${y}" r="${r}" fill="${NIGHT ? starlight(c) : c}"/>`).join('');

/** The night's own star field over the sky (drawn before the scene, so hills and peaks hide it). */
const starField = (n, yMax, seed) =>
  stars(scatter(n, seed, [6, 294], [8, yMax]).map(([x, y, dl, r]) => [x.toFixed(1), y.toFixed(1), dl * 1.5, 0.7 + r * 1.1]));

/** Deterministic scatter so regenerating never reshuffles a cover. */
const scatter = (n, seed, [x0, x1], [y0, y1]) => {
  let s = seed;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  return Array.from({ length: n }, () => [x0 + r() * (x1 - x0), y0 + r() * (y1 - y0), r() * 4, r()]);
};

/** The full moon's face: a pale disc with two soft seas. */
const moonDisc = (x, y, r) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${lit('#f3efdc')}"/><circle cx="${x - r * 0.32}" cy="${y - r * 0.18}" r="${r * 0.26}" fill="${lit('#e2dcc4')}"/><circle cx="${x + r * 0.28}" cy="${y + r * 0.26}" r="${r * 0.17}" fill="${lit('#e2dcc4')}"/><circle cx="${x + r * 0.2}" cy="${y - r * 0.36}" r="${r * 0.1}" fill="${lit('#e8e2cb')}"/>`;

/** At night the sun's place is taken by a full moon in a soft halo. */
const moon = (x, y, r = 26) => `<circle class="pulse" cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#halo)"/>${moonDisc(x, y, r)}`;

/** A young crescent, for night skies that had no sun to swap. */
const crescent = (x, y, r = 18) =>
  `<circle class="pulse" cx="${x}" cy="${y}" r="${r * 2.6}" fill="url(#halo)"/><path d="M${x} ${y - r} a${r} ${r} 0 1 0 ${r * 0.82} ${r * 1.56} a${r * 0.82} ${r * 0.82} 0 0 1 ${-r * 0.82} ${-r * 1.56}Z" fill="${lit('#f3e6b4')}"/>`;

/** A firefly: a warm point in its own small glow, floating. */
const firefly = (x, y, delay = 0) =>
  `<g transform="translate(${x} ${y})"><g class="float" ${d(delay)}><circle class="pulse" ${d(delay * 0.7)} r="8" fill="url(#glow)"/><circle r="1.9" fill="${lit('#fff4c2')}"/></g></g>`;

const sun = (x, y, r = 26, fill = W) =>
  NIGHT ? moon(x, y, r) :
  `<circle class="pulse" cx="${x}" cy="${y}" r="${r * 2.7}" fill="url(#halo)"/><circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

/** Sparkles: [x, y, delay?, scale?, colour?] — colour defaults to white. */
const sparks = (pts) =>
  pts
    .map(([x, y, delay = 0, s = 1, c = W]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${NIGHT ? starlight(c) : c}">${use('spark', `class="twinkle" ${d(delay)}`)}</g>`)
    .join('');

/** At night a drifting cloud becomes a small cluster of stars, swaying slowly where the cloud was. */
const starCluster = ([y, s, delay, slow]) => {
  const at = s * (-110 + 520 * ((delay / (slow ? 64 : 46)) % 1));
  const x = 24 + ((((at - 24) % 252) + 252) % 252);
  return `<g transform="translate(${x.toFixed(1)} ${y})"><g class="waft" ${d(delay)}>${[[0, 0, 1.9], [-22 * s, 9 * s, 1.3], [19 * s, -8 * s, 1.5], [6 * s, 14 * s, 1]]
    .map(([dx, dy, r], i) => `<circle class="twinkle" ${d(delay + i * 1.1)} cx="${dx.toFixed(1)}" cy="${dy.toFixed(1)}" r="${r}" fill="${lit('#fbf8ea')}"/>`)
    .join('')}</g></g>`;
};

const clouds = (list) =>
  NIGHT && !KEEP_CLOUDS ? list.map(starCluster).join('') :
  `<g fill="${NIGHT ? lit('#7c82b4') : W}" opacity="${NIGHT ? 0.5 : 0.92}">${list
    .map(([y, s, delay, slow]) => `<g transform="translate(0 ${y}) scale(${s})">${use('cloud', `class="drift${slow ? ' slow' : ''}" ${d(delay)}`)}</g>`)
    .join('')}</g>`;

const hills = () => `
  <path d="M0 262 Q70 222 150 250 T300 236 V480 H0Z" fill="url(#hillFar)"/>
  <path d="M0 300 Q90 262 170 290 T300 282 V480 H0Z" fill="url(#hillNear)"/>
  <path d="M0 388 Q110 356 300 392 V480 H0Z" fill="${T.front}" opacity="0.55"/>`;

const flower = (x, y, h, c, delay = 0, r = 5, eye = W) =>
  `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><path d="M0 0V${-h}" stroke="${STEM}" stroke-width="2" stroke-linecap="round"/><circle cy="${-h - r + 2}" r="${r}" fill="${c}"/><circle cy="${-h - r + 2}" r="${r * 0.4}" fill="${c === W ? BUTTER2 : eye}"/></g></g>`;

/** The mascot: a round friend with a leaf sprout, centred on (x, y). */
function friend(x, y, s, c, o = {}) {
  const { delay = 0, mouth = 'smile', face = true, sprout = true, bob = true, shadow = true, wink = false, extra = '' } = o;
  const eyes = wink
    ? `<circle cx="-7" cy="-1" r="2.4" fill="${INK}"/><path d="M4.5 -1 Q7 -4 9.5 -1" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" fill="none"/>`
    : `<g class="blink" ${d(delay * 1.7)}><circle cx="-7" cy="-1" r="2.4" fill="${INK}"/><circle cx="7" cy="-1" r="2.4" fill="${INK}"/></g>`;
  const m =
    mouth === 'open'
      ? `<ellipse cx="0" cy="6.5" rx="3.4" ry="4.2" fill="${INK}"/>`
      : `<path d="M-4 5 Q0 9 4 5" stroke="${INK}" stroke-width="1.7" stroke-linecap="round" fill="none"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${
    shadow ? `<ellipse cy="22" rx="15" ry="4" fill="${INK}" opacity="0.14"/>` : ''
  }<g ${bob ? `class="bob" ${d(delay)}` : ''}>${extra}${
    sprout
      ? `<path d="M0-19 Q-1-26 0-30" stroke="${STEM}" stroke-width="2" stroke-linecap="round" fill="none"/><path d="M0-29 Q-9-36 -11-27 Q-5-25 0-29Z" fill="${SAGE2}"/><path d="M0-29 Q9-35 10-26 Q4-25 0-29Z" fill="${LEAF}"/>`
      : ''
  }<ellipse rx="20" ry="19" fill="${c}"/><ellipse cx="-6" cy="-8" rx="8" ry="5" fill="#fff" opacity="0.45"/>${
    face
      ? `${eyes}${m}<circle cx="-12.5" cy="5" r="3.2" fill="${CHEEK}" opacity="0.9"/><circle cx="12.5" cy="5" r="3.2" fill="${CHEEK}" opacity="0.9"/>`
      : ''
  }</g></g>`;
}

/** An open book whose spine sits at (150, y); `cover` colours the binding. */
const book = (y, cover = TEAL, lines = B3) => `<g transform="translate(0 ${y})">
  <path d="M42 -4 V58 Q108 44 150 66 Q192 44 258 58 V-4 Q192 -18 150 4 Q108 -18 42 -4Z" fill="${cover}"/>
  <path d="M150 0 Q110 -22 50 -8 V48 Q110 36 150 58Z" fill="${W}"/>
  <path d="M150 0 Q190 -22 250 -8 V48 Q190 36 150 58Z" fill="#fffaf2"/>
  <g stroke="${lines}" stroke-width="2.5" stroke-linecap="round" fill="none">
    <path d="M64 6 Q104 -4 138 10"/><path d="M64 18 Q104 8 138 22"/><path d="M64 30 Q104 20 124 28"/>
    <path d="M162 10 Q196 -4 236 6"/><path d="M162 22 Q196 8 236 18"/><path d="M176 30 Q204 22 236 30"/>
  </g>
  <path d="M150 0 V58" stroke="${lines}" stroke-width="2"/></g>`;

const mountains = (baseY, peaks, fill, snow = true) =>
  peaks
    .map(([x, h, w]) => {
      const top = baseY - h;
      return `<path d="M${x - w} ${baseY} L${x} ${top} L${x + w} ${baseY}Z" fill="${fill}"/>${
        snow ? `<path d="M${x - w * 0.22} ${top + h * 0.22} L${x} ${top} L${x + w * 0.22} ${top + h * 0.22} L${x + w * 0.08} ${top + h * 0.17} L${x} ${top + h * 0.24} L${x - w * 0.1} ${top + h * 0.17}Z" fill="${W}" opacity="0.9"/>` : ''
      }`;
    })
    .join('');

const bubble = (x, y, w, h, inner, delay = 0, tail = 0) =>
  `<g transform="translate(${x} ${y})"><g class="float" ${d(delay)}><rect x="${-w / 2}" y="${-h / 2}" width="${w}" height="${h}" rx="${h * 0.42}" fill="${W}"/><path d="M${tail - 7} ${h / 2 - 2} L${tail} ${h / 2 + 12} L${tail + 8} ${h / 2 - 2}Z" fill="${W}"/>${inner}</g></g>`;

const dots3 = (cs = [CORAL, GOLD, TEAL]) =>
  [-10, 0, 10].map((x, i) => `<circle class="pop" ${d(i * 0.6)} cx="${x}" r="3.4" fill="${cs[i % cs.length]}"/>`).join('');

const note = (x, y, delay, c = W, s = 1) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="rise" ${d(delay)}><ellipse cx="-4" cy="8" rx="6" ry="4.4" transform="rotate(-18 -4 8)" fill="${c}"/><path d="M1.4 7 V-12 Q8 -10 10 -3" stroke="${c}" stroke-width="2.6" fill="none" stroke-linecap="round"/></g></g>`;

const heart = (x, y, s, c, cls = '', delay = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${use('heart', cls ? `class="${cls}" ${d(delay)}` : '')}</g>`;

/* ---------- scenes ---------- */
const scenes = {
  'what-would-you-do': {
    theme: 'meadow',
    title: 'a friend at a fork in the path, wondering which way',
    body: () => `
      ${sun(222, 92, 26, LEMON)}${sparks([[52, 70], [118, 38, 1.3, 1, BUTTER2], [262, 176, 2.1], [34, 188, 0.7, 1, ROSE2]])}
      ${clouds([[128, 1, 12], [70, 0.7, 40, 1]])}${hills()}
      <g fill="none" stroke="#fff6e6" stroke-linecap="round" opacity="0.85">
        <path d="M150 490 V410 Q146 356 74 306" stroke-width="24"/>
        <path d="M150 410 Q156 356 228 302" stroke-width="24"/>
      </g>
      <path d="M150 384 V286" stroke="${WOOD2}" stroke-width="6" stroke-linecap="round"/>
      <g class="sway" ${d(1)}><path d="M152 290 h-40 l-12 10 l12 10 h40z" fill="${BUTTER2}"/></g>
      <g class="sway" ${d(3.5)}><path d="M148 316 h40 l12 10 l-12 10 h-40z" fill="${CORAL}"/></g>
      ${flower(40, 440, 14, ROSE2, 0)}${flower(262, 446, 12, LAV2, 3)}${flower(226, 458, 10, W, 5)}
      <circle class="pop" cx="186" cy="392" r="4" fill="${W}"/><circle class="pop" ${d(0.8)} cx="200" cy="378" r="6" fill="${W}"/>
      ${bubble(236, 350, 60, 40, dots3(), 2)}
      ${friend(150, 430, 1.5, PEACH2, { delay: 1 })}`,
  },

  'would-you-rather': {
    theme: 'lilac',
    title: 'a friend choosing between two glowing doors',
    body: () => `
      ${sparks([[40, 60, 0, 1, BUTTER2], [150, 40, 1.4], [258, 70, 2.3, 1, ROSE2], [150, 150, 0.6, 1.3]])}
      <path d="M0 356 Q150 338 300 356 V480 H0Z" fill="${SAGE2}"/>
      <path d="M0 400 Q150 380 300 400 V480 H0Z" fill="${LEAF}" opacity="0.55"/>
      <ellipse class="pulse" cx="91" cy="270" rx="78" ry="118" fill="url(#glow)"/>
      <ellipse class="pulse" ${d(2.5)} cx="209" cy="270" rx="78" ry="118" fill="url(#glow)"/>
      <g>
        <path d="M46 362 V226 a45 45 0 0 1 90 0 V362Z" fill="${W}"/>
        <path d="M54 362 V228 a37 37 0 0 1 74 0 V362Z" fill="${TEAL}"/>
        <path d="M66 350 V236 a25 25 0 0 1 50 0 V350Z" fill="none" stroke="${MINT}" stroke-width="3"/>
        <circle cx="116" cy="296" r="5" fill="${BUTTER2}"/>
        <g transform="translate(91 216)" fill="${W}">${use('spark', `class="twinkle"`)}</g>
      </g>
      <g>
        <path d="M164 362 V226 a45 45 0 0 1 90 0 V362Z" fill="${W}"/>
        <path d="M172 362 V228 a37 37 0 0 1 74 0 V362Z" fill="${CORAL}"/>
        <path d="M184 350 V236 a25 25 0 0 1 50 0 V350Z" fill="none" stroke="${PEACH}" stroke-width="3"/>
        <circle cx="184" cy="296" r="5" fill="${BUTTER2}"/>
        <g transform="translate(209 216)" fill="${W}">${use('spark', `class="twinkle" ${d(1.9)}`)}</g>
      </g>
      <ellipse cx="91" cy="368" rx="40" ry="8" fill="${W}" opacity="0.5"/><ellipse cx="209" cy="368" rx="40" ry="8" fill="${W}" opacity="0.5"/>
      ${flower(30, 452, 12, BUTTER2, 1)}${flower(272, 458, 10, ROSE2, 3)}
      ${friend(150, 420, 1.5, BUTTER, { delay: 2 })}`,
  },

  'hot-seat': {
    theme: 'rose',
    title: 'a friend in a cosy armchair under a soft spotlight',
    body: () => `
      ${sparks([[44, 90, 0, 1, BUTTER2], [256, 120, 1.2], [60, 220, 2.2], [246, 250, 0.5, 1, PLUM]])}
      <path d="M0 384 H300 V480 H0Z" fill="${LAV2}"/>
      <path d="M0 430 H300 V480 H0Z" fill="${PLUM}" opacity="0.35"/>
      <path class="beam" d="M118 0 H182 L270 404 H30Z" fill="${LEMON}"/>
      <ellipse cx="150" cy="404" rx="120" ry="26" fill="${LEMON}" opacity="0.7"/>
      <rect x="100" y="388" width="12" height="18" rx="4" fill="${WOOD2}"/><rect x="188" y="388" width="12" height="18" rx="4" fill="${WOOD2}"/>
      <rect x="90" y="250" width="120" height="126" rx="40" fill="${TEAL2}"/>
      <rect x="102" y="262" width="96" height="92" rx="30" fill="${TEAL}"/>
      ${friend(150, 322, 1.3, BUTTER, { delay: 1, shadow: false })}
      <rect x="82" y="340" width="136" height="52" rx="20" fill="${TEAL}"/>
      <rect x="66" y="308" width="38" height="86" rx="19" fill="${TEAL2}"/><rect x="196" y="308" width="38" height="86" rx="19" fill="${TEAL2}"/>
      <ellipse cx="85" cy="320" rx="11" ry="6" fill="${W}" opacity="0.35"/><ellipse cx="215" cy="320" rx="11" ry="6" fill="${W}" opacity="0.35"/>
      <rect x="128" y="356" width="44" height="26" rx="10" fill="${ROSE2}"/>
      <g transform="translate(150 190) scale(1.5)" fill="${BUTTER2}">${use('spark', `class="twinkle" ${d(1)}`)}</g>`,
  },

  'story-harvest': {
    theme: 'butter',
    title: 'two friends beside an open book as stars and leaves rise from its pages',
    body: () => `
      ${sun(70, 96, 22, LEMON)}${sparks([[236, 60, 0, 1, GOLD], [150, 36, 1.4], [264, 170, 2.2, 1, CORAL]])}
      ${clouds([[120, 0.9, 20], [190, 0.6, 44, 1]])}${hills()}
      ${friend(60, 372, 1.15, LAV2, { delay: 0.6 })}${friend(240, 372, 1.15, PEACH2, { delay: 2.4 })}
      <ellipse cx="150" cy="446" rx="118" ry="14" fill="${INK}" opacity="0.12"/>
      ${book(386, CORAL, PEACH2)}
      ${[[104, 0, 1.6, GOLD], [150, 2.2, 2, W], [196, 4.1, 1.5, BUTTER2], [128, 5.3, 1.2, W], [176, 1.1, 1.3, GOLD]]
        .map(([x, delay, s, c]) => `<g transform="translate(${x} 372) scale(${s})" fill="${c}">${use('spark', `class="rise" ${d(delay)}`)}</g>`)
        .join('')}
      ${[[88, 3.2, LEAF], [212, 6, SAGE2], [150, 4.6, GOLD]]
        .map(([x, delay, c]) => `<g transform="translate(${x} 368)"><path class="rise" ${d(delay)} d="M0 8 Q-10 -2 0 -12 Q10 -2 0 8Z" fill="${c}"/></g>`)
        .join('')}
      ${heart(150, 366, 1.3, ROSE2, 'rise', 0.4)}`,
  },

  'gratitude-garden': {
    theme: 'mint',
    title: 'a friend among tall swaying flowers with a butterfly',
    body: () => {
      const bloom = (x, h, c, mid, delay, r = 13) => {
        const petals = [0, 60, 120, 180, 240, 300]
          .map((a) => `<ellipse cx="0" cy="${-r}" rx="${r * 0.55}" ry="${r * 0.8}" transform="rotate(${a})" fill="${c}"/>`)
          .join('');
        return `<g transform="translate(${x} 452)"><g class="sway" ${d(delay)}>
          <path d="M0 0 V${-h}" stroke="${STEM}" stroke-width="3.2" stroke-linecap="round"/>
          <path d="M0 ${-h * 0.4} Q-16 ${-h * 0.5} -18 ${-h * 0.34} Q-8 ${-h * 0.3} 0 ${-h * 0.4}Z" fill="${LEAF}"/>
          <path d="M0 ${-h * 0.58} Q16 ${-h * 0.68} 18 ${-h * 0.52} Q8 ${-h * 0.48} 0 ${-h * 0.58}Z" fill="${SAGE2}"/>
          <g transform="translate(0 ${-h})">${petals}<circle r="${r * 0.5}" fill="${mid}"/></g></g></g>`;
      };
      return `
      ${sun(220, 90, 26, LEMON)}${sparks([[50, 76, 0, 1, BUTTER2], [120, 44, 1.3], [40, 190, 2, 1, ROSE2]])}
      ${clouds([[130, 1, 10], [72, 0.7, 38, 1]])}${hills()}
      ${bloom(150, 196, W, BUTTER2, 0, 16)}${bloom(52, 150, ROSE2, LEMON, 1.5)}${bloom(248, 160, LAV2, BUTTER, 3)}
      ${bloom(100, 104, BUTTER2, CORAL, 4.2, 11)}${bloom(204, 96, PEACH2, W, 2.4, 11)}
      <g transform="translate(214 214)"><g class="float" ${d(1)}>
        <g class="flap"><ellipse cx="-8" cy="-3" rx="8" ry="10" fill="${BUTTER2}"/><ellipse cx="8" cy="-3" rx="8" ry="10" fill="${BUTTER2}"/><ellipse cx="-6" cy="8" rx="5" ry="6" fill="${CORAL}"/><ellipse cx="6" cy="8" rx="5" ry="6" fill="${CORAL}"/></g>
        <rect x="-1.2" y="-8" width="2.4" height="18" rx="1.2" fill="${INK}"/></g></g>
      ${heart(176, 388, 1.2, ROSE2, 'rise', 2)}
      ${friend(150, 436, 1.4, B4, { delay: 2 })}`;
    },
  },

  'virtue-charades': {
    theme: 'lilac',
    title: 'a friend performing on a little stage for three watching friends',
    body: () => `
      <ellipse class="pulse" cx="150" cy="250" rx="120" ry="150" fill="url(#glow)"/>
      ${sparks([[104, 236, 0.4, 1.2, BUTTER2], [204, 220, 1.6, 1.4, ROSE2], [150, 176, 2.6, 1.1], [92, 300, 3.1, 1, MINT2], [214, 296, 2, 1, GOLD]])}
      <path d="M40 372 H260 L300 420 H0Z" fill="${WOOD}"/><path d="M40 372 H260 L268 382 H32Z" fill="${WOOD2}" opacity="0.5"/>
      <path d="M0 420 H300 V480 H0Z" fill="${PLUM}" opacity="0.8"/>
      <ellipse cx="150" cy="392" rx="76" ry="16" fill="${LEMON}" opacity="0.7"/>
      ${friend(150, 346, 1.5, MINT, {
        delay: 1,
        extra: `<g class="sway" ${d(0)}><path d="M-17 -4 L-31 -22" stroke="${MINT}" stroke-width="7" stroke-linecap="round"/></g><g class="sway" ${d(3.5)}><path d="M17 -4 L31 -22" stroke="${MINT}" stroke-width="7" stroke-linecap="round"/></g>`,
      })}
      <path d="M0 0 H82 Q62 150 76 310 Q44 344 0 352Z" fill="${CORAL}"/>
      <path d="M300 0 H218 Q238 150 224 310 Q256 344 300 352Z" fill="${CORAL}"/>
      <g stroke="#c96a66" stroke-width="3" opacity="0.4" fill="none" stroke-linecap="round">
        <path d="M26 20 Q18 170 30 330"/><path d="M54 20 Q42 170 56 316"/><path d="M274 20 Q282 170 270 330"/><path d="M246 20 Q258 170 244 316"/>
      </g>
      <circle cx="74" cy="300" r="6" fill="${GOLD}"/><circle cx="226" cy="300" r="6" fill="${GOLD}"/>
      <path d="M0 0 H300 V34 Q275 60 250 34 Q225 60 200 34 Q175 60 150 34 Q125 60 100 34 Q75 60 50 34 Q25 60 0 34Z" fill="${BUTTER2}"/>
      ${friend(62, 462, 1.35, B4, { face: false, delay: 0.5, shadow: false })}
      ${friend(150, 472, 1.35, ROSE2, { face: false, delay: 2.2, shadow: false })}
      ${friend(238, 462, 1.35, PEACH2, { face: false, delay: 3.4, shadow: false })}`,
  },

  'draw-that': {
    theme: 'peach',
    title: 'a friend at an easel as a heart draws itself on the paper',
    body: () => `
      ${sun(232, 80, 22, LEMON)}${sparks([[46, 70, 0, 1, GOLD], [120, 40, 1.4], [40, 200, 2.2, 1, ROSE2], [268, 190, 0.8]])}
      ${clouds([[112, 0.8, 16], [60, 0.6, 44, 1]])}${hills()}
      <g stroke="${WOOD2}" stroke-width="6" stroke-linecap="round"><path d="M150 150 L84 448"/><path d="M150 150 L216 448"/><path d="M150 160 V420"/></g>
      <rect x="62" y="166" width="176" height="196" rx="10" fill="${W}"/>
      <rect x="62" y="166" width="176" height="196" rx="10" fill="none" stroke="${WOOD}" stroke-width="3"/>
      <rect x="54" y="360" width="192" height="12" rx="6" fill="${WOOD}"/>
      <circle cx="80" cy="358" r="5" fill="${CORAL}"/><circle cx="94" cy="358" r="5" fill="${GOLD}"/><circle cx="108" cy="358" r="5" fill="${TEAL}"/>
      <path class="draw" pathLength="100" d="M150 322 C92 280 104 216 150 246 C196 216 208 280 150 322" fill="none" stroke="${ROSE2}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      <path class="draw" ${d(-1.2)} pathLength="100" d="M92 204 l8 -14 l8 14 l-14 -9 h12z" fill="none" stroke="${GOLD}" stroke-width="3" stroke-linejoin="round"/>
      <path class="draw" ${d(-2)} pathLength="100" d="M196 196 a9 9 0 1 0 0.1 0" fill="none" stroke="${TEAL}" stroke-width="3"/>
      ${friend(66, 430, 1.1, LAV2, { delay: 2.6 })}
      ${friend(236, 424, 1.3, MINT2, {
        delay: 0.8,
        extra: `<g class="sway" ${d(0)}><path d="M-16 -2 L-40 -30" stroke="${BUTTER2}" stroke-width="6" stroke-linecap="round"/><path d="M-40 -30 l-5 -6" stroke="${CORAL}" stroke-width="4" stroke-linecap="round"/></g>`,
      })}`,
  },

  'two-truths-one-tale': {
    theme: 'mint',
    title: 'three friends with story bubbles; the middle one winks at a tall tale',
    body: () => `
      ${sparks([[30, 60, 0, 1, GOLD], [270, 70, 1.4], [150, 30, 2.3, 1, ROSE2], [150, 150, 0.6]])}
      ${clouds([[150, 0.7, 30, 1]])}${hills()}
      ${bubble(62, 292, 82, 62, `<circle cx="10" cy="-8" r="9" fill="${BUTTER2}"/><path d="M-30 18 Q-10 -6 10 14 Q22 4 30 14 V20 H-30Z" fill="${SAGE2}"/>`, 0)}
      ${bubble(238, 292, 82, 62, `<path d="M0 22 V-2" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/><circle cy="-8" r="9" fill="${ROSE2}"/><circle cy="-8" r="4" fill="${LEMON}"/><path d="M0 12 Q-12 6 -14 14 Q-6 18 0 12Z" fill="${LEAF}"/>`, 3)}
      ${bubble(150, 222, 104, 78, `
        <path d="M-30 -10 a15 15 0 1 0 14 22 a12 12 0 0 1 -14 -22Z" fill="${GOLD}"/>
        <g transform="translate(-6 -22)" fill="${BUTTER2}">${use('spark', `class="twinkle"`)}</g>
        <g class="bob"><ellipse cx="18" cy="6" rx="17" ry="10" fill="${CORAL}"/><path d="M33 6 l11 -8 v16z" fill="${CORAL}"/><circle cx="9" cy="4" r="1.8" fill="${INK}"/>
        <g class="flap"><ellipse cx="18" cy="-6" rx="9" ry="5" fill="${PEACH}"/></g></g>`, 1.5)}
      ${friend(62, 414, 1.2, BUTTER, { delay: 0.4 })}${friend(238, 414, 1.2, B3, { delay: 2.8 })}
      ${friend(150, 432, 1.4, ROSE, { delay: 1.6, wink: true })}`,
  },

  'sing-or-say': {
    theme: 'peach',
    title: 'three friends singing as notes float up into the sky',
    body: () => `
      ${sun(70, 90, 22, LEMON)}${sparks([[240, 60, 0, 1, GOLD], [150, 40, 1.4], [262, 180, 2.2, 1, PLUM]])}
      ${clouds([[130, 0.9, 8], [200, 0.6, 40, 1]])}${hills()}
      <g fill="none" stroke="${W}" stroke-width="4" stroke-linecap="round">
        <path class="pop" d="M92 372 a26 26 0 0 0 0 44"/><path class="pop" ${d(1)} d="M76 360 a44 44 0 0 0 0 68"/>
        <path class="pop" d="M208 372 a26 26 0 0 1 0 44"/><path class="pop" ${d(1)} d="M224 360 a44 44 0 0 1 0 68"/>
      </g>
      ${note(118, 330, 0, PLUM, 1.3)}${note(168, 322, 2.3, TEAL, 1.5)}${note(204, 336, 4.4, CORAL, 1.1)}${note(142, 326, 5.6, GOLD, 1.2)}${note(88, 340, 3.4, B5, 1)}
      ${heart(186, 330, 1.2, ROSE2, 'rise', 1.2)}
      ${friend(60, 430, 1, MINT2, { delay: 2.2, mouth: 'open' })}${friend(240, 430, 1, LAV2, { delay: 3.3, mouth: 'open' })}
      ${friend(150, 412, 1.7, BUTTER, { delay: 0.6, mouth: 'open' })}`,
  },

  'kids-corner': {
    theme: 'sky',
    title: 'a little friend floating over the hills on three balloons, with a pinwheel',
    body: () => `
      ${sun(232, 84, 22, LEMON)}${sparks([[40, 60, 0, 1, GOLD], [100, 120, 1.3], [270, 200, 2.1, 1, ROSE2], [46, 250, 0.4]])}
      ${clouds([[220, 0.9, 6], [96, 0.6, 36, 1]])}${hills()}
      <g class="float">
        <g stroke="${W}" stroke-width="2" fill="none"><path d="M112 218 Q130 260 152 300"/><path d="M158 190 Q156 250 154 300"/><path d="M202 224 Q178 262 156 300"/></g>
        <g class="sway" ${d(0)}><ellipse cx="112" cy="178" rx="32" ry="40" fill="${CORAL}"/><ellipse cx="102" cy="162" rx="9" ry="13" fill="${W}" opacity="0.5"/><path d="M106 218 h12 l-6 -8z" fill="${CORAL}"/></g>
        <g class="sway" ${d(2.3)}><ellipse cx="158" cy="148" rx="34" ry="42" fill="${BUTTER2}"/><ellipse cx="147" cy="131" rx="9" ry="13" fill="${W}" opacity="0.55"/><path d="M152 190 h12 l-6 -8z" fill="${BUTTER2}"/></g>
        <g class="sway" ${d(4.1)}><ellipse cx="202" cy="184" rx="32" ry="40" fill="${TEAL}"/><ellipse cx="192" cy="168" rx="9" ry="13" fill="${W}" opacity="0.5"/><path d="M196 224 h12 l-6 -8z" fill="${TEAL}"/></g>
        ${friend(154, 322, 1.25, LAV, { delay: 1, shadow: false, bob: false })}
      </g>
      <path d="M58 452 V392" stroke="${WOOD2}" stroke-width="4" stroke-linecap="round"/>
      <g transform="translate(58 392)"><g class="spin">
        <path d="M0 0 L0 -24 Q16 -22 14 -8Z" fill="${CORAL}"/><path d="M0 0 L24 0 Q22 16 8 14Z" fill="${BUTTER2}"/><path d="M0 0 L0 24 Q-16 22 -14 8Z" fill="${TEAL}"/><path d="M0 0 L-24 0 Q-22 -16 -8 -14Z" fill="${LAV2}"/>
      </g><circle r="3.4" fill="${INK}"/></g>
      ${flower(236, 440, 14, ROSE2, 1)}${flower(262, 452, 11, BUTTER2, 3, 5, CORAL)}
      <circle cx="210" cy="444" r="12" fill="${W}"/><path d="M198 444 a12 12 0 0 1 24 0" fill="${PLUM}"/>`,
  },

  'quote-quest': {
    theme: 'lilac',
    title: 'a friend peeking over a big book while a magnifying glass searches the lines',
    body: () => `
      ${sun(70, 90, 22, LEMON)}${sparks([[236, 56, 0, 1, GOLD], [150, 36, 1.4], [266, 176, 2.2, 1, ROSE2], [40, 200, 0.8]])}
      ${clouds([[130, 0.9, 22], [78, 0.6, 46, 1]])}${hills()}
      ${friend(150, 292, 1.6, BUTTER, { delay: 1, shadow: false })}
      <ellipse cx="150" cy="400" rx="124" ry="14" fill="${INK}" opacity="0.12"/>
      <g transform="translate(-22.5 -66) scale(1.15)">${book(340, PLUM, LAV2)}</g>
      <g transform="translate(202 348)"><g class="pan">
        <path d="M22 22 L50 52" stroke="${WOOD2}" stroke-width="10" stroke-linecap="round"/>
        <circle r="30" fill="${MINT}" opacity="0.55"/><circle r="30" fill="none" stroke="${TEAL2}" stroke-width="7"/>
        <path d="M-16 -8 a18 18 0 0 1 14 -12" stroke="${W}" stroke-width="4" stroke-linecap="round" fill="none"/>
        <g fill="${GOLD}">${use('spark', `class="twinkle" ${d(0.5)}`)}</g>
      </g></g>
      ${flower(40, 446, 14, ROSE2, 1)}
      ${flower(252, 450, 12, BUTTER2, 3, 5, CORAL)}`,
  },

  'dawn-breakers': {
    theme: 'dawn',
    title: 'a golden sun rising behind snowy lilac mountains as birds cross the sky',
    body: () => {
      const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 -78 V-118" transform="rotate(${i * 30})"/>`).join('');
      const bird = (x, y, s, delay) =>
        `<g transform="translate(0 ${y}) scale(${s})"><g class="drift" ${d(delay)}><path d="M${x - 9} 0 Q${x - 4} -8 ${x} 0 Q${x + 4} -8 ${x + 9} 0" fill="none" stroke="${PLUM}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;
      return `
      ${sparks([[40, 50, 0, 0.8, GOLD], [110, 30, 1.4, 0.7], [262, 60, 2.2, 0.8, ROSE2]])}
      <circle class="pulse" cx="150" cy="268" r="150" fill="url(#halo)"/>
      <g transform="translate(150 268)"><g class="spin slow" stroke="${NIGHT ? lit('#efe8cc') : BUTTER2}" stroke-width="${NIGHT ? 2.5 : 5}" stroke-linecap="round" opacity="${NIGHT ? 0.28 : 0.8}">${rays}<circle r="118" fill="none" stroke="none"/></g></g>
      <g class="float">${NIGHT ? moonDisc(150, 268, 54) : `<circle cx="150" cy="268" r="60" fill="${BUTTER2}"/><circle cx="150" cy="268" r="46" fill="${LEMON}" opacity="0.85"/>`}</g>
      ${bird(0, 120, 1, 6)}${bird(26, 150, 0.8, 9)}${bird(-20, 96, 0.7, 30)}
      ${mountains(400, [[60, 150, 110], [250, 170, 120]], LAV2)}
      ${mountains(430, [[150, 150, 130], [10, 110, 90], [296, 110, 90]], PLUM)}
      <path d="M0 404 Q80 380 160 400 T300 392 V480 H0Z" fill="${TEAL}"/>
      <path d="M0 440 Q120 416 300 444 V480 H0Z" fill="${TEAL2}" opacity="0.6"/>
      ${clouds([[330, 0.8, 14], [356, 0.6, 40, 1]])}`;
    },
  },

  'exile-trails': {
    theme: 'dawn',
    title: 'a dotted trail winding through mountains and past a river toward a distant star',
    body: () => `
      ${sparks([[40, 60, 0, 0.8, GOLD], [110, 34, 1.4, 0.7], [270, 150, 2.4, 0.8, ROSE2], [60, 150, 3, 0.7]])}
      <circle class="pulse" cx="222" cy="96" r="54" fill="url(#halo)"/>
      <g transform="translate(222 96) scale(2.6)" fill="${BUTTER2}">${use('spark', `class="twinkle" style="animation-duration:6s"`)}</g>
      ${clouds([[150, 0.7, 20, 1]])}
      ${mountains(330, [[70, 130, 110], [236, 150, 120]], LAV2)}
      ${mountains(370, [[160, 120, 130], [0, 100, 90], [300, 96, 80]], PLUM)}
      <path d="M0 350 Q90 322 170 348 T300 338 V480 H0Z" fill="${SAGE2}"/>
      <path d="M300 372 Q220 384 200 410 Q176 444 96 452 Q40 458 0 480 H300Z" fill="${B3}"/>
      <path d="M300 384 Q232 392 214 414 Q190 452 104 462" fill="none" stroke="${W}" stroke-width="2.5" stroke-linecap="round" opacity="0.8" stroke-dasharray="14 18" class="march"/>
      <path class="march" d="M20 480 Q30 420 96 404 Q170 386 150 340 Q132 296 196 262 Q240 238 226 190 Q218 150 222 120" fill="none" stroke="${W}" stroke-width="4.5" stroke-linecap="round" stroke-dasharray="2 12"/>
      ${[[40, 396, 44, 0], [64, 404, 34, 2], [262, 356, 40, 4], [118, 352, 30, 1]]
        .map(([x, y, h, delay]) => `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><ellipse cy="${-h / 2}" rx="${h * 0.2}" ry="${h / 2}" fill="${LEAF}"/><ellipse cx="-2" cy="${-h * 0.62}" rx="${h * 0.08}" ry="${h * 0.24}" fill="${SAGE}"/></g></g>`)
        .join('')}`,
  },

  'nineteen-days': {
    theme: 'night',
    title: 'nineteen coloured lights glowing in turn around a soft sun, watched by two friends',
    body: () => {
      const hues = [CORAL, PEACH2, BUTTER2, SAGE2, MINT2, TEAL, B4, LAV2, ROSE2];
      const ring = Array.from({ length: 19 }, (_, i) => {
        const a = (i / 19) * Math.PI * 2 - Math.PI / 2;
        const x = (150 + Math.cos(a) * 98).toFixed(1);
        const y = (232 + Math.sin(a) * 98).toFixed(1);
        return `<circle class="seq" style="animation-delay:${(-(9.5 - i * 0.5)).toFixed(1)}s" cx="${x}" cy="${y}" r="10" fill="${hues[i % hues.length]}"/>`;
      }).join('');
      return `
      ${sparks([[34, 60, 0, 0.8, BUTTER2], [266, 64, 1.4, 0.8], [30, 330, 2.4, 0.7, ROSE2], [272, 340, 0.6, 0.7]])}
      <circle cx="150" cy="232" r="98" fill="none" stroke="${W}" stroke-width="2" opacity="0.5"/>
      <circle class="pulse" cx="150" cy="232" r="76" fill="url(#halo)"/>
      <g transform="translate(150 232)"><g class="spin slow" stroke="${NIGHT ? lit('#efe8cc') : BUTTER2}" stroke-width="${NIGHT ? 2.5 : 4}" stroke-linecap="round" opacity="${NIGHT ? 0.35 : 0.9}">
        ${Array.from({ length: 9 }, (_, i) => `<path d="M0 -44 V-58" transform="rotate(${i * 40})"/>`).join('')}<circle r="58" fill="none" stroke="none"/></g></g>
      ${NIGHT ? moonDisc(150, 232, 30) : `<circle cx="150" cy="232" r="34" fill="${BUTTER2}"/><circle cx="150" cy="232" r="24" fill="${LEMON}" opacity="0.85"/>`}
      ${ring}
      <path d="M0 392 Q90 360 170 384 T300 376 V480 H0Z" fill="url(#hillNear)"/>
      <path d="M0 440 Q120 414 300 444 V480 H0Z" fill="${T.front}" opacity="0.6"/>
      ${friend(96, 420, 1.25, PEACH, { delay: 0.8 })}${friend(204, 424, 1.25, MINT, { delay: 2.6 })}`;
    },
  },

  'around-the-world': {
    theme: 'butter',
    title: 'a slowly turning globe circled by a paper plane, with three friends below',
    body: () => {
      const land = (dx) => `<g transform="translate(${dx} 0)">
        <path d="M70 216 q24 -22 48 -6 q16 14 2 34 q-10 16 -4 34 q-18 14 -30 -8 q-26 -22 -16 -54z"/>
        <path d="M170 196 q30 -14 52 6 q10 20 -12 28 q-22 4 -40 -34z"/>
        <path d="M186 268 q26 -12 40 10 q2 30 -22 36 q-22 -10 -18 -46z"/>
        <path d="M122 320 q18 -8 30 6 q-6 16 -24 12z"/></g>`;
      return `
      ${sparks([[36, 60, 0, 1, GOLD], [262, 56, 1.4], [30, 300, 2.2, 1, ROSE2], [274, 320, 0.8, 1, PLUM]])}
      ${clouds([[92, 0.7, 14, 1]])}
      <path d="M0 400 Q90 372 170 394 T300 386 V480 H0Z" fill="url(#hillNear)"/>
      <path d="M0 444 Q120 420 300 448 V480 H0Z" fill="${T.front}" opacity="0.5"/>
      <circle class="pulse" cx="150" cy="256" r="124" fill="url(#halo)"/>
      <clipPath id="globe"><circle cx="150" cy="256" r="92"/></clipPath>
      <circle cx="150" cy="256" r="92" fill="${B4}"/>
      <g clip-path="url(#globe)"><g class="slide" fill="${SAGE2}">${land(0)}${land(240)}</g>
        <ellipse cx="150" cy="170" rx="60" ry="12" fill="${W}" opacity="0.85"/><ellipse cx="150" cy="344" rx="54" ry="10" fill="${W}" opacity="0.85"/>
        <ellipse cx="112" cy="214" rx="30" ry="42" fill="${W}" opacity="0.22"/></g>
      <circle cx="150" cy="256" r="92" fill="none" stroke="${W}" stroke-width="3" opacity="0.8"/>
      <circle cx="150" cy="256" r="118" fill="none" stroke="${GOLD}" stroke-width="2" stroke-dasharray="2 10" stroke-linecap="round" opacity="0.8"/>
      <g class="orbit" style="transform-origin:150px 256px"><g transform="translate(150 138)"><path d="M-14 0 L14 -9 L6 9 L1 2Z" fill="${W}"/><path d="M1 2 L14 -9 L-2 8Z" fill="${CORAL}"/></g></g>
      <g class="orbit" style="transform-origin:150px 256px;animation-delay:-9s">${heart(150, 138, 1.3, ROSE2)}</g>
      ${friend(60, 428, 1.1, CORAL, { delay: 0.6 })}${friend(240, 428, 1.1, LAV2, { delay: 2.8 })}${friend(150, 440, 1.25, B3, { delay: 1.7 })}`;
    },
  },

  'memory-lane': {
    theme: 'rose',
    title: 'photographs swaying on a string of coloured lights above a friend on a quiet path',
    body: () => {
      const photo = (x, y, delay, bg, inner, rot) => `<g transform="translate(${x} ${y}) rotate(${rot})"><g class="hang" ${d(delay)}>
        <rect x="-4" y="-6" width="8" height="18" rx="3" fill="${WOOD2}"/>
        <rect x="-36" y="6" width="72" height="88" rx="5" fill="${W}"/>
        <rect x="-29" y="13" width="58" height="56" rx="3" fill="${bg}"/>${inner}</g></g>`;
      const bulbs = [CORAL, BUTTER2, TEAL, LAV2, ROSE2, SAGE2, PEACH2];
      return `
      ${sun(232, 70, 20, LEMON)}${clouds([[250, 0.7, 12, 1]])}${hills()}
      <path d="M-10 96 Q150 150 310 96" fill="none" stroke="${W}" stroke-width="2.5"/>
      ${[20, 62, 104, 150, 196, 238, 280]
        .map((x, i) => {
          const t = (x + 10) / 320;
          const y = 96 + 108 * t * (1 - t);
          return `<circle class="twinkle" ${d(i * 0.55)} cx="${x}" cy="${(y + 6).toFixed(1)}" r="5" fill="${bulbs[i]}"/>`;
        })
        .join('')}
      <path d="M-10 160 Q150 232 310 160" fill="none" stroke="${W}" stroke-width="3"/>
      ${photo(62, 185, 0, B2, `<circle cx="10" cy="30" r="9" fill="${BUTTER2}"/><path d="M-29 69 V52 Q-8 34 12 54 Q22 46 29 52 V69Z" fill="${SAGE2}"/>`, -5)}
      ${photo(150, 198, 2.2, PEACH, `<circle cx="-9" cy="46" r="12" fill="${B3}"/><circle cx="11" cy="48" r="10" fill="${LAV2}"/><circle cx="-12" cy="45" r="1.6" fill="${INK}"/><circle cx="-5" cy="45" r="1.6" fill="${INK}"/><circle cx="8" cy="47" r="1.4" fill="${INK}"/><circle cx="14" cy="47" r="1.4" fill="${INK}"/>${heart(2, 26, 1, CORAL)}`, 2)}
      ${photo(238, 185, 4.1, MINT, `<path d="M0 66 V40" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/><circle cy="32" r="10" fill="${ROSE2}"/><circle cy="32" r="4" fill="${LEMON}"/><path d="M0 56 Q-12 50 -14 58 Q-6 62 0 56Z" fill="${LEAF}"/>`, 5)}
      ${flower(44, 444, 14, BUTTER2, 1, 5, CORAL)}${flower(258, 440, 12, W, 3)}
      ${friend(150, 420, 1.4, TEAL, { delay: 1.2 })}`;
    },
  },

  'consultation-corner': {
    theme: 'butter',
    title: 'three friends around a small table, their thoughts gathering into one light',
    body: () => `
      ${sparks([[36, 60, 0, 1, GOLD], [264, 60, 1.4], [30, 230, 2.2, 1, ROSE2], [272, 236, 0.8, 1, TEAL]])}
      ${clouds([[110, 0.7, 26, 1]])}${hills()}
      <circle class="pulse" cx="150" cy="168" r="62" fill="url(#halo)"/>
      <g transform="translate(150 168) scale(3)" fill="${GOLD}">${use('spark', `class="twinkle" style="animation-duration:6s"`)}</g>
      <circle class="pop" ${d(0)} cx="96" cy="268" r="5" fill="${CORAL}"/><circle class="pop" ${d(0.7)} cx="112" cy="238" r="6" fill="${CORAL}"/><circle class="pop" ${d(1.4)} cx="130" cy="208" r="7" fill="${PEACH2}"/>
      <circle class="pop" ${d(2)} cx="204" cy="268" r="5" fill="${TEAL}"/><circle class="pop" ${d(2.7)} cx="188" cy="238" r="6" fill="${TEAL}"/><circle class="pop" ${d(3.4)} cx="170" cy="208" r="7" fill="${MINT2}"/>
      <circle class="pop" ${d(4)} cx="150" cy="262" r="5" fill="${PLUM}"/><circle class="pop" ${d(4.7)} cx="150" cy="232" r="6" fill="${LAV2}"/>
      ${bubble(72, 306, 56, 36, dots3([CORAL, CORAL, PEACH2]), 0, 6)}${bubble(228, 306, 56, 36, dots3([TEAL, TEAL, MINT2]), 2.5, -6)}
      ${friend(150, 346, 1.15, LAV2, { delay: 2 })}
      <path d="M150 412 V452" stroke="${WOOD2}" stroke-width="10" stroke-linecap="round"/><ellipse cx="150" cy="456" rx="34" ry="7" fill="${WOOD2}" opacity="0.5"/>
      <ellipse cx="150" cy="410" rx="84" ry="24" fill="${WOOD2}"/><ellipse cx="150" cy="404" rx="84" ry="24" fill="${WOOD}"/>
      <circle class="pulse" cx="150" cy="386" r="24" fill="url(#glow)"/>
      <path d="M142 402 h16 l-3 -14 h-10z" fill="${W}"/><ellipse cx="150" cy="382" rx="5" ry="8" fill="${BUTTER2}" class="pop"/>
      ${friend(52, 410, 1.25, PEACH2, { delay: 0.6 })}${friend(248, 410, 1.25, MINT2, { delay: 3.2 })}`,
  },

  'service-sprints': {
    theme: 'meadow',
    title: 'two friends pulling a little wagon of gifts and a seedling, hearts rising',
    body: () => `
      ${sun(222, 92, 26, LEMON)}${sparks([[52, 70, 0, 1, GOLD], [118, 38, 1.3], [262, 176, 2.1, 1, ROSE2]])}
      ${clouds([[128, 1, 12], [70, 0.7, 40, 1]])}${hills()}
      <path d="M-10 432 H310" stroke="#fff6e6" stroke-width="22" stroke-linecap="round" opacity="0.8"/>
      <path class="march" d="M310 446 H-10" stroke="${WOOD}" stroke-width="3" stroke-linecap="round" stroke-dasharray="10 18"/>
      ${[[150, 0.5, 1.2, ROSE2], [196, 3, 1.5, CORAL], [226, 5, 1.1, ROSE2]].map(([x, delay, s, c]) => heart(x, 344, s, c, 'rise', delay)).join('')}
      <g class="bob" ${d(0.3)}>
        <g transform="translate(160 372)"><g class="sway" ${d(1)}><path d="M0 0 V-26" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/><path d="M0 -24 Q-14 -34 -16 -20 Q-8 -16 0 -24Z" fill="${SAGE2}"/><path d="M0 -24 Q14 -32 15 -19 Q7 -16 0 -24Z" fill="${LEAF}"/></g><path d="M-11 -2 h22 l-3 14 h-16z" fill="${PEACH2}"/></g>
        <rect x="178" y="344" width="34" height="30" rx="5" fill="${BUTTER2}"/><path d="M195 344 V374 M178 357 H212" stroke="${CORAL}" stroke-width="4"/>
        <rect x="214" y="352" width="24" height="22" rx="4" fill="${LAV2}"/><path d="M226 352 V374" stroke="${W}" stroke-width="3"/>
        <rect x="138" y="372" width="108" height="34" rx="9" fill="${CORAL}"/><rect x="138" y="372" width="108" height="10" rx="5" fill="${PEACH2}"/>
        <path d="M138 390 L108 398" stroke="${WOOD2}" stroke-width="5" stroke-linecap="round"/>
      </g>
      ${[164, 220]
        .map((x) => `<g transform="translate(${x} 416)"><g class="spin"><circle r="15" fill="${W}" stroke="${WOOD2}" stroke-width="5"/><path d="M0 -11 V11 M-11 0 H11" stroke="${WOOD2}" stroke-width="3" stroke-linecap="round"/></g></g>`)
        .join('')}
      ${friend(84, 406, 1.25, B4, { delay: 0.8 })}${friend(274, 412, 1, BUTTER, { delay: 2.6 })}
      ${flower(30, 462, 12, ROSE2, 2)}${flower(206, 468, 10, W, 4)}`,
  },

  'future-visions': {
    theme: 'night',
    title: 'two friends with a telescope under a crescent moon, a ringed planet and a shooting star',
    body: () => `
      ${sparks([[40, 50, 0, 1, BUTTER2], [96, 110, 1.2, 0.8], [150, 40, 2.1, 1, ROSE2], [262, 200, 0.6], [30, 220, 2.8, 0.8, MINT2], [196, 150, 1.7, 0.7, BUTTER2], [118, 220, 3.3, 0.7]])}
      <circle class="pulse" cx="226" cy="98" r="66" fill="url(#halo)"/>
      <path d="M226 62 a36 36 0 1 0 30 56 a30 30 0 0 1 -30 -56Z" fill="${BUTTER2}"/>
      <g class="float"><ellipse cx="66" cy="168" rx="34" ry="9" fill="none" stroke="${GOLD}" stroke-width="3" transform="rotate(-18 66 168)"/><circle cx="66" cy="168" r="18" fill="${CORAL}"/><path d="M48.900 173.600 A34 9 -18 0 0 98.300 157.500" fill="none" stroke="${GOLD}" stroke-width="3"/></g>
      <path class="shoot" d="M20 250 L150 300" fill="none" stroke="${W}" stroke-width="3.5" stroke-linecap="round"/>
      <path d="M0 384 Q90 350 170 376 T300 366 V480 H0Z" fill="url(#hillNear)"/>
      <path d="M0 436 Q120 410 300 440 V480 H0Z" fill="${T.front}" opacity="0.6"/>
      <g stroke="${WOOD2}" stroke-width="5" stroke-linecap="round"><path d="M166 356 L146 430"/><path d="M166 356 L190 430"/><path d="M166 356 V426"/></g>
      <g transform="translate(166 352) rotate(-34)"><g class="sway" style="transform-origin:50% 50%;animation-duration:10s">
        <rect x="-44" y="-11" width="70" height="22" rx="6" fill="${TEAL}"/><rect x="20" y="-15" width="34" height="30" rx="7" fill="${TEAL2}"/><rect x="-52" y="-7" width="12" height="14" rx="3" fill="${INK}"/><rect x="-10" y="-11" width="8" height="22" fill="${BUTTER2}"/>
      </g></g>
      ${friend(104, 404, 1.3, PEACH, { delay: 1 })}${friend(238, 418, 1.05, MINT, { delay: 2.8 })}`,
  },
};

/* Huqúqu'lláh (Knowledge deck). A sacred law, so it follows the feast
   covers' restraint: no mascots, no symbols — nineteen gold coins lifting
   from a simple bowl toward the light, an offering given gladly. */
scenes['huququllah'] = {
  theme: 'butter',
  title: 'nineteen gold coins rising from a simple bowl toward a soft light, a seedling beside it',
  body: () => {
    const coins = Array.from({ length: 19 }, (_, i) => {
      const t = i / 18;
      const x = 150 + Math.sin(t * Math.PI * 2.2) * (58 - t * 30);
      const y = 356 - t * 250;
      const r = 11 - t * 4.5;
      return `<g class="seq" style="animation-delay:${(-(9.5 - i * 0.5)).toFixed(1)}s"><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${GOLD}"/><circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(r * 0.68).toFixed(1)}" fill="${BUTTER2}"/><ellipse cx="${(x - r * 0.25).toFixed(1)}" cy="${(y - r * 0.3).toFixed(1)}" rx="${(r * 0.28).toFixed(1)}" ry="${(r * 0.16).toFixed(1)}" fill="${W}" opacity="0.8"/></g>`;
    }).join('');
    return `
      ${sparks([[40, 70, 0, 1, GOLD], [262, 60, 1.4], [36, 210, 2.2, 1, ROSE2], [268, 200, 0.8, 1, PLUM]])}
      <circle class="pulse" cx="150" cy="96" r="120" fill="url(#halo)"/>
      <circle cx="150" cy="96" r="30" fill="${LEMON}"/>
      ${clouds([[150, 0.8, 16], [210, 0.6, 42, 1]])}${hills()}
      ${coins}
      <ellipse cx="150" cy="436" rx="86" ry="12" fill="${INK}" opacity="0.12"/>
      <ellipse class="pulse" cx="150" cy="380" rx="70" ry="26" fill="url(#glow)"/>
      <path d="M78 380 Q82 434 150 436 Q218 434 222 380Z" fill="${TEAL}"/>
      <path d="M78 380 Q82 400 150 402 Q218 400 222 380Z" fill="${TEAL2}" opacity="0.45"/>
      <ellipse cx="150" cy="380" rx="72" ry="13" fill="${TEAL2}"/>
      <ellipse cx="150" cy="381" rx="62" ry="9" fill="${GOLD}"/>
      <ellipse cx="140" cy="379" rx="30" ry="4" fill="${BUTTER2}"/>
      <rect x="120" y="432" width="60" height="9" rx="4.5" fill="${TEAL2}"/>
      <g transform="translate(246 452)"><g class="sway" ${d(1)}><path d="M0 0 V-34" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/><path d="M0 -30 Q-16 -42 -18 -26 Q-8 -22 0 -30Z" fill="${SAGE2}"/><path d="M0 -30 Q16 -40 17 -25 Q8 -22 0 -30Z" fill="${LEAF}"/><path d="M0 -16 Q-12 -24 -13 -12 Q-6 -10 0 -16Z" fill="${LEAF}"/></g></g>
      ${flower(40, 456, 14, ROSE2, 1)}${flower(64, 466, 10, W, 3)}${flower(276, 470, 9, LAV2, 4)}`;
  },
};

/* ---------- write ---------- */
mkdirSync(OUT, { recursive: true });
for (const [id, scene] of Object.entries(scenes)) {
  T = THEMES[scene.theme] ?? THEMES.sky;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 300 480" preserveAspectRatio="xMidYMid slice">
  <!-- ${id} — ${scene.title}. Generated by scripts/build-svg-covers.mjs; edit the scene there. -->${defs()}
  <rect width="300" height="480" fill="url(#sky)"/>${scene.body()}
</svg>
`
    .replace(/\n\s*\n/g, '\n');
  writeFileSync(join(OUT, `${id}.svg`), svg);
  console.log(`✓ ${id}.svg  [${scene.theme}]  (${(svg.length / 1024).toFixed(1)} kB)`);
}
console.log(`\n${Object.keys(scenes).length} covers written to public/images/decks/`);

/* ---------- the month scenes: painted, day and night ----------
 * The 19 months and Ayyám-i-Há are painted landscapes with their own kit
 * (scripts/feast-painted.mjs). Day goes beside the other covers, night to
 * public/images/decks/night/ for Daily's dark mode. */
const NIGHT_OUT = join(OUT, 'night');
mkdirSync(NIGHT_OUT, { recursive: true });
for (const id of Object.keys(FEAST_SCENES)) {
  const day = paintFeast(id, false);
  const night = paintFeast(id, true);
  writeFileSync(join(OUT, `${id}.svg`), day);
  writeFileSync(join(NIGHT_OUT, `${id}.svg`), night);
  console.log(`✓ ${id}.svg  (${(day.length / 1024).toFixed(1)} kB), night (${(night.length / 1024).toFixed(1)} kB)`);
}

/* ---------- night pass: the game decks again, for Feast Cards' dark mode ----------
 * Their star fields are seeded in order; they once came after the old
 * month scenes, 18 of which had stars, so the count starts where those
 * left off and the game decks' nights stay exactly as they were. */
NIGHT = true;
let seed = 101 + 7 * 18;
for (const id of Object.keys(scenes)) {
  const scene = scenes[id];
  FEAST = false;
  const opts = scene.night ?? {};
  KEEP_CLOUDS = !!opts.keepClouds;
  const day = THEMES[scene.theme] ?? THEMES.sky;
  // the sky is the night's own; hills and everything else pass through moonlight
  T = { ...day, sky: NIGHT_SKY[scene.theme].map(lit) };
  const [n, yMax] = opts.stars === 0 ? [0, 0] : (opts.stars ?? [26, 250]);
  const svg = moonlight(`<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 300 480" preserveAspectRatio="xMidYMid slice">
  <!-- ${id} at night — ${scene.title}, by moonlight. Generated by scripts/build-svg-covers.mjs; edit the scene there. -->${defs()}
  <rect width="300" height="480" fill="url(#sky)"/>${n ? starField(n, yMax, (seed += 7)) : ''}${scene.body()}
</svg>
`)
    .replace(/\n\s*\n/g, '\n');
  writeFileSync(join(NIGHT_OUT, `${id}.svg`), svg);
  console.log(`✓ night/${id}.svg  (${(svg.length / 1024).toFixed(1)} kB)`);
}

/* welcome-circle.svg is drawn by hand, so its night is made from the file:
 * the night sky for its peach theme, the sun's glow turned to moonlight
 * (the sun's disc stays, a pale moon), stars over the sky, and every other
 * colour through the same moonlight pass. */
{
  const day = readFileSync(join(OUT, 'welcome-circle.svg'), 'utf8');
  const [top, mid, low] = NIGHT_SKY.peach;
  const swaps = [
    [/(<linearGradient id="sky"[^>]*>\s*<stop offset="0" stop-color=")#[0-9a-f]{6}/, `$1@${top.slice(1)}`],
    [/(<stop offset="0.55" stop-color=")#ffe8da/, `$1@${mid.slice(1)}`],
    [/(<stop offset="1" stop-color=")#ffd4c1/, `$1@${low.slice(1)}`],
    [/(<radialGradient id="sun"[^>]*>\s*<stop offset="0" stop-color=")#fff1b8"/, '$1@e6e4ff" stop-opacity="0.55"'],
    [/(<radialGradient id="sun"[\s\S]*?<stop offset="0.45" stop-color=")#ffffff" stop-opacity="0.85"/, '$1@d8d6ff" stop-opacity="0.22"'],
    [/(<radialGradient id="sun"[\s\S]*?<stop offset="1" stop-color=")#ffffff"/, '$1@d8d6ff"'],
    [/(<circle cx="222" cy="92" r="26" fill=")#fffbe2"/, '$1@f4f1dc"'],
    [/(<rect width="300" height="480" fill="url\(#sky\)"\/>)/, `$1${starField(26, 250, (seed += 7))}`],
    [/<!-- Welcome Circle — animated deck cover\./, '<!-- Welcome Circle at night, by moonlight: made from welcome-circle.svg by scripts/build-svg-covers.mjs; edit the day file. Animated deck cover.'],
  ];
  let svg = day;
  for (const [re, to] of swaps) {
    if (!re.test(svg)) throw new Error(`welcome-circle night: no match for ${re}`);
    svg = svg.replace(re, to);
  }
  // the sparkles become stars (lit), the clouds stay as faint night clouds
  svg = svg.replace(/(<!-- sparkles -->\s*<g fill=")#ffffff"/, '$1@f4f2ff"');
  writeFileSync(join(NIGHT_OUT, 'welcome-circle.svg'), moonlight(svg));
  console.log('✓ night/welcome-circle.svg  (from the hand-drawn day file)');
}
NIGHT = false;
FEAST = false;
KEEP_CLOUDS = false;

/* ---------- manifest ----------
 * DeckCover only paints art for deckIds in data/cover-manifest.ts; every
 * deck with a cover file (svg or png) in the folder is listed, so the
 * hand-drawn welcome-circle.svg is included too. */
const ids = [...new Set(readdirSync(OUT).filter((f) => /\.(svg|png)$/.test(f)).map((f) => f.replace(/\.(svg|png)$/, '')))].sort();
const manifest = `/**
 * Feast Cards — generated-cover manifest (FR-7).
 *
 * REGENERATED by \`npm run covers:svg\` (scripts/build-svg-covers.mjs): lists
 * the deckIds that have a cover file under /public/images/decks. Decks NOT
 * listed here render their FR-7.5 gradient fallback — so the build never
 * depends on the image pipeline.
 */
export const GENERATED_COVERS: string[] = [
${ids.map((id) => `  '${id}',`).join('\n')}
];
`;
writeFileSync(join(dirname(fileURLToPath(import.meta.url)), '..', 'src', 'data', 'cover-manifest.ts'), manifest);
console.log(`cover-manifest.ts: ${ids.length} decks`);
