/**
 * Game-deck covers, painted in the style of the month scenes.
 *
 *   paintGame('welcome-circle', false)  → the day SVG
 *   paintGame('welcome-circle', true)   → the night SVG
 *
 * The 21 game decks used to have covers with round mascots ("friends") and
 * objects. The owner asked on 2026-12-23 for them to match Daily's month
 * scenes, so each is now a landscape drawn with the same kit
 * (feast-between.mjs) and the same shared pieces (feast-virtues.mjs): the land
 * and the sky lead, and the deck's idea is worked into them as light. Where a
 * cover had friends, it now has small lights.
 *
 * scripts/build-svg-covers.mjs writes the files (npm run covers:svg).
 *
 * The same rules as the month scenes hold:
 * - No people or figures, no animals, no religious symbols, no text.
 * - No SVG filters. Softness comes from gradients and overlapping shapes.
 * - Animations move only transform and opacity, and every moving part is drawn
 *   where it rests, so the still frame under prefers-reduced-motion is whole.
 * - Every colour is given twice, `of(day, night)`: the night is the same place
 *   under the moon, not the day picture dimmed.
 * - A cover is the whole 300 × 480 picture (the month scenes are also Daily's
 *   banner, so their heart sits in a narrow band; these use all of the card).
 */
import { makeKit } from './feast-between.mjs';
import { tools } from './feast-virtues.mjs';

const f = (n) => Math.round(n * 100) / 100;
/** A sky: four colours from the top of the picture down to the horizon, by day and by night. */
const sky = (day, night) => ({ day: day.map((c, i) => [[0, 0.3, 0.5, 0.62][i], c]), night: night.map((c, i) => [[0, 0.3, 0.5, 0.62][i], c]) });

/* ---------- land colours, far to near, each [day, night] ---------- */
const GREEN = [['#dcefd0', '#4a6c9c'], ['#cbe7bd', '#42638f'], ['#b6dea8', '#395a82'], ['#a2d397', '#305074'], ['#8fc888', '#284665'], ['#7dbc7c', '#213c58']];
const LILAC = [['#ece4f8', '#5a62b4'], ['#dfd4f4', '#4f57a8'], ['#d0c4ee', '#444c9a'], ['#c0b4e6', '#3a428c'], ['#b0a4de', '#31397e'], ['#a094d4', '#293070']];
const ROSE = [['#fbe3ec', '#6c5eae'], ['#f6d2e2', '#5f52a2'], ['#efc0d6', '#524694'], ['#e6aec8', '#463c86'], ['#dc9eba', '#3b3378'], ['#d090ae', '#322b6a']];
const GOLD = [['#f8eebc', '#646a9e'], ['#f4e2a0', '#5a6094'], ['#eed488', '#505688'], ['#e6c574', '#464c7c'], ['#dcb662', '#3d4270'], ['#d0a854', '#343964']];
const SNOW = [['#f7f0f9', '#8a94d2'], ['#eee6f7', '#7a84c6'], ['#e2dcf3', '#6a74ba'], ['#d5d3ef', '#5c66ae'], ['#c8caeb', '#5058a0'], ['#bbc0e6', '#454c92']];
/** Pastel lights, each [day, night]: butter, lilac, mint, sky, rose, peach. */
const TINTS = [['#ffe08a', '#f2dc9c'], ['#c2aef4', '#b0a2ee'], ['#9be0cc', '#8fd2c4'], ['#a3c9f6', '#98bcf0'], ['#f7a9c6', '#e6a2c4'], ['#f9bb9c', '#eab09a']];

/* ---------- pieces these covers share ---------- */
/** Layers of land, far to near. Rows are [y0, amp, phase, wavelength]; `cols` has one more colour than rows. */
const lands = (k, t, cols, rows, line = k.of(0.7, 0.3)) => rows.map(([y0, amp, ph, wl], i) =>
  t.hill(y0, amp, ph, wl, k.of(...cols[i]), k.of(...cols[i + 1]), { line: line * (0.55 + (0.45 * i) / Math.max(1, rows.length - 1)) }));
/** A light of its own colour, breathing: a soft glow and a bright core. */
const light = (k, x, y, r, tint, { seconds = 8, delay = 0, a = k.of(0.95, 0.78), core = true } = {}) =>
  `<g class="${k.loop('50%{transform:scale(1.14);opacity:.72}', seconds)}" ${k.at(x, y, delay)}><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${k.radial([[0, tint, a], [0.4, tint, a * 0.5], [1, tint, 0]])}"/>${core ? `<circle cx="${f(x)}" cy="${f(y)}" r="${f(Math.max(0.9, r * 0.13))}" fill="#fffef4"/>` : ''}</g>`;
/** Things that brighten one after another, `turn` seconds each; `draw(point, i)` draws one where it rests. */
const inTurn = (k, list, turn, draw) => {
  const T = list.length * turn, share = 100 / list.length;
  const cls = k.loop(`0%,${f(share * 1.8)}%,100%{opacity:.62;transform:scale(.86)}${f(share * 0.6)}%{opacity:1;transform:scale(1.3)}`, T, 'linear');
  return list.map((p, i) => `<g class="${cls}" style="transform-origin:${f(p[0])}px ${f(p[1])}px;animation-delay:-${f(T - i * turn)}s">${draw(p, i)}</g>`).join('');
};
/** A soft pool of light lying on the ground. */
const pool = (k, x, y, rx, ry, col, a, seconds = 11) => `<ellipse class="${k.loop('50%{opacity:.66}', seconds)}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${k.radial([[0, col, a], [0.5, col, a * 0.5], [1, col, 0]])}"/>`;
/** Points along a path from `a` to `b`, bowing sideways by `bow`. */
const arc = ([ax, ay], [bx, by], steps, bow = 0) => Array.from({ length: steps + 1 }, (_, i) => {
  const s = i / steps, len = Math.hypot(bx - ax, by - ay) || 1, lift = Math.sin(Math.PI * s) * bow;
  return [f(ax + (bx - ax) * s - ((by - ay) / len) * lift), f(ay + (by - ay) * s + ((bx - ax) / len) * lift)];
});
/** A flower on a tall stem, swaying: five petals round a bright heart, in a soft glow. */
const bloom = (k, x, y, h, col, d = 0, s = 1) => {
  const top = y - h;
  return `<g class="${k.loop('50%{transform:rotate(2.6deg)}', 6.5)}" ${k.at(x, y, d)}>
      <path d="M${x} ${y} q${f(-h * 0.07)} ${f(-h / 2)} 0 ${-h}" stroke="${k.of('#6dae6e', '#2f6c70')}" stroke-width="${f(1.5 * s)}" fill="none" stroke-linecap="round"/>
      <path d="M${x} ${f(y - h * 0.38)} q${f(8 * s)} ${f(-7 * s)} ${f(12 * s)} ${f(-1 * s)} q${f(-7 * s)} ${f(4 * s)} ${f(-12 * s)} ${f(1 * s)}Z" fill="${k.of('#7fbf7c', '#35787a')}"/>
      <circle cx="${x}" cy="${top}" r="${f(15 * s)}" fill="${k.radial([[0, col, k.of(0.6, 0.5)], [1, col, 0]])}"/>
      ${[0, 1, 2, 3, 4].map((i) => `<ellipse cx="${x}" cy="${f(top - 4.6 * s)}" rx="${f(2.9 * s)}" ry="${f(4.4 * s)}" fill="${col}" transform="rotate(${i * 72} ${x} ${top})"/>`).join('')}
      <circle cx="${x}" cy="${top}" r="${f(2.3 * s)}" fill="${k.of('#fff6c8', '#fff3c4')}"/></g>`;
};
const tint = (k, i) => k.of(...TINTS[i % TINTS.length]);

/* ---------- the scenes ---------- */
const SCENES = {
  /* Welcome Circle: easy openers for newcomers and old friends. */
  'welcome-circle': {
    title: 'six lights gathered in a ring on a meadow at morning', seed: 53,
    sky: sky(['#e6ecfa', '#fbeee6', '#ffe2cc', '#ffd3b2'], ['#151a48', '#232a68', '#3b3a84', '#5c4f98']),
    draw: (k, t) => {
      const { of } = k, C = [150, 356];
      const [far, mid, near] = lands(k, t, GREEN, [[246, 11, 0.6, 72], [266, 8, 2.4, 58], [292, 7, 4.1, 80]]);
      const seats = TINTS.map((_, i) => {
        const a = (i / 6) * Math.PI * 2 - Math.PI / 2 + 0.2;
        return { x: C[0] + Math.cos(a) * 92, y: C[1] + Math.sin(a) * 38, i, s: 0.8 + 0.28 * (Math.sin(a) + 1) };
      }).sort((p, q) => p.y - q.y);
      return [
        k.stars(42, 226), k.sun(216, 148, { r: 24, halo: 108, nightAt: [216, 134], moonR: 18 }),
        k.cloud(60, 110, 0.8, { d: 7 }), k.cloud(140, 176, 0.5, { d: 21, a: of(0.8, 0.45) }),
        far.svg, k.mist(80, 262, 100, 9, of('#ffffff', '#aab4ea'), of(0.6, 0.2), 16, 36), mid.svg, near.svg,
        t.dots(60, 300, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8')], { r1: 1.8 }),
        k.wash(C[0], C[1], 128, 56, of('#fff4c2', '#f1dea4'), of(0.8, 0.3), 0, -4, 12),
        ...Array.from({ length: 3 }, (_, i) => k.ring(C[0], C[1], 14, 150, 27, (i + 0.4) / 3, k.band(of('#f6c88c', '#f4dca4')), of(0.85, 0.6), 0.41)),
        `<ellipse class="${k.loop('50%{opacity:.45}', 10)}" cx="${C[0]}" cy="${C[1]}" rx="92" ry="38" fill="none" stroke="${of('#ffffff', '#fff3c4')}" stroke-width="1.6" opacity="${of(0.9, 0.5)}"/>`,
        ...seats.map(({ x, y, i, s }) => light(k, x, y, 26 * s, tint(k, i), { seconds: 8 + (i % 3), delay: i * 1.4 }) + k.lamp(f(x), f(y), 0.6 * s, 7 + (i % 3), i * 1.7)),
        k.lamp(C[0], C[1], 1.25, 8, 2),
        k.motes(12, (a, b) => [70 + a * 160, 250 + b * 130]),
        ...[[40, 200, 0.7, 0], [262, 236, 0.6, 2.2], [112, 132, 0.6, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* What Would You Do?: hypothetical dilemmas. */
  'what-would-you-do': {
    title: 'a path through a meadow that parts in two, each way toward its own light', seed: 59,
    sky: sky(['#dcebfb', '#f3eef6', '#ffe9d6', '#ffdcc0'], ['#131a48', '#222a6a', '#383c88', '#57509a']),
    draw: (k, t) => {
      const { of } = k, sand = k.linear([[0, of('#fff6e2', '#b9aedc')], [1, of('#f2dab0', '#877cb8')]]);
      const [far, mid, near] = lands(k, t, GREEN, [[258, 9, 1.4, 70], [278, 7, 3.3, 54], [304, 6, 0.4, 84]]);
      const warm = of('#ffd27a', '#f1d79a'), cool = of('#9fc4f8', '#a9b6f6');
      const left = [[82, 262, 3], [94, 284, 7], [120, 320, 14], [144, 362, 24], [150, 420, 42], [150, 494, 70]];
      const right = [[222, 258, 3], [210, 282, 7], [182, 318, 14], [156, 362, 24], [150, 420, 42], [150, 494, 70]];
      return [
        k.stars(44, 236),
        k.wash(82, 236, 96, 84, warm, of(0.85, 0.3), 4, -3, 13), k.wash(222, 232, 96, 84, cool, of(0.8, 0.32), -4, -3, 15),
        k.cloud(150, 118, 0.8, { d: 9 }), k.cloud(40, 150, 0.5, { d: 20, a: of(0.8, 0.4) }), k.cloud(266, 136, 0.55, { d: 3, a: of(0.8, 0.4) }),
        far.svg,
        light(k, 82, far.y(82) - 2, 30, warm, { seconds: 9 }), light(k, 222, far.y(222) - 2, 30, cool, { seconds: 11, delay: 3 }),
        mid.svg, near.svg,
        t.dots(56, 310, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#c2aef4', '#9a86c8')], { r1: 1.8 }),
        t.stream(left, sand), t.stream(right, sand),
        k.seek(arc([150, 372], [92, 280], 4, 8), 1, 26, 0, 1.5), k.seek(arc([150, 372], [212, 278], 4, -8), 1, 26, 13, 1.5),
        pool(k, 150, 376, 44, 16, of('#fff4c2', '#f1dea4'), of(0.9, 0.4)), k.lamp(150, 372, 1, 7, 1),
        t.round(34, 318, 1.3, [of('#8fca88', '#2f5f76'), of('#b6dea8', '#44788c')], { d: 1 }), t.round(270, 312, 1.1, [of('#8fca88', '#2f5f76'), of('#b6dea8', '#44788c')], { d: 3 }),
        k.motes(10, (a, b) => [40 + a * 220, 250 + b * 150]),
        ...[[58, 190, 0.6, 0], [246, 196, 0.6, 1.8], [150, 200, 0.5, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Would You Rather: two options, one choice. */
  'would-you-rather': {
    title: 'two standing lights, each its own colour, and one small light before them', seed: 61,
    sky: sky(['#e4e0fb', '#efe4f8', '#f9e2ee', '#fbd6e0'], ['#141742', '#20215e', '#33307a', '#51438e']),
    draw: (k, t) => {
      const { of } = k, teal = of('#5fc8ba', '#7fd8cc'), coral = of('#f59a8e', '#f2a79c');
      const [far, mid, near] = lands(k, t, LILAC, [[292, 8, 2.1, 76], [316, 6, 0.3, 60], [344, 5, 3.6, 90]]);
      return [
        k.stars(48, 270), k.sun(150, 96, { r: 16, halo: 84, moon: 'crescent', nightAt: [150, 84], moonR: 15 }),
        k.cloud(52, 132, 0.6, { d: 4, a: of(0.8, 0.4) }), k.cloud(252, 150, 0.6, { d: 16, a: of(0.8, 0.4) }),
        far.svg, mid.svg,
        k.wash(100, 276, 70, 110, teal, of(0.42, 0.3), -3, 0, 12), k.wash(200, 276, 70, 110, coral, of(0.42, 0.3), 3, 0, 14),
        k.upright(100, 186, 340, 5, teal, of(0.95, 0.85), 15, 0), k.upright(200, 186, 340, 5, coral, of(0.95, 0.85), 15, 7.5),
        near.svg,
        pool(k, 100, 346, 42, 12, teal, of(0.7, 0.5), 10), pool(k, 200, 346, 42, 12, coral, of(0.7, 0.5), 12),
        ...Array.from({ length: 2 }, (_, i) => k.ring(100, 346, 8, 60, 20, (i + 0.3) / 2, k.band(teal), of(0.7, 0.5), 0.3)),
        ...Array.from({ length: 2 }, (_, i) => k.ring(200, 346, 8, 60, 20, (i + 0.8) / 2, k.band(coral), of(0.7, 0.5), 0.3)),
        k.seek(arc([150, 408], [104, 352], 3, 6), 1, 22, 0, 1.4), k.seek(arc([150, 408], [196, 352], 3, -6), 1, 22, 11, 1.4),
        pool(k, 150, 412, 36, 12, of('#fff4c2', '#f1dea4'), of(0.8, 0.4)), k.lamp(150, 408, 0.9, 7, 2),
        k.specks(22, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 350 + b * 124], 0.5, 1.2),
        k.motes(8, (a, b) => [70 + a * 160, 190 + b * 140]),
        ...[[40, 220, 0.6, 0], [262, 232, 0.6, 2], [150, 170, 0.5, 1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Hot Seat: personal questions. */
  'hot-seat': {
    title: 'one shaft of light falling on a single place, and a small light standing in it', seed: 67,
    sky: sky(['#f4e2f4', '#fbe6ee', '#ffe2e0', '#ffd4d0'], ['#171643', '#27215e', '#3d2f78', '#5c428c']),
    draw: (k, t) => {
      const { of } = k, gold = of('#fff1b4', '#f3e4b0');
      const [far, mid, near] = lands(k, t, ROSE, [[296, 7, 0.9, 80], [322, 6, 2.8, 62], [352, 5, 4.6, 96]]);
      return [
        k.stars(46, 276),
        k.cloud(46, 120, 0.7, { d: 5, a: of(0.8, 0.4) }), k.cloud(256, 164, 0.6, { d: 17, a: of(0.8, 0.4) }),
        far.svg, mid.svg, near.svg,
        t.beam(150, 26, 150, 190, -10, 400, gold, of(0.6, 0.2), 9), t.beam(150, 12, 150, 96, -10, 396, of('#ffffff', '#fff6dc'), of(0.5, 0.14), 13, 4),
        pool(k, 150, 388, 104, 28, gold, of(0.95, 0.42), 9),
        ...Array.from({ length: 3 }, (_, i) => k.ring(150, 388, 12, 132, 24, (i + 0.4) / 3, k.band(of('#f0a8a0', '#f4dca4')), of(0.8, 0.55), 0.27)),
        k.lamp(150, 380, 1.5, 8, 1),
        k.motes(14, (a, b) => [118 + a * 64, 120 + b * 230]),
        k.specks(24, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 330 + b * 144], 0.5, 1.2),
        ...[[52, 214, 0.6, 0], [246, 236, 0.6, 2.4], [84, 300, 0.5, 1.2], [226, 306, 0.5, 3.4]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Story Harvest: memories and stories from your life. */
  'story-harvest': {
    title: 'a ripe field at the end of the day, and lights lifting from its furrows', seed: 71,
    sky: sky(['#cfe2f6', '#f1e8e6', '#ffe6b8', '#ffd08c'], ['#121a48', '#212b6a', '#3a4390', '#5e5ea6']),
    draw: (k, t) => {
      const { of } = k, V = [150, 270];
      const far = t.hill(262, 6, 1.1, 74, of('#dfe6b4', '#4c649c'), of('#d2dca0', '#435a90'));
      const furrows = Array.from({ length: 15 }, (_, i) => `M${V[0]} ${V[1]} L${-90 + i * 34.3} 490`).join(' ');
      const fruit = [of('#f0a04e', '#3f6a8c'), of('#f8c878', '#5a86a4')];
      return [
        k.stars(42, 234),
        t.fan(V[0], of(252, 210), 200, { a: of(0.55, 0.14), seconds: 27 }), k.sun(V[0], 252, { r: 26, halo: 124, nightAt: [V[0], 210], moonR: 18 }),
        k.cloud(52, 176, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(250, 150, 0.6, { d: 18, a: of(0.85, 0.4) }),
        far.svg,
        k.land('M-10 272 C60 266 110 270 150 269 C200 268 250 270 310 273 V490 H-10Z', [[0, of('#f6e2a0', '#5c6298')], [0.35, of('#eed084', '#4c5288')], [1, of('#deb866', '#3a4074')]], { line: of(0.7, 0.3) }),
        `<path d="${furrows}" fill="none" stroke="${of('#fff6d0', '#c9d0f4')}" stroke-width="1.4" opacity="${of(0.7, 0.26)}"/>`,
        k.wash(V[0], 300, 120, 46, of('#fff3c4', '#f1dea4'), of(0.7, 0.24), 0, 4, 12),
        t.round(30, 292, 1.3, fruit, { d: 1, fruit: of('#f47f7a', '#f1dea4') }), t.round(272, 288, 1.1, fruit, { d: 2, fruit: of('#f47f7a', '#f1dea4') }),
        t.round(46, 398, 2.1, fruit, { d: 3, fruit: of('#f47f7a', '#f1dea4') }),
        ...[[96, 372, -18], [176, 404, 14], [228, 352, 22], [132, 332, -6]].map(([x, y, dx], i) => k.seek(arc([x, y], [x + dx, y - 190], 4, i % 2 ? 12 : -12), 1, 24 + i * 5, i * 6, 1.6 - i * 0.15)),
        t.drift(14, [of('#f29a4a', '#b9a8d8'), of('#e9b949', '#c9d0f4'), of('#e0604f', '#9a86c8')], 150, 330, { seconds: 13 }),
        k.motes(16, (a, b) => [20 + a * 260, 290 + b * 150]),
        ...[[108, 318, 0.6, 0], [204, 330, 0.6, 2], [150, 372, 0.7, 1], [250, 430, 0.7, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#fff6d0', '#fff6d8'))),
      ].join('');
    },
  },

  /* Gratitude Garden: noticing daily blessings. */
  'gratitude-garden': {
    title: 'tall flowers swaying in a garden at morning, each in its own small glow', seed: 73,
    sky: sky(['#d6eef6', '#e6f4ee', '#f8f0d6', '#ffe6c0'], ['#101c48', '#1c2f68', '#2f4a86', '#4d689c']),
    draw: (k, t) => {
      const { of } = k;
      const [far, mid, near] = lands(k, t, GREEN, [[262, 9, 0.2, 66], [288, 7, 2.9, 52], [330, 6, 4.9, 88]]);
      const cols = [of('#f7a9c6', '#e6a2c4'), of('#ffffff', '#dfe6ff'), of('#c2aef4', '#b0a2ee'), of('#ffd166', '#f2dc9c'), of('#f9a58c', '#eab09a'), of('#a3c9f6', '#98bcf0')];
      const back = [[36, 346, 46, 0.7], [84, 338, 58, 0.75], [128, 344, 44, 0.7], [182, 340, 62, 0.78], [226, 346, 48, 0.7], [270, 340, 56, 0.75]];
      const front = [[58, 448, 96, 1.2], [112, 462, 124, 1.35], [170, 452, 104, 1.25], [224, 466, 136, 1.4], [272, 450, 92, 1.15], [20, 470, 84, 1.1]];
      return [
        k.stars(40, 236), k.sun(222, 150, { r: 24, halo: 112, nightAt: [222, 132], moonR: 18 }),
        k.cloud(58, 128, 0.8, { d: 6 }), k.cloud(128, 190, 0.5, { d: 19, a: of(0.8, 0.4) }),
        far.svg, k.mist(210, 280, 96, 9, of('#ffffff', '#aab4ea'), of(0.6, 0.2), -16, 38), mid.svg, near.svg,
        t.dots(70, 296, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8'), of('#c2aef4', '#8a7cc0')], { r1: 1.9 }),
        ...back.map(([x, y, h, s], i) => bloom(k, x, y, h, cols[(i + 2) % cols.length], i * 1.1, s)),
        k.wash(150, 400, 150, 40, of('#fff4c2', '#f1dea4'), of(0.5, 0.2), 6, 0, 14),
        ...front.map(([x, y, h, s], i) => bloom(k, x, y, h, cols[i % cols.length], i * 0.9 + 0.4, s)),
        k.motes(14, (a, b) => [20 + a * 260, 250 + b * 170]),
        ...[[44, 214, 0.6, 0], [262, 240, 0.6, 2.2], [150, 300, 0.5, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Virtue Charades: act out virtues while friends guess. */
  'virtue-charades': {
    title: 'one light on a rise, sending out rings of changing colour, and three small lights that watch', seed: 79,
    sky: sky(['#dfe0fb', '#ece2f8', '#f9e4ea', '#ffdccc'], ['#141844', '#202460', '#35347c', '#544890']),
    draw: (k, t) => {
      const { of } = k, S = [196, 276];
      const [far, mid] = lands(k, t, LILAC, [[280, 8, 1.7, 72], [300, 6, 3.9, 56]]);
      const knoll = k.crest((x) => 330 - 46 * Math.exp(-(((x - S[0]) / 62) ** 2)) + Math.sin(x / 40) * 3);
      const near = k.ridge(380, 6, 0.8, 90);
      const watchers = [[50, 392, 4], [92, 410, 2], [130, 394, 0]];
      return [
        k.stars(46, 262), k.sun(64, 120, { r: 18, halo: 88, moon: 'crescent', nightAt: [64, 108], moonR: 15 }),
        k.cloud(232, 124, 0.7, { d: 8, a: of(0.8, 0.4) }), k.cloud(140, 170, 0.5, { d: 20, a: of(0.8, 0.4) }),
        far.svg, mid.svg,
        t.beam(96, 8, S[0], 96, -10, S[1] + 22, of('#fff1b4', '#f3e4b0'), of(0.34, 0.12), 10), t.beam(284, 8, S[0], 96, -10, S[1] + 22, of('#fff1b4', '#f3e4b0'), of(0.34, 0.12), 12, 5),
        ...[0, 1, 2, 3].map((i) => k.ring(S[0], S[1], 10, 104, 16, (i + 0.3) / 4, k.band(tint(k, [4, 0, 2, 1][i])), of(0.95, 0.7), 1)),
        k.land(knoll.d, [[0, of('#cbbfee', '#444c9a')], [0.4, of('#bcb0e6', '#3a428c')]], { line: of(0.75, 0.32) }),
        pool(k, S[0], 288, 50, 12, of('#fff4c2', '#f1dea4'), of(0.9, 0.4)), k.lamp(S[0], S[1], 1.5, 7, 0),
        k.land(near.d, [[0, of('#b0a4de', '#31397e')], [0.4, of('#a094d4', '#293070')]], { line: of(0.7, 0.3) }),
        ...watchers.map(([x, y, i]) => pool(k, x, y + 4, 26, 8, tint(k, i), of(0.7, 0.45), 9 + i) + light(k, x, y, 16, tint(k, i), { seconds: 7 + i, delay: i }) + k.lamp(x, y, 0.55, 6 + i, i * 1.3)),
        k.specks(22, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 384 + b * 92], 0.5, 1.2),
        k.motes(10, (a, b) => [120 + a * 150, 180 + b * 130]),
        ...[[262, 220, 0.6, 0], [112, 236, 0.6, 2.1], [248, 420, 0.6, 1.2]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Draw That!: sketch the clue while your team guesses. */
  'draw-that': {
    title: 'a line of colour that draws itself across the morning sky, dab by dab', seed: 83,
    sky: sky(['#f3ecf6', '#fdf0e8', '#ffe6d6', '#ffd8c4'], ['#161a48', '#252a68', '#3c3a84', '#5c4e96']),
    draw: (k, t) => {
      const { of } = k, count = 46, turn = 0.34, T = 34;
      const [far, mid, near] = lands(k, t, GREEN, [[330, 8, 1.2, 74], [352, 6, 3.4, 58], [384, 6, 0.3, 92]]);
      // the stroke: a flourish from the land up into the sky, then round and away
      const at = (s) => [34 + 226 * s + 40 * Math.sin(s * Math.PI * 3.2), 318 - 214 * s + 52 * Math.sin(s * Math.PI * 3.2 + 1.5)];
      const draws = k.loop(`0%{opacity:0;transform:scale(.4)}2%{opacity:1;transform:scale(1.25)}4%{transform:scale(1)}60%{opacity:1}70%,100%{opacity:0}`, T, 'linear');
      const ramp = [of('#f7a9c6', '#e6a2c4'), of('#f9bb9c', '#eab09a'), of('#ffd98a', '#f2dc9c'), of('#9be0cc', '#8fd2c4'), of('#a3c9f6', '#98bcf0'), of('#c2aef4', '#b0a2ee')];
      const dabs = Array.from({ length: count }, (_, i) => {
        const s = i / (count - 1), [x, y] = at(s), r = 2.6 + 4.6 * Math.sin(Math.PI * s) ** 0.7, col = ramp[Math.min(ramp.length - 1, Math.floor(s * ramp.length))];
        return `<g class="${draws}" style="transform-origin:${f(x)}px ${f(y)}px;animation-delay:-${f(T - i * turn)}s"><circle cx="${f(x)}" cy="${f(y)}" r="${f(r * 2.6)}" fill="${k.radial([[0, col, of(0.55, 0.5)], [1, col, 0]])}"/><circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="${col}"/></g>`;
      }).join('');
      const [sx, sy] = at(0);
      return [
        k.stars(46, 300), k.sun(60, 96, { r: 20, halo: 96, nightAt: [60, 88], moonR: 16 }),
        k.cloud(238, 86, 0.7, { d: 7, a: of(0.85, 0.4) }), k.cloud(40, 232, 0.5, { d: 18, a: of(0.8, 0.4) }),
        far.svg, mid.svg, near.svg,
        t.dots(46, 392, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8')], { r1: 1.8 }),
        pool(k, sx, sy + 14, 40, 12, of('#fff4c2', '#f1dea4'), of(0.9, 0.4)), k.lamp(sx, sy + 8, 0.9, 7, 1),
        dabs,
        k.motes(10, (a, b) => [30 + a * 240, 150 + b * 170]),
        ...[[112, 60, 0.6, 0], [268, 250, 0.6, 2.2], [150, 290, 0.5, 1.2], [226, 420, 0.6, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Two Truths, One Tale: spot the invented story among true ones. */
  'two-truths-one-tale': {
    title: 'three lights on the far shore of a still lake: two shine back from the water as they are, and one comes back another colour', seed: 89,
    sky: sky(['#d4ecf4', '#e6f2ee', '#faeede', '#ffe0cc'], ['#101b46', '#1b2c64', '#2e4580', '#4a6096']),
    draw: (k, t) => {
      const { of } = k, warm = of('#ffe7a8', '#f3e4b0'), tale = of('#c79cf2', '#c8a6f6'), shore = 252;
      const far = t.hill(238, 8, 0.7, 72, of('#d2e8dc', '#46689a'), of('#c2dfd0', '#3d5e8e'));
      const near = t.hill(246, 5, 2.6, 54, of('#b4d8c6', '#385a86'), of('#a2ccb8', '#2f4f78'), { line: of(0.6, 0.26) });
      const xs = [78, 150, 222];
      const waver = k.loop('25%{transform:translateX(3.5px)}75%{transform:translateX(-3.5px)}', 7);
      return [
        k.stars(42, 226), k.sun(150, 110, { r: 18, halo: 92, nightAt: [150, 96], moonR: 16 }),
        k.cloud(52, 150, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(252, 172, 0.6, { d: 17, a: of(0.85, 0.4) }),
        far.svg, near.svg,
        `<path d="M-10 ${shore} C60 ${shore - 3} 110 ${shore - 1} 150 ${shore - 2} C200 ${shore - 3} 250 ${shore - 1} 310 ${shore + 1} V490 H-10Z" fill="${k.linear([[0, of('#fbe9d6', '#5a6aa6')], [0.2, of('#dcefe8', '#3f5694')], [0.6, of('#c4e4e6', '#2a3f7c')], [1, of('#b0d6e4', '#1d2f66')]])}"/>`,
        k.upright(xs[0], shore + 2, 392, 3.6, warm, of(0.8, 0.6), 18, 0, false), k.upright(xs[2], shore + 2, 392, 3.6, warm, of(0.8, 0.6), 18, 0, false),
        `<g class="${waver}">${k.upright(xs[1], shore + 2, 404, 4.2, tale, of(0.9, 0.78), 12, 3)}</g>`,
        ...Array.from({ length: 3 }, (_, i) => k.ring(xs[1], 340, 8, 86, 21, (i + 0.4) / 3, k.band(tale), of(0.8, 0.6), 0.3)),
        ...xs.map((x, i) => light(k, x, shore - 4, 22, warm, { seconds: 8 + i, delay: i * 2 }) + k.lamp(x, shore - 4, 0.75, 7 + i, i * 1.6)),
        t.glints([[30, 290, 22], [236, 304, 26], [54, 350, 30], [220, 372, 28], [110, 300, 16], [20, 420, 30], [250, 436, 30]]),
        ...[[14, 480, 50, 0], [26, 482, 66, 1.4], [40, 484, 44, 2.6], [262, 484, 58, 0.8], [276, 482, 72, 2], [290, 480, 48, 3.1]].map(([x, y, h, d]) => t.reed(x, y, h, d)),
        k.specks(16, of('#ffffff', '#fff3c4'), (a, b) => [8 + a * 284, 268 + b * 180], 0.5, 1.2),
        k.motes(8, (a, b) => [40 + a * 220, 170 + b * 80]),
        ...[[40, 206, 0.6, 0], [264, 216, 0.6, 2.2]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Sing or Say: songs, prayers and favourite verses. */
  'sing-or-say': {
    title: 'three lights on a hill at morning, and their sound going out over the land in widening rings', seed: 97,
    sky: sky(['#e2ecfa', '#f8eeea', '#ffe4d0', '#ffd4b8'], ['#151a48', '#232a68', '#3b3a84', '#5c4f98']),
    draw: (k, t) => {
      const { of } = k;
      const [far, mid] = lands(k, t, GREEN, [[272, 9, 2.2, 70], [294, 7, 0.5, 56]]);
      const hill = k.crest((x) => 348 - 38 * Math.exp(-(((x - 150) / 96) ** 2)) + Math.sin(x / 34) * 2.4);
      const near = k.ridge(408, 6, 3.3, 86);
      const voices = [[92, 2, 0], [150, 4, 1], [208, 0, 2]].map(([x, c, i]) => ({ x, y: hill.y(x) - 8, c, i }));
      return [
        k.stars(44, 248), t.fan(150, of(212, 150), 190, { a: of(0.42, 0.12), seconds: 28 }), k.sun(150, 212, { r: 26, halo: 122, nightAt: [150, 150], moonR: 18 }),
        k.cloud(46, 132, 0.7, { d: 5, a: of(0.85, 0.4) }), k.cloud(258, 150, 0.6, { d: 16, a: of(0.85, 0.4) }),
        far.svg, mid.svg,
        ...voices.flatMap(({ x, y, c, i }) => Array.from({ length: 3 }, (_, n) => k.ring(x, y, 8, 92, 15 + i * 2, (n + 0.2 + i * 0.3) / 3, k.band(tint(k, c)), of(0.95, 0.7), 1))),
        k.land(hill.d, [[0, of('#a8d89a', '#32567a')], [0.4, of('#94cc8c', '#2a4b6c')]], { line: of(0.75, 0.32) }),
        ...voices.map(({ x, y, c, i }) => pool(k, x, y + 9, 30, 8, tint(k, c), of(0.7, 0.45), 9 + i) + light(k, x, y, 20, tint(k, c), { seconds: 5 + i, delay: i * 1.2 }) + k.lamp(x, y, 0.75, 5 + i, i)),
        k.land(near.d, [[0, of('#8fc888', '#284665')], [0.5, of('#7dbc7c', '#213c58')]], { line: of(0.7, 0.3) }),
        t.dots(50, 356, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8')], { r1: 1.8 }),
        k.motes(16, (a, b) => [50 + a * 200, 150 + b * 190]),
        ...[[40, 220, 0.6, 0], [262, 232, 0.6, 2.2], [150, 112, 0.5, 1.1], [236, 440, 0.6, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Kids' Corner: playful questions for young friends. */
  'kids-corner': {
    title: 'three bright lights afloat over hills of many colours, under a rainbow', seed: 101,
    sky: sky(['#cfe8fb', '#e2f2fb', '#f6f4e2', '#ffeccc'], ['#101a4a', '#1c2c6c', '#30468c', '#5062a2']),
    draw: (k, t) => {
      const { of } = k, line = of(0.75, 0.3);
      const bands = [[286, 9, 0.4, 64, '#f7b3c8', '#7d6fb6'], [308, 8, 2.6, 52, '#ffe09a', '#8e94cc'], [334, 8, 4.4, 70, '#a8e4c4', '#4f8a9c'], [366, 7, 1.3, 58, '#a9cdf6', '#5c68b2'], [404, 7, 3.2, 84, '#c9b8f4', '#6a5aa4'], [446, 6, 5.1, 66, '#f9c2a6', '#7466ae']];
      const floats = [[92, 186, 19, 4, 9, 0], [156, 138, 23, 0, 11, 3], [214, 204, 17, 2, 8, 5]];
      const orb = ([x, y, r, c, seconds, d]) => {
        const col = tint(k, c);
        return `<g class="${k.loop('50%{transform:translate(4px,-11px)}', seconds)}" style="animation-delay:-${d}s">
          <path d="M${x} ${y + r} q-6 ${f(r * 1.3)} 2 ${f(r * 2.6)} q5 ${f(r * 0.9)} -1 ${f(r * 2)}" fill="none" stroke="${of('#ffffff', '#dfe6ff')}" stroke-width="1" stroke-linecap="round" opacity="${of(0.8, 0.4)}"/>
          <circle cx="${x}" cy="${y}" r="${f(r * 2.3)}" fill="${k.radial([[0, col, of(0.6, 0.5)], [1, col, 0]])}"/>
          <circle cx="${x}" cy="${y}" r="${r}" fill="${k.radial([[0, '#ffffff', 0.95], [0.3, col, 0.95], [1, col, 0.86]])}"/>
          <ellipse cx="${f(x - r * 0.34)}" cy="${f(y - r * 0.4)}" rx="${f(r * 0.3)}" ry="${f(r * 0.2)}" fill="#ffffff" opacity=".7" transform="rotate(-30 ${f(x - r * 0.34)} ${f(y - r * 0.4)})"/></g>`;
      };
      return [
        k.stars(42, 250), k.sun(238, 110, { r: 22, halo: 104, nightAt: [238, 96], moonR: 17 }),
        t.bow(150, 292, 128, 5), k.cloud(46, 110, 0.8, { d: 6 }), k.cloud(262, 222, 0.55, { d: 18, a: of(0.8, 0.4) }), k.cloud(24, 250, 0.5, { d: 11, a: of(0.8, 0.4) }),
        ...bands.map(([y0, amp, ph, wl, day, night]) => k.land(k.ridge(y0, amp, ph, wl).d, of(day, night), { line })),
        k.specks(34, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 296 + b * 176], 0.6, 1.5),
        ...floats.map(orb),
        k.motes(12, (a, b) => [30 + a * 240, 150 + b * 170]),
        ...[[120, 70, 0.7, 0], [40, 180, 0.6, 2], [272, 170, 0.6, 1], [190, 262, 0.5, 3], [70, 360, 0.6, 1.6], [236, 420, 0.7, 2.6]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Quote Quest: guess the source of famous sacred words. */
  'quote-quest': {
    title: 'terraces of small lights, like lines to be read, and a ring of light passing slowly over them', seed: 103,
    sky: sky(['#dcdcf8', '#e9e0f6', '#f6e2ec', '#fdd8d0'], ['#131743', '#1f225e', '#33327c', '#514690']),
    draw: (k, t) => {
      const { of } = k, lit = of('#fff3c4', '#f6e7b0');
      const rows = [[250, 6, 0.6, 80], [280, 6, 2.2, 70], [314, 6, 3.9, 86], [352, 5, 5.3, 76], [396, 5, 1.2, 92], [444, 5, 2.9, 82]];
      const hills = lands(k, t, [...LILAC, LILAC[5]], rows);
      const seen = k.loop('0%{transform:translate(-64px,-44px)}25%{transform:translate(58px,-22px)}50%{transform:translate(-46px,24px)}75%{transform:translate(62px,62px)}100%{transform:translate(-64px,-44px)}', 44);
      // lines of lights along each terrace: fewer and finer with distance, each line stopping short like a line of words
      const line = (hill, i) => {
        const gap = 9 + i * 2.6, r = 0.9 + i * 0.26, x0 = 26 + (i % 2) * 10, x1 = 274 - ((i * 37) % 60);
        let out = '';
        for (let x = x0, n = 0; x <= x1; x += gap, n++) if ((n + i) % 7 !== 5) out += `<circle cx="${f(x)}" cy="${f(hill.y(x) + 9 + i * 2)}" r="${f(r)}" fill="${lit}" opacity="${of(0.9, 0.8)}"/>`;
        return `<g class="${k.loop('50%{opacity:.5}', 9 + i)}" style="animation-delay:-${i * 1.7}s">${out}</g>`;
      };
      return [
        k.stars(46, 236), k.sun(226, 132, { r: 18, halo: 88, moon: 'crescent', nightAt: [226, 116], moonR: 15 }),
        k.cloud(56, 130, 0.7, { d: 6, a: of(0.8, 0.4) }), k.cloud(150, 190, 0.5, { d: 18, a: of(0.8, 0.4) }),
        ...hills.map((hill, i) => hill.svg + line(hill, i)),
        `<g class="${seen}"><circle cx="150" cy="330" r="46" fill="${k.radial([[0, lit, of(0.5, 0.26)], [0.7, lit, of(0.26, 0.12)], [1, lit, 0]])}"/>${t.halo(150, 330, 38, of('#ffffff', '#fff6dc'), of(0.95, 0.6), { seconds: 9, rim: of('#f0a8a0', '#c9b0f0') })}</g>`,
        k.motes(10, (a, b) => [30 + a * 240, 170 + b * 130]),
        ...[[40, 208, 0.6, 0], [268, 214, 0.6, 2.2], [112, 96, 0.5, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Dawn-Breakers: trivia from the heroic dawn of the Faith. */
  'dawn-breakers': {
    title: 'the sun breaking over snowy mountains, its rays reaching across the whole sky', seed: 107,
    sky: sky(['#cfd9f6', '#ecdcee', '#ffdcc6', '#ffc79a'], ['#12163f', '#1f225c', '#363378', '#5a488e']),
    draw: (k, t) => {
      const { of } = k, S = [150, 252];
      const A = { a: of('#cfc4ee', '#4a519e'), b: of('#b7aee6', '#3a4290'), lit: of('#fff1c8', '#cfd6ff') };
      const B = { a: of('#b9b0e6', '#3d4594'), b: of('#a39bdc', '#303884'), lit: of('#fff1c8', '#cfd6ff') };
      const [mid, near, front] = lands(k, t, SNOW, [[330, 8, 1.1, 80], [372, 7, 3.2, 64], [426, 6, 5, 96]], of(0.9, 0.4));
      return [
        k.stars(48, 240),
        t.fan(S[0], of(S[1], 168), 330, { count: 26, col: of('#ffffff', '#f6e7b0'), a: of(0.8, 0.16), seconds: 24 }), t.fan(S[0], of(S[1], 168), 220, { count: 26, col: of('#ffe6a0', '#f6e7b0'), a: of(0.6, 0.1), turn: -5, seconds: 31, offset: 0.5 }),
        k.sun(S[0], S[1], { r: 32, halo: 140, nightAt: [S[0], 168], moonR: 20 }),
        k.cloud(46, 150, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(258, 128, 0.6, { d: 18, a: of(0.85, 0.4) }),
        t.peak(66, 336, 170, 132, { ...A, lean: 0.06 }), t.peak(240, 336, 180, 150, { ...A, lean: -0.05 }),
        k.mist(150, 300, 150, 12, of('#ffffff', '#b9bdf0'), of(0.7, 0.22), 18, 40),
        t.peak(4, 346, 130, 96, { ...B, cap: 0.3 }), t.peak(150, 346, 120, 62, { ...B, cap: 0.3 }), t.peak(300, 346, 140, 104, { ...B, cap: 0.3 }),
        mid.svg, k.mist(90, 356, 110, 10, of('#ffffff', '#b9bdf0'), of(0.6, 0.2), -16, 44, 9), near.svg, front.svg,
        ...[[30, 372, 0.6], [52, 380, 0.8], [262, 376, 0.7], [282, 384, 0.9], [18, 430, 1.1], [278, 438, 1.2]].map(([x, y, s]) => k.silPine(x, y, s, of('#9a94d0', '#2f3780'))),
        pool(k, S[0], 384, 60, 80, of('#fff1c4', '#dcdcff'), of(0.6, 0.2), 10),
        k.specks(26, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 340 + b * 136], 0.5, 1.3),
        k.motes(12, (a, b) => [40 + a * 220, 150 + b * 150]),
        ...[[100, 400, 0.7, 0], [214, 366, 0.6, 2], [150, 448, 0.8, 1], [44, 96, 0.5, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Exile Trails: Bahá'u'lláh's journeys. */
  'exile-trails': {
    title: 'a trail winding through the mountains and past a river, toward one far star', seed: 109,
    sky: sky(['#c9d6f4', '#e6dcf0', '#ffe0cc', '#ffcfae'], ['#11153e', '#1d2059', '#332f76', '#55448c']),
    draw: (k, t) => {
      const { of } = k, STAR = [204, 132], PASS = [196, 286];
      const A = { a: of('#cbc0ec', '#474e9c'), b: of('#b4aae4', '#383f8e'), lit: of('#fff1c8', '#cfd6ff') };
      const [mid, near] = lands(k, t, [['#dfe6c6', '#4a649a'], ['#cfe0b6', '#40598c'], ['#bcd6a4', '#364e7e']], [[292, 7, 2.2, 78], [330, 7, 4.1, 96]]);
      // the trail's own middle line, from the viewer up to the pass (k.trail draws the same curve)
      const way = Array.from({ length: 8 }, (_, i) => {
        const s = 1 - i / 7;
        return [f(PASS[0] + Math.sin(s * 2.8 * Math.PI + 0.6) * 54 * (0.25 + 0.75 * s) - Math.sin(0.6) * 54 * 0.25), f(PASS[1] + (490 - PASS[1]) * s ** 1.25)];
      });
      return [
        k.stars(48, 250),
        k.wash(STAR[0], 236, 110, 70, of('#fff1c4', '#dcdcff'), of(0.7, 0.2), 0, -3, 13),
        `<ellipse class="${k.loop('50%{opacity:.5}', 10)}" cx="${STAR[0]}" cy="${STAR[1]}" rx="3.4" ry="62" fill="${k.radial([[0, '#ffffff', of(0.9, 0.7)], [1, '#ffffff', 0]])}"/>`,
        light(k, STAR[0], STAR[1], 34, of('#fff6d0', '#fff6d8'), { seconds: 9 }), k.sparkle(STAR[0], STAR[1], 2, 0, of('#ffffff', '#fffbe6')),
        k.cloud(60, 150, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(268, 196, 0.5, { d: 18, a: of(0.8, 0.4) }),
        t.peak(92, 300, 200, 150, { ...A, lean: 0.05 }), t.peak(284, 300, 170, 128, { ...A, lean: -0.08 }),
        t.peak(20, 304, 120, 80, { a: of('#b9b0e6', '#3d4594'), b: of('#a39bdc', '#303884'), cap: 0.28 }),
        k.mist(196, 290, 90, 10, of('#ffffff', '#b9bdf0'), of(0.7, 0.22), 14, 38),
        mid.svg, near.svg,
        t.stream([[-12, 352, 16], [40, 360, 18], [96, 384, 22], [84, 420, 30], [30, 452, 44], [-14, 492, 60]], k.linear(of([[0, '#fff3c4'], [0.3, '#d6eefa'], [1, '#9fcdf0']], [[0, '#c9c0ea'], [0.3, '#7384c8'], [1, '#34448c']]))),
        t.glints([[20, 356, 16], [70, 372, 16], [74, 420, 20], [24, 456, 26]]),
        k.trail(PASS[0], PASS[1], 490, 4, 74, 54, 2.8, 0.6, k.linear([[0, of('#fff6e2', '#b9aedc')], [1, of('#f0d6aa', '#877cb8')]])),
        ...way.slice(1, 7).map(([x, y], i) => light(k, x, y, 14 - i * 1.5, of('#ffe7a8', '#f3e4b0'), { seconds: 7 + (i % 3), delay: i * 1.3 })),
        k.seek(way, 2, 46, 0, 1.6),
        ...[[36, 318, 0.7], [58, 324, 0.9], [268, 322, 0.8], [286, 330, 1], [246, 316, 0.6]].map(([x, y, s]) => k.silPine(x, y, s, of('#8fb58e', '#2c4a70'))),
        k.motes(10, (a, b) => [40 + a * 220, 170 + b * 140]),
        ...[[40, 90, 0.5, 0], [262, 96, 0.5, 2.2], [130, 204, 0.5, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Nineteen Days: the Badí' calendar. */
  'nineteen-days': {
    title: 'nineteen lights in a ring round a soft sun, each brightening in its turn, over still water', seed: 113,
    sky: sky(['#d9d6f8', '#e6dcf6', '#f6dfe8', '#ffd8c8'], ['#121640', '#1e215c', '#32307a', '#50448e']),
    draw: (k, t) => {
      const { of } = k, C = [150, 198], R = 96;
      const ring = Array.from({ length: 19 }, (_, i) => {
        const a = (i / 19) * Math.PI * 2 - Math.PI / 2;
        return [f(C[0] + Math.cos(a) * R), f(C[1] + Math.sin(a) * R)];
      });
      const far = t.hill(318, 7, 1.3, 78, of('#dcd2f2', '#4f57a8'), of('#cfc4ee', '#444c9a'), { line: of(0.5, 0.22) });
      const near = t.hill(332, 5, 3.6, 60, of('#c6baea', '#3f4796'), of('#b8ace2', '#353d88'), { line: of(0.7, 0.3) });
      return [
        k.stars(48, 300),
        t.fan(C[0], C[1], 150, { count: 19, width: 0.36, a: of(0.4, 0.12), seconds: 30 }), k.sun(C[0], C[1], { r: 22, halo: 84, nightAt: C, moonR: 17 }),
        `<circle class="${k.loop('50%{opacity:.4}', 12)}" cx="${C[0]}" cy="${C[1]}" r="${R}" fill="none" stroke="${of('#ffffff', '#fff3c4')}" stroke-width="1.2" opacity="${of(0.85, 0.4)}"/>`,
        inTurn(k, ring, 1.2, ([x, y], i) => `<circle cx="${x}" cy="${y}" r="19" fill="${k.radial([[0, tint(k, i), of(1, 0.85)], [0.4, tint(k, i), of(0.6, 0.45)], [1, tint(k, i), 0]])}"/><circle cx="${x}" cy="${y}" r="5.6" fill="${tint(k, i)}"/><circle cx="${x}" cy="${y}" r="2.1" fill="#fffef4"/>`),
        k.cloud(40, 76, 0.6, { d: 6, a: of(0.8, 0.36) }), k.cloud(264, 326, 0.5, { d: 17, a: of(0.7, 0.3) }),
        far.svg, near.svg,
        `<path d="M-10 346 C60 343 110 345 150 344 C200 343 250 345 310 347 V490 H-10Z" fill="${k.linear([[0, of('#fbe2e0', '#5c5aa6')], [0.25, of('#ece0f4', '#444894')], [1, of('#d8dcf8', '#232a6a')]])}"/>`,
        pool(k, C[0], 420, 70, 70, of('#fff1c4', '#dcdcff'), of(0.7, 0.24), 10),
        ...Array.from({ length: 3 }, (_, i) => k.ring(C[0], 414, 14, 150, 28, (i + 0.4) / 3, k.band(of('#f0a8a0', '#f4dca4')), of(0.8, 0.55), 0.26)),
        t.glints([[26, 364, 22], [240, 372, 26], [60, 404, 30], [214, 432, 28], [24, 452, 30], [250, 462, 26]]),
        k.specks(18, of('#ffffff', '#fff3c4'), (a, b) => [8 + a * 284, 352 + b * 120], 0.5, 1.2),
        k.motes(8, (a, b) => [50 + a * 200, 120 + b * 160]),
      ].join('');
    },
  },

  /* Around the World: the worldwide Bahá'í community. */
  'around-the-world': {
    title: 'the round earth turning slowly in a soft sky, and one light going round it', seed: 127,
    sky: sky(['#dfe8fa', '#f2ecf0', '#fff0cc', '#ffe2a8'], ['#10143c', '#1b1f58', '#2f2f76', '#4e448c']),
    draw: (k, t) => {
      const { of } = k, C = [150, 214], R = 92, sea = k.radial([[0, of('#d2ecfb', '#5a78c0')], [0.6, of('#a9d3f4', '#3f5aa6')], [1, of('#86b8e6', '#2a3f88')]]);
      const lands2 = [[-150, -36, 44, 26], [-86, 30, 38, 30], [-20, -14, 50, 34], [40, 44, 34, 20], [96, -30, 46, 28], [150, 26, 40, 30], [214, -10, 50, 32], [-204, 20, 40, 26]];
      const green = of('#b4dca4', '#4f8a8c'), pale = of('#d2ecc2', '#6aa4a0');
      const turning = k.loop('from{transform:translateX(0px)}to{transform:translateX(-236px)}', 90, 'linear');
      // each land is a few soft shapes that overlap, so no shore is a plain oval
      const patches = (dx) => lands2.map(([x, y, rx, ry], i) => {
        const px = C[0] + x + dx, py = C[1] + y, col = i % 2 ? pale : green, turn = ((i * 37) % 50) - 25;
        return `<g fill="${col}" transform="rotate(${turn} ${px} ${py})"><ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}"/><ellipse cx="${f(px + rx * 0.55)}" cy="${f(py - ry * 0.5)}" rx="${f(rx * 0.55)}" ry="${f(ry * 0.6)}"/><ellipse cx="${f(px - rx * 0.5)}" cy="${f(py + ry * 0.55)}" rx="${f(rx * 0.6)}" ry="${f(ry * 0.5)}"/><ellipse cx="${f(px + rx * 0.2)}" cy="${f(py + ry * 0.8)}" rx="${f(rx * 0.36)}" ry="${f(ry * 0.5)}"/></g>`;
      }).join('');
      // the light's way: a tilted ring seen from a little above. It goes round by sixteen short straight steps.
      const tilt = (-18 * Math.PI) / 180, on = (a) => [C[0] + 128 * Math.cos(a) * Math.cos(tilt) - 38.4 * Math.sin(a) * Math.sin(tilt), C[1] + 128 * Math.cos(a) * Math.sin(tilt) + 38.4 * Math.sin(a) * Math.cos(tilt)];
      const rest = on(0.9), going = k.loop(Array.from({ length: 17 }, (_, i) => { const [x, y] = on(0.9 + (i / 16) * Math.PI * 2); return `${f(i * 6.25)}%{transform:translate(${f(x - rest[0])}px,${f(y - rest[1])}px)}`; }).join(''), 30, 'linear');
      const orbit = (half) => `<g clip-path="url(#${half})"><g class="${going}"><circle cx="${f(rest[0])}" cy="${f(rest[1])}" r="19" fill="${k.radial([[0, '#fff6d0', 1], [0.4, '#ffdf8c', 0.6], [1, '#ffdf8c', 0]])}"/><circle cx="${f(rest[0])}" cy="${f(rest[1])}" r="3.6" fill="#fffef4"/></g></g>`;
      const path = `<g transform="translate(${C[0]} ${C[1]}) rotate(-18)"><ellipse rx="128" ry="38.4" fill="none" stroke="${of('#ffffff', '#fff3c4')}" stroke-width="1.1" stroke-dasharray="1 7" stroke-linecap="round" opacity="${of(0.9, 0.5)}"/></g>`;
      const [far, near] = lands(k, t, GREEN, [[386, 8, 0.7, 76], [420, 7, 2.9, 92]]);
      return [
        // the far and the near half of the light's way: the picture above and below the tilted line through the earth's middle
        `<clipPath id="behind"><path d="M-40 ${f(C[1] + 62)} L340 ${f(C[1] - 62)} V-20 H-40Z"/></clipPath><clipPath id="before"><path d="M-40 ${f(C[1] + 62)} L340 ${f(C[1] - 62)} V500 H-40Z"/></clipPath><clipPath id="globe"><circle cx="${C[0]}" cy="${C[1]}" r="${R}"/></clipPath>`,
        k.stars(56, 380),
        `<circle class="${k.loop('50%{transform:scale(1.05);opacity:.7}', 11)}" ${k.at(C[0], C[1])} cx="${C[0]}" cy="${C[1]}" r="${R + 70}" fill="${k.radial([[0, of('#fff3c4', '#cfd6ff'), of(0.9, 0.34)], [0.55, of('#fff3c4', '#cfd6ff'), of(0.7, 0.26)], [1, of('#fff3c4', '#cfd6ff'), 0]])}"/>`,
        k.cloud(44, 70, 0.6, { d: 6, a: of(0.8, 0.36) }), k.cloud(262, 352, 0.5, { d: 17, a: of(0.7, 0.3) }),
        `<g clip-path="url(#behind)">${path}</g>`, orbit('behind'),
        `<circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="${sea}"/>`,
        `<g clip-path="url(#globe)"><g class="${turning}">${patches(0)}${patches(236)}</g>
          <circle cx="${C[0]}" cy="${C[1]}" r="${R}" fill="${k.radial([[0, '#ffffff', 0], [0.72, '#ffffff', 0], [1, of('#3b4a8c', '#060c2c'), of(0.26, 0.5)]])}"/>
          <ellipse cx="${C[0] - 30}" cy="${C[1] - 36}" rx="46" ry="34" fill="${k.radial([[0, '#ffffff', of(0.5, 0.2)], [1, '#ffffff', 0]])}"/></g>`,
        t.halo(C[0], C[1], R + 2.5, of('#ffffff', '#dfe6ff'), of(0.9, 0.5), { seconds: 12 }),
        `<g clip-path="url(#before)">${path}</g>`, orbit('before'),
        far.svg, near.svg,
        t.dots(40, 394, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8')], { r1: 1.8 }),
        ...[[60, 408, 2], [150, 430, 0], [240, 412, 4]].map(([x, y, c], i) => light(k, x, y, 18, tint(k, c), { seconds: 7 + i, delay: i * 2 }) + k.lamp(x, y, 0.6, 6 + i, i)),
        k.motes(8, (a, b) => [30 + a * 240, 320 + b * 90]),
        ...[[36, 150, 0.6, 0], [268, 96, 0.6, 2.2], [262, 300, 0.5, 1.1], [40, 320, 0.5, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Huqúqu'lláh: the Right of God. A sacred law, so the cover is as restrained as a month's:
     nineteen gold lights lifting from the land toward the light, an offering given gladly. */
  'huququllah': {
    title: 'nineteen gold lights lifting from a hollow in the land toward a soft light above', seed: 131,
    sky: sky(['#dbe8f8', '#f2ecea', '#fff0c8', '#ffe2a4'], ['#12183f', '#1f285c', '#353f7c', '#585c96']),
    draw: (k, t) => {
      const { of } = k, gold = of('#f2c24e', '#f0d58c'), TOP = [150, 100];
      const [far, mid, near] = lands(k, t, GREEN, [[286, 8, 0.9, 74], [310, 7, 2.9, 58], [342, 6, 4.8, 90]]);
      const rising = Array.from({ length: 19 }, (_, i) => {
        const s = i / 18;
        return [f(150 + Math.sin(s * Math.PI * 2.2) * (56 - s * 32)), f(364 - s * 244), 11 - s * 4.5];
      });
      return [
        k.stars(44, 262),
        t.fan(TOP[0], TOP[1], 170, { a: of(0.5, 0.13), seconds: 28 }), k.sun(TOP[0], TOP[1], { r: 24, halo: 110, nightAt: TOP, moonR: 18 }),
        k.cloud(48, 168, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(256, 210, 0.6, { d: 18, a: of(0.85, 0.4) }),
        far.svg, mid.svg, near.svg,
        t.dots(50, 350, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8')], { r1: 1.8 }),
        pool(k, 150, 380, 96, 30, of('#ffe7a8', '#f1dea4'), of(0.95, 0.42), 10),
        ...Array.from({ length: 3 }, (_, i) => k.ring(150, 380, 12, 128, 26, (i + 0.4) / 3, k.band(gold), of(0.85, 0.6), 0.3)),
        inTurn(k, rising, 0.8, ([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${f(r * 2.6)}" fill="${k.radial([[0, gold, of(0.95, 0.8)], [0.4, gold, of(0.5, 0.4)], [1, gold, 0]])}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.62)}" fill="${gold}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.24)}" fill="#fffef4"/>`),
        t.round(246, 392, 1.5, [of('#8fca88', '#2f5f76'), of('#c0e4b0', '#4a8090')], { d: 2 }),
        k.motes(10, (a, b) => [90 + a * 120, 150 + b * 200]),
        ...[[40, 236, 0.6, 0], [264, 132, 0.6, 2.2], [60, 430, 0.6, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Memory Lane: favourite moments from our community life. */
  'memory-lane': {
    title: 'a lane lined with small lights of many colours, running back to where the day is setting', seed: 137,
    sky: sky(['#d6d8f6', '#efdcec', '#ffdccc', '#ffc8a8'], ['#13153f', '#22215b', '#3a2f76', '#5c448a']),
    draw: (k, t) => {
      const { of } = k, END = [150, 282];
      const [far, mid] = lands(k, t, ROSE, [[272, 7, 1.9, 76], [284, 5, 3.7, 58]]);
      const leaf = [of('#e6a2b8', '#4a4a92'), of('#f6c8d4', '#6a68ac')];
      // the lights stand along both edges of the lane, nearer ones larger
      const lane = (s) => [END[0] + Math.sin(s * 1.6 * Math.PI + 0.3) * 30 * (0.25 + 0.75 * s) - Math.sin(0.3) * 30 * 0.25, END[1] + (490 - END[1]) * s ** 1.25, 6 + 104 * s ** 1.6];
      const posts = [0.1, 0.2, 0.31, 0.43, 0.56, 0.7, 0.85].flatMap((s, i) => {
        const [x, y, w] = lane(s), r = 7 + 20 * s;
        return [[x - w / 2 - 4 - 8 * s, y, r, i * 2], [x + w / 2 + 4 + 8 * s, y, r, i * 2 + 1]];
      });
      return [
        k.stars(46, 250),
        t.fan(END[0], of(268, 200), 210, { a: of(0.5, 0.13), seconds: 27 }), k.sun(END[0], 268, { r: 28, halo: 130, nightAt: [END[0], 200], moonR: 19 }),
        k.cloud(50, 170, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(254, 140, 0.6, { d: 18, a: of(0.85, 0.4) }), k.cloud(150, 96, 0.5, { d: 11, a: of(0.7, 0.34) }),
        far.svg, mid.svg,
        k.land('M-10 292 C60 286 110 289 150 288 C200 287 250 289 310 293 V490 H-10Z', [[0, of('#efc0d6', '#524694')], [0.3, of('#e6aec8', '#463c86')], [1, of('#d79ab8', '#352e72')]], { line: of(0.7, 0.3) }),
        k.trail(END[0], END[1], 490, 6, 110, 30, 1.6, 0.3, k.linear([[0, of('#fff3dc', '#b9aedc')], [1, of('#f4d6b8', '#8478b6')]])),
        t.round(40, 300, 1.2, leaf, { d: 1 }), t.round(264, 298, 1, leaf, { d: 2 }), t.round(18, 372, 1.9, leaf, { d: 3 }), t.round(288, 384, 2.1, leaf, { d: 0 }),
        ...posts.map(([x, y, r, i]) => pool(k, x, y + 2, r * 1.1, r * 0.32, tint(k, i), of(0.7, 0.45), 9 + (i % 3)) + light(k, x, y - r * 0.5, r, tint(k, i), { seconds: 6 + (i % 4), delay: i * 0.9 })),
        k.motes(14, (a, b) => [60 + a * 180, 250 + b * 190]),
        ...[[60, 230, 0.6, 0], [246, 226, 0.6, 2.2], [112, 80, 0.5, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Consultation Corner: big questions for thoughtful group conversation. */
  'consultation-corner': {
    title: 'three lights on a plain, their thoughts travelling inward to gather into one greater light', seed: 139,
    sky: sky(['#dde8f8', '#f3ecea', '#fff0cc', '#ffe2ac'], ['#12183f', '#1f285c', '#353f7c', '#585c96']),
    draw: (k, t) => {
      const { of } = k, ONE = [150, 272];
      const [far, mid, near] = lands(k, t, GOLD, [[290, 7, 0.6, 78], [312, 6, 2.5, 60], [338, 5, 4.4, 94]]);
      const three = [[62, 384, 4], [150, 428, 2], [238, 384, 3]];
      return [
        k.stars(44, 264), k.sun(226, 104, { r: 20, halo: 96, nightAt: [226, 92], moonR: 16 }),
        k.cloud(50, 132, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(140, 186, 0.5, { d: 18, a: of(0.8, 0.4) }),
        far.svg, mid.svg, near.svg,
        k.specks(26, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 344 + b * 132], 0.5, 1.3),
        ...Array.from({ length: 3 }, (_, i) => k.ring(ONE[0], 330, 16, 150, 26, (i + 0.4) / 3, k.band(of('#f0b070', '#f4dca4')), of(0.85, 0.6), 0.34)),
        k.upright(ONE[0], 176, 330, 4.4, of('#fff1b4', '#f3e4b0'), of(0.85, 0.6), 14, 0),
        t.fan(ONE[0], ONE[1], 86, { count: 16, a: of(0.6, 0.2), seconds: 22 }), light(k, ONE[0], ONE[1], 46, of('#fff1b4', '#f3e4b0'), { seconds: 9 }), k.lamp(ONE[0], ONE[1], 1.9, 8, 0),
        ...three.map(([x, y], i) => k.seek(arc([x, y], [ONE[0], ONE[1] + 8], 4 + i, (i - 1) * 16 || 12), 2, 20 + i * 4, i * 7, 1.6)),
        ...three.map(([x, y], i) => k.seek(arc([x, y], [ONE[0], ONE[1] + 8], 4 + i, (i - 1) * -10 || -8), 1, 27 + i * 4, 9 + i * 5, 1.2)),
        ...three.map(([x, y, c], i) => pool(k, x, y + 6, 38, 11, tint(k, c), of(0.7, 0.45), 9 + i) + light(k, x, y, 24, tint(k, c), { seconds: 7 + i, delay: i * 1.6 }) + k.lamp(x, y, 0.85, 6 + i, i * 1.3)),
        k.motes(10, (a, b) => [70 + a * 160, 170 + b * 170]),
        ...[[40, 226, 0.6, 0], [262, 236, 0.6, 2.2], [112, 96, 0.5, 1.1]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Service Sprints: small acts of service to try this month. */
  'service-sprints': {
    title: 'small lights along a path across a meadow, each kindling the next, on the way to a young tree', seed: 149,
    sky: sky(['#d6e9fb', '#eef2f0', '#fff0d2', '#ffe2b4'], ['#111a48', '#1f2c6a', '#354688', '#56609e']),
    draw: (k, t) => {
      const { of } = k, sprout = of('#6dae6e', '#3a7c7e'), TREE = [232, 300];
      const [far, mid] = lands(k, t, GREEN, [[266, 9, 0.3, 70], [288, 7, 2.6, 56]]);
      const rise = k.crest((x) => 330 - 26 * Math.exp(-(((x - TREE[0]) / 70) ** 2)) + Math.sin(x / 46) * 4);
      const near = k.ridge(392, 6, 4.2, 92);
      const steps = [[40, 452], [84, 428], [132, 414], [176, 392], [196, 362], [206, 336], [220, 316]];
      const leaves = (x, y, s) => `<path d="M${x} ${y} v${f(-7 * s)} M${x} ${f(y - 6 * s)} q${f(-7 * s)} ${f(-6 * s)} ${f(-9 * s)} ${f(1 * s)} q${f(6 * s)} ${f(2 * s)} ${f(9 * s)} ${f(-1 * s)} M${x} ${f(y - 6 * s)} q${f(7 * s)} ${f(-7 * s)} ${f(10 * s)} 0 q${f(-6 * s)} ${f(3 * s)} ${f(-10 * s)} 0" fill="${sprout}" stroke="${sprout}" stroke-width="${f(1.1 * s)}" stroke-linecap="round" stroke-linejoin="round"/>`;
      return [
        k.stars(44, 240), k.sun(70, 128, { r: 22, halo: 104, nightAt: [70, 112], moonR: 17 }),
        k.cloud(226, 110, 0.8, { d: 6 }), k.cloud(140, 180, 0.5, { d: 18, a: of(0.8, 0.4) }),
        far.svg, mid.svg,
        k.land(rise.d, [[0, of('#b6dea8', '#395a82')], [0.4, of('#a2d397', '#305074')]], { line: of(0.7, 0.3) }),
        pool(k, TREE[0], 310, 64, 16, of('#fff4c2', '#f1dea4'), of(0.9, 0.36)),
        t.round(TREE[0], rise.y(TREE[0]) + 1, 2.3, [of('#8fca88', '#2f5f76'), of('#c0e4b0', '#4a8090')], { d: 1, fruit: of('#ffd98a', '#f1dea4') }),
        k.land(near.d, [[0, of('#8fc888', '#284665')], [0.5, of('#7dbc7c', '#213c58')]], { line: of(0.7, 0.3) }),
        t.dots(56, 334, 478, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#b9a8d8'), of('#f7a9c6', '#9a86c8')], { r1: 1.8 }),
        `<path d="M${steps.map(([x, y]) => `${x} ${y}`).join(' L')}" fill="none" stroke="${of('#fff6e2', '#c9d0f4')}" stroke-width="1.4" stroke-dasharray="1 7" stroke-linecap="round" opacity="${of(0.9, 0.5)}"/>`,
        ...steps.map(([x, y], i) => leaves(x + 11 - i, y + 3, 1.5 - i * 0.12)),
        inTurn(k, steps, 2, ([x, y], i) => { const r = 25 - i * 1.8; return `<circle cx="${x}" cy="${y}" r="${f(r)}" fill="${k.radial([[0, tint(k, i), of(0.95, 0.8)], [0.4, tint(k, i), of(0.5, 0.4)], [1, tint(k, i), 0]])}"/><circle cx="${x}" cy="${y}" r="${f(r * 0.16)}" fill="#fffef4"/>`; }),
        k.motes(12, (a, b) => [40 + a * 220, 230 + b * 180]),
        ...[[150, 96, 0.6, 0], [268, 222, 0.6, 2.2], [36, 250, 0.5, 1.1], [262, 440, 0.6, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* Future Visions: imagine tomorrow and dream out loud together. */
  'future-visions': {
    title: 'the hour before day: the first light along the horizon, one beam reaching from a hill to a far star, and stars joined in a figure', seed: 151,
    sky: sky(['#aeb4ec', '#cfc4f0', '#f3d2e2', '#ffd2b8'], ['#0c0f34', '#161a50', '#2a2a70', '#4c3f88']),
    draw: (k, t) => {
      const { of } = k, STAR = [214, 92], HILL = [106, 312], white = of('#ffffff', '#fff6d8');
      const far = t.hill(300, 7, 2.4, 80, of('#c8bcee', '#454c9a'), of('#b8ace4', '#3a418c'), { line: of(0.6, 0.26) });
      const hill = k.crest((x) => 352 - 40 * Math.exp(-(((x - HILL[0]) / 78) ** 2)) + Math.sin(x / 38) * 3);
      const near = k.ridge(404, 6, 0.9, 96);
      const reach = `<path class="${k.loop('50%{opacity:.5}', 10)}" d="M${HILL[0] - 3} ${HILL[1]} L${HILL[0] + 3} ${HILL[1]} L${STAR[0] + 16} ${STAR[1] + 8} L${STAR[0] - 12} ${STAR[1] - 10}Z" fill="${k.linear([[0, white, of(0.16, 0.1)], [0.6, white, of(0.5, 0.3)], [1, white, of(0.75, 0.5)]])}"/>`;
      const starsByDay = k.N ? '' : k.specks(34, '#ffffff', (a, b) => [6 + a * 288, 8 + b * 200], 0.5, 1.2);
      return [
        k.stars(60, 262), starsByDay,
        k.wash(150, 300, 190, 70, of('#ffe7c4', '#c8b4f0'), of(0.9, 0.34), 0, -4, 13),
        k.N ? k.sun(60, 96, { moon: 'crescent', moonR: 15 }) : `<circle cx="60" cy="96" r="46" fill="${k.radial([[0, '#ffffff', 0.5], [1, '#ffffff', 0]])}"/><path d="M60 81 A15 15 0 1 0 60 111 A9.3 15 0 1 1 60 81Z" fill="#fffdf2" transform="rotate(-24 60 96)"/>`,
        t.figure([[34, 190], [70, 168], [104, 186], [138, 160], [128, 126]], 0, white, white), t.figure([[244, 204], [268, 178], [254, 150]], 9, white, white),
        reach, light(k, STAR[0], STAR[1], 30, of('#fff6d0', '#fff6d8'), { seconds: 9 }), k.sparkle(STAR[0], STAR[1], 1.9, 0, white),
        k.seek([[20, 40], [70, 58], [130, 84], [186, 116], [226, 144]], 2, 34, 6, 1.3),
        k.cloud(250, 262, 0.6, { d: 6, a: of(0.7, 0.3) }),
        far.svg,
        k.land(hill.d, [[0, of('#b2a6e0', '#343c88')], [0.4, of('#a296d6', '#2c3379')]], { line: of(0.75, 0.32) }),
        pool(k, HILL[0], 320, 40, 10, of('#fff4c2', '#f1dea4'), of(0.9, 0.4)), k.lamp(HILL[0], HILL[1], 1, 7, 0),
        k.land(near.d, [[0, of('#9a8ed0', '#293070')], [0.5, of('#8c80c6', '#222862')]], { line: of(0.7, 0.3) }),
        ...[[30, 398, 2], [226, 392, 0]].map(([x, y, c], i) => pool(k, x, y + 4, 26, 8, tint(k, c), of(0.6, 0.4), 9 + i) + light(k, x, y, 15, tint(k, c), { seconds: 7 + i, delay: i * 2 }) + k.lamp(x, y, 0.55, 6 + i, i)),
        k.specks(22, of('#ffffff', '#fff3c4'), (a, b) => [6 + a * 288, 400 + b * 76], 0.5, 1.2),
        k.motes(8, (a, b) => [40 + a * 220, 210 + b * 110]),
      ].join('');
    },
  },
};

/** The decks this file draws. */
export const GAME_IDS = Object.keys(SCENES);

/** One deck's cover as a whole SVG file. */
export function paintGame(id, night) {
  const scene = SCENES[id];
  const k = makeKit(night, scene.seed);
  const body = scene.draw(k, tools(k));
  return k.svg(id, scene.title, night ? scene.sky.night : scene.sky.day, body, 'scripts/game-painted.mjs');
}
