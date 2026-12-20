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

/* ---------- night: every scene for dark mode ----------
 * Each scene (month scenes and game decks) is drawn a second time with NIGHT on and written to
 * public/images/decks/night/. The kit swaps what the night changes (the sun
 * becomes a full moon, drifting clouds become small drifting star clusters,
 * birds go to roost, butterflies become fireflies), a star field is laid
 * over the sky, and then every colour in the file is passed through
 * moonlit(): darker, quieter and a little bluer. Colours wrapped in lit()
 * are light sources (moon, lanterns, lit windows, stars) and the night sky
 * itself; they keep their exact value. */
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

/* ---------- feast kit ----------
 * The 19 Nineteen-Day-Feast covers follow the site's reverence rule
 * (data/feast-decks.ts): no Figures (so no friend mascots), no sacred
 * symbols, no text. Each is a peaceful nature scene for its attribute. */
const birdie = (x, y, s, delay, c = PLUM) =>
  NIGHT ? '' : // birds have gone to roost
  `<g transform="translate(0 ${y}) scale(${s})"><g class="drift" ${d(delay)}><path d="M${x - 9} 0 Q${x - 4} -8 ${x} 0 Q${x + 4} -8 ${x + 9} 0" fill="none" stroke="${c}" stroke-width="2.4" stroke-linecap="round"/></g></g>`;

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

const pine = (x, y, h, c, delay = 0) =>
  `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><path d="M0 ${-h} L${h * 0.3} ${-h * 0.4} H${-h * 0.3}Z M0 ${-h * 0.72} L${h * 0.4} 0 H${-h * 0.4}Z" fill="${c}"/></g></g>`;

const roundTree = (x, y, s, c1, c2, delay = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" ${d(delay)}><path d="M0 0 V-26" stroke="${WOOD2}" stroke-width="5" stroke-linecap="round"/><circle cy="-38" r="17" fill="${c1}"/><circle cx="-7" cy="-43" r="7" fill="${c2}" opacity="0.8"/></g></g>`;

const bloom = (x, baseY, h, c, mid, delay, r = 13) => {
  const petals = [0, 60, 120, 180, 240, 300]
    .map((a) => `<ellipse cx="0" cy="${-r}" rx="${r * 0.55}" ry="${r * 0.8}" transform="rotate(${a})" fill="${c}"/>`)
    .join('');
  return `<g transform="translate(${x} ${baseY})"><g class="sway" ${d(delay)}>
    <path d="M0 0 V${-h}" stroke="${STEM}" stroke-width="3" stroke-linecap="round"/>
    <path d="M0 ${-h * 0.4} Q-14 ${-h * 0.5} -16 ${-h * 0.34} Q-7 ${-h * 0.3} 0 ${-h * 0.4}Z" fill="${LEAF}"/>
    <g transform="translate(0 ${-h})">${petals}<circle r="${r * 0.5}" fill="${mid}"/></g></g></g>`;
};

const butterfly = (x, y, c1, c2, delay = 0) =>
  NIGHT ? firefly(x, y, delay) :
  `<g transform="translate(${x} ${y})"><g class="float" ${d(delay)}><g class="flap"><ellipse cx="-7" cy="-3" rx="7" ry="9" fill="${c1}"/><ellipse cx="7" cy="-3" rx="7" ry="9" fill="${c1}"/><ellipse cx="-5" cy="7" rx="4.5" ry="5.5" fill="${c2}"/><ellipse cx="5" cy="7" rx="4.5" ry="5.5" fill="${c2}"/></g><rect x="-1.1" y="-7" width="2.2" height="16" rx="1.1" fill="${INK}"/></g></g>`;

const risingSparks = (list, y) =>
  list.map(([x, delay, s, c]) => `<g transform="translate(${x} ${y}) scale(${s})" fill="${NIGHT ? starlight(c) : c}">${use('spark', `class="rise" ${d(delay)}`)}</g>`).join('');

const ripples = (cx, cy, rx, ry, n = 3, period = 4, stroke = W) =>
  Array.from({ length: n }, (_, i) => `<ellipse class="ripple" ${d((i * period) / n)} cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="none" stroke="${stroke}" stroke-width="2.4"/>`).join('');

/** A seamless rolling wave band (period divides the 240px slide). */
const waveBand = (y, amp, fill, dur, delay = 0, period = 60, foam = false) => {
  let p = `M-60 480 V${y}`;
  for (let x = -60; x < 620; x += period) p += ` q${period / 4} ${-amp} ${period / 2} 0 t${period / 2} 0`;
  return `<path class="slide" style="animation-duration:${dur}s;animation-delay:${-delay}s" d="${p} V480Z" fill="${fill}"${foam ? ` stroke="${W}" stroke-opacity="0.75" stroke-width="3"` : ''}/>`;
};

/* ---------- festive kit (the Feast scenes) ----------
 * The month scenes are meant to feel glad: green hills, warm skies, flowers,
 * birds on the wing, butterflies, berries, a rainbow now and then. Daily's
 * hero shows only the middle band of each tall scene (about y 160–330), so
 * the life is gathered there; the full card shows the rest. By night the
 * same things are drawn in moonlight: flowers keep their colours, windows
 * and lanterns glow, birds give way to fireflies. */
const GRASS = '#7cc46d';
const FERN = '#4f9f62';
const MOSS = '#a8dc8c';
const SUNNY = '#ffd45e';
const TANGERINE = '#f9a65a';
const POPPY = '#f2685f';
const BERRY = '#e0485e';
const SKYB = '#7cc4f2';
const VIOLET = '#a98be6';
const SNOW = '#f7fbff';

/** A rainbow arching over (cx, cy); faint as a moonbow at night. */
const rainbow = (cx, cy, r, o = 0.75, w = 7) =>
  [POPPY, TANGERINE, SUNNY, GRASS, SKYB, VIOLET]
    .map((c, i) => {
      const rr = r - i * w;
      return `<path d="M${cx - rr} ${cy} A${rr} ${rr} 0 0 1 ${cx + rr} ${cy}" fill="none" stroke="${c}" stroke-width="${w + 0.6}" opacity="${NIGHT ? (o * 0.3).toFixed(2) : o}"/>`;
    })
    .join('');

/** A small bird on the wing, crossing the sky slowly; a firefly where it was, at night. */
const flyer = (x, y, s, c, delay = 0, dur = 52) => {
  if (NIGHT) return firefly(Math.max(24, Math.min(276, x)), y + 10, delay);
  const wing = mix(full(c), '#ffffff', 0.35);
  // drift runs −110 → 410 (its own, scaled units); the still picture (reduced motion) holds it at 150, so the bird rests at x
  const shift = (x / s - 150).toFixed(1);
  return `<g transform="translate(${shift * s} ${y}) scale(${s})"><g class="drift" style="animation-duration:${dur}s;animation-delay:${-delay}s"><g class="bob" ${d(delay)}>
    <path d="M-7 0 L-14 -4 L-13 3Z" fill="${c}"/><ellipse rx="8" ry="5" fill="${c}"/><circle cx="7" cy="-2.4" r="4" fill="${c}"/>
    <path d="M10.5 -2.6 L15 -1.6 L10.5 -0.4Z" fill="${TANGERINE}"/><circle cx="8.2" cy="-3.2" r="1" fill="${INK}"/>
    <ellipse cx="-1" cy="2" rx="5" ry="2.4" fill="${W}" opacity="0.5"/>
    <g class="wing"><path d="M-3 -2 Q-6 -14 5 -12 Q4 -5 -3 -2Z" fill="${wing}"/></g></g></g></g>`;
};

/** A little bird perched (sleeping at night, still there). */
const perched = (x, y, s, c, flip = false) =>
  `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="bob">
    <path d="M-6 2 L-14 6 L-8 -1Z" fill="${c}"/><ellipse rx="8" ry="7" fill="${c}"/><circle cx="5" cy="-5" r="4.6" fill="${c}"/>
    <path d="M3 -10 L6 -13 L7 -8Z" fill="${c}"/><ellipse cx="1" cy="2" rx="4.6" ry="3.6" fill="${W}" opacity="0.4"/>
    <path d="M9 -5.4 L13 -4.4 L9 -3.4Z" fill="${TANGERINE}"/>${NIGHT ? `<path d="M5 -6 q1.4 1 2.8 0" stroke="${INK}" stroke-width="1" fill="none"/>` : `<circle cx="6.4" cy="-5.8" r="1" fill="${INK}"/>`}
    <path d="M-1 7 V10 M2 7 V10" stroke="${WOOD2}" stroke-width="1.4" stroke-linecap="round"/></g></g>`;

/** A tulip on its stem. */
const tulip = (x, y, h, c, delay = 0) =>
  `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><path d="M0 0 V${-h}" stroke="${STEM}" stroke-width="2.2" stroke-linecap="round"/><path d="M0 ${-h * 0.45} Q-8 ${-h * 0.6} -9 ${-h * 0.35} Q-4 ${-h * 0.32} 0 ${-h * 0.45}Z" fill="${LEAF}"/><path d="M-5 ${-h} Q-6 ${-h - 10} -3 ${-h - 11} L0 ${-h - 6} L3 ${-h - 11} Q6 ${-h - 10} 5 ${-h} Q0 ${-h + 4} -5 ${-h}Z" fill="${c}"/></g></g>`;

/** A scatter of small flowers over a band of ground, in the given colours. */
const meadow = (n, seed, xr, yr, colours, r = 4) =>
  scatter(n, seed, xr, yr)
    .sort((a, b) => a[1] - b[1])
    .map(([x, y, dl, k], i) => flower(x.toFixed(1), y.toFixed(1), 6 + k * 8, colours[i % colours.length], dl, r * (0.8 + k * 0.5)))
    .join('');

/** Grass tufts along a band. */
const tufts = (n, seed, xr, yr, c = GRASS) =>
  scatter(n, seed, xr, yr)
    .map(([x, y, dl]) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><g class="sway" ${d(dl)}><path d="M-4 0 Q-5 -8 -2 -12 M0 0 Q0 -10 1 -14 M4 0 Q5 -7 3 -11" stroke="${c}" stroke-width="2" stroke-linecap="round" fill="none"/></g></g>`)
    .join('');

/** A round bush dotted with berries. */
const berryBush = (x, y, s, leaf = FERN, berry = BERRY) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><circle cx="-10" cy="-8" r="11" fill="${leaf}"/><circle cx="8" cy="-10" r="12" fill="${leaf}"/><circle cx="0" cy="-16" r="10" fill="${mix(full(leaf), '#ffffff', 0.15)}"/>${[[-12, -12], [-4, -20], [6, -14], [12, -6], [-2, -6], [4, -22], [-14, -4]]
    .map(([bx, by]) => `<circle cx="${bx}" cy="${by}" r="2.6" fill="${berry}"/>`)
    .join('')}</g>`;

/** A tree in blossom: a crown of soft circles on a trunk. */
const blossomTree = (x, y, s, cs = [ROSE, ROSE2, W], delay = 0) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="sway" style="animation-duration:11s;animation-delay:${-delay}s"><path d="M0 0 V-34 M0 -22 L-10 -32 M0 -26 L9 -36" stroke="${WOOD2}" stroke-width="5" stroke-linecap="round"/>${[[0, -50, 18], [-15, -40, 13], [15, -42, 14], [-8, -60, 11], [9, -60, 12]]
    .map(([cx, cy, r], i) => `<circle cx="${cx}" cy="${cy}" r="${r}" fill="${cs[i % cs.length]}"/>`)
    .join('')}${[[-6, -52], [8, -46], [-12, -42], [4, -62], [12, -56]].map(([cx, cy]) => `<circle cx="${cx}" cy="${cy}" r="1.8" fill="${W}"/>`).join('')}</g></g>`;

/** An evergreen with a dusting of snow. */
const fir = (x, y, h, c = FERN, snow = true, delay = 0) =>
  `<g transform="translate(${x} ${y})"><g class="sway" style="animation-duration:12s;animation-delay:${-delay}s"><path d="M0 ${-h} L${h * 0.22} ${-h * 0.62} H${h * 0.1} L${h * 0.34} ${-h * 0.28} H${h * 0.16} L${h * 0.42} 0 H${-h * 0.42} L${-h * 0.16} ${-h * 0.28} H${-h * 0.34} L${-h * 0.1} ${-h * 0.62} H${-h * 0.22}Z" fill="${c}"/>${
    snow ? `<path d="M0 ${-h} L${h * 0.12} ${-h * 0.8} H${-h * 0.12}Z M${-h * 0.28} ${-h * 0.3} H${-h * 0.14} L${-h * 0.2} ${-h * 0.24}Z M${h * 0.3} ${-h * 0.3} H${h * 0.16} L${h * 0.22} ${-h * 0.25}Z" fill="${SNOW}" opacity="0.9"/>` : ''
  }<rect x="-2.5" y="0" width="5" height="${h * 0.1}" fill="${WOOD2}"/></g></g>`;

/** A cottage whose windows glow warm (and brighter at night). */
const cottage = (x, y, s, wall = '#fff3e2', roof = POPPY) =>
  `<g transform="translate(${x} ${y}) scale(${s})">
    <path d="M-22 0 V-24 L0 -40 L22 -24 V0Z" fill="${wall}"/><path d="M-27 -22 L0 -44 L27 -22" stroke="${roof}" stroke-width="7" stroke-linecap="round" stroke-linejoin="round" fill="none"/>
    <rect x="10" y="-46" width="6" height="12" fill="${roof}"/>
    ${NIGHT ? `<circle class="pulse" cx="-10" cy="-14" r="16" fill="url(#glow)"/><circle class="pulse" cx="10" cy="-14" r="16" fill="url(#glow)"/>` : ''}
    <rect x="-15" y="-20" width="10" height="10" rx="2" fill="${lit(NIGHT ? '#ffd77a' : BUTTER)}"/><rect x="5" y="-20" width="10" height="10" rx="2" fill="${lit(NIGHT ? '#ffd77a' : BUTTER)}"/>
    <path d="M-15 -15 H-5 M-10 -20 V-10 M5 -15 H15 M10 -20 V-10" stroke="${WOOD2}" stroke-width="1.2"/>
    <rect x="-4" y="-12" width="8" height="12" rx="4" fill="${WOOD2}"/></g>`;

/** A wrapped present. */
const gift = (x, y, w, h, c, ribbon) =>
  `<g transform="translate(${x} ${y})"><rect x="${-w / 2}" y="${-h}" width="${w}" height="${h}" rx="2" fill="${c}"/><rect x="${-w / 2 - 1.5}" y="${-h - 4}" width="${w + 3}" height="6" rx="2" fill="${c}"/><path d="M0 ${-h - 4} V0" stroke="${ribbon}" stroke-width="3"/><path d="M0 ${-h - 4} q-8 -8 -9 -2 q2 4 9 2 q8 -8 9 -2 q-2 4 -9 2" fill="${ribbon}"/></g>`;

/** A garland of little flags (lanterns, at night) hung between two points. */
const bunting = (x1, y1, x2, y2, sag, n, colours) => {
  const mx = (x1 + x2) / 2;
  const my = (y1 + y2) / 2 + sag;
  const at = (t) => [(1 - t) ** 2 * x1 + 2 * (1 - t) * t * mx + t * t * x2, (1 - t) ** 2 * y1 + 2 * (1 - t) * t * my + t * t * y2];
  const flags = Array.from({ length: n }, (_, i) => {
    const [fx, fy] = at((i + 0.5) / n);
    const c = colours[i % colours.length];
    return NIGHT
      ? `<circle class="pulse" ${d(i * 0.6)} cx="${fx.toFixed(1)}" cy="${(fy + 6).toFixed(1)}" r="9" fill="url(#glow)"/><circle cx="${fx.toFixed(1)}" cy="${(fy + 6).toFixed(1)}" r="3.6" fill="${lit(mix(full(c), '#fff1c0', 0.55))}"/>`
      : `<g transform="translate(${fx.toFixed(1)} ${fy.toFixed(1)})"><path class="sway" ${d(i * 0.5)} d="M-6 0 H6 L0 13Z" fill="${c}"/></g>`;
  }).join('');
  return `<path d="M${x1} ${y1} Q${mx} ${my} ${x2} ${y2}" stroke="${WOOD2}" stroke-width="1.4" fill="none"/>${flags}`;
};

/** A little sailboat riding the swell. */
const sailboat = (x, y, s, sail = W, hull = POPPY) =>
  `<g transform="translate(${x} ${y}) scale(${s})"><g class="bob"><path d="M-22 0 H22 L14 11 H-14Z" fill="${hull}"/><path d="M0 -2 V-40" stroke="${WOOD2}" stroke-width="2.4"/><path d="M2 -38 L24 -5 H2Z" fill="${sail}"/><path d="M-2 -30 L-17 -5 H-2Z" fill="${SUNNY}"/>${
    NIGHT ? `<circle class="pulse" cx="0" cy="-4" r="10" fill="url(#glow)"/><circle cx="0" cy="-4" r="2.2" fill="${lit('#ffe7a0')}"/>` : ''
  }</g></g>`;

/** A soft warm glow on the horizon (sunrise or sunset light). */
let glowId = 0;
const horizonGlow = (cx, cy, rx, ry, c = PEACH, o = 0.7) => {
  const id = `hg${glowId++}`;
  return `<radialGradient id="${id}"><stop offset="0" stop-color="${c}" stop-opacity="${o}"/><stop offset="0.55" stop-color="${c}" stop-opacity="${(o * 0.55).toFixed(2)}"/><stop offset="1" stop-color="${c}" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${id})"/>`;
};

/* ---------- feast scenes (one per month, in order; Ayyám-i-Há last) ---------- */
const feastScenes = {
  'feast-baha': {
    theme: 'fSpring',
    title: 'Splendour — a great warm sun rising over green spring hills, blossom trees, tulips and birds on the wing',
    body: () => {
      const rays = Array.from({ length: 16 }, (_, i) => `<path d="M0 -76 V-${i % 2 ? 104 : 124}" stroke="${NIGHT ? lit('#efe8cc') : i % 2 ? GOLD : BUTTER2}" transform="rotate(${i * 22.5})"/>`).join('');
      return `
      ${sparks([[40, 60, 0, 1, GOLD], [110, 34, 1.4], [262, 56, 2.2, 1, ROSE2], [256, 150, 0.6, 1, SUNNY]])}
      ${clouds([[120, 0.7, 10], [66, 0.55, 36, 1]])}
      ${horizonGlow(150, 262, 200, 60, NIGHT ? LAV : PEACH2, NIGHT ? 0.25 : 0.45)}
      <circle class="pulse" cx="150" cy="262" r="170" fill="url(#halo)"/>
      <g transform="translate(150 262)"><g class="spin slow" stroke-width="${NIGHT ? 2.5 : 5}" stroke-linecap="round" opacity="${NIGHT ? 0.28 : 0.85}">${rays}<circle r="124" fill="none"/></g></g>
      ${NIGHT ? moonDisc(150, 262, 56) : `<circle cx="150" cy="262" r="60" fill="${BUTTER2}"/><circle cx="150" cy="262" r="47" fill="${LEMON}" opacity="0.9"/>`}
      ${risingSparks([[112, 0, 1.2, GOLD], [150, 2.4, 1.5, W], [190, 4.4, 1.1, BUTTER2]], 220)}
      ${flyer(60, 180, 1, POPPY, 4)}${flyer(200, 150, 0.8, SKYB, 20)}${flyer(120, 206, 0.7, SUNNY, 36)}
      ${hills()}
      ${blossomTree(40, 300, 1.1, [ROSE, ROSE2, W])}${blossomTree(262, 292, 1, [W, ROSE, PEACH])}
      ${meadow(14, 31, [70, 230], [296, 330], [POPPY, SUNNY, ROSE2, W, VIOLET, TANGERINE], 3.6)}
      ${tufts(8, 37, [10, 290], [330, 350])}
      ${[[30, 456, 18, POPPY], [58, 470, 14, SUNNY], [96, 462, 16, ROSE2], [150, 474, 12, TANGERINE], [206, 466, 16, VIOLET], [242, 458, 18, POPPY], [274, 470, 14, SUNNY]].map(([x, y, h, c], i) => tulip(x, y, h, c, i)).join('')}
      ${butterfly(92, 352, SUNNY, TANGERINE, 1)}${butterfly(214, 372, ROSE2, LAV2, 3)}`;
    },
  },

  'feast-jalal': {
    theme: 'fGold',
    title: 'Glory — a high sun with long rays over green hills and a golden wheat field bright with poppies',
    body: () => {
      const rays = Array.from({ length: 12 }, (_, i) => `<path d="M0 -52 V-${i % 2 ? 80 : 104}" transform="rotate(${i * 30})"/>`).join('');
      const wheat = (base, n, s, seed) =>
        Array.from({ length: n }, (_, i) => {
          const x = 8 + i * (300 / n) + (i % 2 ? 4 : -4);
          const h = (70 + ((i * 37 + seed) % 34)) * s;
          const grains = [0, 1, 2, 3]
            .map((k) => {
              const gx = (k % 2 ? 3.4 : -3.4) * s;
              const gy = -h + (6 + k * 7) * s;
              return `<ellipse cx="${gx}" cy="${gy}" rx="${3 * s}" ry="${5.5 * s}" transform="rotate(${k % 2 ? 24 : -24} ${gx} ${gy})" fill="${BUTTER2}"/>`;
            })
            .join('');
          return `<g transform="translate(${x.toFixed(1)} ${base})"><g class="sway" ${d(i * 0.45)}><path d="M0 0 V${-h}" stroke="${GOLD}" stroke-width="${2.4 * s}" stroke-linecap="round"/>${grains}<ellipse cy="${-h - 2}" rx="${2.6 * s}" ry="${5 * s}" fill="${GOLD}"/></g></g>`;
        }).join('');
      return `
      ${sparks([[36, 70, 0, 1, GOLD], [262, 64, 1.4], [40, 200, 2.2, 1, CORAL], [262, 214, 0.6]])}
      <circle class="pulse" cx="150" cy="132" r="124" fill="url(#halo)"/>
      <g transform="translate(150 132)"><g class="spin slow" stroke="${NIGHT ? lit('#efe8cc') : BUTTER2}" stroke-width="${NIGHT ? 2.5 : 5}" stroke-linecap="round"${NIGHT ? ' opacity="0.3"' : ''}>${rays}<circle r="104" fill="none" stroke="none"/></g></g>
      ${NIGHT ? moonDisc(150, 132, 38) : `<circle cx="150" cy="132" r="42" fill="${BUTTER2}"/><circle cx="150" cy="132" r="31" fill="${LEMON}" opacity="0.9"/>`}
      ${clouds([[210, 0.8, 14], [240, 0.55, 40, 1]])}
      ${flyer(40, 196, 0.9, POPPY, 8)}${flyer(180, 216, 0.75, SKYB, 26)}${flyer(110, 176, 0.65, TANGERINE, 40)}
      ${hills()}
      ${roundTree(36, 292, 0.9, LEAF, MOSS, 0)}${roundTree(268, 286, 1, FERN, MOSS, 2)}
      <path d="M0 316 Q150 296 300 318 V480 H0Z" fill="${BUTTER}"/>
      <path d="M0 336 Q150 320 300 340 V480 H0Z" fill="${BUTTER2}" opacity="0.5"/>
      ${wheat(372, 18, 0.62, 5)}
      ${meadow(12, 43, [10, 290], [330, 372], [POPPY, POPPY, VIOLET, W], 4)}
      <path d="M0 400 Q150 384 300 404 V480 H0Z" fill="${BUTTER2}" opacity="0.6"/>
      ${wheat(482, 15, 1, 0)}
      ${meadow(8, 47, [10, 290], [440, 470], [POPPY, BERRY, POPPY, SKYB], 5)}
      ${butterfly(220, 318, SKYB, LAV2, 2)}`;
    },
  },

  'feast-jamal': {
    theme: 'fRose',
    title: 'Beauty — a blossoming tree under a rainbow, petals falling over a garden of flowers and butterflies',
    body: () => {
      const crown = [[150, 186, 42, ROSE], [108, 212, 32, ROSE2], [194, 206, 34, W], [124, 166, 28, W], [178, 160, 30, ROSE2], [88, 244, 24, PEACH], [214, 242, 26, ROSE], [150, 232, 32, ROSE2], [150, 140, 24, ROSE]]
        .map(([x, y, r, c]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`)
        .join('');
      const dots = scatter(16, 7, [80, 220], [140, 260]).map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.6" fill="${W}" opacity="0.9"/>`).join('');
      const petals = scatter(9, 21, [70, 240], [230, 270])
        .map(([x, y, dl], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse class="fall" ${d(dl * 2)} rx="4" ry="2.6" fill="${i % 2 ? ROSE2 : W}"/></g>`)
        .join('');
      return `
      ${sparks([[40, 60, 0, 1, GOLD], [262, 70, 1.4], [36, 300, 2.2, 1, PLUM]])}${NIGHT ? crescent(244, 96, 16) : sun(244, 92, 18, LEMON)}
      ${rainbow(150, 300, 150, 0.55)}
      ${clouds([[90, 0.7, 18], [130, 0.5, 44, 1]])}
      ${flyer(40, 120, 0.8, SKYB, 6)}${flyer(200, 150, 0.7, SUNNY, 30)}
      ${hills()}
      <g class="sway" style="animation-duration:12s">
        <path d="M150 410 C146 350 156 300 150 236" stroke="${WOOD2}" stroke-width="12" stroke-linecap="round" fill="none"/>
        <path d="M150 300 Q126 270 108 236 M152 284 Q178 258 196 226" stroke="${WOOD2}" stroke-width="7" stroke-linecap="round" fill="none"/>
        ${crown}${dots}
      </g>
      ${petals}
      ${meadow(16, 9, [10, 290], [300, 340], [SUNNY, VIOLET, POPPY, W, SKYB, TANGERINE], 3.8)}
      ${bloom(46, 470, 70, LAV2, BUTTER, 1, 11)}${bloom(254, 470, 78, BUTTER2, CORAL, 3, 11)}${bloom(96, 474, 44, W, ROSE2, 2, 9)}${bloom(206, 476, 48, CORAL, LEMON, 4, 9)}
      ${tulip(30, 420, 22, POPPY, 1)}${tulip(270, 424, 20, SUNNY, 2)}
      ${butterfly(232, 290, LAV2, BUTTER2, 1)}${butterfly(62, 310, SUNNY, POPPY, 3)}${butterfly(180, 360, SKYB, W, 5)}`;
    },
  },

  'feast-azamat': {
    theme: 'fSummer',
    night: { keepClouds: true },
    title: 'Grandeur — great snowy mountains above a green summer meadow, a belt of cloud and birds soaring',
    body: () => `
      ${sun(64, 84, 20, LEMON)}${sparks([[250, 50, 0, 1, GOLD], [200, 30, 1.4], [270, 120, 2.2, 1, ROSE2]])}
      ${mountains(330, [[150, 230, 150]], '#b7b2ec')}
      ${mountains(350, [[34, 160, 110], [270, 176, 120]], '#8fbf9a', false)}${fir(20, 300, 34, FERN, false, 1)}${fir(44, 316, 28, LEAF, false, 3)}${fir(262, 296, 34, FERN, false, 2)}${fir(286, 312, 26, LEAF, false, 0)}
      <path d="M0 330 L60 290 L110 316 L170 280 L230 312 L300 286 V360 H0Z" fill="${MOSS}" opacity="0.9"/>
      ${clouds([[262, 1.2, 6], [292, 0.9, 30, 1], [236, 0.7, 18]])}
      ${flyer(50, 210, 1.1, PLUM, 10)}${flyer(200, 236, 0.8, POPPY, 30)}${flyer(130, 254, 0.7, SKYB, 44)}
      <path d="M0 330 Q90 300 170 322 T300 316 V480 H0Z" fill="url(#hillNear)"/>
      ${fir(24, 336, 50, FERN, false, 0)}${fir(50, 344, 38, LEAF, false, 2)}${fir(256, 338, 46, FERN, false, 1)}${fir(282, 346, 34, LEAF, false, 3)}
      ${meadow(18, 51, [70, 230], [322, 360], [POPPY, SUNNY, W, VIOLET, TANGERINE, ROSE2], 3.6)}
      <path d="M0 410 Q120 386 300 414 V480 H0Z" fill="${T.front}" opacity="0.6"/>
      ${meadow(10, 53, [10, 290], [430, 470], [SUNNY, POPPY, W, VIOLET], 5)}
      ${butterfly(100, 384, SUNNY, TANGERINE, 2)}${butterfly(210, 400, ROSE2, LAV2, 4)}`,
  },

  'feast-nur': {
    theme: 'fDusk',
    title: 'Light — a warm lantern glowing on a green hill at summer dusk as fireflies rise among the flowers',
    body: () => {
      const flies = scatter(14, 5, [30, 270], [250, 450])
        .map(([x, y, dl]) => `<circle class="rise" ${d(dl * 1.7)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.8" fill="${lit(BUTTER2)}"/>`)
        .join('');
      return `
      ${sparks([[50, 70, 0, 1, BUTTER2], [250, 90, 1.6], [200, 40, 2.4, 0.8, ROSE2]])}
      ${NIGHT ? crescent(66, 110, 18) : `${horizonGlow(70, 236, 170, 50, SUNNY, 0.5)}${sun(70, 222, 26, SUNNY)}`}
      ${clouds([[150, 0.6, 12], [110, 0.5, 38, 1]])}
      ${flyer(40, 160, 0.8, PLUM, 12)}${flyer(200, 140, 0.65, POPPY, 34)}
      ${hills()}
      <circle class="pulse" cx="188" cy="262" r="110" fill="url(#glow)" opacity="${NIGHT ? 0.9 : 0.5}"/>
      <path d="M118 440 V196" stroke="${WOOD2}" stroke-width="7" stroke-linecap="round"/>
      <path d="M118 202 H188" stroke="${WOOD2}" stroke-width="6" stroke-linecap="round"/>
      <g transform="translate(188 202)"><g class="hang">
        <path d="M0 0 V20" stroke="${INK}" stroke-width="2"/>
        <circle class="pulse" cy="60" r="44" fill="url(#glow)"/>
        <path d="M-22 26 H22 L14 18 H-14Z" fill="${WOOD2}"/>
        <rect x="-20" y="26" width="40" height="58" rx="10" fill="${lit(GOLD)}"/>
        <rect x="-14" y="32" width="28" height="46" rx="7" fill="${lit(LEMON)}"/>
        <ellipse class="pop" cy="58" rx="6" ry="11" fill="${lit(BUTTER2)}"/>
        <rect x="-16" y="84" width="32" height="7" rx="3" fill="${WOOD2}"/>
      </g></g>
      ${meadow(18, 57, [10, 290], [300, 350], [SUNNY, POPPY, ROSE2, W, VIOLET], 3.8)}
      ${berryBush(46, 330, 0.9)}${berryBush(262, 326, 0.8, FERN, TANGERINE)}
      ${flies}
      ${[[40, 452, 18, SUNNY], [80, 466, 14, POPPY], [232, 466, 16, ROSE2], [264, 452, 18, VIOLET]].map(([x, y, h, c], i) => tulip(x, y, h, c, i)).join('')}`;
    },
  },

  'feast-rahmat': {
    theme: 'fSummer',
    night: { stars: [12, 120] },
    title: 'Mercy — a gentle rain from one soft cloud, a bright rainbow, the sun breaking through and seedlings waking',
    body: () => {
      const rain = scatter(18, 11, [70, 236], [170, 190])
        .map(([x, y, dl]) => `<path class="rain" ${d(dl * 0.45)} d="M${x.toFixed(1)} ${y.toFixed(1)} v12" stroke="${NIGHT ? lit('#aebbe6') : B5}" stroke-width="3" stroke-linecap="round"/>`)
        .join('');
      const sprout = (x, y, delay) =>
        `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><path d="M0 0 V-16" stroke="${STEM}" stroke-width="2.6" stroke-linecap="round"/><path d="M0 -14 Q-12 -22 -13 -10 Q-6 -8 0 -14Z" fill="${SAGE2}"/><path d="M0 -14 Q12 -21 12 -9 Q5 -8 0 -14Z" fill="${LEAF}"/></g></g>`;
      return `
      ${sparks([[34, 70, 0, 1, GOLD], [264, 80, 1.4, 1, ROSE2]])}
      ${NIGHT ? '' : sun(246, 104, 22, LEMON)}
      ${rainbow(150, 320, 156, 0.8, 9)}
      <g fill="${NIGHT ? lit('#5f6696') : W}"><g transform="translate(140 140) scale(2.3)">${use('cloud')}</g><g transform="translate(80 168) scale(1.2)">${use('cloud')}</g><g transform="translate(206 170) scale(1.1)">${use('cloud')}</g></g>
      ${rain}
      ${flyer(220, 230, 0.8, POPPY, 16)}
      ${hills()}
      ${meadow(16, 61, [10, 290], [300, 340], [POPPY, SUNNY, W, VIOLET, ROSE2], 3.6)}
      ${ripples(108, 444, 20, 5, 3, 4)}${ripples(204, 456, 18, 4.5, 3, 4)}
      ${sprout(44, 454, 0)}${sprout(150, 440, 2)}${sprout(256, 450, 1)}${sprout(80, 470, 3)}${sprout(226, 474, 4)}
      ${bloom(150, 476, 30, ROSE2, LEMON, 1, 8)}${tulip(20, 380, 18, SUNNY, 1)}${tulip(280, 384, 18, POPPY, 2)}
      ${butterfly(262, 330, SUNNY, TANGERINE, 2)}`;
    },
  },

  'feast-kalimat': {
    theme: 'fSummer',
    title: 'Words — a single drop falling into a still pond among lily pads, flowers on the green banks, birds overhead',
    body: () => {
      const pad = (x, y, s, rot, fl) =>
        `<g transform="translate(${x} ${y}) scale(${s} ${s * 0.45}) rotate(${rot})"><path d="M0 0 L16 -5 A17 17 0 1 0 16 5Z" fill="${SAGE2}"/><path d="M0 0 L16 -5 A17 17 0 1 0 16 5Z" fill="none" stroke="${LEAF}" stroke-width="1.5"/></g>${
          fl ? `<g transform="translate(${x} ${y - 6})"><g class="pop"><ellipse cx="-5" rx="5" ry="7" fill="${ROSE2}"/><ellipse cx="5" rx="5" ry="7" fill="${ROSE2}"/><ellipse cy="-2" rx="4" ry="8" fill="${ROSE}"/><circle cy="2" r="2.6" fill="${BUTTER2}"/></g></g>` : ''
        }`;
      const reed = (x, y, h, delay) =>
        `<g transform="translate(${x} ${y})"><g class="sway" ${d(delay)}><path d="M0 0 V${-h}" stroke="${TEAL2}" stroke-width="3" stroke-linecap="round"/><rect x="-3.5" y="${-h - 4}" width="7" height="18" rx="3.5" fill="${WOOD2}"/></g></g>`;
      return `
      ${sun(222, 90, 24, LEMON)}${sparks([[50, 70, 0, 1, GOLD], [118, 40, 1.4], [40, 190, 2.1, 1, ROSE2]])}
      ${clouds([[130, 0.9, 12], [72, 0.6, 40, 1]])}
      ${flyer(50, 210, 0.9, POPPY, 8)}${flyer(170, 236, 0.7, SUNNY, 30)}${flyer(110, 190, 0.6, SKYB, 46)}
      ${hills()}
      ${roundTree(36, 280, 1, LEAF, MOSS, 0)}${roundTree(266, 276, 0.9, FERN, MOSS, 2)}
      <ellipse cx="150" cy="350" rx="134" ry="46" fill="${B5}"/>
      <ellipse cx="150" cy="344" rx="124" ry="38" fill="${B4}"/>
      <ellipse cx="112" cy="330" rx="40" ry="6" fill="${W}" opacity="0.35"/>
      ${NIGHT ? `<ellipse class="twinkle" cx="214" cy="334" rx="16" ry="2.6" fill="${lit('#efe9cf')}" opacity="0.7"/><ellipse class="twinkle" ${d(1.6)} cx="222" cy="342" rx="9" ry="1.8" fill="${lit('#efe9cf')}" opacity="0.6"/>` : ''}
      ${ripples(150, 342, 34, 10, 3, 4)}
      <g transform="translate(150 238)"><path class="drop" d="M0 0 Q-7 11 0 15 Q7 11 0 0Z" fill="${B6}"/></g>
      ${pad(62, 358, 1.1, 20, true)}${pad(232, 352, 1, -150, true)}${pad(204, 374, 0.8, 60, false)}${pad(96, 378, 0.75, -40, true)}
      ${reed(22, 360, 60, 0)}${reed(36, 370, 46, 2)}${reed(270, 356, 56, 1)}${reed(284, 368, 40, 3)}
      ${meadow(10, 67, [60, 240], [292, 306], [POPPY, SUNNY, W, VIOLET], 3.4)}
      ${meadow(14, 69, [10, 290], [410, 470], [SUNNY, POPPY, ROSE2, W, VIOLET], 4.6)}
      ${butterfly(240, 300, SUNNY, TANGERINE, 1)}${butterfly(70, 410, ROSE2, LAV2, 3)}`;
    },
  },

  'feast-kamal': {
    theme: 'fGold',
    title: 'Perfection — a round tree heavy with fruit inside a slow ring of light, flowers circling its roots, birds and butterflies',
    body: () => {
      const fruit = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const rr = i % 2 ? 30 : 52;
        const c = [POPPY, SUNNY, TANGERINE, ROSE2][i % 4];
        return `<circle class="pop" ${d(i * 0.7)} cx="${(150 + Math.cos(a) * rr).toFixed(1)}" cy="${(236 + Math.sin(a) * rr).toFixed(1)}" r="8" fill="${c}"/>`;
      }).join('');
      const ring = Array.from({ length: 12 }, (_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x = 150 + Math.cos(a) * 112;
        const y = 380 + Math.sin(a) * 22;
        const c = [POPPY, SUNNY, W, VIOLET, TANGERINE, ROSE2][i % 6];
        return flower(x.toFixed(1), y.toFixed(1), 10 + (Math.sin(a) + 1) * 4, c, i * 0.6, 4 + (Math.sin(a) + 1));
      }).join('');
      return `
      ${sun(56, 80, 20, LEMON)}${sparks([[250, 60, 0, 1, GOLD], [270, 150, 1.4], [30, 170, 2.2, 1, ROSE2]])}
      ${clouds([[120, 0.8, 22], [64, 0.6, 44, 1]])}${hills()}
      <circle class="pulse" cx="150" cy="250" r="140" fill="url(#halo)"/>
      <g transform="translate(150 250)"><g class="spin slow"><circle r="118" fill="none" stroke="${lit(GOLD)}" stroke-width="3" stroke-dasharray="2 12" stroke-linecap="round"/></g></g>
      <path d="M150 390 V300" stroke="${WOOD2}" stroke-width="13" stroke-linecap="round"/>
      <path d="M150 340 L126 312 M150 328 L178 300" stroke="${WOOD2}" stroke-width="7" stroke-linecap="round"/>
      <g class="sway" style="animation-duration:11s"><circle cx="150" cy="236" r="80" fill="${LEAF}"/><circle cx="150" cy="232" r="68" fill="${SAGE2}"/><ellipse cx="124" cy="204" rx="26" ry="16" fill="${W}" opacity="0.3"/>${fruit}</g>
      ${perched(208, 186, 0.9, POPPY, true)}
      ${flyer(30, 150, 0.8, SKYB, 10)}${flyer(220, 120, 0.7, TANGERINE, 34)}
      ${ring}
      ${meadow(12, 73, [10, 290], [420, 470], [POPPY, SUNNY, VIOLET, W], 4.6)}
      ${butterfly(52, 300, SUNNY, POPPY, 1)}${butterfly(250, 322, SKYB, LAV2, 3)}`;
    },
  },

  'feast-asma': {
    theme: 'fTwilight',
    night: { stars: 0 },
    title: 'Names — a warm twilight sky filling with many coloured stars over green hills, fireflies among the pines',
    body: () => {
      const hues = [W, BUTTER2, ROSE2, MINT2, W, LAV, PEACH];
      const field = scatter(46, 13, [6, 294], [10, 300]).map(([x, y, dl, r], i) => [x.toFixed(1), y.toFixed(1), dl, 1.6 + r * 2.2, hues[i % hues.length]]);
      const lines = ['M40 90 L78 70 L112 96 L104 140 L66 150', 'M180 60 L214 84 L256 70 L268 116', 'M120 220 L158 200 L196 226 L232 210'];
      const nodes = [[40, 90], [78, 70], [112, 96], [104, 140], [66, 150], [180, 60], [214, 84], [256, 70], [268, 116], [120, 220], [158, 200], [196, 226], [232, 210]];
      return `
      ${NIGHT ? '' : horizonGlow(150, 300, 220, 90, TANGERINE, 0.35)}
      <circle class="pulse" cx="232" cy="300" r="70" fill="url(#halo)" opacity="0.5"/>
      ${stars(field)}
      ${lines.map((p, i) => `<path class="draw" ${d(-i * 1.6)} pathLength="100" d="${p}" fill="none" stroke="${lit(LEMON)}" stroke-width="2.2" stroke-linecap="round" stroke-dasharray="100" opacity="${NIGHT ? 0.6 : 0.85}"/>`).join('')}
      ${sparks(nodes.map(([x, y], i) => [x, y, i * 0.37, 1.1, [BUTTER2, W, ROSE2, MINT2][i % 4]]))}
      <path class="shoot" d="M260 30 L150 80" fill="none" stroke="${lit(W)}" stroke-width="3" stroke-linecap="round"/>
      ${hills()}
      ${fir(36, 330, 64, FERN, false, 0)}${fir(64, 338, 46, LEAF, false, 2)}${fir(244, 334, 56, FERN, false, 1)}${fir(272, 340, 42, LEAF, false, 3)}
      ${cottage(150, 330, 0.9, '#fff3e2', TANGERINE)}
      ${meadow(14, 79, [80, 220], [340, 380], [SUNNY, ROSE2, W, VIOLET], 3.6)}
      ${scatter(10, 17, [30, 270], [280, 450]).map(([x, y, dl]) => `<circle class="twinkle" ${d(dl)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="${lit(BUTTER2)}"/>`).join('')}`;
    },
  },

  'feast-izzat': {
    theme: 'fAutumn',
    title: 'Might — a great old tree in autumn gold rooted on a boulder, birds circling, berries and flowers below',
    body: () => `
      ${sun(232, 80, 22, LEMON)}${sparks([[46, 70, 0, 1, GOLD], [120, 40, 1.4], [270, 190, 2.2, 1, CORAL]])}
      ${clouds([[120, 0.8, 16], [64, 0.6, 44, 1]])}${hills()}
      <ellipse cx="150" cy="380" rx="110" ry="14" fill="${INK}" opacity="0.12"/>
      <path d="M48 380 Q56 290 150 276 Q246 282 254 380Z" fill="#d7cfc4"/>
      <path d="M150 276 Q246 282 254 380 H172 Q200 330 150 276Z" fill="#bfb3a6"/>
      <ellipse cx="104" cy="310" rx="28" ry="12" fill="${W}" opacity="0.35"/>
      <g stroke="${WOOD2}" stroke-linecap="round" fill="none">
        <path d="M140 280 Q110 290 92 322" stroke-width="6"/><path d="M160 280 Q194 292 210 330" stroke-width="6"/>
        <path d="M150 284 V184" stroke-width="18"/><path d="M150 232 Q118 206 100 176" stroke-width="9"/><path d="M152 220 Q184 196 204 166" stroke-width="9"/>
      </g>
      <g class="sway" style="animation-duration:12s">
        <circle cx="150" cy="140" r="60" fill="${LEAF}"/><circle cx="96" cy="170" r="40" fill="${TANGERINE}"/><circle cx="206" cy="166" r="42" fill="${GOLD}"/>
        <circle cx="140" cy="130" r="46" fill="${MOSS}"/><circle cx="96" cy="162" r="28" fill="${SUNNY}"/><circle cx="210" cy="158" r="30" fill="${BUTTER2}"/>
        <circle cx="176" cy="112" r="22" fill="${POPPY}" opacity="0.85"/>
        <ellipse cx="124" cy="106" rx="22" ry="12" fill="${W}" opacity="0.3"/>
      </g>
      ${perched(116, 176, 0.9, POPPY)}${perched(196, 172, 0.8, SKYB, true)}
      ${flyer(20, 210, 0.9, POPPY, 6)}${flyer(160, 70, 0.8, PLUM, 22)}${flyer(240, 230, 0.7, SUNNY, 40)}
      ${berryBush(40, 330, 1)}${berryBush(266, 336, 0.9, FERN, TANGERINE)}
      ${meadow(14, 83, [10, 290], [390, 470], [SUNNY, POPPY, TANGERINE, W, VIOLET], 4.6)}
      ${scatter(7, 85, [70, 240], [200, 230]).map(([x, y, dl], i) => `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)})"><ellipse class="fall" ${d(dl * 2)} rx="4" ry="2.4" fill="${[TANGERINE, GOLD, POPPY][i % 3]}"/></g>`).join('')}`,
  },

  'feast-mashiyyat': {
    theme: 'fSummer',
    title: 'Will — a windmill turning and a bright kite climbing as the breeze sweeps green hills under a rainbow',
    body: () => {
      const sails = [0, 90, 180, 270]
        .map((a) => `<g transform="rotate(${a})"><path d="M-3 -8 L-12 -86 H12 L3 -8Z" fill="${W}"/><path d="M-9 -30 H9 M-10 -50 H10 M-11 -70 H11" stroke="${B3}" stroke-width="2"/></g>`)
        .join('');
      const grass = Array.from({ length: 14 }, (_, i) => `<g transform="translate(${10 + i * 21} 480)"><g class="sway" ${d(i * 0.3)}><path d="M0 0 Q-4 -18 2 -30" stroke="${LEAF}" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M5 0 Q8 -14 4 -22" stroke="${SAGE2}" stroke-width="3" stroke-linecap="round" fill="none"/></g></g>`).join('');
      return `
      ${sparks([[40, 50, 0, 1, GOLD], [250, 40, 1.4, 1, ROSE2]])}${NIGHT ? crescent(244, 96, 15) : ''}
      ${rainbow(210, 290, 120, 0.6, 7)}
      ${clouds([[100, 0.9, 8], [60, 0.6, 30, 1], [180, 0.7, 20]])}
      <g fill="none" stroke="${W}" stroke-width="3" stroke-linecap="round" opacity="${NIGHT ? 0.5 : 0.9}">
        <path class="draw" pathLength="100" d="M10 140 Q70 120 120 140 T210 134 q22 -4 16 -20 q-8 -10 -18 0"/>
        <path class="draw" ${d(-2.4)} pathLength="100" d="M40 230 Q100 214 150 232 T260 226"/>
      </g>
      <g transform="translate(66 170)"><g class="float">
        <g class="sway" ${d(1)}><path d="M0 -30 L20 0 L0 34 L-20 0Z" fill="${POPPY}"/><path d="M0 -30 L20 0 L0 0Z" fill="${SUNNY}"/><path d="M0 0 L-20 0 L0 34Z" fill="${SKYB}"/><path d="M0 -30 L0 34 M-20 0 H20" stroke="${W}" stroke-width="2"/>
        <path d="M0 34 Q-8 54 4 70 Q14 86 2 104" stroke="${INK}" stroke-width="1.4" fill="none"/>
        <path d="M-6 54 l6 -4 l0 8z M4 82 l6 -4 l0 8z" fill="${TEAL}"/><path d="M-2 66 l6 -4 l0 8z" fill="${SUNNY}"/></g>
      </g></g>
      <path d="M66 204 Q90 320 120 412" stroke="${INK}" stroke-width="1" fill="none" opacity="0.5"/>
      ${flyer(140, 150, 0.8, POPPY, 12)}${flyer(30, 250, 0.7, SUNNY, 36)}
      ${hills()}
      <path d="M176 414 L186 290 H214 L224 414Z" fill="${W}"/>
      <path d="M186 290 Q200 262 214 290Z" fill="${POPPY}"/>
      <rect x="192" y="380" width="16" height="34" rx="8" fill="${WOOD2}"/>
      ${NIGHT ? `<circle class="pulse" cx="200" cy="330" r="22" fill="url(#glow)"/><circle cx="200" cy="330" r="7" fill="${lit(BUTTER2)}"/>` : `<circle cx="200" cy="330" r="7" fill="${BUTTER}"/>`}
      <g transform="translate(200 288)"><g class="spin" style="animation-duration:9s">${sails}<circle r="7" fill="${INK}"/></g></g>
      ${meadow(18, 89, [10, 170], [300, 360], [POPPY, SUNNY, W, VIOLET, TANGERINE], 4)}
      ${meadow(6, 91, [236, 290], [300, 350], [SUNNY, POPPY, ROSE2], 4)}
      ${butterfly(120, 330, SUNNY, POPPY, 2)}
      ${grass}`;
    },
  },

  'feast-ilm': {
    theme: 'fSummer',
    night: { stars: [10, 110] },
    title: 'Knowledge — beneath sunlit waves, light reaching into a bright reef of fish, kelp, coral and starfish',
    body: () => {
      const fish = (x, y, s, c, delay, flip = false, fin = W) =>
        `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})"><g class="pan" ${d(delay)}><ellipse rx="18" ry="11" fill="${c}"/><path d="M15 0 L30 -10 V10Z" fill="${c}"/><path d="M-4 -10 Q4 -18 10 -9" fill="${c}"/><path d="M-2 -10 V10 M5 -9 V9" stroke="${fin}" stroke-width="2.4" opacity="0.7"/><circle cx="-9" cy="-2" r="2.4" fill="${INK}"/></g></g>`;
      const kelp = (x, h, c, delay) =>
        `<g transform="translate(${x} 470)"><g class="sway" ${d(delay)}><path d="M0 0 Q-12 ${-h * 0.25} 0 ${-h * 0.5} T0 ${-h}" stroke="${c}" stroke-width="7" stroke-linecap="round" fill="none"/></g></g>`;
      const bubbles = scatter(9, 29, [40, 260], [400, 450])
        .map(([x, y, dl, r]) => `<circle class="rise" ${d(dl * 1.6)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(3 + r * 4).toFixed(1)}" fill="none" stroke="${W}" stroke-width="2"/>`)
        .join('');
      const star = (x, y, s, c) => `<path transform="translate(${x} ${y}) scale(${s})" d="M0 -9 L2.6 -3 L9 -2.6 L4 1.6 L5.6 8 L0 4.6 L-5.6 8 L-4 1.6 L-9 -2.6 L-2.6 -3Z" fill="${c}"/>`;
      return `
      <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${NIGHT ? lit('#2c4a6a') : '#aaf0e4'}"/><stop offset="0.5" stop-color="${NIGHT ? lit('#1f3658') : '#6fd2d8'}"/><stop offset="1" stop-color="${NIGHT ? lit('#152645') : '#3fa8c8'}"/></linearGradient>
      ${sun(226, 54, 20, LEMON)}${clouds([[70, 0.6, 20, 1]])}
      ${flyer(60, 90, 0.7, W, 10)}
      <rect y="120" width="300" height="360" fill="url(#sea)"/>
      ${waveBand(124, 6, NIGHT ? lit('#2c4a6a') : '#aaf0e4', 22, 0, 60)}
      <g class="beam" fill="${W}"><path d="M70 126 L110 126 L60 470 L0 470Z" opacity="0.35"/><path d="M170 126 L196 126 L230 470 L170 470Z" opacity="0.3"/></g>
      <path d="M0 444 Q80 424 160 442 T300 436 V480 H0Z" fill="${BUTTER}"/>
      ${kelp(30, 190, LEAF, 0)}${kelp(52, 140, MOSS, 2)}${kelp(258, 170, LEAF, 1)}${kelp(280, 120, FERN, 3)}${kelp(110, 90, GRASS, 4)}
      <g transform="translate(186 452)"><path d="M0 0 V-34 M0 -16 L-12 -30 M0 -22 L12 -38 M-12 -30 V-40 M12 -38 L18 -46" stroke="${POPPY}" stroke-width="6" stroke-linecap="round" fill="none"/></g>
      <g transform="translate(150 456)"><path d="M0 0 V-24 M0 -12 L-9 -22 M0 -16 L9 -28" stroke="${TANGERINE}" stroke-width="5" stroke-linecap="round" fill="none"/></g>
      <path d="M110 454 a10 10 0 0 1 20 0Z" fill="${PEACH2}"/><path d="M226 460 a7 7 0 0 1 14 0Z" fill="${LAV2}"/>
      ${star(80, 456, 1, POPPY)}${star(244, 450, 0.8, SUNNY)}
      ${fish(110, 220, 1.2, POPPY, 0, false, SUNNY)}${fish(196, 290, 1, SUNNY, 3, true, TANGERINE)}${fish(96, 330, 0.8, VIOLET, 5)}${fish(214, 180, 0.75, ROSE2, 1.5, true)}${fish(160, 250, 0.6, SKYB, 4, false, W)}${fish(250, 340, 0.6, TANGERINE, 2, true, W)}
      ${bubbles}`;
    },
  },

  'feast-qudrat': {
    theme: 'fSpring',
    title: 'Power — a rolling swell surging toward a sunny shore, a bright sailboat riding it, gulls wheeling',
    body: () => {
      const spray = scatter(10, 41, [20, 280], [250, 310])
        .map(([x, y, dl, r]) => `<circle class="pop" ${d(dl * 1.5)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(2 + r * 3).toFixed(1)}" fill="${W}"/>`)
        .join('');
      return `
      ${sun(218, 112, 30, LEMON)}${sparks([[40, 60, 0, 1, GOLD], [120, 36, 1.4], [272, 180, 2.2, 1, CORAL]])}
      ${clouds([[150, 0.9, 10], [80, 0.6, 38, 1]])}
      ${flyer(40, 170, 1, W, 8)}${flyer(160, 150, 0.8, W, 24)}${flyer(90, 196, 0.7, SKYB, 40)}
      <rect y="206" width="300" height="280" fill="${B4}"/>
      ${NIGHT ? [[218, 222, 22], [212, 236, 16], [224, 260, 26], [214, 278, 14]].map(([x, y, w], i) => `<ellipse class="twinkle" ${d(i * 0.9)} cx="${x}" cy="${y}" rx="${w}" ry="1.8" fill="${lit('#efe9cf')}" opacity="0.65"/>`).join('') : ''}
      ${waveBand(212, 4, B3, 30, 0, 40)}
      ${sailboat(96, 240, 1, W, POPPY)}
      ${waveBand(252, 12, TEAL, 18, 2, 80, true)}
      ${waveBand(304, 22, TEAL2, 12, 5, 120, true)}
      ${spray}
      ${waveBand(370, 16, MINT2, 9, 1, 120, true)}
      <path d="M0 412 Q150 392 300 416 V480 H0Z" fill="${BUTTER}"/>
      ${tufts(10, 95, [10, 290], [420, 440], GRASS)}
      ${[[60, 452, PEACH2], [150, 466, ROSE2], [236, 448, SUNNY]].map(([x, y, c]) => `<path d="M${x - 7} ${y} a7 7 0 0 1 14 0Z" fill="${c}"/>`).join('')}
      ${meadow(6, 97, [10, 290], [440, 470], [POPPY, SUNNY, W], 4)}`;
    },
  },

  'feast-qawl': {
    theme: 'fRose',
    title: 'Speech — three bright songbirds on a blossoming branch, their song floating up over green hills and berries',
    body: () => {
      const songbird = (x, y, c, belly, delay, open = false, flip = false) =>
        `<g transform="translate(${x} ${y}) scale(${flip ? -1.25 : 1.25} 1.25)"><g class="bob" ${d(delay)}>
          <path d="M10 6 L26 14 L14 14Z" fill="${c}"/>
          <ellipse rx="17" ry="14" fill="${c}"/><ellipse cx="-3" cy="5" rx="10" ry="7" fill="${belly}"/>
          <path d="M2 -2 Q12 -2 14 8 Q4 8 2 -2Z" fill="${W}" opacity="0.5"/>
          <circle cx="-8" cy="-5" r="2.4" fill="${INK}"/>
          ${open ? `<path d="M-15 -4 L-25 -8 L-16 -1Z M-15 -1 L-24 3 L-15 1Z" fill="${GOLD}"/>` : `<path d="M-15 -4 L-24 -2 L-15 1Z" fill="${GOLD}"/>`}
          <path d="M-4 14 V20 M4 14 V20" stroke="${WOOD2}" stroke-width="2" stroke-linecap="round"/>
        </g></g>`;
      return `
      ${sun(56, 84, 20, LEMON)}${sparks([[250, 56, 0, 1, GOLD], [270, 150, 1.4], [30, 190, 2.2, 1, PLUM]])}
      ${clouds([[130, 0.9, 14], [70, 0.6, 40, 1]])}
      ${flyer(200, 120, 0.8, SKYB, 14)}${hills()}
      <path d="M312 236 Q230 230 160 262 Q96 290 -10 280" stroke="${WOOD2}" stroke-width="9" stroke-linecap="round" fill="none"/>
      <path d="M230 236 Q244 210 262 200 M90 286 Q74 304 60 316" stroke="${WOOD2}" stroke-width="5" stroke-linecap="round" fill="none"/>
      ${[[262, 200, ROSE2], [248, 214, W], [60, 316, ROSE2], [74, 306, W], [196, 248, ROSE], [120, 280, ROSE], [282, 226, ROSE2], [36, 290, W], [140, 268, ROSE2]].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="7" fill="${c}"/><circle cx="${x}" cy="${y}" r="2.4" fill="${BUTTER2}"/>`).join('')}
      ${[[214, 236, -30], [140, 270, 20], [40, 284, -20], [282, 236, 30], [100, 282, 30], [176, 254, -20]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="9" ry="4.5" transform="rotate(${r} ${x} ${y})" fill="${LEAF}"/>`).join('')}
      ${[[226, 246], [108, 290], [20, 288]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3" fill="${BERRY}"/><circle cx="${x + 5}" cy="${y + 3}" r="3" fill="${BERRY}"/><circle cx="${x - 2}" cy="${y + 6}" r="3" fill="${BERRY}"/>`).join('')}
      ${songbird(84, 262, SKYB, B2, 0.4)}
      ${songbird(160, 238, POPPY, PEACH, 1.8, true)}
      ${songbird(232, 214, SUNNY, LEMON, 3, false, true)}
      <g fill="none" stroke="${W}" stroke-width="3" stroke-linecap="round"><path class="pop" d="M118 214 a18 18 0 0 1 -6 -24"/><path class="pop" ${d(1)} d="M108 222 a30 30 0 0 1 -10 -38"/></g>
      ${note(126, 200, 0, PLUM, 1.1)}${note(110, 196, 2.3, TEAL, 1.3)}${note(140, 190, 4.4, CORAL, 1)}
      ${meadow(16, 101, [10, 290], [320, 360], [POPPY, SUNNY, VIOLET, W, TANGERINE], 3.8)}
      ${flower(40, 454, 14, BUTTER2, 1, 5, CORAL)}${flower(258, 450, 12, LAV2, 3)}${tulip(150, 460, 16, POPPY, 2)}
      ${butterfly(196, 330, SUNNY, TANGERINE, 1)}`;
    },
  },

  'feast-masail': {
    theme: 'fWinter',
    title: 'Questions — a winding path through soft morning mist and snowy evergreens to a warm-lit cottage, red birds on the berries',
    body: () => {
      const mist = (y, w, o, delay) =>
        `<g class="waft" ${d(delay)}><ellipse cx="150" cy="${y}" rx="${w}" ry="12" fill="${W}" opacity="${o}"/><ellipse cx="60" cy="${y + 6}" rx="${w * 0.5}" ry="9" fill="${W}" opacity="${o}"/><ellipse cx="250" cy="${y - 4}" rx="${w * 0.45}" ry="9" fill="${W}" opacity="${o}"/></g>`;
      return `
      ${NIGHT ? `<circle class="pulse" cx="214" cy="98" r="70" fill="url(#halo)"/>${moonDisc(214, 98, 26)}` : `${horizonGlow(214, 190, 190, 70, SUNNY, 0.45)}${sun(214, 150, 26, LEMON)}`}
      ${sparks([[40, 50, 0, 1, GOLD], [90, 90, 1.2], [150, 40, 2.4, 1, ROSE2], [262, 60, 0.6]])}
      ${flyer(40, 150, 0.8, POPPY, 8)}${flyer(130, 120, 0.65, SKYB, 30)}
      <path d="M0 250 Q80 220 160 246 T300 236 V480 H0Z" fill="#e4f0f6"/>
      ${fir(200, 250, 40, FERN, true, 0)}${fir(224, 244, 32, LEAF, true, 2)}${fir(250, 250, 36, FERN, true, 1)}
      ${cottage(150, 262, 0.8, '#fff3e2', POPPY)}
      ${mist(262, 150, 0.45, 0)}
      <path d="M0 300 Q100 270 190 296 T300 290 V480 H0Z" fill="#f2f8fb"/>
      ${fir(36, 304, 56, FERN, true, 1)}${fir(64, 300, 42, LEAF, true, 3)}${fir(272, 298, 50, FERN, true, 2)}
      ${berryBush(108, 312, 0.8)}${perched(100, 280, 0.8, BERRY)}${berryBush(232, 318, 0.7)}${perched(238, 290, 0.7, BERRY, true)}
      <path d="M0 364 Q120 334 220 360 T300 356 V480 H0Z" fill="#e3eef6"/>
      <path class="march" d="M150 480 Q120 440 160 410 Q204 380 170 350 Q140 326 176 300 Q200 284 166 268" fill="none" stroke="${lit(GOLD)}" stroke-width="5" stroke-linecap="round" stroke-dasharray="2 12"${NIGHT ? ' opacity="0.75"' : ''}/>
      ${mist(370, 170, 0.4, 9)}
      ${fir(30, 440, 64, FERN, true, 0)}${fir(270, 446, 58, FERN, true, 2)}
      ${berryBush(80, 452, 1)}${berryBush(220, 456, 0.9)}
      ${scatter(9, 53, [30, 270], [270, 440]).map(([x, y, dl]) => `<circle class="twinkle" ${d(dl)} cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.2" fill="${lit(NIGHT ? BUTTER2 : W)}"/>`).join('')}`;
    },
  },

  'feast-sharaf': {
    theme: 'fDusk',
    night: { stars: [24, 250] },
    title: 'Honour — a lighthouse on the rocks sweeping its gentle beam across a warm evening sea, a little boat coming home',
    body: () => {
      const hw = (y) => 9 + ((y - 210) / 150) * 9;
      const band = (y0, y1) => `<path d="M${196 - hw(y0)} ${y0} H${196 + hw(y0)} L${196 + hw(y1)} ${y1} H${196 - hw(y1)}Z" fill="${POPPY}"/>`;
      return `
      ${NIGHT ? `<path d="M60 60 a22 22 0 1 0 18 34 a18 18 0 0 1 -18 -34Z" fill="${lit(BUTTER2)}"/>` : `${horizonGlow(70, 330, 200, 60, SUNNY, 0.55)}${sun(70, 316, 30, SUNNY)}`}
      ${clouds([[120, 0.8, 10], [80, 0.6, 36, 1]])}
      ${flyer(40, 236, 0.9, W, 10)}${flyer(110, 262, 0.7, W, 30)}${flyer(260, 250, 0.6, W, 46)}
      <g class="sweep" style="transform-origin:196px 201px"><path d="M196 201 L-10 150 L-10 252Z" fill="${lit(LEMON)}" opacity="${NIGHT ? 0.3 : 0.35}"/></g>
      <circle class="pulse" cx="196" cy="201" r="48" fill="url(#glow)"/>
      <rect y="330" width="300" height="150" fill="${NIGHT ? '#8f9fe2' : '#6fb8d6'}"/>
      ${waveBand(334, 4, NIGHT ? '#a7b4ec' : '#ffd9a8', 26, 0, 40)}
      ${waveBand(380, 8, NIGHT ? '#7d8dd8' : '#5aa6c8', 16, 3, 60, true)}
      <path d="M136 372 Q150 336 190 342 Q240 330 270 352 Q300 360 310 380 V420 H130Z" fill="#a89a8c"/>
      <path d="M150 352 Q170 340 196 344 Q230 336 262 352" stroke="${GRASS}" stroke-width="6" stroke-linecap="round" fill="none"/>
      ${meadow(6, 103, [160, 280], [344, 356], [POPPY, SUNNY, W], 3)}
      <path d="M180 360 L186 210 H206 L212 360Z" fill="${W}"/>
      ${band(238, 262)}${band(292, 316)}
      <rect x="182" y="190" width="28" height="22" rx="3" fill="${lit(LEMON)}"/>${NIGHT ? `<rect x="192" y="270" width="8" height="13" rx="4" fill="${lit(BUTTER2)}"/>` : ''}
      <path d="M178 192 L196 170 L214 192Z" fill="${POPPY}"/>
      <rect x="178" y="210" width="36" height="5" rx="2" fill="${INK}" opacity="0.6"/>
      <rect x="191" y="330" width="10" height="20" rx="5" fill="${WOOD2}"/>
      ${waveBand(430, 10, NIGHT ? '#6f80cf' : '#4f98bf', 11, 1, 120, true)}
      ${sailboat(70, 420, 1, W, TANGERINE)}`;
    },
  },

  'feast-sultan': {
    theme: 'fWinter',
    night: { keepClouds: true },
    title: 'Sovereignty — one quiet summit catching the golden sunrise above a rosy sea of clouds, evergreens and birds below',
    body: () => `
      ${stars([[30, 40, 0, 1.6], [90, 70, 1.4, 1.4], [260, 40, 2.4, 1.8]])}
      ${NIGHT ? '' : horizonGlow(150, 140, 180, 110, SUNNY, 0.45)}
      <circle class="pulse" cx="150" cy="118" r="120" fill="url(#halo)"/>
      <g transform="translate(150 96) scale(2.4)" fill="${lit(GOLD)}">${use('spark', `class="twinkle" style="animation-duration:6s"`)}</g>
      ${mountains(420, [[150, 290, 150]], '#c7b8ee')}
      <path d="M150 130 L0 420 H114 Q110 300 150 130Z" fill="${NIGHT ? PLUM : PEACH2}" opacity="0.35"/>
      ${mountains(420, [[30, 170, 100], [276, 150, 90]], '#86bb8e', false)}${fir(24, 300, 30, FERN, true, 0)}${fir(46, 318, 26, LEAF, true, 2)}${fir(258, 316, 28, FERN, true, 1)}${fir(282, 330, 24, LEAF, true, 3)}
      ${flyer(40, 220, 1, SUNNY, 10)}${flyer(200, 250, 0.8, POPPY, 30)}${flyer(110, 270, 0.7, SKYB, 46)}
      ${clouds([[312, 1.3, 4], [340, 1, 24, 1], [290, 0.8, 14], [356, 1.2, 40]])}
      <path d="M0 360 Q20 340 44 352 Q66 330 96 348 Q126 332 150 350 Q176 330 206 348 Q236 332 258 350 Q282 336 300 352 V480 H0Z" fill="${NIGHT ? lit('#6a70a2') : '#fff4ee'}" opacity="0.95"/>
      <path d="M0 362 Q60 346 120 360 T240 356 T300 360" stroke="${NIGHT ? lit('#7c82b4') : '#ffd2c4'}" stroke-width="6" fill="none" opacity="0.8"/>
      <path d="M0 420 Q60 404 120 418 T240 414 T300 418 V480 H0Z" fill="${SNOW}"/>
      ${fir(30, 440, 60, FERN, true, 0)}${fir(60, 446, 44, LEAF, true, 2)}${fir(244, 442, 54, FERN, true, 1)}${fir(272, 448, 40, LEAF, true, 3)}
      ${berryBush(150, 460, 0.9)}${perched(146, 432, 0.8, BERRY)}`,
  },

  'feast-mulk': {
    theme: 'fSpring',
    title: 'Dominion — a bright patchwork of green and golden fields, a winding river and a cottage, under a rainbow',
    body: () => {
      const bands = [
        [262, '#cdeeb4'], [290, BUTTER], [318, MOSS], ['346', '#e8f3b8'], [378, GRASS], [414, BUTTER2], [448, LEAF],
      ]
        .map(([y, c], i) => `<path d="M0 ${y} Q150 ${+y - 16 + (i % 2) * 10} 300 ${+y + (i % 2 ? -6 : 6)} V480 H0Z" fill="${c}"/>`)
        .join('');
      const rows = [300, 330, 360, 392, 428, 460]
        .map((y, i) => `<path d="M0 ${y + 6} Q150 ${y - 8} 300 ${y + 4}" stroke="${W}" stroke-width="1.6" opacity="0.4" fill="none" stroke-dasharray="${6 + i * 2} ${10 + i * 2}"/>`)
        .join('');
      return `
      <circle class="pulse" cx="150" cy="250" r="110" fill="url(#halo)"/>
      ${NIGHT ? moonDisc(150, 252, 24) : `<circle cx="150" cy="252" r="26" fill="${BUTTER2}"/>`}
      ${rainbow(150, 262, 130, 0.6, 7)}
      ${sparks([[40, 80, 0, 1, GOLD], [262, 70, 1.4], [200, 150, 2.2, 1, ROSE2]])}
      ${clouds([[120, 0.9, 12], [70, 0.6, 38, 1], [170, 0.7, 24]])}
      ${flyer(30, 200, 1, POPPY, 8)}${flyer(180, 190, 0.8, SKYB, 28)}${flyer(100, 170, 0.7, SUNNY, 42)}
      ${bands}${rows}
      <path d="M144 262 Q170 290 140 312 Q100 340 150 372 Q210 410 160 444 Q130 466 150 490 H230 Q200 462 230 440 Q270 400 196 370 Q150 344 172 316 Q190 290 152 262Z" fill="${SKYB}"/>
      <path class="march" d="M148 270 Q170 292 146 312 Q112 340 160 372 Q214 408 178 444 Q160 466 186 490" fill="none" stroke="${W}" stroke-width="2.4" stroke-linecap="round" stroke-dasharray="8 20"/>
      ${cottage(96, 334, 0.8, '#fff3e2', POPPY)}
      ${roundTree(40, 326, 0.8, LEAF, MOSS, 0)}${roundTree(70, 330, 0.6, FERN, MOSS, 2)}${roundTree(254, 340, 0.9, LEAF, MOSS, 1)}${blossomTree(30, 440, 1.2, [ROSE, W, ROSE2], 3)}${roundTree(274, 456, 1.1, FERN, MOSS, 4)}
      ${meadow(10, 107, [190, 290], [360, 400], [POPPY, SUNNY, W, VIOLET], 3.6)}
      ${meadow(8, 109, [10, 120], [380, 420], [SUNNY, POPPY, ROSE2], 3.6)}
      ${butterfly(220, 330, SUNNY, POPPY, 2)}`;
    },
  },

  'feast-ala': {
    theme: 'fWinter',
    night: { stars: 0 },
    title: 'Loftiness — snowy peaks blushing at sunrise over a quiet lake, a fading crescent, evergreens and red birds on the berries',
    body: () => `
      ${NIGHT ? stars(scatter(30, 71, [6, 294], [10, 220]).map(([x, y, dl, r]) => [x.toFixed(1), y.toFixed(1), dl, 1 + r * 1.4])) : ''}
      ${horizonGlow(150, 320, 230, 80, NIGHT ? PEACH : SUNNY, NIGHT ? 0.35 : 0.55)}
      ${horizonGlow(150, 330, 150, 40, NIGHT ? BUTTER : PEACH2, 0.55)}
      ${NIGHT ? '' : `<circle class="pulse" cx="150" cy="320" r="90" fill="url(#halo)"/><circle cx="150" cy="330" r="30" fill="${LEMON}"/>`}
      <circle class="pulse" cx="84" cy="100" r="64" fill="url(#halo)" opacity="${NIGHT ? 1 : 0.5}"/>
      <path d="M84 70 a32 32 0 1 0 26 50 a26 26 0 0 1 -26 -50Z" fill="${lit(BUTTER2)}" opacity="${NIGHT ? 1 : 0.45}"/>
      ${NIGHT ? '' : horizonGlow(150, 236, 200, 90, SUNNY, 0.5)}${flyer(40, 230, 0.9, POPPY, 6)}${flyer(190, 214, 0.75, SUNNY, 30)}${flyer(120, 256, 0.65, SKYB, 44)}
      ${mountains(334, [[150, 210, 120], [46, 150, 100], [260, 170, 100]], '#c9b6ea')}
      <path d="M150 124 L270 334 H190 Q170 230 150 124Z" fill="${NIGHT ? PLUM : PEACH2}" opacity="0.3"/>
      ${mountains(334, [[100, 96, 80], [212, 110, 90]], '#8cbf92', false)}${[[70, 300, 26], [92, 312, 22], [118, 322, 20], [190, 318, 22], [214, 304, 26], [238, 314, 22]].map(([x, y, h], i) => fir(x, y, h, i % 2 ? LEAF : FERN, true, i)).join('')}
      <clipPath id="lake"><rect y="334" width="300" height="90"/></clipPath>
      <rect y="334" width="300" height="90" fill="${NIGHT ? '#a9b4ec' : '#c6e2f4'}"/>${horizonGlow(150, 340, 160, 30, NIGHT ? LAV : PEACH2, 0.6)}
      <g clip-path="url(#lake)" opacity="0.3"><g transform="translate(0 668) scale(1 -1)">${mountains(334, [[150, 210, 120], [46, 150, 100], [260, 170, 100]], '#c9b6ea', false)}</g></g>
      ${[[150, 352, 30, 0], [140, 366, 20, 1.2], [160, 380, 14, 2.4]].map(([x, y, w, dl]) => `<ellipse class="twinkle" ${d(dl)} cx="${x}" cy="${y}" rx="${w}" ry="2" fill="${NIGHT ? W : SUNNY}"/>`).join('')}
      <path d="M0 420 Q90 400 170 416 T300 410 V480 H0Z" fill="url(#hillNear)"/>
      <path d="M0 452 Q120 436 300 456 V480 H0Z" fill="${T.front}" opacity="0.6"/>
      ${fir(30, 430, 62, FERN, true, 0)}${fir(56, 436, 44, LEAF, true, 2)}${fir(250, 432, 54, FERN, true, 1)}${fir(276, 440, 40, LEAF, true, 3)}
      ${berryBush(110, 450, 0.8)}${perched(112, 424, 0.75, BERRY)}${berryBush(196, 454, 0.7)}${perched(200, 430, 0.7, POPPY, true)}`,
  },

  'feast-ayyamiha': {
    theme: 'fRose',
    title: 'Ayyám-i-Há — days of giving and welcome: a cottage garden hung with bright garlands, presents on the grass, a rainbow and birds',
    body: () => `
      ${sun(236, 84, 22, LEMON)}${sparks([[40, 60, 0, 1, GOLD], [120, 36, 1.4, 1, ROSE2], [270, 160, 2.2, 1, SKYB], [30, 170, 3, 1, SUNNY]])}
      ${rainbow(150, 300, 160, 0.7, 8)}
      ${clouds([[110, 0.8, 12], [60, 0.6, 38, 1]])}
      ${flyer(40, 150, 0.9, POPPY, 6)}${flyer(160, 130, 0.75, SKYB, 26)}${flyer(100, 176, 0.7, SUNNY, 44)}
      ${hills()}
      ${blossomTree(40, 312, 1.4, [ROSE, W, ROSE2], 0)}${blossomTree(262, 312, 1.4, [W, PEACH, ROSE], 2)}
      ${bunting(46, 240, 256, 238, 38, 11, [POPPY, SUNNY, SKYB, GRASS, VIOLET, TANGERINE])}
      ${cottage(150, 318, 1.1, '#fff3e2', TANGERINE)}
      ${gift(110, 330, 18, 14, POPPY, SUNNY)}${gift(192, 332, 16, 12, SKYB, W)}${gift(206, 334, 12, 10, SUNNY, POPPY)}
      ${meadow(18, 113, [10, 290], [318, 356], [POPPY, SUNNY, W, VIOLET, TANGERINE, ROSE2], 3.8)}
      ${[[30, 456, 18, POPPY], [70, 468, 14, SUNNY], [230, 466, 16, VIOLET], [270, 452, 18, TANGERINE]].map(([x, y, h, c], i) => tulip(x, y, h, c, i)).join('')}
      ${bloom(150, 476, 40, SUNNY, POPPY, 1, 10)}
      ${butterfly(86, 290, SUNNY, POPPY, 1)}${butterfly(224, 296, SKYB, LAV2, 3)}`,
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

Object.assign(scenes, feastScenes);

/* ---------- write ---------- */
mkdirSync(OUT, { recursive: true });
for (const [id, scene] of Object.entries(scenes)) {
  T = THEMES[scene.theme] ?? THEMES.sky;
  FEAST = id in feastScenes;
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

/* ---------- night pass: every scene again, for dark mode ----------
 * The month scenes are Daily's dark-mode header; every cover is Feast
 * Cards' in dark mode. The game decks come after the month scenes, so the
 * month scenes' star fields (seeded in order) stay as they were. */
const NIGHT_OUT = join(OUT, 'night');
mkdirSync(NIGHT_OUT, { recursive: true });
NIGHT = true;
let seed = 101;
const nightOrder = [...Object.keys(feastScenes), ...Object.keys(scenes).filter((id) => !(id in feastScenes))];
for (const id of nightOrder) {
  const scene = scenes[id];
  FEAST = id in feastScenes;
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
