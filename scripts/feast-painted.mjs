/**
 * Month scenes: the 19 Bahá'í months and Ayyám-i-Há.
 *
 *   paintFeast('feast-baha', false)  → the day SVG
 *   paintFeast('feast-baha', true)   → the night SVG
 *
 * The scenes the site shows are drawn elsewhere, in the style the owner chose
 * on 2026-12-21 (the land leads, the month's virtue is worked into it, no
 * animals): Masá'il and Sharaf in feast-between.mjs, every other month in
 * feast-virtues.mjs. `paintFeast` hands each month to the file that draws it.
 *
 * FEAST_SCENES below still lists every month, and its `draw` functions are the
 * earlier painted landscapes (with birds and butterflies), drawn with the kit
 * in feast-painted-kit.mjs. They are kept for reference and are not used.
 */
import { makeKit } from './feast-painted-kit.mjs';
import { makeCute } from './feast-painted-cute.mjs';
import { paintBetween } from './feast-between.mjs';
import { VIRTUE_IDS, paintVirtue } from './feast-virtues.mjs';

const SPRING = ['#cfe8c0', '#b5dd9c', '#9bd183', '#84c56f', '#6fb45f'];
const SUMMER = ['#c4e6a8', '#a3d87f', '#86c968', '#6fb957', '#5aa84c'];
const AUTUMN = ['#e8e4a4', '#d6d47e', '#c0c766', '#a7b856', '#90a74b'];
const BLOOM = ['#f9b4c8', '#fdd0dc', '#f590ae'];
const FALL1 = ['#f29a4a', '#f8c15c', '#e8763f'];
const FALL2 = ['#e9b949', '#f6dc7a', '#e59a3c'];
const FALL3 = ['#e0604f', '#f08a66', '#c94c48'];
const GAY = ['#f47f9a', '#ffc24d', '#b79cf0', '#ffffff'];
const H = (k, pal, i, y, amp, ph, o) => k.hill(y, amp, ph, pal[i], pal[Math.min(i + 1, 4)], o);

/** Water from a far point down to the viewer, winding. Returns [path, avoid(x, y)]. */
const RIVER = 'M168 262 C150 276 206 288 184 306 C156 330 236 352 206 388 C180 420 150 446 170 480 L286 480 C250 446 300 410 268 380 C236 350 214 326 222 306 C230 288 190 276 176 262Z';
const inRiver = (x, y) => Math.abs(x - (196 + (y - 262) * 0.16)) < 16 + (y - 262) * 0.24;

export const FEAST_SCENES = {
  /* 1 Bahá, Splendour: the first morning of spring. */
  'feast-baha': {
    title: 'Bahá · Splendour',
    sky: ['#bfe3f7', '#dff0f6', '#fdeacb', '#ffd9b8'],
    draw: (k) => `${k.stars()}${k.sun(196, 212)}
      ${k.cloud(60, 150, 0.9, 10)}${k.cloud(236, 172, 0.6, 20)}${k.cloud(150, 118, 0.7, 4)}
      ${k.rainbow(72, 268, 78)}${H(k, SPRING, 0, 258, 9, 0.4)}
      ${k.birds([[60, 170, 0.9, '#e2647a', 46], [226, 196, 0.7, '#5d9bd8', 58], [130, 152, 0.6, '#f0a03c', 64], [262, 224, 0.55, '#7d6fd0', 52]])}
      ${H(k, SPRING, 1, 274, 8, 2.1)}${k.round(26, 280, 0.8, undefined, 1)}${k.round(282, 276, 0.9, undefined, 3)}${k.round(262, 282, 0.65, undefined, 2)}
      ${H(k, SPRING, 2, 290, 7, 3.6)}
      ${k.water(RIVER, '#a9dcf5', '#6fbfe8', 'M178 300 q10 4 20 0 M196 352 q14 5 28 0 M206 420 q18 6 36 0')}
      ${k.blossom(120, 300, 1, BLOOM, 0)}${k.blossom(40, 304, 0.8, BLOOM, 2)}${k.blossom(252, 304, 0.85, BLOOM, 4)}
      ${k.grass(40, 296, 476, inRiver)}${k.meadow(90, 300, 476, GAY, inRiver)}
      ${k.tulips([[58, 318, 20, GAY[0]], [70, 322, 15, GAY[1]], [82, 317, 22, GAY[0]], [238, 316, 18, GAY[1]], [250, 320, 23, GAY[0]], [118, 392, 24, GAY[1]], [132, 398, 19, GAY[0]], [96, 436, 26, GAY[0]], [36, 446, 26, GAY[1]]])}
      ${k.butterflies([[96, 252, '#f7a1c4'], [232, 270, '#8fc7f2'], [150, 300, '#ffc866']])}${k.fireflies(16)}`,
  },

  /* 2 Jalál, Glory: the sun in full glory over fields of tulips. */
  'feast-jalal': {
    title: 'Jalál · Glory',
    sky: ['#bfe3f7', '#e4f2f4', '#fff0c4', '#ffe0a0'],
    draw: (k) => `${k.stars()}${k.sun(150, 214, { r: 30, rays: 24, halo: 120 })}
      ${k.cloud(48, 168, 0.8, 6)}${k.cloud(258, 150, 0.9, 18)}
      ${H(k, SPRING, 0, 262, 8, 1.2)}
      ${k.birds([[40, 186, 0.8, '#e2647a', 50], [250, 204, 0.7, '#5d9bd8', 60], [200, 160, 0.55, '#7d6fd0', 66]])}
      ${k.round(22, 276, 0.9, undefined, 0)}${k.round(48, 280, 0.65, undefined, 2)}${k.round(278, 278, 0.85, undefined, 1)}
      ${H(k, SPRING, 2, 274, 5, 3.0)}
      ${[['#f58fa8', '#ee6f8f'], ['#ffd166', '#f8b84a'], ['#f2685f', '#e0504f'], ['#b79cf0', '#9f83e2'], ['#ffb35c', '#f79a3e'], ['#f58fa8', '#ee6f8f']].map(([a, b], i) => k.hill(286 + i * 32, 4 + i, 0.6 + i * 1.3, a, b, { wash: false })).join('')}
      ${k.meadow(70, 290, 476, ['#fff3c4', '#ffffff', '#ffe08a'])}
      ${k.tulips([[30, 308, 20, '#ee6f8f'], [44, 312, 15, '#ffd166'], [150, 304, 18, '#f2685f'], [164, 308, 13, '#ffd166'], [256, 308, 20, '#b79cf0'], [270, 312, 15, '#f58fa8'], [90, 420, 28, '#f2685f'], [106, 426, 22, '#ffd166'], [212, 430, 28, '#ee6f8f'], [228, 436, 22, '#b79cf0']])}
      ${k.butterflies([[84, 268, '#f7a1c4'], [222, 286, '#ffc866']])}${k.fireflies(16)}`,
  },

  /* 3 Jamál, Beauty: blossom over a still pond, petals on the air. */
  'feast-jamal': {
    title: 'Jamál · Beauty',
    sky: ['#cfe6fa', '#f3e4f4', '#ffdfe6', '#ffd0d8'],
    draw: (k) => {
      const inPond = (x, y) => ((x - 150) / 78) ** 2 + ((y - 306) / 22) ** 2 < 1;
      return `${k.stars()}${k.sun(150, 196, { r: 22, halo: 90, moon: 'crescent' })}
      ${k.cloud(60, 160, 0.8, 8)}${k.cloud(250, 176, 0.7, 20)}
      ${k.rainbow(150, 276, 96, { op: 0.6 })}${H(k, SPRING, 0, 264, 8, 2.4)}
      ${k.birds([[70, 196, 0.7, '#e2647a', 56], [236, 214, 0.6, '#7d6fd0', 62]])}
      ${H(k, SPRING, 1, 282, 6, 0.8)}
      ${k.blossom(104, 288, 0.7, BLOOM, 1)}${k.blossom(200, 286, 0.75, ['#fbc4d4', '#ffe0e8', '#f7a3bd'], 3)}
      ${H(k, SPRING, 2, 290, 5, 4.4)}
      ${k.water('M72 306 C72 292 228 292 228 306 C228 322 72 322 72 306Z', '#bfe6f7', '#86c8ec', 'M100 304 q12 4 24 0 M160 312 q16 5 32 0')}
      ${[[112, 310, 1], [176, 300, 0.8], [196, 312, 0.9], [138, 300, 0.7]].map(([x, y, s]) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="9" ry="3.6" fill="${k.c('#7cc46d')}"/><path d="M0 -1 q-4 -6 0 -8 q4 2 0 8Z M0 -1 q-7 -3 -6 -7 q5 0 6 7Z M0 -1 q7 -3 6 -7 q-5 0 -6 7Z" fill="${k.c('#f9a8c4')}"/></g>`).join('')}
      ${k.blossom(34, 336, 1.7, BLOOM, 0)}${k.blossom(268, 340, 1.8, ['#f7a3bd', '#fdd0dc', '#f590ae'], 2)}
      ${k.grass(36, 330, 476)}${k.meadow(90, 336, 476, ['#f47f9a', '#fbc4d4', '#ffffff', '#e86a8c'], inPond)}
      ${k.tulips([[110, 356, 20, '#f47f9a'], [124, 360, 15, '#fbc4d4'], [186, 358, 20, '#e86a8c'], [150, 430, 26, '#f47f9a'], [166, 436, 20, '#fbc4d4']])}
      ${k.fall(10, 'petal', ['#f9b4c8', '#fdd0dc', '#ffffff'], 190, 320)}
      ${k.butterflies([[132, 256, '#f7a1c4'], [176, 282, '#c9a8f2'], [84, 300, '#ffc866'], [226, 300, '#f7a1c4', 0.8]])}${k.fireflies(18)}`;
    },
  },

  /* 4 'Aẓamat, Grandeur: great mountains, a waterfall, green slopes. */
  'feast-azamat': {
    title: "'Aẓamat · Grandeur",
    sky: ['#a9d8f5', '#cfeaf8', '#f2f6e6', '#ffe9c4'],
    draw: (k) => `${k.stars(46, 200)}${k.sun(238, 186, { r: 20, halo: 76 })}
      ${k.cloud(40, 176, 0.8, 6)}${k.cloud(268, 222, 0.6, 16)}
      ${k.peak(60, 300, 190, 104, '#9db7dc')}${k.peak(250, 300, 170, 92, '#a3bfdd')}
      ${k.peak(150, 306, 230, 136, '#a9a2dc', { glow: '#c7b7e6' })}
      <path d="M146 222 q-4 30 2 50 q4 16 0 32 h12 q-4 -18 0 -34 q4 -22 -2 -48Z" fill="${k.c('#eaf6ff')}"/>
      <path d="M150 232 v40 M154 240 v44" stroke="#fff" stroke-width="1.2" opacity=".7" class="shim"/>
      ${k.birds([[50, 196, 0.9, '#7d6fd0', 56], [210, 214, 0.7, '#e2647a', 64], [120, 180, 0.6, '#f0a03c', 70]])}
      ${H(k, SUMMER, 0, 286, 7, 1.0)}
      ${[[20, 296, 0.9], [44, 300, 0.7], [70, 296, 0.8], [228, 298, 0.8], [254, 296, 0.95], [280, 300, 0.75]].map(([x, y, s], i) => k.pine(x, y, s, i % 2 ? '#4f9f62' : '#3f8f58', false, i)).join('')}
      ${H(k, SUMMER, 2, 304, 6, 3.3)}
      ${k.water('M110 318 C110 306 200 306 200 318 C200 332 110 332 110 318Z', '#b6e2f6', '#7cc4ea', 'M128 316 q10 4 20 0 M158 324 q12 4 24 0')}
      ${k.pine(30, 346, 1.5, '#3f8f58', false, 1)}${k.pine(272, 350, 1.6, '#4f9f62', false, 3)}
      ${k.grass(36, 334, 476)}${k.meadow(80, 338, 476, ['#ffffff', '#ffc24d', '#b79cf0', '#f47f9a'], (x, y) => y < 334)}
      ${k.tulips([[92, 372, 20, '#b79cf0'], [106, 376, 15, '#ffc24d'], [204, 380, 20, '#f47f9a'], [150, 440, 26, '#b79cf0']])}
      ${k.butterflies([[88, 290, '#ffc866'], [220, 276, '#8fc7f2']])}${k.fireflies(16, 250)}`,
  },

  /* 5 Núr, Light: sunbeams through cloud over a field of sunflowers. */
  'feast-nur': {
    title: 'Núr · Light',
    sky: ['#9fd4f5', '#cdeaf7', '#fff3c9', '#ffe39a'],
    draw: (k) => {
      const sunflower = (x, y, s, d) => k.swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})"><path d="M0 0 V-30" stroke="${k.c('#5aa84c')}" stroke-width="2.4"/><path d="M0 -12 q-10 -4 -12 -12 q9 0 12 8Z M0 -18 q10 -4 12 -12 q-9 0 -12 8Z" fill="${k.c('#6fb957')}"/>
        ${Array.from({ length: 12 }, (_, i) => `<ellipse cy="-41" rx="2.6" ry="6" fill="${k.c(i % 2 ? '#ffd24a' : '#ffbf2e')}" transform="rotate(${i * 30} 0 -32)"/>`).join('')}<circle cy="-32" r="5.2" fill="${k.c('#8a5a34')}"/><circle cx="-1.5" cy="-33.5" r="2" fill="${k.c('#a8754a')}"/></g>`);
      return `${k.stars()}${k.day(`<g class="shim">${[[-64, 0.2], [-28, 0.26], [8, 0.2], [44, 0.24]].map(([a, o]) => `<path d="M212 196 L${212 + a * 3 - 26} 420 L${212 + a * 3 + 30} 420Z" fill="#fff6c4" opacity="${o}"/>`).join('')}</g>`)}
      ${k.sun(212, 196, { r: 28, rays: 20, halo: 110 })}
      ${k.cloud(74, 164, 1, 6)}${k.cloud(262, 232, 0.6, 18)}${k.cloud(150, 130, 0.7, 12)}
      ${H(k, SUMMER, 0, 264, 8, 0.7)}
      ${k.birds([[50, 200, 0.8, '#5d9bd8', 54], [140, 222, 0.65, '#e2647a', 62], [262, 180, 0.6, '#7d6fd0', 68]])}
      ${k.round(24, 278, 0.8, undefined, 1)}${k.round(284, 280, 0.7, undefined, 3)}
      ${H(k, SUMMER, 1, 280, 6, 2.6)}
      ${k.meadow(60, 284, 300, ['#ffd24a', '#ffbf2e'])}
      ${H(k, SUMMER, 2, 300, 5, 4.1)}
      ${[[30, 326, 0.7], [66, 322, 0.75], [104, 328, 0.7], [142, 322, 0.75], [182, 326, 0.7], [222, 322, 0.75], [262, 328, 0.7], [292, 324, 0.7]].map(([x, y, s], i) => sunflower(x, y, s, i)).join('')}
      ${H(k, SUMMER, 3, 340, 5, 1.9)}
      ${[[20, 384, 1.1], [70, 392, 1.2], [124, 386, 1.1], [178, 394, 1.2], [232, 386, 1.1], [284, 392, 1.2], [46, 452, 1.5], [116, 460, 1.6], [190, 454, 1.5], [258, 462, 1.6]].map(([x, y, s], i) => sunflower(x, y, s, i * 0.7)).join('')}
      ${k.butterflies([[96, 270, '#f7a1c4'], [176, 292, '#8fc7f2']])}${k.fireflies(28, 180, 440)}`;
    },
  },

  /* 6 Raḥmat, Mercy: soft rain from one cloud, and the rainbow it leaves. */
  'feast-rahmat': {
    title: 'Raḥmat · Mercy',
    sky: ['#b9dcf2', '#d9ecf5', '#eef3e2', '#fde9c9'],
    draw: (k) => {
      const inPond = (x, y) => ((x - 196) / 66) ** 2 + ((y - 346) / 18) ** 2 < 1;
      return `${k.stars(30)}${k.sun(236, 200, { r: 22, halo: 80 })}
      ${k.rainbow(150, 286, 124, { w: 6.4 })}${k.rainbow(150, 286, 156, { w: 3, op: 0.35 })}
      ${Array.from({ length: 14 }, (_, i) => `<path class="fl" style="animation-duration:${2.2 + (i % 4) * 0.3}s;animation-delay:-${(i * 0.37).toFixed(2)}s" d="M${36 + i * 8} ${196 + (i % 3) * 14} l-3 9" stroke="${k.c('#7fb6e6')}" stroke-width="1.8" stroke-linecap="round"/>`).join('')}
      ${k.cloud(84, 176, 1.7, 0, '#dfe3f2')}${k.cloud(60, 168, 1.2, 9, '#eceef8')}
      ${H(k, SUMMER, 0, 266, 9, 2.0)}
      ${k.birds([[190, 190, 0.7, '#e2647a', 58], [262, 232, 0.6, '#5d9bd8', 64]])}
      ${k.round(274, 282, 0.9, undefined, 2)}${k.round(24, 284, 0.75, undefined, 0)}${k.blossom(250, 290, 0.6, ['#c9a8f2', '#e0cdf8', '#b08ce6'], 4)}
      ${H(k, SUMMER, 1, 286, 7, 4.2)}${H(k, SUMMER, 2, 310, 6, 0.9)}
      ${k.water('M130 346 C130 334 262 334 262 346 C262 360 130 360 130 346Z', '#b6e2f6', '#7cc4ea')}
      ${[[170, 344, 12], [214, 350, 9], [238, 342, 7]].map(([x, y, r], i) => `<ellipse class="shim" style="animation-delay:-${i * 2}s" cx="${x}" cy="${y}" rx="${r}" ry="${r / 3}" fill="none" stroke="#fff" stroke-width="1.2" opacity=".7"/>`).join('')}
      ${k.grass(40, 314, 476, inPond)}${k.meadow(90, 316, 476, ['#b79cf0', '#ffffff', '#8fc7f2', '#f47f9a'], inPond)}
      ${k.tulips([[40, 340, 20, '#b79cf0'], [54, 344, 15, '#f47f9a'], [96, 336, 20, '#f47f9a'], [110, 420, 26, '#b79cf0'], [126, 426, 20, '#ffc24d'], [246, 440, 26, '#f47f9a']])}
      ${k.butterflies([[196, 276, '#8fc7f2'], [120, 300, '#f7a1c4']])}${k.fireflies(16)}`;
    },
  },

  /* 7 Kalimát, Words: a summer lake, reeds, lilies, the sun laid on the water. */
  'feast-kalimat': {
    title: 'Kalimát · Words',
    sky: ['#a6dbf5', '#d1eef7', '#fbf1d3', '#ffdcae'],
    draw: (k) => {
      const reed = (x, y, h, d) => k.swayAt(x, y, d, `<path d="M${x} ${y} q-2 ${-h / 2} 0 ${-h}" stroke="${k.c('#5aa84c')}" stroke-width="1.8" fill="none"/><rect x="${x - 2.2}" y="${y - h - 4}" width="4.4" height="13" rx="2.2" fill="${k.c('#8a5a34')}"/><path d="M${x} ${y} q8 -14 12 -30 M${x} ${y} q-7 -12 -10 -24" stroke="${k.c('#6fb957')}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`);
      const lily = (x, y, s) => `<g transform="translate(${x} ${y}) scale(${s})"><ellipse rx="10" ry="4" fill="${k.c('#6fb957')}"/><path d="M0 0 L8 -3 L9 1Z" fill="${k.c('#86c8ec')}"/><path d="M-1 -1 q-4 -6 0 -8 q4 2 0 8Z M-1 -1 q-7 -3 -6 -7 q5 0 6 7Z M-1 -1 q7 -3 6 -7 q-5 0 -6 7Z" fill="${k.c('#f9a8c4')}"/></g>`;
      return `${k.stars()}${k.sun(84, 204, { r: 24, halo: 90 })}
      ${k.cloud(210, 160, 0.9, 6)}${k.cloud(270, 204, 0.6, 16)}${k.cloud(150, 126, 0.7, 11)}
      ${H(k, SUMMER, 0, 256, 8, 1.6)}
      ${k.birds([[150, 190, 0.8, '#e2647a', 52], [236, 214, 0.65, '#5d9bd8', 60], [40, 232, 0.55, '#f0a03c', 66]])}
      ${k.round(190, 274, 0.8, undefined, 0)}${k.round(214, 278, 0.6, undefined, 2)}${k.round(262, 276, 0.9, undefined, 1)}${k.round(22, 278, 0.7, undefined, 3)}
      ${H(k, SUMMER, 1, 274, 5, 3.8)}
      ${k.water('M-10 290 Q60 284 150 290 T310 288 V420 H-10Z', '#b6e2f6', '#6fbfe8', 'M40 304 q14 4 28 0 M180 312 q16 5 32 0 M110 336 q18 5 36 0 M210 356 q20 6 40 0 M30 372 q18 5 36 0')}
      <path class="shim" d="M70 292 L98 292 L112 400 L56 400Z" fill="${k.N ? '#f6e7b0' : '#fff3b0'}" opacity=".2"/>
      ${lily(150, 318, 1)}${lily(214, 334, 1.2)}${lily(116, 356, 1.3)}${lily(250, 306, 0.8)}${lily(180, 378, 1.4)}${lily(40, 330, 0.9)}
      ${reed(16, 330, 40, 0)}${reed(30, 336, 30, 1)}${reed(280, 334, 44, 2)}${reed(266, 340, 32, 3)}
      ${H(k, SUMMER, 3, 408, 7, 2.2)}
      ${k.grass(30, 412, 476)}${k.meadow(60, 414, 476, GAY)}${reed(60, 430, 54, 1)}${reed(76, 436, 40, 2)}${reed(240, 432, 56, 0)}
      ${k.tulips([[130, 444, 24, '#f47f9a'], [146, 450, 18, '#ffc24d'], [196, 448, 24, '#b79cf0']])}
      ${k.butterflies([[176, 280, '#8fc7f2'], [110, 300, '#7fd8c8'], [236, 296, '#f7a1c4']])}${k.fireflies(20)}`;
    },
  },

  /* 8 Kamál, Perfection: an orchard in full fruit under a ringed sun. */
  'feast-kamal': {
    title: 'Kamál · Perfection',
    sky: ['#a3d8f5', '#d3edf5', '#fff2c7', '#ffe2a6'],
    draw: (k) => `${k.stars()}<g class="shim">${[46, 62].map((r) => `<circle cx="150" cy="200" r="${r}" fill="none" stroke="${k.N ? '#f6e7b0' : '#fff3b0'}" stroke-width="2" opacity="${k.N ? 0.25 : 0.7}"/>`).join('')}</g>
      ${k.sun(150, 200, { r: 24, rays: 12, halo: 96 })}
      ${k.cloud(46, 170, 0.8, 5)}${k.cloud(256, 162, 0.9, 15)}
      ${H(k, SUMMER, 0, 262, 8, 0.3)}
      ${k.birds([[60, 206, 0.75, '#e2647a', 56], [240, 222, 0.6, '#5d9bd8', 62]])}
      ${[[30, 280, 0.75, '#f2685f'], [88, 276, 0.8, '#ffb347'], [212, 276, 0.8, '#f2685f'], [270, 280, 0.75, '#ffb347']].map(([x, y, s, fr], i) => k.round(x, y, s, undefined, i, fr)).join('')}
      ${H(k, SUMMER, 1, 282, 6, 2.2)}
      ${[[56, 316, 1.25, '#ffb347'], [150, 312, 1.35, '#f2685f'], [244, 316, 1.25, '#ffb347']].map(([x, y, s, fr], i) => k.round(x, y, s, ['#6fbf5f', '#9ad67c'], i * 1.5, fr)).join('')}
      ${H(k, SUMMER, 2, 322, 5, 4.0)}
      ${[[100, 330, '#f2685f'], [108, 334, '#ffb347'], [196, 332, '#f2685f'], [30, 336, '#ffb347'], [270, 334, '#f2685f']].map(([x, y, col]) => `<circle cx="${x}" cy="${y}" r="3" fill="${k.c(col)}"/>`).join('')}
      ${k.grass(36, 326, 476)}${k.meadow(90, 330, 476, ['#ffffff', '#ffc24d', '#f47f9a', '#ffe08a'])}
      ${k.tulips([[80, 372, 20, '#ffc24d'], [94, 376, 15, '#f47f9a'], [214, 380, 20, '#f47f9a'], [150, 440, 26, '#ffc24d'], [166, 446, 20, '#f47f9a']])}
      ${k.butterflies([[104, 262, '#f7a1c4'], [198, 268, '#ffc866'], [150, 296, '#8fc7f2']])}${k.fireflies(18)}`,
  },

  /* 9 Asmá', Names: lavender at dusk; by night the stars joined into figures. */
  'feast-asma': {
    title: "Asmá' · Names",
    sky: ['#b8c9f5', '#e2d3f2', '#ffd9d4', '#ffc9a8'],
    nightSky: ['#141a48', '#262f72', '#454a94', '#74659f'],
    draw: (k) => {
      const cypress = (x, y, s, d) => k.swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})"><rect x="-1.4" y="-4" width="2.8" height="4" fill="${k.c('#9a6a4a')}"/><path d="M0 -46 Q7 -26 5 -6 Q0 -2 -5 -6 Q-7 -26 0 -46Z" fill="${k.c('#4f9f62')}"/><path d="M0 -42 Q3 -26 2 -10" stroke="${k.c('#7fc56a')}" stroke-width="1.6" fill="none" opacity=".6"/></g>`);
      const figure = (pts) => `<path class="tw" d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" stroke="#fff6d8" stroke-width=".8" fill="none" opacity=".55"/>${pts.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.9" fill="#fff6d8"/>`).join('')}`;
      return `${k.stars(70, 240)}${k.night(figure([[40, 178], [62, 190], [88, 184], [104, 202], [130, 196]]) + figure([[176, 176], [196, 190], [222, 186], [236, 206], [262, 198], [276, 180]]) + figure([[110, 90], [136, 104], [128, 132], [160, 120]]))}
      ${k.day(`<circle class="tw" cx="60" cy="150" r="1.4" fill="#fff"/><circle class="tw" style="animation-delay:-2s" cx="250" cy="130" r="1.2" fill="#fff"/><circle class="tw" style="animation-delay:-3s" cx="150" cy="110" r="1.3" fill="#fff"/>`)}
      ${k.sun(214, 246, { r: 28, rays: 18, halo: 110, moon: 'crescent', nightAt: [70, 226] })}
      ${k.cloud(60, 190, 0.8, 6, '#ffe6ea')}${k.cloud(150, 160, 0.6, 15, '#ffe6ea')}
      ${H(k, SUMMER, 0, 258, 9, 2.8)}
      ${k.birds([[60, 210, 0.7, '#7d6fd0', 58], [120, 226, 0.6, '#e2647a', 64], [262, 196, 0.55, '#5d9bd8', 70]])}
      ${cypress(30, 282, 0.9, 0)}${cypress(48, 286, 0.7, 1)}${cypress(262, 282, 1, 2)}${cypress(282, 286, 0.75, 3)}${cypress(150, 280, 0.6, 1)}
      ${H(k, SUMMER, 1, 272, 5, 0.6)}
      ${[['#c7b2f2', '#b39be8'], ['#b9a2ea', '#a58be0'], ['#a58be0', '#9277d4'], ['#9a7fd8', '#8669c8'], ['#8f73d0', '#7b5ec0'], ['#a58be0', '#9277d4']].map(([a, b], i) => k.hill(284 + i * 32, 4 + i, 1.1 + i * 1.7, a, b, { wash: false })).join('')}
      ${k.meadow(110, 288, 476, ['#d9c8fa', '#b79cf0', '#efe6ff'])}
      ${[[34, 312, 0], [150, 306, 1], [262, 314, 2], [90, 420, 1], [214, 426, 0]].map(([x, y, d]) => k.swayAt(x, y, d, [-8, -3, 2, 7].map((o, i) => `<path d="M${x + o} ${y} q${o / 3} -12 ${o / 2} -24" stroke="${k.c('#6fb957')}" stroke-width="1.3" fill="none"/><ellipse cx="${x + o * 1.5}" cy="${y - 28 - (i % 2) * 3}" rx="2.4" ry="7" fill="${k.c(i % 2 ? '#8f73d0' : '#b79cf0')}"/>`).join(''))).join('')}
      ${k.butterflies([[106, 272, '#c9a8f2'], [200, 290, '#f7a1c4']])}${k.fireflies(20)}`;
    },
  },

  /* 10 'Izzat, Might: one great oak on its hill, turning gold. */
  'feast-izzat': {
    title: "'Izzat · Might",
    sky: ['#b5dcf3', '#e2eef0', '#ffeec4', '#ffd79c'],
    draw: (k) => {
      const crown = [[-34, -66, 22, 0], [30, -70, 24, 1], [0, -92, 26, 2], [-14, -62, 20, 3], [18, -54, 18, 0], [-44, -46, 15, 4], [44, -48, 16, 2], [0, -70, 22, 1]];
      const cols = ['#6fb957', '#86c968', '#a3d87f', '#e9b949', '#f29a4a'];
      const oak = k.swayAt(150, 316, 0, `<g transform="translate(150 316)"><path d="M-9 0 Q-5 -22 -7 -44 L7 -44 Q6 -20 11 0Z" fill="${k.c('#8a5a3c')}"/><path d="M-3 -40 Q-18 -50 -26 -62 M2 -42 Q16 -52 24 -64 M0 -44 V-70" stroke="${k.c('#8a5a3c')}" stroke-width="4" fill="none" stroke-linecap="round"/>
        ${crown.map(([a, b, r, i]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${k.c(cols[i])}" opacity=".9"/>`).join('')}
        ${[[-30, -76], [10, -100], [34, -62], [-8, -72], [-46, -52], [22, -84], [48, -40]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${k.c('#fff3b0')}" opacity=".7"/>`).join('')}</g>`);
      return `${k.stars()}${k.sun(236, 206, { r: 24, halo: 90 })}
      ${k.cloud(50, 172, 0.9, 5)}${k.cloud(262, 250, 0.5, 15)}
      ${H(k, AUTUMN, 0, 262, 8, 1.9)}
      ${k.round(26, 280, 0.7, FALL2, 1)}${k.round(48, 284, 0.55, FALL1, 2)}${k.round(276, 282, 0.75, FALL1, 3)}
      ${H(k, SUMMER, 1, 282, 7, 0.2)}
      <path d="M40 320 Q150 268 260 320 V330 H40Z" fill="${k.c('#86c968')}"/>
      ${oak}
      ${k.birds([[60, 196, 0.8, '#5d9bd8', 48], [210, 180, 0.7, '#e2647a', 56], [120, 168, 0.6, '#7d6fd0', 62], [262, 224, 0.55, '#f0a03c', 66]])}
      ${H(k, SUMMER, 2, 318, 5, 3.4)}
      ${k.fall(9, 'leaf', ['#e9b949', '#f29a4a', '#e0604f'], 220, 320)}
      ${k.grass(36, 322, 476)}${k.meadow(90, 326, 476, ['#ffc24d', '#ffffff', '#f29a4a', '#ffe08a'])}
      ${k.tulips([[70, 360, 20, '#ffc24d'], [84, 364, 15, '#f29a4a'], [226, 366, 20, '#f29a4a'], [150, 436, 26, '#ffc24d']])}
      ${k.butterflies([[90, 286, '#ffc866'], [222, 296, '#f7a1c4']])}${k.fireflies(18)}`;
    },
  },

  /* 11 Mashíyyat, Will: a wind with purpose; birds flying south in a V. */
  'feast-mashiyyat': {
    title: 'Mashíyyat · Will',
    sky: ['#aedcf5', '#dceef2', '#fff0cf', '#ffd9a8'],
    draw: (k) => {
      const wisp = (x, y, w, d) => `<path class="cl" style="animation-delay:-${d}s" d="M${x} ${y} q${w / 2} -6 ${w} 0 q-${w / 2} 3 -${w} 0Z" fill="${k.c('#ffffff')}" opacity=".8"/>`;
      const vee = [[0, 0], [-16, 8], [16, 8], [-32, 16], [32, 16], [-48, 24], [48, 24]];
      return `${k.stars()}${k.sun(70, 204, { r: 24, halo: 90 })}
      ${wisp(120, 170, 90, 0)}${wisp(40, 232, 70, 10)}${wisp(190, 140, 80, 20)}${k.cloud(250, 232, 0.7, 6)}
      ${k.rainbow(232, 282, 64, { op: 0.6, w: 4.6 })}${H(k, AUTUMN, 0, 262, 9, 0.9)}
      ${k.day(`<g class="vee"><g transform="translate(176 196)">${vee.map(([x, y]) => `<g transform="translate(${x} ${y}) scale(.5)"><path class="wl" d="M0 0 Q-7 -9 -15 -4 Q-8 -4 0 2Z" fill="#5f6fa8"/><path class="wr" d="M0 0 Q7 -9 15 -4 Q8 -4 0 2Z" fill="#5f6fa8"/></g>`).join('')}</g></g><style>.vee{animation:vee 40s ease-in-out infinite alternate}@keyframes vee{from{transform:translate(-40px,8px)}to{transform:translate(40px,-10px)}}</style>`)}
      ${k.round(34, 282, 0.9, FALL1, 0)}${k.round(60, 286, 0.7, FALL3, 2)}${k.round(268, 284, 0.85, FALL2, 1)}
      ${H(k, AUTUMN, 1, 282, 7, 3.1)}
      ${k.round(104, 306, 1.1, FALL3, 1)}${k.round(206, 308, 1.2, FALL1, 3)}${k.round(150, 300, 0.8, FALL2, 2)}
      ${H(k, AUTUMN, 2, 308, 6, 5.0)}
      ${k.fall(10, 'leaf', ['#f29a4a', '#e0604f', '#e9b949'], 200, 330)}
      ${k.grass(60, 312, 476)}${k.meadow(80, 316, 476, ['#ffc24d', '#f29a4a', '#ffffff', '#e0604f'])}
      ${[[40, 350], [120, 344], [226, 352], [80, 430], [190, 436], [268, 426]].map(([x, y], i) => k.swayAt(x, y, i, [-6, -2, 2, 6].map((o) => `<path d="M${x + o} ${y} q${o} -16 ${o * 1.6 + 6} -30" stroke="${k.c('#c0a24a')}" stroke-width="1.4" fill="none" stroke-linecap="round"/>`).join('') + `<ellipse cx="${x + 10}" cy="${y - 32}" rx="2" ry="5" fill="${k.c('#e9c977')}" transform="rotate(24 ${x + 10} ${y - 32})"/>`)).join('')}
      ${k.butterflies([[150, 270, '#ffc866']])}${k.fireflies(18)}`;
    },
  },

  /* 12 'Ilm, Knowledge: an autumn wood and its clear reflection. */
  'feast-ilm': {
    title: "'Ilm · Knowledge",
    sky: ['#bfe0f2', '#f1e9d6', '#ffdcae', '#ffc58f'],
    draw: (k) => {
      const wood = [[14, 0.8, FALL1], [40, 1, FALL3], [68, 0.85, FALL2], [96, 1.05, FALL1], [204, 1.05, FALL3], [232, 0.85, FALL2], [260, 1, FALL1], [286, 0.8, FALL3]];
      return `${k.stars()}${k.sun(150, 232, { r: 26, rays: 18, halo: 110, nightAt: [150, 200] })}
      ${k.cloud(50, 176, 0.8, 5, '#fff1e0')}${k.cloud(250, 190, 0.7, 14, '#fff1e0')}
      ${H(k, AUTUMN, 0, 258, 8, 2.5)}
      ${k.birds([[60, 206, 0.7, '#7d6fd0', 56], [228, 220, 0.6, '#e2647a', 62], [150, 178, 0.55, '#5d9bd8', 68]])}
      ${H(k, AUTUMN, 1, 276, 4, 0.4)}
      ${k.pine(124, 288, 0.8, '#4f9f62', false, 1)}${k.pine(178, 288, 0.9, '#3f8f58', false, 2)}
      ${wood.map(([x, s, cols], i) => k.round(x, 290, s, cols, i)).join('')}
      ${k.water('M-10 290 Q80 286 150 290 T310 288 V408 H-10Z', '#cfe4f2', '#8fc0e2')}
      <g opacity=".42" transform="translate(0 580) scale(1 -1)">${wood.map(([x, s, cols]) => `<ellipse cx="${x}" cy="${290 - 36 * s}" rx="${15 * s}" ry="${18 * s}" fill="${k.c(cols[0])}"/>`).join('')}</g>
      <path class="shim" d="M136 292 L164 292 L178 404 L122 404Z" fill="${k.N ? '#f6e7b0' : '#ffe9a0'}" opacity=".24"/>
      <path d="M30 310 q14 4 28 0 M190 320 q16 5 32 0 M90 346 q18 5 36 0 M200 372 q20 6 40 0 M40 384 q18 5 36 0" stroke="#fff" stroke-width="1.4" fill="none" opacity="${k.N ? 0.3 : 0.6}" stroke-linecap="round" class="shim"/>
      ${H(k, AUTUMN, 3, 402, 7, 1.4)}
      ${k.round(28, 446, 1.6, FALL3, 0)}${k.round(274, 450, 1.7, FALL1, 2)}
      ${k.fall(8, 'leaf', ['#f29a4a', '#e0604f', '#e9b949'], 210, 330)}
      ${k.grass(30, 408, 476)}${k.meadow(60, 410, 476, ['#ffc24d', '#f29a4a', '#ffffff'])}
      ${k.tulips([[110, 440, 22, '#f29a4a'], [124, 446, 17, '#ffc24d'], [190, 444, 22, '#e0604f']])}
      ${k.butterflies([[110, 270, '#ffc866']])}${k.fireflies(20)}`;
    },
  },

  /* 13 Qudrat, Power: the sea rolling in under a setting sun. */
  'feast-qudrat': {
    title: 'Qudrat · Power',
    sky: ['#a8d5f2', '#d9ecf3', '#ffe6c2', '#ffc99a'],
    draw: (k) => {
      const wave = (y, a, b, d, amp = 5) => `<g class="wv" style="animation-delay:-${d}s"><path d="M-30 ${y} ${Array.from({ length: 12 }, () => `q8 ${-amp} 16 0 t16 0`).join(' ')} V480 H-30Z" fill="${k.grad(k.c(a), k.c(b))}"/><path d="M-30 ${y} ${Array.from({ length: 12 }, () => `q8 ${-amp} 16 0 t16 0`).join(' ')}" stroke="#fff" stroke-width="1.3" fill="none" opacity="${k.N ? 0.3 : 0.7}"/></g>`;
      return `${k.stars()}${k.sun(150, 262, { r: 30, rays: 20, halo: 120, nightAt: [150, 204] })}
      ${k.cloud(54, 184, 0.9, 5, '#fff1e0')}${k.cloud(246, 170, 0.8, 14, '#fff1e0')}
      ${k.birds([[50, 206, 0.8, '#5f7fa8', 50], [110, 226, 0.6, '#5f7fa8', 58], [230, 200, 0.7, '#5f7fa8', 54], [270, 236, 0.5, '#5f7fa8', 62]])}
      ${wave(268, '#8fd6dc', '#6fc6d2', 0, 3)}
      <path class="shim" d="M134 270 L166 270 L190 400 L110 400Z" fill="${k.N ? '#f6e7b0' : '#ffe9a0'}" opacity=".24"/>
      <path d="M-10 300 Q10 262 44 268 Q70 274 84 300Z" fill="${k.c('#86c968')}"/><path d="M-10 300 Q4 280 30 286 Q60 292 84 300Z" fill="${k.c('#6fb957')}"/>${k.pine(22, 276, 0.7, '#3f8f58', false, 0)}${k.pine(42, 274, 0.55, '#4f9f62', false, 2)}
      <path d="M310 302 Q296 256 262 264 Q236 270 220 302Z" fill="${k.c('#86c968')}"/><path d="M310 302 Q300 280 270 284 Q244 290 220 302Z" fill="${k.c('#6fb957')}"/>${k.pine(276, 270, 0.75, '#3f8f58', false, 1)}${k.round(256, 274, 0.5, undefined, 3)}
      ${wave(296, '#6fc6d2', '#52b4c8', 2)}${wave(322, '#57b8cb', '#3fa3bf', 4, 6)}${wave(350, '#45a8c2', '#3192b4', 1, 7)}${wave(380, '#3a9dbb', '#2a86ab', 3, 7)}
      <path d="M-10 418 Q60 400 150 412 T310 404 V480 H-10Z" fill="${k.grad(k.c('#fbe6b8'), k.c('#f2d294'))}"/>
      <path class="shim" d="M-10 418 Q60 400 150 412 T310 404" stroke="#fff" stroke-width="3" fill="none" opacity=".8"/>
      ${[[40, 444, 0], [110, 456, 1], [236, 446, 2], [280, 462, 0]].map(([x, y, d]) => k.swayAt(x, y, d, [-5, 0, 5].map((o) => `<path d="M${x + o} ${y} q${o / 2} -10 ${o} -18" stroke="${k.c('#6fb957')}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join(''))).join('')}
      ${[[70, 450, '#f7a1c4'], [176, 446, '#ffffff'], [206, 464, '#ffc866'], [140, 468, '#f7a1c4']].map(([x, y, col]) => `<path d="M${x - 5} ${y} a5 5 0 0 1 10 0Z" fill="${k.c(col)}"/><path d="M${x} ${y} v-5 M${x - 3} ${y} l1 -4 M${x + 3} ${y} l-1 -4" stroke="${k.c('#c98a9a')}" stroke-width=".6"/>`).join('')}
      ${k.fireflies(12, 400, 470)}`;
    },
  },

  /* 14 Qawl, Speech: songbirds along a branch of late berries. */
  'feast-qawl': {
    title: 'Qawl · Speech',
    sky: ['#c3e2f3', '#f4e8dc', '#ffd9c0', '#ffc4a6'],
    draw: (k) => {
      const singer = (x, y, col, belly, flip, d) => `<g class="${k.N ? '' : 'hop'}" style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) scale(${flip ? -1 : 1} 1)">
        <path d="M-8 -4 L-17 -1 L-9 2Z" fill="${k.c(col)}"/><ellipse cx="0" cy="-6" rx="9" ry="7.5" fill="${k.c(col)}"/><ellipse cx="2" cy="-3.5" rx="5.5" ry="4.5" fill="${k.c(belly)}"/><circle cx="6" cy="-11" r="5.5" fill="${k.c(col)}"/>
        <path d="M11 -11.5 l4.5 1.5 -4.5 1.5Z" fill="${k.c('#f2b04a')}"/>${k.N ? `<path d="M6 -11.5 q1.5 1.2 3 0" stroke="#1d2340" stroke-width=".9" fill="none"/>` : `<circle cx="7.6" cy="-12" r="1" fill="#3b2e2a"/>`}
        <path d="M-2 1 v3 M3 1 v3" stroke="${k.c('#8a5a3c')}" stroke-width="1"/></g></g>`;
      const berries = (x, y) => [[0, 0], [5, 3], [-4, 4], [1, 7]].map(([a, b]) => `<circle cx="${x + a}" cy="${y + b}" r="2.6" fill="${k.c('#e0485e')}"/>`).join('') + `<path d="M${x} ${y - 2} q-6 -6 -12 -2 q6 4 12 2Z" fill="${k.c('#e9b949')}"/>`;
      return `${k.stars()}${k.sun(226, 206, { r: 24, halo: 96 })}
      ${k.cloud(54, 170, 0.8, 5, '#fff1e6')}${k.cloud(150, 140, 0.7, 14, '#fff1e6')}
      ${k.rainbow(70, 282, 62, { op: 0.55, w: 4.6 })}${H(k, AUTUMN, 0, 270, 8, 0.5)}
      ${k.birds([[40, 190, 0.7, '#7d6fd0', 56], [150, 176, 0.6, '#5d9bd8', 62]])}
      ${k.round(30, 292, 0.8, FALL2, 0)}${k.round(270, 290, 0.9, FALL1, 2)}${k.pine(250, 294, 0.7, '#4f9f62', false, 1)}${k.pine(54, 296, 0.6, '#3f8f58', false, 3)}
      ${H(k, AUTUMN, 1, 292, 6, 2.7)}${H(k, SUMMER, 2, 318, 6, 4.6)}
      <path d="M-10 262 Q70 240 150 252 Q200 258 232 240" stroke="${k.c('#8a5a3c')}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M96 247 q14 -18 30 -22 M190 255 q12 12 30 12" stroke="${k.c('#8a5a3c')}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M310 300 Q240 288 176 300 Q150 304 128 296" stroke="${k.c('#8a5a3c')}" stroke-width="5" fill="none" stroke-linecap="round"/>
      ${berries(124, 228)}${berries(218, 270)}${berries(234, 246)}${berries(136, 302)}${berries(20, 264)}
      ${singer(46, 254, '#e2647a', '#fbd0c4', false, 0)}${singer(84, 247, '#5d9bd8', '#dbeafa', false, 1.7)}${singer(166, 252, '#f0b03c', '#fff0c4', true, 3.1)}
      ${singer(206, 296, '#7fc9b0', '#e4f6ee', true, 0.9)}${singer(262, 296, '#b08ce6', '#efe4fb', false, 2.4)}
      ${k.fall(7, 'leaf', ['#f29a4a', '#e9b949', '#e0604f'], 220, 330)}
      ${k.grass(36, 322, 476)}${k.meadow(80, 326, 476, ['#ffc24d', '#ffffff', '#f29a4a', '#f47f9a'])}
      ${k.tulips([[70, 370, 20, '#f29a4a'], [84, 374, 15, '#ffc24d'], [220, 376, 20, '#f47f9a'], [150, 440, 26, '#ffc24d']])}
      ${k.fireflies(18)}`;
    },
  },

  /* 15 Masá'il, Questions: a still lake between snowy hills; where a snowflake touches the
   * water a ring widens and fades. The scene is version 4 in feast-between.mjs (`paint`).
   * `draw` is the earlier valley with the bunny and the owl, kept but not used. */
  'feast-masail': {
    title: "Masá'il · Questions",
    paint: (night) => paintBetween('masail', 4, night, 'feast-masail'),
    sky: ['#cfe4f6', '#f6e6ee', '#ffd9cf', '#ffc7b0'],
    draw: (k) => {
      const q = makeCute(k), N = k.N;
      const onPath = (x) => Math.abs(x - 184) < 52;
      const tracks = Array.from({ length: 8 }, (_, i) => [104 - i * 11, 250 + i * 6.4]).map(([x, y], i) => `<ellipse cx="${k.f(x)}" cy="${k.f(y - 1.4)}" rx="${k.f(1.5 + i * 0.12)}" ry="${k.f(1 + i * 0.08)}" fill="${N ? '#5562b0' : '#c3cdee'}"/><ellipse cx="${k.f(x + 3.6)}" cy="${k.f(y + 1.2)}" rx="${k.f(1.5 + i * 0.12)}" ry="${k.f(1 + i * 0.08)}" fill="${N ? '#5562b0' : '#c3cdee'}"/>`).join('');
      return `${k.stars()}${k.sun(80, 224, { r: 26, halo: 110, nightAt: [80, 198] })}
      ${k.cloud(196, 172, 0.9, 5, '#fff1ee')}${k.cloud(150, 136, 0.7, 14, '#fff1ee')}${k.cloud(36, 160, 0.6, 9, '#fff1ee')}
      ${q.flock([[150, 204, 0.85, '#ee5a63', 50], [44, 190, 0.7, '#ee5a63', 60], [196, 222, 0.6, '#f08a4b', 66, '#fff0c4']])}
      ${q.land('M-10 250 Q40 230 100 246 Q150 258 204 240 Q262 224 310 242 V480 H-10Z', N ? '#8f9ad6' : '#fdeff0', N ? '#7480c4' : '#f0e2f0')}
      ${[[72, 242, 0.5], [6, 251, 0.55], [186, 247, 0.5], [206, 242, 0.6]].map(([x, y, s], i) => q.puffPine(x, y, s, i % 2 ? '#5fb383' : '#4fa377', i)).join('')}
      ${q.land('M-10 266 C30 262 70 246 122 241 C170 237 210 262 250 262 C275 262 295 256 310 252 V480 H-10Z', q.sn(0), q.sn(2))}
      <path d="M314 222 Q270 238 218 230" stroke="${k.c('#8a5a3c')}" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M276 233 q-8 12 -22 13" stroke="${k.c('#8a5a3c')}" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M312 220 Q270 235.4 224 228" stroke="${q.sn(0)}" stroke-width="2.6" fill="none" stroke-linecap="round"/>
      ${[[252, 248], [257, 250.4], [249, 252.6]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="2.4" fill="${k.c('#ee5a70')}"/><circle cx="${x - 0.7}" cy="${y - 0.7}" r=".7" fill="#fff" opacity=".7"/>`).join('')}
      ${q.owl(256, 231, 1, { asleep: !N })}${q.tweet(232, 229.4, 0.9, '#ee5a63', { flip: true, asleep: N, d: 1.4 })}
      ${q.puffPine(24, 274, 0.95, '#4fa377', 1)}${q.puffPine(50, 282, 1.25, '#5fb383', 2)}${q.puffPine(288, 298, 1.15, '#5fb383', 0)}
      ${tracks}${q.bunny(122, 243, 0.88, { asleep: N })}
      <path d="M160 242 C146 256 196 276 176 304 C150 334 236 356 204 392 C180 422 126 448 140 480 L222 480 C202 452 264 428 252 398 C240 368 190 344 202 318 C214 294 180 268 171 243Z" fill="${k.grad(N ? '#b3a0c6' : '#f8e0c6', N ? '#8d79ac' : '#ecc9a2')}"/>
      ${q.puffPine(84, 336, 1.5, '#4fa377', 1)}${q.puffPine(256, 346, 1.7, '#5fb383', 0)}${q.puffPine(36, 352, 1.1, '#5fb383', 3)}
      ${q.berryBush(128, 356, 1)}${q.berryBush(240, 384, 1.1)}${q.berryBush(282, 446, 1.4)}${q.berryBush(40, 420, 1.3)}
      ${q.bunny(98, 462, 0.9, { flip: true, asleep: N, fur: '#f3dcc4', d: 3 })}
      ${q.shade(98, 476, 56, 6)}${q.land('M46 476 Q56 451 98 449 Q140 451 150 476 Q98 484 46 476Z', q.sn(0), q.sn(1), { crest: false })}
      ${k.meadow(22, 330, 476, ['#ffffff', '#f8a3b6'], onPath)}
      ${[[60, 300, 0.7, 0], [150, 420, 0.8, 1.2], [268, 320, 0.6, 2.2], [30, 380, 0.7, 3], [226, 436, 0.8, 0.6]].map(([x, y, s, d]) => q.sparkle(x, y, s, d)).join('')}
      ${k.fall(12, 'snow', ['#ffffff'], 170, 330)}${k.fireflies(8)}`;
    },
  },

  /* 16 Sharaf, Honour: a row of tall trees on a ridge against the last light, the tallest at
   * the centre, each with a column of light going on above it; at night, the moon behind the
   * tallest. The scene is version 4 in feast-between.mjs (`paint`).
   * `draw` is the earlier valley with the fawn and the fox cub, kept but not used. */
  'feast-sharaf': {
    title: 'Sharaf · Honour',
    paint: (night) => paintBetween('sharaf', 4, night, 'feast-sharaf'),
    sky: ['#bcd8f2', '#f3e3ea', '#ffd6b0', '#ffbf7a'],
    nightSky: ['#10204a', '#1d3a6a', '#2c5a84', '#4a7a94'],
    draw: (k) => {
      const q = makeCute(k), N = k.N;
      const warm = (d, n) => (N ? n : d);
      return `${k.night(`<g class="shim">${[['#7df0c0', 150, 0], ['#a0f0a0', 176, 2], ['#f09ad8', 204, 4]].map(([col, y, d]) => `<path style="animation-delay:-${d}s" d="M-10 ${y} Q60 ${y - 40} 130 ${y - 8} T310 ${y - 30} V${y + 16} Q230 ${y + 6} 150 ${y + 26} T-10 ${y + 34}Z" fill="${col}" opacity=".2"/>`).join('')}</g>`)}
      ${k.stars(60, 240)}${k.sun(150, 236, { r: 30, halo: 124, moon: 'crescent', nightAt: [226, 200] })}
      ${k.cloud(50, 188, 0.9, 5, '#ffe9d6')}${k.cloud(250, 172, 0.8, 14, '#ffe9d6')}
      ${q.softPeak(40, 290, 150, 74, '#c9c2e6', '#ecd0dc')}${q.softPeak(264, 290, 160, 82, '#c2bce4', '#ecd0dc')}
      ${q.flock([[70, 206, 0.8, '#f08a4b', 54, '#fff0c4'], [214, 192, 0.65, '#8f7fd8', 62, '#ece6fb']])}
      ${q.land('M-10 270 C30 266 80 250 138 245 C186 241 214 266 256 266 C280 266 296 260 310 256 V480 H-10Z', warm('#fff8f1', '#ccd3f7'), warm('#fbe2d4', '#8c98d8'))}
      ${q.puffPine(20, 280, 1, '#4fa377', 1)}${q.puffPine(44, 290, 0.75, '#5fb383', 2)}${q.puffPine(284, 282, 1.05, '#5fb383', 0)}
      ${q.fawn(138, 247, 0.95, { rider: q.tweet(-5, -24.4, 0.8, '#6fa8e8', { belly: '#e6f1fd', asleep: N, d: 1.6 }) })}${q.fox(238, 267, 0.85, { asleep: N, d: 2 })}${q.tweet(64, 263, 0.85, '#f08a4b', { belly: '#fff0c4', asleep: N, d: 0.8 })}
      ${q.land('M-10 300 Q80 288 160 296 Q240 304 310 290 V480 H-10Z', warm('#fffaf5', '#c3cbf4'), warm('#f6e6e2', '#8c98d8'))}
      <path d="M86 326 C86 311 214 311 214 326 C214 343 86 343 86 326Z" fill="${k.grad(warm('#ffe2b8', '#a4dcd8'), warm('#f6c4a0', '#74a8d6'))}"/><path class="shim" d="M108 322 q12 4 24 0 M166 332 q14 4 28 0" stroke="#fff" stroke-width="1.4" fill="none" opacity="${N ? 0.4 : 0.7}" stroke-linecap="round"/>
      <g class="q-slide">${q.tweet(118, 326, 0.9, '#8f7fd8', { belly: '#ece6fb', d: 2 })}</g>${q.tweet(184, 330, 0.9, '#ee5a63', { flip: true, d: 0.4 })}
      ${q.land('M-10 356 Q70 344 150 352 Q230 360 310 346 V480 H-10Z', warm('#fffdf9', '#ccd3f7'), warm('#ece9f6', '#8793d4'))}
      ${q.puffPine(36, 396, 1.6, '#4fa377', 1)}${q.puffPine(84, 380, 1.1, '#5fb383', 2)}${q.puffPine(264, 398, 1.7, '#5fb383', 0)}${q.puffPine(216, 384, 1, '#4fa377', 3)}
      ${q.berryBush(150, 408, 1.2)}${q.berryBush(118, 452, 1.4)}${q.berryBush(196, 446, 1.1)}
      ${k.meadow(20, 364, 476, ['#f8a3b6', '#ffffff', '#c9a8f2'])}
      ${[[130, 420, 0.7, 0], [176, 470, 0.8, 1], [60, 440, 0.7, 2], [240, 432, 0.7, 3], [150, 304, 0.6, 1.6], [40, 312, 0.6, 2.6], [268, 316, 0.6, 0.4]].map(([x, y, s, d]) => q.sparkle(x, y, s, d, N ? '#fff6d8' : '#ffd98a')).join('')}
      ${k.fall(8, 'snow', ['#ffffff'], 170, 320)}${k.fireflies(8)}`;
    },
  },

  /* 17 Sulṭán, Sovereignty: one peak over all, crowned by the sun. */
  'feast-sultan': {
    title: 'Sulṭán · Sovereignty',
    sky: ['#b6d6f4', '#e9e3f3', '#ffdfd3', '#ffcbb0'],
    draw: (k) => `${k.stars(50, 220)}${k.sun(150, 196, { r: 24, rays: 24, halo: 116 })}
      ${k.cloud(40, 214, 0.8, 5, '#fff1ee')}${k.cloud(262, 196, 0.9, 14, '#fff1ee')}
      ${k.peak(40, 306, 150, 70, '#b9c4e6')}${k.peak(262, 306, 150, 76, '#b4bfe4')}
      ${k.peak(150, 318, 250, 142, '#a79fdc', { glow: '#e6b8d0' })}
      ${k.birds([[50, 232, 0.8, '#f0a03c', 54], [236, 244, 0.65, '#e2647a', 60], [110, 256, 0.55, '#f0a03c', 66]])}
      ${H(k, SPRING, 1, 296, 7, 1.7)}
      ${[[18, 306, 0.9], [42, 310, 0.7], [68, 306, 0.8], [232, 308, 0.8], [258, 306, 0.95], [284, 310, 0.75]].map(([x, y, s], i) => k.pine(x, y, s, i % 2 ? '#4f9f62' : '#3f8f58', true, i)).join('')}
      ${H(k, SPRING, 2, 316, 6, 3.9)}
      ${k.hill(344, 6, 0.7, '#fffaf6', '#e9ecf8')}
      ${k.pine(40, 372, 1.5, '#3f8f58', true, 1)}${k.pine(262, 376, 1.6, '#4f9f62', true, 3)}${k.pine(96, 362, 1, '#4f9f62', true, 2)}
      ${[[150, 366], [196, 392], [120, 420], [220, 440], [70, 452]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="24" ry="5" fill="${k.c('#9bd183')}" opacity=".7"/>`).join('')}
      ${k.meadow(30, 350, 476, ['#ffffff', '#ffc24d', '#b79cf0'])}
      ${k.tulips([[150, 372, 18, '#b79cf0'], [162, 376, 14, '#ffc24d'], [200, 400, 20, '#b79cf0']])}
      ${k.fall(8, 'snow', ['#ffffff'], 180, 320)}${k.fireflies(10)}`,
  },

  /* 18 Mulk, Dominion: a wide valley of fields waking, a river through it. */
  'feast-mulk': {
    title: 'Mulk · Dominion',
    sky: ['#b9def5', '#e3f0f3', '#fdf0d2', '#ffe0b4'],
    draw: (k) => `${k.stars()}${k.sun(226, 204, { r: 24, halo: 92 })}
      ${k.cloud(60, 160, 0.9, 5)}${k.cloud(150, 196, 0.6, 14)}${k.cloud(270, 150, 0.7, 9)}
      ${k.rainbow(84, 276, 84)}
      ${k.peak(250, 280, 140, 50, '#b8cbe6')}${k.peak(40, 280, 120, 40, '#c2d2ea')}
      ${k.birds([[150, 184, 0.75, '#e2647a', 54], [40, 216, 0.6, '#5d9bd8', 60], [262, 236, 0.55, '#7d6fd0', 66]])}
      ${k.hill(266, 6, 1.1, '#d6ecc4', '#bfe2a6')}${k.hill(280, 5, 2.9, '#f3e6a2', '#e6d680', { wash: false })}
      ${k.hill(292, 5, 0.3, '#a9d98a', '#93cc74', { wash: false })}${k.hill(306, 5, 4.2, '#d8e69a', '#c4d87c', { wash: false })}
      ${k.round(30, 296, 0.6, ['#a6db82', '#cdeea6'], 0)}${k.round(96, 290, 0.5, ['#a6db82', '#cdeea6'], 2)}${k.round(270, 298, 0.65, ['#a6db82', '#cdeea6'], 1)}
      ${k.hill(320, 5, 2.0, '#8fcf74', '#7cc162')}
      ${k.water(RIVER, '#a9dcf5', '#6fbfe8', 'M178 300 q10 4 20 0 M196 352 q14 5 28 0 M206 420 q18 6 36 0')}
      ${[[0, 300, 150, 300], [0, 312, 160, 314], [226, 296, 300, 294], [230, 310, 300, 312]].map(([a, b, d, e]) => `<path d="M${a} ${b} L${d} ${e}" stroke="${k.c('#5aa84c')}" stroke-width="1.6" stroke-dasharray="1 5" stroke-linecap="round" opacity=".7"/>`).join('')}
      ${k.grass(40, 326, 476, inRiver)}${k.meadow(90, 328, 476, ['#b79cf0', '#ffc24d', '#ffffff', '#9a7fd8'], inRiver)}
      ${k.tulips([[60, 348, 16, '#b79cf0'], [72, 352, 12, '#ffc24d'], [84, 347, 17, '#9a7fd8'], [120, 400, 20, '#ffc24d'], [134, 406, 16, '#b79cf0'], [40, 446, 24, '#9a7fd8'], [56, 452, 18, '#ffc24d']])}
      ${k.butterflies([[110, 262, '#ffc866'], [240, 276, '#c9a8f2']])}${k.fireflies(16)}`,
  },

  /* Ayyám-i-Há: days of joy and giving; garlands, rainbows, everything in flower. */
  'feast-ayyamiha': {
    title: 'Ayyám-i-Há',
    sky: ['#bfe3f7', '#e9e6f7', '#ffe3ea', '#ffd6c2'],
    draw: (k) => {
      const garland = (x0, x1, y, sag, cols) => `<path d="M${x0} ${y} Q${(x0 + x1) / 2} ${y + sag * 2} ${x1} ${y}" stroke="${k.c('#62a95a')}" stroke-width="1.4" fill="none"/>` + Array.from({ length: 9 }, (_, i) => {
        const t = (i + 0.5) / 9, x = x0 + (x1 - x0) * t, yy = y + sag * 4 * t * (1 - t) * 1 + 0;
        return k.N ? `<circle class="tw" style="animation-delay:-${i * 0.5}s" cx="${k.f(x)}" cy="${k.f(yy + 3)}" r="3.2" fill="${cols[i % cols.length]}"/><circle cx="${k.f(x)}" cy="${k.f(yy + 3)}" r="7" fill="${cols[i % cols.length]}" opacity=".2"/>`
          : `<circle cx="${k.f(x)}" cy="${k.f(yy + 3)}" r="3.6" fill="${cols[i % cols.length]}"/><circle cx="${k.f(x)}" cy="${k.f(yy + 3)}" r="1.3" fill="#fff6c8"/>`;
      }).join('');
      const lights = ['#f47f9a', '#ffc24d', '#8fc7f2', '#b79cf0', '#8fd6a0'];
      return `${k.stars()}${k.sun(226, 204, { r: 24, halo: 92 })}
      ${k.cloud(54, 150, 0.8, 5)}${k.cloud(268, 150, 0.7, 14)}
      ${k.rainbow(140, 282, 118, { w: 6.2 })}${k.rainbow(140, 282, 150, { w: 3, op: 0.4 })}
      ${k.day([[40, 190], [110, 160], [190, 176], [270, 214], [150, 226]].map(([x, y], i) => `<path class="tw" style="animation-delay:-${i * 0.9}s" transform="translate(${x} ${y}) scale(.8)" d="M0 -6 L1.4 -1.4 6 0 1.4 1.4 0 6 -1.4 1.4 -6 0 -1.4 -1.4Z" fill="#ffd98a"/>`).join(''))}
      ${H(k, SPRING, 0, 264, 8, 0.9)}
      ${k.birds([[50, 200, 0.8, '#e2647a', 50], [196, 176, 0.7, '#5d9bd8', 58], [120, 222, 0.6, '#f0a03c', 62], [262, 240, 0.55, '#7d6fd0', 56]])}
      ${H(k, SPRING, 1, 282, 6, 2.9)}
      ${k.blossom(34, 306, 1.2, BLOOM, 0)}${k.blossom(150, 300, 1, ['#c9a8f2', '#e0cdf8', '#b08ce6'], 2)}${k.blossom(266, 306, 1.2, ['#ffd98a', '#fff0c4', '#ffc24d'], 4)}
      ${garland(40, 148, 250, 9, lights)}${garland(152, 262, 250, 9, lights)}
      ${H(k, SPRING, 2, 306, 5, 4.8)}
      ${k.grass(40, 310, 476)}${k.meadow(130, 312, 476, ['#f47f9a', '#ffc24d', '#b79cf0', '#ffffff', '#8fc7f2'])}
      ${k.tulips([[84, 330, 20, '#f47f9a'], [98, 334, 15, '#ffc24d'], [202, 332, 20, '#b79cf0'], [216, 336, 15, '#f47f9a'], [60, 400, 24, '#ffc24d'], [76, 406, 18, '#b79cf0'], [226, 410, 24, '#f47f9a'], [150, 440, 28, '#ffc24d'], [166, 446, 22, '#f47f9a']])}
      ${k.butterflies([[92, 270, '#f7a1c4'], [206, 280, '#8fc7f2'], [150, 262, '#ffc866'], [60, 300, '#c9a8f2', 0.8], [246, 300, '#f7a1c4', 0.8]])}${k.fireflies(22, 180, 440, '#ffd0a0')}`;
    },
  },

  /* 19 'Alá', Loftiness: peaks above a sea of cloud at sunrise. */
  'feast-ala': {
    title: "'Alá' · Loftiness",
    sky: ['#9fcdf3', '#d5e4f6', '#ffe2cf', '#ffc7a0'],
    draw: (k) => {
      const bank = (y, tint, d) => [-20, 30, 84, 136, 190, 244, 296].map((x, i) => k.cloud(x + (i % 2) * 8, y + (i % 3) * 4, 1.5, d + i * 3, tint)).join('');
      return `${k.stars(60, 240)}${k.sun(150, 244, { r: 28, rays: 22, halo: 124, nightAt: [150, 190] })}
      ${k.peak(50, 300, 150, 96, '#b4bde6', { glow: '#e9c2d2' })}${k.peak(254, 300, 160, 108, '#aeb6e4', { glow: '#e9c2d2' })}
      ${k.birds([[50, 190, 0.8, '#e2647a', 52], [130, 176, 0.65, '#7d6fd0', 58], [214, 196, 0.7, '#f0a03c', 62], [270, 222, 0.5, '#5d9bd8', 66], [100, 228, 0.5, '#e2647a', 70]])}
      ${bank(276, '#ffe9de', 0)}
      ${k.peak(150, 330, 150, 70, '#a39cdc', { glow: '#e6b8d0' })}
      ${bank(298, '#fff4ec', 7)}${bank(322, '#ffffff', 13)}
      ${H(k, SPRING, 2, 356, 10, 2.3)}
      ${k.pine(30, 380, 1.5, '#3f8f58', false, 1)}${k.pine(72, 372, 1, '#4f9f62', false, 2)}${k.pine(270, 382, 1.6, '#4f9f62', false, 0)}
      ${H(k, SPRING, 3, 392, 7, 4.0)}
      ${k.grass(30, 396, 476)}${k.meadow(80, 398, 476, ['#b79cf0', '#ffc24d', '#ffffff', '#f47f9a'])}
      ${k.tulips([[110, 420, 20, '#b79cf0'], [124, 426, 15, '#ffc24d'], [196, 424, 20, '#f47f9a'], [150, 452, 26, '#b79cf0'], [226, 456, 22, '#ffc24d']])}
      ${k.butterflies([[150, 372, '#ffc866'], [210, 388, '#f7a1c4']])}${k.fireflies(14, 340, 460)}`;
    },
  },
};

/** One scene as a whole SVG file, from whichever file draws that month now; the painted kit is the fallback. */
export function paintFeast(id, night) {
  if (VIRTUE_IDS.includes(id)) return paintVirtue(id, night);
  const scene = FEAST_SCENES[id];
  if (scene.paint) return scene.paint(night);
  const k = makeKit(night, 7);
  const body = scene.draw(k);
  return k.svg(id, scene.title, scene.sky, scene.nightSky, body);
}
