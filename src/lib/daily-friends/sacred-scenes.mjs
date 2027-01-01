/**
 * Scenes for the sacred days: one for each Holy Day, and ten for the Fast,
 * each for one friend and for two (see scenes.mjs for how a scene is
 * written). No scene shows the Báb or Bahá'u'lláh. The three days of
 * mourning are `calm`: candlelight, bowed heads, no play.
 *
 * Over every scene of the Fast is the sun's path from sunrise to sunset,
 * marked with nineteen small lights. As many are lit as days have come, so
 * no two days of the Fast look the same. Nobody eats or drinks.
 */
import { el_, line } from './cast.mjs';
import { COLORS, GOLD, LEAF, P, RED } from './props.mjs';
import { fade, light, yawn } from './scenes.mjs';

const AMBER = '#f7b93e';
const ROSE = '#e4677f';

/* ---------- drawn at their real size, standing or held at 0,0 ---------- */
const sunDisc = (r) =>
  `<g data-j="rays">${Array.from({ length: 10 }, (_, i) => line(`M0 ${-r - 2.6}V${-r - 4.8}`, AMBER, 1.8, `transform="rotate(${i * 36})"`)).join('')}</g><circle r="${r}" fill="${AMBER}"/><circle r="${r * 0.7}" fill="#ffd469"/>`;
const moonDisc = () => '<path d="M2-7A7 7 0 1 0 6.400 3.400 5.600 5.600 0 0 1 2-7Z" fill="#f6d98a" stroke="#e3bd60" stroke-width=".600"/>';
const handLantern = () =>
  `${line('M-3.600 5C-3.600-1.400 3.600-1.400 3.600 5', '#8a6a3c', 1.1)}<path d="M-4.600 6.800L0 3 4.600 6.800Z" fill="#b98a3e"/><path d="M-4 6.800H4V16H-4Z" fill="#fff0bd" stroke="#b98a3e" stroke-width="1"/><path d="M-5 16H5V18H-5Z" fill="#b98a3e"/><g transform="translate(0 14.800) scale(.72)">${P.flame()}</g>`;
const paperLantern = (c, c2) =>
  `${line('M0-3V1', '#9a8f80', 0.8)}${el_(0, 8, 6, 6.8, c)}${line('M0 1.400V14.600M-3.200 2.600C-4.800 6-4.800 10-3.200 13.400M3.200 2.600C4.800 6 4.800 10 3.200 13.400', c2, 0.8)}<path d="M-2.600 .4H2.600V1.900H-2.600ZM-2.600 14.100H2.600V15.600H-2.600Z" fill="${c2}"/>`;
const roseHead = (c, dark) =>
  `<circle r="5.400" fill="${c}"/><path d="M-5.400-.6C-5-5 5-5 5.400-.6 4.600 4 2 5.400 0 5.400S-4.600 4-5.400-.6Z" fill="${c}"/>${line('M-3.800.6C-3.200-3.600 3.200-3.600 3.600-.2 3.700 3-1.800 3.200-2 .2-2-1.800.8-2.200 1.200-.4', dark, 1.1)}`;
const roseOn = (h, c = ROSE, dark = '#b8405c') =>
  `${line(`M0 0C1.200 ${-h * 0.35}-1.200 ${-h * 0.7} 0 ${-h}`, LEAF, 1.7)}<path d="M.3 ${-h * 0.45}C3 ${-h * 0.45 - 4} 6 ${-h * 0.45 - 3.4} 6.800 ${-h * 0.45 - 2.8} 5.600 ${-h * 0.45 + 0.4} 3 ${-h * 0.45 + 1.4} .3 ${-h * 0.45}ZM-.3 ${-h * 0.28}C-3 ${-h * 0.28 - 4}-6 ${-h * 0.28 - 3.4}-6.800 ${-h * 0.28 - 2.8}-5.600 ${-h * 0.28 + 0.4}-3 ${-h * 0.28 + 1.4}-.3 ${-h * 0.28}Z" fill="${LEAF}"/><g transform="translate(0 ${-h})"><g data-j="bloom">${roseHead(c, dark)}</g></g>`;
const sunflowerHead = () =>
  `${Array.from({ length: 12 }, (_, i) => `<ellipse cy="-7.600" rx="2.300" ry="4" fill="#f8c33c" transform="rotate(${i * 30})"/>`).join('')}<circle r="5.400" fill="#7a5233"/><circle r="3.400" fill="#8f6440"/>`;
const sprouts = () =>
  Array.from({ length: 13 }, (_, i) =>
    line(
      `M${(i - 6) * 1.45} 0C${(i - 6) * 1.5}-5 ${(i - 6) * 1.7}-8 ${(i - 6) * 2.1}-${(12.5 - Math.abs(i - 6) * 0.5 - (i % 2) * 2).toFixed(1)}`,
      i % 2 ? '#7cbc5e' : '#5fa54a',
      1.6,
    ),
  ).join('');
const dish = () =>
  `<path d="M-12-7H12C11.500-2 7.500 0 5 0H-5C-7.500 0-11.500-2-12-7Z" fill="#f3ece0" stroke="#d8ccb8" stroke-width=".700"/>${line('M-11.400-4.600C-6-3.200 6-3.200 11.400-4.600', RED, 1.9)}<path d="M0-3.800C-5-7.400-5.600-1.400 0-3.400 5.600-1.400 5-7.400 0-3.800Z" fill="${RED}"/>`;
const cloudPuff = () => '<path d="M-15 5C-20 5-20-3-14-3-14-9-5-11-2-6 2-11 11-9 11-3 17-4 18 5 12 5Z" fill="#dfe8f3" stroke="#c3d0e0" stroke-width=".800"/>';
const fanLeaf = () =>
  `${line('M0 2V-6', '#7c9a4e', 1.8)}<path d="M0-4C-9-8-9-20 0-26 9-20 9-8 0-4Z" fill="#7dba68"/>${line('M0-5V-22M0-9L-4.500-13M0-9L4.500-13M0-14L-4-18M0-14L4-18', '#5c994c', 0.9)}`;
const loosePetal = (c) => `<path d="M0-3C2.600-3 3.400-.6 2.400 1.400 1.400 3-1.400 3-2.400 1.400-3.400-.6-2.600-3 0-3Z" fill="${c}"/>`;
const bowKnot = () =>
  COLORS.slice(0, 4)
    .map((c, i) => `<g transform="rotate(${[-16, 16, -5, 5][i]})">${line('M0 0C-5-8-13-6-11 0-10 4-4 3 0 0 5-8 13-6 11 0 10 4 4 3 0 0', c, 1.7)}</g>`)
    .join('') + `<circle r="2.400" fill="${GOLD}"/>`;

/* ---------- what several of them share ---------- */
/** The sun's path over the friends: nineteen lights, `c.day` of them lit, today's the last. */
const sunPath = (c, rx, ry) => {
  for (let i = 0; i < 19; i++) {
    const r = ((172 - (i * 164) / 18) * Math.PI) / 180,
      lit = i < c.day,
      now = i === c.day - 1;
    const e = c.add('sky', rx * Math.cos(r), -ry * Math.sin(r), lit ? `<circle r="${now ? 2.3 : 1.7}" fill="${AMBER}"/>` : '<circle r="1.100" fill="#a9a29a" opacity=".550"/>');
    if (now)
      c.sc(
        e,
        [[0, 1], [0.7, 1.35], [1.4, 1]],
        { T: 1.4 },
      );
  }
};
const alone = (c) => sunPath(c, 41, 62);
const together = (c) => sunPath(c, 74, 64);
/** A sun (with its glow) that moves through keys of [second, x, y]. */
const sun = (c, keys, r = 8, glow = 30) => {
  const g = c.add('sky', 0, 0, P.glow(glow)),
    s = c.add('sky', 0, 0, sunDisc(r));
  c.mv(g, keys);
  c.mv(s, keys);
  c.rot(s.querySelector('[data-j=rays]'), [[0, 0, 'linear'], [c.T, 36]]);
  return [g, s];
};
/** A small star that comes out at t0 and stays until t1. */
const starOut = (c, x, y, t0, t1 = c.T, k = 0.55) => {
  const e = c.add('sky', x, y, P.star('#f4c64f', k));
  c.sc(e, [[0, 0], [t0, 0], [t0 + 0.25, 1.35], [t0 + 0.5, 1], [(t0 + t1) / 2, 0.8], [t1 - 0.5, 1], [t1, 0], [c.T, 0]]);
  return e;
};
const moon = (c, x, y) => {
  const e = c.add('sky', x, y, moonDisc());
  c.op(e, [[0, 1]]);
  return e;
};
/** Arms folded on the chest, eyes closed, head a little bowed. */
const inPrayer = (c, z, t0 = 0) => {
  const t = (s) => Math.min(c.T, t0 + s);
  ['i', 'o'].forEach((w) =>
    z.arm(
      w,
      t0
        ? [
            [0, 14],
            [t0, 14],
            [t(0.8), -46],
            [c.T - 0.7, -46],
            [c.T, 14],
          ]
        : [[0, -46]],
    ),
  );
  z.nod(
    t0
      ? [
          [0, 0],
          [t0, 0],
          [t(0.8), 2.6],
          [c.T - 0.7, 2.6],
          [c.T, 0],
        ]
      : [
          [0, 2.4],
          [c.T / 2, 3.2],
          [c.T, 2.4],
        ],
  );
  z.look([[0, 0, t0 ? 0 : 1.2], [t(0.8), 0, 1.2], [c.T - 0.7, 0, 1.2], [c.T, 0, t0 ? 0 : 1.2]]);
  z.feel('shut', [t0 ? t(0.7) : 0, t0 ? c.T - 0.6 : c.T]);
};
/** Specks of light that rise slowly. */
const motes = (c, x, w, y) =>
  [0, 1, 2, 3, 4].forEach((i) => c.float(`<circle r="1.300" fill="${AMBER}"/>`, x + (((i * 7) % 5) / 4 - 0.5) * w, y, i * ((c.T - 2.4) / 4), 2.3, i % 2 ? 3 : -3, -20, 1, 'back'));
/** A candle standing on the card, burning. */
const standing = (c, x, t = 0) => {
  c.add('front', x, -4, P.candle());
  light(c, x, -14.5, t);
};
/** Petals drifting down across a width, in front of and behind the friends. */
const petals = (c, w, count, cols) => {
  for (let i = 0; i < count; i++) {
    const t0 = (i * 0.618 * c.T) % (c.T - 3.2),
      x = ((((i * 7) % count) + 0.5) / count - 0.5) * w,
      e = c.add(i % 3 ? 'sky' : 'front', x, 0, loosePetal(cols[i % cols.length]));
    c.mv(e, [[t0, 0, -80], [t0 + 0.8, 6, -60], [t0 + 1.6, -4, -40], [t0 + 2.4, 6, -20], [t0 + 3.1, 1, -2]]);
    c.rot(e, [[t0, i * 40], [t0 + 3.1, i * 40 + 300]]);
    c.op(e, [[0, 0], [t0, 0], [t0 + 0.3, 1], [t0 + 2.9, 1], [t0 + 3.2, 0], [c.T, 0]]);
  }
};
/** Sand running through a glass, which turns over at the end. */
const hourglass = (c, x, t) => {
  const g = c.add('front', x, -15, '');
  const top = c.add(g, 0, 0, `<path d="M-5-10.500C-5-5-1.200-2.800 0-.4 1.200-2.800 5-5 5-10.500Z" fill="#eabf68"/>`);
  const heap = c.add(g, 0, 11.8, '<path d="M-5.200 0C-4.800-4.800-2-7.600 0-7.600S4.800-4.800 5.200 0Z" fill="#eabf68"/>');
  const thread = c.add(g, 0, 0, line('M0-1V11', '#eabf68', 1));
  c.add(
    g,
    0,
    0,
    `<path d="M-6.200-12C-6.200-4.600-1.200-2.600-1.200 0S-6.200 4.600-6.200 12H6.200C6.200 4.600 1.200 2.600 1.200 0S6.200-4.600 6.200-12Z" fill="#cfe6f5" fill-opacity=".350" stroke="#8fb6d0" stroke-width="1.100"/>${line('M-8.400-13H8.400M-8.400 13H8.400', '#9a6b43', 2.6)}`,
  );
  c.sc(top, [[0, 1], [0.3, 1, 'linear'], [t, 0]]);
  c.sc(heap, [[0, 1, 0], [0.3, 1, 0, 'linear'], [t, 1, 1]]);
  c.op(thread, [[0, 0, 'step-end'], [0.3, 1, 'step-end'], [t, 0]]);
  c.rot(g, [[0, 0], [t + 0.4, 0], [t + 1.1, 190], [t + 1.3, 180]]);
};
/** A sunflower that turns its face as the sun crosses the sky. */
const follower = (c, x, h, from, to, t0, t1) => {
  c.add(
    'back',
    x,
    0,
    `${line(`M0 0C1.400 ${-h * 0.3}-1.400 ${-h * 0.7} 0 ${-h}`, LEAF, 2.2)}<path d="M.4 ${-h * 0.34}C4 ${-h * 0.34 - 6} 9 ${-h * 0.34 - 5} 10 ${-h * 0.34 - 4} 8 ${-h * 0.34 + 1} 4 ${-h * 0.34 + 2} .4 ${-h * 0.34}ZM-.4 ${-h * 0.18}C-4 ${-h * 0.18 - 6}-9 ${-h * 0.18 - 5}-10 ${-h * 0.18 - 4}-8 ${-h * 0.18 + 1}-4 ${-h * 0.18 + 2}-.4 ${-h * 0.18}Z" fill="${LEAF}"/>`,
  );
  const f = c.add('front', x, -h, sunflowerHead());
  c.mv(f, [[t0, from * 0.22, 0], [(t0 + t1) / 2, 0, -2.5], [t1, to * 0.22, 0], [c.T, from * 0.22, 0]]);
  c.rot(f, [[t0, from], [t1, to], [c.T, from]]);
};
const across = (c, rx, ry, a0, a1, t0, t1) =>
  Array.from({ length: 13 }, (_, i) => {
    const r = ((a0 + ((a1 - a0) * i) / 12) * Math.PI) / 180;
    return [t0 + ((t1 - t0) * i) / 12, rx * Math.cos(r), -ry * Math.sin(r), 'linear'];
  });
const both = (a, b, f) => [a, b].forEach(f);

/** @type {Record<string, { one?: import('./stage.mjs').Scene, two: import('./stage.mjs').Scene }>} */
export const FAST_SCENES = {
  /* Sunrise. One: watches the sun come up, then stretches. Two: greet the day together. */
  dawn: {
    one: {
      T: 7,
      pose: 4.3,
      x: -14,
      go(c, a) {
        alone(c);
        fade(
          c,
          ...sun(c, [[0, 22, 18], [0.6, 22, 18], [3.2, 22, -19], [7, 22, -21]]),
        );
        a.look([[0, 2, 1.5], [1, 3, 1], [3.2, 3, -1.5], [6.6, 3, -1.5], [7, 2, 1.5]]);
        a.feel('shut', [0, 0.9]);
        a.feel('wide', [1.2, 3]);
        a.feel('happy', [3.1, 6.5]);
        const up = [[3, 14], [3.7, 150], [4.9, 150], [5.5, 14]];
        a.arm('i', up);
        a.arm('o', up);
        a.squash([[2.9, 1, 1], [3.7, 0.96, 1.07], [4.9, 0.96, 1.07], [5.4, 1, 1]]);
      },
    },
    two: {
      T: 7,
      pose: 4.4,
      gap: 24,
      go(c, a, b) {
        together(c);
        fade(
          c,
          ...sun(
            c,
            [[0, 0, 18], [0.6, 0, 18], [3.2, 0, -29], [7, 0, -31]],
            9,
            36,
          ),
        );
        both(a, b, (z, i) => {
          z.look([[0, 2, 1.5], [3.2, 3, -1.5], [6.6, 3, -1.5], [7, 2, 1.5]]);
          z.feel('wide', [1 + i * 0.2, 3]);
          z.feel('happy', [3.1, 6.5]);
          z.arm('o', [[3, 14], [3.7, 145], ...c.wig(3.7, 5.3, 5, 14, 145), [5.9, 14]]);
          z.arm('i', [[3, 14], [3.7, 70], [5.3, 70], [5.9, 14]]);
          z.hops([[3.3, 6]]);
        });
      },
    },
  },
  /* Sunset. One: waits for the sun to go down and gives thanks. Two: wait close together until the stars are out. */
  dusk: {
    one: {
      T: 7.5,
      pose: 5.2,
      x: -14,
      go(c, a) {
        alone(c);
        sun(c, [[0, 22, -33], [0.7, 22, -33], [3.7, 22, 18]]);
        starOut(c, 25, -37, 4, 7.4);
        starOut(c, 12, -49, 4.5, 7.4, 0.4);
        a.look([[0, 3, -2], [3.6, 3, 1.5], [4.3, 2, -2], [5, 0, 0], [7, 0, 0], [7.5, 3, -2]]);
        a.feel('wide', [2.2, 4.4]);
        a.feel('happy', [4.6, 7]);
        ['i', 'o'].forEach((w) =>
          a.arm(w, [[4.2, 14], [4.9, -44], [6.7, -44], [7.3, 14]]),
        );
        a.tilt([[4.2, 0], [5, 8], [6.6, 8], [7.2, 0]]);
      },
    },
    two: {
      T: 7.5,
      pose: 5.4,
      gap: 22,
      go(c, a, b) {
        together(c);
        sun(
          c,
          [[0, 0, -42], [0.7, 0, -42], [3.8, 0, 18]],
          9,
          36,
        );
        starOut(c, 0, -51, 4.1, 7.4, 0.7);
        starOut(c, -17, -56, 4.5, 7.4, 0.45);
        starOut(c, 18, -55, 4.8, 7.4, 0.45);
        const m = (b.x - a.x) / 2 - (a.s + b.s) * 9;
        both(a, b, (z) => {
          z.look([[0, 3, -2], [3.7, 3, 1.5], [4.4, 3, -2.5], [5.2, 2, 0], [7, 2, 0], [7.5, 3, -2]]);
          z.walk([[3.8, 0], [4.7, m], [6.6, m], [7.3, 0]]);
          z.tilt([[4.4, 0], [5.1, 12], [6.5, 12], [7.1, 0]]);
          z.feel('wide', [2.4, 4.6]);
          z.feel('happy', [4.8, 7]);
          z.arm('i', [[4, 14], [4.6, 64], [6.6, 64], [7.2, 14]]);
        });
      },
    },
  },
  /* Up before the sun. One: comes in with a lantern under the moon. Two: one brings the light, the other is still yawning. */
  lantern: {
    one: {
      T: 7,
      pose: 5,
      x: -12,
      go(c, a) {
        alone(c);
        moon(c, 23, -42);
        starOut(c, 8, -51, 0.3, 6.9, 0.4);
        starOut(c, 32, -27, 0.8, 6.9, 0.4);
        const H = a.hand('i', 76),
          g = c.add('back', H[0], H[1] + 11, P.glow(26));
        const walk = [[0, -26], [1.8, 0], [7, 0]];
        a.walk(walk);
        c.mv(
          g,
          walk.map(([t, x]) => [t, x, 0]),
        );
        a.hops([[0.1, 2.5, 0.4], [0.6, 2.5, 0.4], [1.1, 2.5, 0.4]]);
        const l = a.hold('i', `<g transform="scale(.84)">${handLantern()}</g>`);
        a.arm('i', [[0, 76]]);
        c.rot(l, [[0, 9], [0.5, -9], [1, 9], [1.5, -7], [2.1, 5], [2.7, -3], [3.3, 0]]);
        a.arm('o', [[2.3, 14], [2.9, -150], [3.8, -150], [4.3, 14]]);
        a.feel('shut', [2.5, 4]);
        a.feel('oh', [2.6, 3.8]);
        a.feel('happy', [4.2, 6.6]);
        a.look([[0, 2], [2, 2], [2.6, 0], [4, 0], [4.5, 1.5, -1], [6.6, 1.5, -1]]);
        fade(c, a.g, g);
      },
    },
    two: {
      T: 7.5,
      pose: 5.6,
      gap: 14,
      go(c, a, b) {
        together(c);
        moon(c, 0, -47);
        starOut(c, -22, -54, 0.3, 7.4, 0.45);
        starOut(c, 23, -55, 0.8, 7.4, 0.45);
        const H = a.hand('i', 80);
        c.add('back', H[0], H[1] + 11, P.glow(32));
        const l = a.hold('i', `<g transform="scale(.84)">${handLantern()}</g>`);
        a.arm('i', [[0, 80]]);
        c.rot(l, [[0, 5], [1, -5], [2, 5], [3, -4], [4, 4], [5, -4], [6, 4], [7.5, 5]]);
        a.look([[0, 2.5]]);
        a.feel('happy', [0.6, 1.8], [4.4, 7.2]);
        yawn(c, b, 1.2);
        b.feel('happy', [4.4, 7.2]);
        a.tilt([[3.6, 0], [4.3, 8], [6.6, 8], [7.2, 0]]);
        b.look([[0, 1.5, 1], [1.3, 0, 0], [3.9, 0, 0], [4.4, 2.5, 0], [7, 2.5, 0], [7.5, 1.5, 1]]);
      },
    },
  },
  /* Reading before sunrise. One: by lantern light. Two: over one book. */
  page: {
    one: {
      T: 7,
      pose: 5,
      x: -12,
      go(c, a) {
        alone(c);
        c.add('back', 22, -9, P.glow(26));
        c.add('front', 22, -18, handLantern());
        starOut(c, 22, -45, 0.3, 6.9, 0.45);
        starOut(c, 6, -52, 1, 6.9, 0.4);
        a.put('lap', P.book('#7f6bb5'), 0, -6.5);
        ['i', 'o'].forEach((w) => a.arm(w, [[0, -14]]));
        a.look([[0, -2, 2], [1.5, 2, 2], [1.7, -2, 2], [3.2, 2, 2], [3.6, -2, 2], [4.4, 0, 1], [6.2, 0, 1], [7, -2, 2]]);
        a.nod([[0, 1.5], [4, 1.5], [4.6, 0], [6.2, 0], [7, 1.5]]);
        a.feel('shut', [4.4, 6.3]);
        a.tilt([[4, 0], [4.6, 6], [6.2, 6], [6.9, 0]]);
      },
    },
    two: {
      T: 7.5,
      pose: 5.4,
      gap: -8,
      go(c, a, b) {
        together(c);
        const L = b.x + 27;
        c.add('back', L, -9, P.glow(28));
        c.add('front', L, -18, handLantern());
        starOut(c, -34, -44, 0.3, 7.4, 0.5);
        starOut(c, 6, -54, 0.9, 7.4, 0.45);
        c.add('front', c.meet.x, -4, `<g transform="scale(1.16)">${P.book('#7f6bb5')}</g>`);
        both(a, b, (z, i) => {
          z.lean([[0, 3]]);
          z.tilt([[0, 12], [4.4, 12], [5, 7], [6.7, 7], [7.5, 12]]);
          z.look([[0, 2, 2.2], [1.6, 3.2, 2.2], [1.8, 2, 2.2], [3.4, 3.2, 2.2], [3.7, 2, 2.2], [4.6, 2.5, 1], [6.7, 2.5, 1], [7.5, 2, 2.2]]);
          z.arm('i', [[0, 34]]);
          z.arm('o', [[0, -20]]);
          z.feel('shut', [4.6 + i * 0.3, 6.8]);
        });
      },
    },
  },
  /* Prayer. One: arms folded, in a soft light. Two: side by side. */
  prayer: {
    one: {
      T: 7,
      pose: 3.5,
      x: 0,
      calm: true,
      go(c, a) {
        alone(c);
        const g = c.add('back', 0, -24, P.glow(40));
        c.op(g, [[0, 0.6], [3.5, 1], [7, 0.6]]);
        motes(c, 0, 52, -14);
        inPrayer(c, a);
      },
    },
    two: {
      T: 7,
      pose: 3.5,
      gap: 4,
      calm: true,
      go(c, a, b) {
        together(c);
        const g = c.add('back', 0, -24, P.glow(52));
        c.op(g, [[0, 0.6], [3.5, 1], [7, 0.6]]);
        motes(c, 0, 100, -14);
        both(a, b, (z) => inPrayer(c, z));
      },
    },
  },
  /* Patience. One: watches the sand run, then turns the glass. Two: watch it together. */
  sand: {
    one: {
      T: 7.5,
      pose: 3.4,
      x: -19,
      go(c, a) {
        alone(c);
        hourglass(c, 19, 5.2);
        a.look([[0, 3, -0.5], [2.6, 3, 1], [5.2, 3, 2], [6.8, 3, 0]]);
        a.tilt([[0, 0], [1.4, 7], [2.8, -5], [4.2, 7], [5.2, 0]]);
        a.feel('wide', [4.3, 5.5]);
        a.feel('happy', [5.9, 7.3]);
        a.arm('i', [[5.1, 14], [5.5, 112], [6.2, 60], [6.8, 14]]);
        a.arm('o', [[0, 14], [0.6, -30], [4.6, -30], [5.2, 14]]);
      },
    },
    two: {
      T: 7.5,
      pose: 3.4,
      gap: 26,
      go(c, a, b) {
        together(c);
        hourglass(c, 0, 5.2);
        both(a, b, (z, i) => {
          z.look([[0, 3, -0.5], [2.6, 3, 1], [5.2, 3, 2], [6.8, 3, 0]]);
          z.tilt([[0, 0], [1.2 + i * 0.5, 8], [2.9 + i * 0.5, 0], [4.2, 6], [5.2, 0]]);
          z.feel('wide', [4.3, 5.5]);
          z.feel('happy', [5.9, 7.3]);
        });
        a.arm('i', [[5, 14], [5.5, 112], [6.2, 60], [6.8, 14]]);
      },
    },
  },
  /* Singing the sun up. One: it rises a little with each note. Two: take turns. */
  sunsong: {
    one: {
      T: 6.5,
      pose: 4.5,
      x: -14,
      go(c, a) {
        alone(c);
        fade(
          c,
          ...sun(c, [[0, 22, 18], [0.5, 22, 18], [1, 22, 6], [1.6, 22, 6], [2.1, 22, -6], [2.7, 22, -6], [3.3, 22, -19], [6.5, 22, -19]]),
        );
        a.feel('open', [0.5, 1.2], [1.6, 2.3], [2.7, 4.8]);
        a.feel('happy', [2.7, 5.9]);
        a.look([[0, 2, 1], [3.3, 3, -1], [6, 3, -1], [6.5, 2, 1]]);
        a.tilt([[0, 0], [0.7, -7], [1.8, 7], [2.9, -7], [4.6, -7], [5.3, 0]]);
        a.arm('i', [[2.5, 14], [3.1, 105], [4.7, 112], [5.3, 14]]);
        a.arm('o', [[2.5, 14], [3.1, 60], [4.7, 66], [5.3, 14]]);
        c.note(a.x + 14, -28, 0.6, 0, 6);
        c.note(a.x + 14, -30, 1.7, 3, 5);
        c.note(a.x + 11, -33, 2.9, 1, 3);
        c.note(a.x - 12, -30, 3.5, 2, -5);
      },
    },
    two: {
      T: 7,
      pose: 5,
      gap: 24,
      go(c, a, b) {
        together(c);
        fade(
          c,
          ...sun(
            c,
            [[0, 0, 18], [0.5, 0, 18], [1, 0, 5], [1.8, 0, 5], [2.3, 0, -9], [3.1, 0, -9], [3.8, 0, -28], [7, 0, -29]],
            9,
            36,
          ),
        );
        a.feel('open', [0.5, 1.4], [3.1, 5.3]);
        b.feel('open', [1.8, 2.7], [3.1, 5.3]);
        both(a, b, (z, i) => {
          z.feel('happy', [3, 6.5]);
          z.look([[0, 2, 1], [3.8, 3, -1], [6.5, 3, -1], [7, 2, 1]]);
          z.tilt(
            i
              ? [
                  [1.7, 0],
                  [2, 8],
                  [2.7, 8],
                  [3.3, -6],
                  [5.2, -6],
                  [5.9, 0],
                ]
              : [
                  [0.3, 0],
                  [0.7, 8],
                  [1.4, 8],
                  [1.9, 0],
                  [3.3, -6],
                  [5.2, -6],
                  [5.9, 0],
                ],
          );
          z.arm('o', [[3, 14], [3.6, 100], [5.1, 108], [5.8, 14]]);
        });
        c.note(a.x + 4, -44, 0.6, 0, -4);
        c.note(b.x - 4, -44, 1.9, 3, 4);
        c.note(a.x - 6, -42, 3.3, 1, -6);
        c.note(b.x + 6, -42, 3.6, 2, 6);
      },
    },
  },
  /* Midday. One: a cloud brings shade. Two: one fans the other with a big leaf. */
  shade: {
    one: {
      T: 7.5,
      pose: 5.2,
      x: -12,
      go(c, a) {
        alone(c);
        sun(c, [[0, 21, -40]], 7.5, 30);
        const s = c.add('sky', 21, -37, cloudPuff());
        c.mv(s, [[0, 20, 0], [1.5, 20, 0], [3.6, 0, 0], [6.7, -2, 0], [7.5, 20, 0]]);
        c.op(s, [[0, 0], [1.5, 0], [2.7, 1], [6.5, 1], [7.1, 0], [7.5, 0]]);
        a.arm('i', [[0.4, 14], [0.9, 166], [1.3, 176], [1.7, 166], [2.1, 176], [2.6, 14]]);
        a.look([[0, 2, -2], [0.8, 0, 0], [2.6, 0, 0], [3, 2, -2], [3.9, 2, -2], [4.4, 0, 0], [7, 0, 0], [7.5, 2, -2]]);
        a.feel('shut', [0.8, 2.4]);
        a.feel('wide', [2.8, 4]);
        a.feel('happy', [4.2, 7]);
        a.tilt([[4, 0], [4.8, 8], [6.4, 8], [7, 0]]);
        a.squash([[0.4, 1, 1], [0.9, 1.03, 0.95], [2.4, 1.03, 0.95], [3, 1, 1]]);
      },
    },
    two: {
      T: 6,
      pose: 3.3,
      gap: 16,
      go(c, a, b) {
        together(c);
        sun(c, [[0, 0, -50]], 7.5, 30);
        const f = a.hold('i', fanLeaf());
        const sway = [];
        for (let i = 0; i <= 12; i++) sway.push([i * 0.5, i % 2 ? 34 : -6]);
        c.rot(f, sway);
        a.arm(
          'i',
          sway.map(([t, v]) => [t, 84 + v * 0.25]),
        );
        a.look([[0, 2.5]]);
        a.feel('happy', [2, 5.4]);
        b.feel('shut', [0.6, 5.5]);
        b.tilt([[0, 0], [0.9, 9], [5, 9], [5.7, 0]]);
        b.look([[0, 2], [1, 0], [5.2, 0], [6, 2]]);
        [0, 1, 2, 3, 4].forEach((i) => {
          const e = c.add('front', c.meet.x + 7, -20 - (i % 3) * 7, line('M-4 0C-1-2 2 2 5 0', '#a9c6dc', 1.3)),
            t = 0.2 + i;
          c.mv(e, [[t, -4, 0], [t + 0.9, 12, 0]]);
          c.op(e, [[0, 0], [t, 0], [t + 0.3, 0.9], [t + 0.9, 0], [6, 0]]);
        });
      },
    },
  },
  /* The last stars. Two: count them before they fade. */
  stars: {
    two: {
      T: 7.5,
      pose: 4.2,
      gap: 10,
      go(c, a, b) {
        together(c);
        const S = [[-22, -51], [22, -53], [-4, -47], [40, -42], [-44, -40]];
        S.forEach(([x, y], i) => starOut(c, x, y, 0.7 + i * 0.65, 6.3 + i * 0.15, 0.62));
        const g = c.add('sky', 0, 4, P.glow(46));
        c.op(g, [[0, 0], [5.4, 0], [6.6, 1], [7.5, 0]]);
        a.arm('o', [[0.3, 14], [0.7, 158], [1.1, 158], [1.5, 14], [3, 14], [3.4, 140], [4.6, 140], [5, 14]]);
        b.arm('o', [[0.9, 14], [1.3, 158], [1.7, 158], [2.1, 14], [2.4, 14], [2.8, 140], [4.6, 140], [5, 14]]);
        a.arm('i', [[1.5, 14], [2, 150], [2.5, 150], [2.9, 14]]);
        both(a, b, (z) => {
          z.look([[0, 1, -2], [1, -1, -3], [2, 2.5, -3], [3, 0, -3], [4.7, 0, -3], [5.3, 2.5, 0], [7, 2.5, 0], [7.5, 1, -2]]);
          z.feel('wide', [0.6, 3.6]);
          z.feel('happy', [3.7, 7]);
        });
      },
    },
  },
  /* A sunflower. One: both turn to follow the sun. Two: three faces follow it. */
  sunflower: {
    one: {
      T: 8,
      pose: 4.6,
      x: -21,
      go(c, a) {
        alone(c);
        fade(c, ...sun(c, across(c, 37, 57, 152, 24, 0.5, 6.8), 6.5, 26));
        follower(c, 17, 27, -34, 30, 0.5, 6.8);
        a.look([[0, -3, -1], [2.2, -1, -3], [4, 2, -3], [6.8, 3, -0.5], [7.4, 3, -0.5], [8, -3, -1]]);
        a.tilt([[0, -9], [6.8, 9], [7.3, 9], [8, -9]]);
        a.feel('happy', [4.2, 7.3]);
      },
    },
    two: {
      T: 8,
      pose: 4.6,
      gap: 30,
      go(c, a, b) {
        together(c);
        fade(c, ...sun(c, across(c, 70, 58, 158, 22, 0.5, 6.8), 7.5, 30));
        follower(c, 0, 31, -34, 34, 0.5, 6.8);
        both(a, b, (z) => {
          const d = z.d;
          z.look([[0, -3 * d, -1], [3.6, 0, -3], [6.8, 3 * d, -1], [7.3, 3 * d, -1], [8, -3 * d, -1]]);
          z.tilt([[0, -9 * d], [6.8, 9 * d], [7.3, 9 * d], [8, -9 * d]]);
          z.feel('happy', [3, 7.3]);
        });
      },
    },
  },
};

/**
 * One scene for each Holy Day, by its key in lib/holy-days.mjs.
 * @type {Record<string, import('./stage.mjs').Scene>}
 */
export const HOLY_SCENES = {
  /* A new year: the sun of a new day, and a dish of sprouts that springs up */
  nawruz: {
    T: 7,
    pose: 4.2,
    gap: 30,
    go(c, a, b) {
      fade(
        c,
        ...sun(
          c,
          [[0, 0, 18], [0.4, 0, 18], [2.8, 0, -37], [7, 0, -39]],
          11,
          42,
        ),
      );
      const s = c.add('front', 0, -6, sprouts());
      c.add('front', 0, 0, dish());
      c.sc(s, [[0, 0.8, 0.05], [1, 0.8, 0.05], [2.9, 1.06, 1.12], [3.2, 1, 1], [6.6, 1, 1], [7, 0.8, 0.05]]);
      both(a, b, (z, i) => {
        z.look([[0, 2.5, 2], [2.6, 2.5, 1], [3.1, 2, -1.5], [3.8, 0, 0], [6.4, 0, 0], [7, 2.5, 2]]);
        z.feel('wide', [1, 2.9]);
        z.feel('happy', [3, 6.5]);
        z.feel('open', [3, 4.6]);
        z.hops([[3 + i * 0.1, 11, 0.5], [3.7 + i * 0.1, 8, 0.45], [4.9, 5]]);
        ['i', 'o'].forEach((w) =>
          z.arm(w, [[2.8, 14], [3.2, 150], [5.2, 150], [5.8, 14]]),
        );
      });
      for (let i = 0; i < 10; i++)
        c.float(
          i % 2 ? P.bloom(COLORS[i % 6], 0.45) : `<circle r="1.900" fill="${COLORS[i % 6]}"/>`,
          (i - 4.5) * 7,
          -30,
          3 + (i % 4) * 0.12,
          2.2,
          (i - 4.5) * 5,
          -24 + (i % 3) * 7,
        );
    },
  },

  /* The garden: roses open all around the friends */
  ridvan1: {
    T: 7,
    pose: 4.6,
    gap: 24,
    go(c, a, b) {
      [[-56, 20, 0.5], [-4, 30, 1.1, '#f2a0b0', '#cf6d82'], [7, 20, 1.7], [56, 24, 2.2, '#f2a0b0', '#cf6d82'], [-45, 12, 2.6, '#f2a0b0', '#cf6d82'], [46, 13, 2.9]].forEach(([x, h, t, ...col]) => {
        const r = c.add('back', x, 0, roseOn(h, ...col));
        c.sc(r, [[0, 0.7, 0], [t - 0.4, 0.7, 0], [t + 0.5, 1, 1.04], [t + 0.7, 1, 1], [6.5, 1, 1], [7, 0.7, 0]]);
        c.sc(r.querySelector('[data-j=bloom]'), [[0, 0.35], [t + 0.4, 0.35], [t + 1.1, 1.2], [t + 1.4, 1]]);
      });
      both(a, b, (z) => {
        z.look([[0, 2.5, 1.5], [1.2, 2.5, 0], [2.4, -2.5, 0.5], [3.4, -2.5, 0.5], [3.8, 2.5, -1], [6.4, 2.5, -1], [7, 2.5, 1.5]]);
        z.feel('wide', [1, 3.4]);
        z.feel('happy', [3.6, 6.6]);
        z.tilt([[3.6, 0], [4.2, 8], [6, 8], [6.6, 0]]);
        z.nod([[3.7, 0], [4.3, 1.5], [5.8, 1.5], [6.4, 0]]);
      });
    },
  },
  /* Birdsong among the roses */
  ridvan9: {
    T: 6.5,
    pose: 4.4,
    x: -4,
    go(c, a) {
      [[-31, 21], [18, 27, '#f2a0b0', '#cf6d82'], [31, 17]].forEach(([x, h, ...col], i) => {
        const r = c.add('back', x, 0, roseOn(h, ...col));
        c.rot(
          r,
          [[0, -2], [1.6, 3], [3.2, -2], [4.9, 3], [6.5, -2]],
          { at: i * 0.5 },
        );
      });
      a.feel('open', [0.4, 1], [1.3, 1.8], [2.2, 2.6], [2.9, 4.8]);
      a.feel('happy', [2.8, 5.8]);
      a.tilt([[0, 0], [0.6, -9], [1.5, 9], [2.3, -9], [3.1, 8], [4.7, 8], [5.5, 0]]);
      a.arm('i', [[2.7, 14], [3.2, 80], ...c.wig(3.2, 4.8, 6, 12, 80), [5.3, 14]]);
      a.arm('o', [[2.7, 14], [3.2, 80], ...c.wig(3.2, 4.8, 6, 12, 80), [5.3, 14]]);
      [[6, 0.5, 1], [10, 1.4, 0], [3, 2.3, 3], [-14, 3, 2], [8, 3.5, 1]].forEach(([x, t, i]) => c.note(x, -35, t, i, x > 0 ? 6 : -6));
    },
  },
  /* Rose petals drift down on the friends, hand in hand */
  ridvan12: {
    T: 7,
    pose: 3.8,
    gap: 2,
    go(c, a, b) {
      petals(c, 130, 15, [ROSE, '#f2a0b0', '#f7c3cd']);
      both(a, b, (z) => {
        z.arm('i', [[0, 86], [1.7, 80], [3.5, 88], [5.2, 80], [7, 86]]);
        z.arm('o', [[1.4, 14], [2, 118], [4.8, 118], [5.5, 14]]);
        z.look([[0, 0, -3], [1.8, 1, -3], [3.2, 2.5, 0], [5, 2.5, 0], [5.8, 0, -3]]);
        z.feel('wide', [0.3, 2]);
        z.feel('happy', [2.1, 5.9]);
      });
      const sway = [[0, 0], [1.7, 4], [3.5, 0], [5.2, -4], [7, 0]];
      a.lean(sway);
      b.lean(sway.map(([t, v]) => [t, -v]));
    },
  },

  /* After sunset: paper lanterns light up one by one */
  declarationBab: {
    T: 7.5,
    pose: 5,
    gap: 10,
    go(c, a, b) {
      const X = [-52, -26, 0, 26, 52],
        Y = X.map((x) => -66 + (1 - (x / 62) ** 2) * 7);
      c.add('sky', 0, 0, line('M-62-66Q0-52 62-66', '#a59a8a', 1));
      X.forEach((x, i) => {
        const t = 0.8 + i * 0.5,
          col = [['#f58f6c', '#d96c48'], ['#f9c04a', '#d99a24'], ['#f2789a', '#cf5478'], ['#7fb9e6', '#5592c4'], ['#8fce8a', '#62a85d']][i];
        const g = c.add('sky', x, Y[i] + 9, P.glow(21)),
          dim = c.add('sky', x, Y[i] + 1, paperLantern('#d5ccc0', '#b9ae9f')),
          lit = c.add('sky', x, Y[i] + 1, paperLantern(...col));
        const on = [[0, 0], [t, 0], [t + 0.35, 1], [7.1, 1], [7.5, 0]];
        c.op(g, on);
        c.op(lit, on);
        [dim, lit].forEach((e) =>
          c.rot(e, [[0, -3], [1.9, 3], [3.75, -3], [5.6, 3], [7.5, -3]]),
        );
      });
      both(a, b, (z, i) => {
        z.look(
          i
            ? [
                [0, 3, -3],
                [1.5, 1, -3],
                [3.2, -2.5, -3],
                [3.9, 2, 0],
                [7, 2, 0],
                [7.5, 3, -3],
              ]
            : [
                [0, -2.5, -3],
                [1.6, 0, -3],
                [3.2, 3, -3],
                [3.9, 2, 0],
                [7, 2, 0],
                [7.5, -2.5, -3],
              ],
        );
        z.feel('wide', [0.8, 3.7]);
        z.feel('happy', [3.8, 7.1]);
        z.arm('i', [[3.6, 14], [4.1, 86], [6.3, 86], [6.9, 14]]);
        z.hops([[3.9, 5]]);
      });
    },
  },
  /* One star rises */
  birthBab: {
    T: 7,
    pose: 4.2,
    x: 0,
    go(c, a) {
      const way = [
          [0, 0, 16],
          [0.5, 0, 16],
          [2.8, 0, -61],
          [7, 0, -61],
        ],
        g = c.add('sky', 0, 0, P.glow(34)),
        s = c.add('sky', 0, 0, P.star('#f8c846', 1.45));
      c.mv(g, way);
      c.mv(s, way);
      c.rot(s, [[0, -140], [0.5, -140], [2.8, 0]]);
      c.sc(s, [[2.8, 1], [3.1, 1.25], [3.5, 1], [4.6, 1.12], [5.7, 1]]);
      fade(c, s, g);
      a.look([[0, 0, 2], [1.4, 0, 0], [2.8, 0, -3], [3.8, 0, -3], [4.3, 0, 0], [6.5, 0, 0], [7, 0, 2]]);
      a.feel('wide', [0.9, 3]);
      a.feel('happy', [3.1, 6.6]);
      a.feel('open', [3.1, 4.6]);
      ['i', 'o'].forEach((w) =>
        a.arm(w, [[2.6, 14], [3.1, 128], [5.2, 128], [5.8, 14]]),
      );
      a.hops([[3.1, 7], [3.7, 5]]);
      [[-27, -44, 3], [27, -42, 3.25], [-33, -20, 3.5], [33, -22, 3.7]].forEach(([x, y, t], i) => c.spark(x, y, t, COLORS[i]));
    },
  },
  /* A second star joins yesterday's, for two friends */
  birthBahaullah: {
    T: 7,
    pose: 4.6,
    gap: 6,
    go(c, a, b) {
      const one = [[0, -15, -56]],
        two = [[0, 15, 18], [0.5, 15, 18], [3, 15, -56], [7, 15, -56]];
      [one, two].forEach((way, i) => {
        const g = c.add('sky', 0, 0, P.glow(32)),
          s = c.add('sky', 0, 0, P.star('#f8c846', 1.35));
        c.mv(g, way);
        c.mv(s, way);
        c.sc(s, [[3, 1], [3.3, 1.25], [3.7, 1], [4.8, 1.12], [5.9, 1]]);
        if (i) {
          c.rot(s, [[0, 140], [0.5, 140], [3, 0]]);
          fade(c, s, g);
        }
      });
      both(a, b, (z, i) => {
        z.look([[0, 2, -2.5], [1.2, 2, 0], [3, 1.5, -3], [3.9, 1.5, -3], [4.4, 2.5, 0], [6.5, 2.5, 0], [7, 2, -2.5]]);
        z.feel('wide', [0.9, 3.2]);
        z.feel('happy', [3.3, 6.6]);
        z.feel('open', [3.3, 4.8]);
        z.arm('i', [[3, 14], [3.5, 88], [5.8, 88], [6.4, 14]]);
        z.arm('o', [[3, 14], [3.5, 140], [5.4, 140], [6, 14]]);
        z.hops([[3.3 + i * 0.08, 8], [3.9 + i * 0.08, 6]]);
      });
      [[-50, -40, 3.2], [50, -42, 3.4], [0, -38, 3.6], [-34, -58, 3.8], [36, -60, 4]].forEach(([x, y, t], i) => c.spark(x, y, t, COLORS[i]));
    },
  },
  /* Many ribbons, held at both ends, become one bow */
  dayCovenant: {
    T: 7,
    pose: 4.4,
    gap: 34,
    go(c, a, b) {
      const A = a.hand('i', 82),
        B = b.hand('i', 82),
        w = (B[0] - A[0]) / 2,
        mx = (A[0] + B[0]) / 2,
        my = (A[1] + B[1]) / 2;
      COLORS.slice(0, 4).forEach((col, i) => {
        const k = (i - 1.5) * 9,
          r = c.add('front', mx, my, line(`M${-w} 0C${-w * 0.45} ${-12 + k} ${w * 0.45} ${12 + k} ${w} 0`, col, 1.8));
        c.sc(
          r,
          [[0, 1, 1], [0.6, 1, -0.9], [1.2, 1, 1], [1.8, 1, -0.9], [2.5, 1, 0.08], [6.3, 1, 0.08], [7, 1, 1]],
          { at: 0 },
        );
      });
      const k = c.add('front', mx, my, bowKnot());
      c.pop(k, 2.4, 6.5, 0.5);
      both(a, b, (z) => {
        z.arm('i', [[0, 82], [0.6, 76], [1.2, 88], [1.8, 76], [2.4, 82]]);
        z.look([[0, 3, 0]]);
        z.feel('wide', [0.4, 2.6]);
        z.feel('happy', [2.7, 6.6]);
        z.tilt([[2.6, 0], [3.2, 8], [5.8, 8], [6.5, 0]]);
        z.arm('o', [[2.4, 14], [2.9, 120], [4.4, 120], [5, 14]]);
      });
      c.heart(mx, my - 14, 2.9, { k: 1.1 });
    },
  },

  /* Before dawn, by a candle, under the stars */
  ascensionBahaullah: {
    T: 8,
    pose: 5,
    gap: 14,
    calm: true,
    go(c, a, b) {
      standing(c, 0);
      [[-30, -50], [0, -57], [31, -51], [-52, -38], [53, -37]].forEach(([x, y], i) => {
        const e = c.add('sky', x, y, P.star('#f4c64f', 0.45));
        c.op(e, [[0, 0.25], [1 + i * 0.5, 0.25], [2.2 + i * 0.5, 1], [6.8, 1], [8, 0.25]]);
      });
      both(a, b, (z) => inPrayer(c, z));
    },
  },
  /* A white rose laid beside a candle */
  martyrdomBab: {
    T: 8,
    pose: 5,
    x: -14,
    calm: true,
    go(c, a) {
      standing(c, 27);
      const r = c.add(
          'front',
          0,
          0,
          `<g transform="translate(0 7)">${roseOn(15, '#fbf7f0', '#cfc3b2').replace('r="5.400"', 'r="5.400" stroke="#d8cdbd" stroke-width=".800"')}</g>`,
        ),
        H = a.hand('i', 66);
      c.mv(r, [[0, ...H], [1, ...H], [2.2, 20, -4.6], [8, 20, -4.6]]);
      c.rot(r, [[0, 0], [1, 0], [2.2, -82]]);
      c.op(r, [[0, 0], [0.5, 1], [7.4, 1], [8, 0]]);
      a.arm('i', [[0, 66], [1, 66], [2.2, 54], [2.6, 54], [3.3, -46], [7.2, -46], [8, 66]]);
      a.arm('o', [[0, 14], [2.6, 14], [3.3, -46], [7.2, -46], [8, 14]]);
      a.lean([[1, 0], [2.2, 9], [2.7, 9], [3.3, 0]]);
      a.look([[0, 2.5, 2], [2.6, 2.5, 2], [3.3, 1, 1.5], [7.2, 1, 1.5], [8, 2.5, 2]]);
      a.nod([[0, 1.5], [2.6, 1.5], [3.4, 3], [7.2, 3], [8, 1.5]]);
      a.feel('shut', [3.1, 7.3]);
    },
  },
  /* One flame lights the other, and both keep watch */
  ascensionAbdulBaha: {
    T: 8,
    pose: 5.4,
    gap: 14,
    calm: true,
    go(c, a, b) {
      const A = a.hand('i', 74),
        B = b.hand('i', 74),
        L = a.hold('i', P.candle());
      b.hold('i', P.candle());
      const dip = [[1, 0], [1.7, 26], [2.4, 26], [3, 0]];
      c.rot(L, dip);
      both(a, b, (z) => {
        z.arm('i', [[0, 74]]);
        z.arm('o', [[3, 14], [3.8, -46], [7.2, -46], [8, 14]]);
        z.look([[0, 2.5, 1]]);
        z.nod([[3, 0], [4, 2.6], [7.2, 2.6], [8, 0]]);
        z.feel('shut', [3.9, 7.4]);
      });
      light(c, A[0], A[1] - 10.5, 0, [[1, 0, 0], [1.7, 6, 1.8], [2.4, 6, 1.8], [3, 0, 0]]);
      light(c, B[0], B[1] - 10.5, 2.1);
    },
  },
};
