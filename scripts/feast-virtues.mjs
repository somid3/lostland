/**
 * Month scenes in the style the owner chose on 2026-12-21: the land and the sky
 * lead, the month's virtue is worked into the land as one natural thing, and
 * there are no animals.
 *
 *   paintVirtue('feast-baha', false)  → the day SVG
 *   paintVirtue('feast-baha', true)   → the night SVG
 *
 * Masá'il and Sharaf were the first two in this style; they are version 4 in
 * feast-between.mjs. The other 17 months and Ayyám-i-Há are here, drawn with
 * that file's kit and the pieces in `tools` below. The same rules hold:
 * - No people or figures, no animals, no religious symbols, no text.
 * - No SVG filters. Softness comes from gradients and overlapping shapes.
 * - Animations move only transform and opacity, and every moving part is drawn
 *   where it rests, so the still frame under prefers-reduced-motion is whole.
 * - The same file is Daily's banner and a 300×480 cover. The banner shows about
 *   y 169–311 on a desktop and y 135–345 on a phone. Its date plate covers the
 *   lower middle (x 77–223, from y 230 on a phone, from y 262 on a desktop), so
 *   the heart of each scene sits at y 172–250 and the middle below that is calm.
 * - Every colour is given twice, `of(day, night)`: the night is the same place
 *   under the moon, not the day picture dimmed.
 */
import { makeKit } from './feast-between.mjs';

const f = (n) => Math.round(n * 100) / 100;
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');
/** A colour part of the way (t) to another. */
const mix = (a, b, t) => hex(rgb(a).map((n, i) => n + (rgb(b)[i] - n) * t));
/** A sky: four colours from the top of the picture down to the horizon, by day and by night. */
const sky = (day, night) => ({ day: day.map((c, i) => [[0, 0.3, 0.5, 0.62][i], c]), night: night.map((c, i) => [[0, 0.3, 0.5, 0.62][i], c]) });

/* ---------- pieces the scenes share (the game-deck covers in game-painted.mjs use them too) ---------- */
export function tools(k) {
  const { of, rnd, radial, linear, loop, at } = k;
  let ids = 0;

  /** Land under a rolling crest, lighter along its top. Returns the crest too, so things can stand on it. */
  const hill = (y0, amp, phase, wl, top, low, { line = 0, depth = 0.3, rough } = {}) => {
    const r = k.ridge(y0, amp, phase, wl, rough);
    return { ...r, svg: k.land(r.d, [[0, top], [depth, low]], { line }) };
  };

  /** Rays all round a light: thin wedges that fade with distance, turning a little and breathing. */
  const fan = (x, y, reach, { count = 20, width = 0.42, col = of('#fff6c8', '#f6e7b0'), a = of(0.5, 0.16), turn = 5, seconds = 26, offset = 0 } = {}) => {
    const step = (Math.PI * 2) / count;
    let d = '';
    for (let i = 0; i < count; i++) {
      const a0 = (i + offset) * step - (step * width) / 2, a1 = a0 + step * width;
      d += `M${x} ${y} L${f(x + Math.cos(a0) * reach)} ${f(y + Math.sin(a0) * reach)} L${f(x + Math.cos(a1) * reach)} ${f(y + Math.sin(a1) * reach)}Z`;
    }
    return `<path class="${loop(`from{transform:rotate(${-turn}deg);opacity:.65}to{transform:rotate(${turn}deg);opacity:1}`, seconds, 'ease-in-out', true)}" ${at(x, y)} d="${d}" fill="${radial([[0, col, a], [0.45, col, a * 0.55], [1, col, 0]])}"/>`;
  };

  /** A fine ring of light round a point, breathing. `rim` adds a coloured inner edge. */
  const halo = (x, y, r, col, a, { seconds = 14, rim } = {}) => `<g class="${loop('50%{transform:scale(1.05);opacity:.62}', seconds)}" ${at(x, y)}>
      ${rim ? `<circle cx="${x}" cy="${y}" r="${f(r - 1.8)}" fill="none" stroke="${rim}" stroke-width="2.4" opacity="${f(a * 0.5)}"/>` : ''}
      <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="5" opacity="${f(a * 0.3)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="${col}" stroke-width="1.4" opacity="${a}"/></g>`;

  /** A rainbow standing on y: six soft bands. */
  const bow = (x, y, r, w = 4.4, a = of(0.55, 0.2)) => `<g opacity="${a}"><g class="${loop('50%{opacity:.65}', 9)}">${['#f47f9a', '#ffb35c', '#ffe08a', '#8fd6a0', '#8fc7f2', '#b79cf0'].map((col, i) => {
    const q = f(r - i * w);
    return `<path d="M${f(x - q)} ${y} A${q} ${q} 0 0 1 ${f(x + q)} ${y}" fill="none" stroke="${col}" stroke-width="${f(w + 0.5)}"/>`;
  }).join('')}</g></g>`;

  /** Petals or leaves let go: each drifts down a little way, turning, and fades; then begins again. */
  const drift = (count, cols, y0, y1, { rx = 2.3, ry = 1.2, seconds = 11, dx = 26, dy = 90 } = {}) => {
    const cls = loop(`0%{opacity:0;transform:translate(${f(-dx * 0.35)}px,${f(-dy * 0.45)}px) rotate(0deg)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(${dx}px,${dy}px) rotate(220deg)}`, seconds, 'linear');
    return Array.from({ length: count }, (_, i) => {
      const x = f(rnd() * 290 + 5), y = f(y0 + rnd() * (y1 - y0)), s = 0.7 + rnd() * 0.7;
      return `<ellipse class="${cls}" style="transform-origin:${x}px ${y}px;animation-delay:-${f(rnd() * seconds)}s;animation-duration:${f(seconds * (0.8 + rnd() * 0.5))}s" cx="${x}" cy="${y}" rx="${f(rx * s)}" ry="${f(ry * s)}" transform="rotate(${Math.round(rnd() * 180)} ${x} ${y})" fill="${cols[i % cols.length]}"/>`;
    }).join('');
  };

  /** Soft rain inside a box: short slanted strokes falling. */
  const rain = (count, x0, x1, y0, y1, col, a) => {
    const cls = loop('0%{transform:translate(5px,-24px);opacity:0}25%{opacity:1}75%{opacity:1}100%{transform:translate(-7px,32px);opacity:0}', 3, 'linear');
    return `<g opacity="${a}">${Array.from({ length: count }, () => {
      const x = f(x0 + rnd() * (x1 - x0)), y = f(y0 + rnd() * (y1 - y0));
      return `<path class="${cls}" style="animation-delay:-${f(rnd() * 3)}s;animation-duration:${f(2.4 + rnd() * 1.2)}s" d="M${x} ${y} l-2.2 8.5" stroke="${col}" stroke-width="1.3" stroke-linecap="round"/>`;
    }).join('')}</g>`;
  };

  /* ---------- trees ---------- */
  const wood = of('#8a5a3c', '#2c2c5c');
  /** A round tree: a soft crown `[body, light]` on a short trunk; it sways a little. `fruit` dots the crown. */
  const round = (x, y, s, [a, b], { d = 0, fruit, trunk = wood } = {}) => `<g class="${loop('50%{transform:rotate(1.6deg)}', 8)}" ${at(x, y, d)}><g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">
      <path d="M-1.7 0 L-1.1 -12 H1.1 L1.7 0Z" fill="${trunk}"/><circle cx="0" cy="-22" r="13" fill="${a}"/><circle cx="-8" cy="-17" r="8.5" fill="${a}"/><circle cx="8.5" cy="-17" r="8" fill="${a}"/>
      <circle cx="-3.5" cy="-26" r="8" fill="${b}" opacity=".85"/><circle cx="5.5" cy="-20.5" r="4.5" fill="${b}" opacity=".6"/>
      ${fruit ? [[-7, -15], [2, -12.5], [8, -19], [-2, -21], [6, -28], [-9, -24], [-1, -31]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="1.8" fill="${fruit}"/>`).join('') : ''}</g></g>`;
  /** A cypress or poplar: a tall slim flame. */
  const cypress = (x, y, s, col, lit) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><rect x="-1.2" y="-4" width="2.4" height="5" fill="${wood}"/><path d="M0 -46 Q7 -26 5 -6 Q0 -2 -5 -6 Q-7 -26 0 -46Z" fill="${col}"/>${lit ? `<path d="M0 -44 Q-5.4 -26 -3.8 -8 Q-1 -24 0 -44Z" fill="${lit}" opacity=".7"/>` : ''}</g>`;
  /** A tree that has let its leaves go: trunk and branches only. */
  const bare = (x, y, s, col, berry) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"><g stroke="${col}" fill="none" stroke-linecap="round"><path d="M0 1 V-16" stroke-width="2.2"/><path d="M0 -8 q-6 -5 -8 -13 M0 -11 q6 -5 9 -12 M0 -16 q-3 -6 -2 -12 M0 -16 q4 -5 5 -10 M-5.4 -15 q-4 -1 -6 -4 M6 -17.6 q4 -1 6 -5 M-1.4 -22 q-3 -2 -4 -5 M3.4 -22 q2 -3 2 -6" stroke-width="1.3"/></g>${berry ? [[-8, -21], [9, -23], [-11.4, -19], [5, -26]].map(([p, q]) => `<circle cx="${p}" cy="${q}" r="1.3" fill="${berry}"/>`).join('') : ''}</g>`;
  /** A reed: a stalk with its head and two blades, swaying. */
  const reed = (x, y, h, d = 0, col = of('#5f9a58', '#1f3f5c'), head = of('#8a5a34', '#182c4c')) => `<g class="${loop('50%{transform:rotate(2.4deg)}', 6)}" ${at(x, y, d)}><path d="M${x} ${y} q-2 ${f(-h / 2)} 0 ${-h}" stroke="${col}" stroke-width="1.6" fill="none" stroke-linecap="round"/><rect x="${x - 1.8}" y="${f(y - h - 3)}" width="3.6" height="${f(Math.min(12, h * 0.3))}" rx="1.8" fill="${head}"/><path d="M${x} ${y} q7 ${f(-h * 0.36)} 10 ${f(-h * 0.72)} M${x} ${y} q-6 ${f(-h * 0.3)} -9 ${f(-h * 0.6)}" stroke="${col}" stroke-width="1.3" fill="none" stroke-linecap="round"/></g>`;

  /* ---------- mountains and water ---------- */
  /**
   * A mountain with shoulders: its body from `a` (summit) to `b` (foot), a cap of
   * snow with a broken hem, and its right face in shade. `lean` moves the summit
   * sideways (a share of the width); `lit` draws light along the left edge.
   */
  const peak = (x, base, w, h, { a, b, cap = 0.34, lean = 0, lit, snow = of('#ffffff', '#dfe6ff'), shade = of('#3b3470', '#060c2c'), shadeA = of(0.17, 0.32) } = {}) => {
    const top = base - h, tx = x + lean * w, id = `p${ids++}`;
    const L = [[x - w * 0.5, base], [x - w * 0.36, base - h * 0.3], [x - w * 0.27, base - h * 0.36], [x - w * 0.16 + lean * w * 0.5, base - h * 0.66], [x - w * 0.09 + lean * w * 0.7, base - h * 0.72], [tx, top]];
    const R = [[tx + w * 0.06, top + h * 0.13], [tx + w * 0.11, top + h * 0.17], [x + w * 0.22 + lean * w * 0.4, base - h * 0.5], [x + w * 0.3, base - h * 0.42], [x + w * 0.5, base]];
    const pts = (list) => list.map(([p, q]) => `${f(p)} ${f(q)}`).join(' L');
    const d = `M${pts(L)} L${pts(R)}Z`;
    const spine = [[tx, top], [tx + w * 0.02, top + h * 0.3], [tx - w * 0.03, top + h * 0.5], [x + w * 0.06, base - h * 0.2], [x + w * 0.02, base]];
    const capY = top + h * cap, n = 7, step = w / n;
    let hem = `M${f(x - w * 0.5)} ${f(top - 4)} H${f(x + w * 0.5)} V${f(capY)}`;
    for (let i = 0; i < n; i++) hem += ` l${f(-step / 2)} ${f(h * (i % 2 ? 0.06 : 0.11))} l${f(-step / 2)} ${f(-h * (i % 2 ? 0.06 : 0.11))}`;
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${linear([[0, a], [1, b]])}"/>
      <g clip-path="url(#${id})"><path d="${hem}Z" fill="${snow}"/></g>
      <path d="M${pts(spine)} L${f(x + w * 0.5)} ${base} L${pts([...R].reverse())}Z" fill="${shade}" opacity="${shadeA}"/>
      ${lit ? `<path d="M${pts(L.slice(2))}" fill="none" stroke="${lit}" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round" opacity=".8"/>` : ''}`;
  };

  /** Water that winds through points `[x, y, width]`, from far to near. */
  const stream = (points, fill) => {
    const P = [points[0], ...points, points[points.length - 1]], C = [];
    for (let i = 1; i < P.length - 2; i++) for (let s = 0; s < 8; s++) {
      const t = s / 8, [p0, p1, p2, p3] = [P[i - 1], P[i], P[i + 1], P[i + 2]];
      C.push([0, 1, 2].map((j) => 0.5 * (2 * p1[j] + (p2[j] - p0[j]) * t + (2 * p0[j] - 5 * p1[j] + 4 * p2[j] - p3[j]) * t * t + (3 * p1[j] - p0[j] - 3 * p2[j] + p3[j]) * t ** 3)));
    }
    C.push(points[points.length - 1]);
    const L = [], R = [];
    C.forEach(([x, y, w], i) => {
      const [ax, ay] = C[Math.max(0, i - 1)], [bx, by] = C[Math.min(C.length - 1, i + 1)];
      const len = Math.hypot(bx - ax, by - ay) || 1, nx = -(by - ay) / len, ny = (bx - ax) / len;
      L.push(`${f(x + (nx * w) / 2)} ${f(y + (ny * w) / 2)}`);
      R.unshift(`${f(x - (nx * w) / 2)} ${f(y - (ny * w) / 2)}`);
    });
    return `<path d="M${L.join(' L')} L${R.join(' L')}Z" fill="${fill}"/>`;
  };
  /** Small marks of light on water, coming and going: `[x, y, width]` each. */
  const glints = (list, a = of(0.75, 0.35), seconds = 6) => `<g opacity="${a}"><path class="${loop('50%{opacity:.25}', seconds)}" d="${list.map(([x, y, w]) => `M${x} ${y} q${f(w / 2)} ${f(Math.min(3, w * 0.14))} ${w} 0`).join(' ')}" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round"/></g>`;
  /** One swell of the sea: a band with a wavy crest that rolls sideways without a seam. */
  const swell = (y, amp, wl, stops, { line = 0.6, seconds = 9, delay = 0, back = false } = {}) => {
    let d = `M${-2 * wl} ${y}`;
    for (let x = -2 * wl; x < 300 + 2 * wl; x += wl) d += ` q${f(wl / 4)} ${-amp} ${f(wl / 2)} 0 t${f(wl / 2)} 0`;
    return `<g class="${loop(`from{transform:translateX(${back ? -wl : 0}px)}to{transform:translateX(${back ? 0 : -wl}px)}`, seconds, 'linear')}" style="animation-delay:-${delay}s"><path d="${d} V490 H${-2 * wl}Z" fill="${linear(stops)}"/><path d="${d}" fill="none" stroke="#fff" stroke-width="1.3" stroke-linecap="round" opacity="${line}"/></g>`;
  };

  /* ---------- light and air ---------- */
  /** A shaft of light from (x0, y0) down to (x1, y1), widening and fading. */
  const beam = (x0, w0, x1, w1, y0, y1, col, a, seconds = 9, delay = 0) => `<path class="${loop('50%{opacity:.5}', seconds)}" style="animation-delay:-${delay}s" d="M${f(x0 - w0 / 2)} ${y0} L${f(x0 + w0 / 2)} ${y0} L${f(x1 + w1 / 2)} ${y1} L${f(x1 - w1 / 2)} ${y1}Z" fill="${linear([[0, col, a], [0.75, col, a * 0.5], [1, col, 0]])}"/>`;
  /** A line of wind: it slides along and fades at both ends of its way. */
  const gust = (d, seconds, delay, col, a, w = 1.4, dx = 70) => `<g opacity="${a}"><path class="${loop(`0%{transform:translateX(${-dx}px);opacity:0}30%{opacity:1}70%{opacity:1}100%{transform:translateX(${dx}px);opacity:0}`, seconds, 'linear')}" style="animation-delay:-${delay}s" d="${d}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round"/></g>`;
  /** Stars joined into a figure: the lines come and go, the stars stay. */
  const figure = (pts, delay, lineCol, starCol) => `<g class="${loop('0%,100%{opacity:.12}45%,60%{opacity:1}', 18)}" style="animation-delay:-${delay}s"><path d="${pts.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')}" stroke="${lineCol}" stroke-width=".9" fill="none" stroke-linejoin="round"/></g>${pts.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="5.5" fill="${radial([[0, starCol, 0.55], [1, starCol, 0]])}"/><circle class="${loop('50%{opacity:.45}', 5)}" style="animation-delay:-${f(i * 0.9)}s" cx="${x}" cy="${y}" r="${i % 3 ? 1.5 : 2}" fill="${starCol}"/>`).join('')}`;
  /** Small flowers scattered over a meadow: smaller and closer together with distance. */
  const dots = (count, y0, y1, cols, { r0 = 0.6, r1 = 2, x0 = 0, x1 = 300, skip } = {}) => Array.from({ length: count }, (_, i) => {
    const t = rnd() ** 1.4, x = x0 + rnd() * (x1 - x0), y = y0 + t * (y1 - y0);
    return skip?.(x, y) ? '' : `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r0 + (r1 - r0) * t)}" fill="${cols[i % cols.length]}"/>`;
  }).join('');
  /** A cloud that stays where it is (for a bank of cloud that light comes through). */
  const puff = (x, y, s, col, a = 1) => `<g transform="translate(${x} ${y}) scale(${s})" opacity="${a}"><ellipse cx="0" cy="2" rx="26" ry="9" fill="${col}"/><circle cx="-10" cy="-3" r="10" fill="${col}"/><circle cx="6" cy="-8" r="13" fill="${col}"/><circle cx="18" cy="-1" r="8" fill="${col}"/></g>`;

  return { hill, fan, halo, bow, drift, rain, round, cypress, bare, reed, peak, stream, glints, swell, beam, gust, figure, dots, puff };
}

/* ---------- the scenes ---------- */
const SCENES = {
  /* 1 Bahá, Splendour: the first morning of spring. */
  'feast-baha': {
    title: 'Bahá · Splendour', seed: 3,
    note: 'The first morning of spring. The sun’s rays fan out over green hills in first blossom, and a river carries the light down toward the viewer.',
    sky: sky(['#bfe3f7', '#e6f1f2', '#fff0c9', '#ffd9a8'], ['#141a48', '#232c6c', '#3a4590', '#5f62a6']),
    draw: (k, t) => {
      const { of } = k, [lx, ly] = of([150, 234], [150, 198]), line = of(0.6, 0.25);
      const far = t.hill(240, 6, 0.6, 70, of('#d6ead0', '#4f6aa6'), of('#c6e2bc', '#44609c'));
      const mid = t.hill(252, 7, 2.3, 56, of('#bfe0a2', '#3f6b8c'), of('#abd88e', '#356080'), { line });
      const pink = [of('#f9b4c8', '#8f7cbc'), of('#ffe3ea', '#b9acdc')], pale = [of('#fbd6e0', '#a094cc'), of('#ffffff', '#cfcaee')];
      return [
        k.stars(44, 222),
        t.fan(lx, ly, 210, { col: of('#ffffff', '#f6e7b0'), a: of(0.9, 0.17), seconds: 24 }), t.fan(lx, ly, 150, { col: of('#fff3b0', '#f6e7b0'), a: of(0.6, 0.1), turn: -5, seconds: 31, offset: 0.5 }),
        k.sun(150, 234, { r: 30, halo: 130, nightAt: [150, 198], moonR: 20 }),
        k.cloud(44, 188, 0.7, { d: 6, a: of(0.85, 0.4) }), k.cloud(260, 178, 0.6, { d: 18, a: of(0.85, 0.4) }),
        far.svg, mid.svg,
        ...[[18, 0.5, pink], [40, 0.4, pale], [66, 0.5, pink], [96, 0.34, pale], [212, 0.36, pink], [238, 0.5, pale], [262, 0.42, pink], [284, 0.52, pale]].map(([x, s, c], i) => t.round(x, mid.y(x) + 1, s, c, { d: i })),
        k.land('M-10 274 C40 264 96 270 146 266 C200 262 250 272 310 264 V490 H-10Z', [[0, of('#a9d68c', '#35697c')], [0.3, of('#90c976', '#2c5f6e')]], { line }),
        k.land('M-10 318 Q70 300 150 312 Q230 324 310 304 V490 H-10Z', [[0, of('#96cd7c', '#2f6272')], [0.4, of('#7fbf68', '#275766')]], { line }),
        k.land('M-10 392 Q90 372 170 386 Q250 398 310 378 V490 H-10Z', [[0, of('#86c370', '#2a5a6a')], [1, of('#6fb45f', '#214c5c')]], { line }),
        t.dots(70, 280, 480, [of('#ffffff', '#c9d0f4'), of('#ffd166', '#b9a8d8'), of('#f58fa8', '#9a86c8')]),
        t.stream([[157, 253, 3], [192, 258, 6], [232, 269, 11], [226, 291, 19], [162, 320, 32], [100, 362, 50], [112, 422, 78], [150, 494, 120]], k.linear(of([[0, '#fff3c4'], [0.25, '#d6eefa'], [1, '#8fc7ee']], [[0, '#d2c8ea'], [0.25, '#7384c8'], [1, '#34448c']]))),
        t.glints([[186, 258, 10], [222, 272, 12], [208, 296, 18], [146, 326, 22], [96, 368, 30], [104, 430, 40]]),
        t.round(34, 304, 1.2, pink, { d: 1 }), t.round(274, 298, 1.1, pale, { d: 2 }), t.round(248, 380, 1.8, pink, { d: 3 }), t.round(40, 440, 2, pale, { d: 0 }),
        ...[[196, 259, 0.5, 0], [230, 270, 0.6, 1.3], [214, 294, 0.7, 2.2], [150, 322, 0.8, 0.7], [104, 366, 0.9, 3]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#fff6d0', '#fff6d8'))),
        k.motes(10, (a, b) => [30 + a * 240, 170 + b * 80]),
      ].join('');
    },
  },

  /* 2 Jalál, Glory: the sun in a halo over fields of tulips. */
  'feast-jalal': {
    title: 'Jalál · Glory', seed: 5,
    note: 'The sun stands in a ring of light with a bright spot on either side, over tulip fields laid out in bands of colour.',
    sky: sky(['#bfe3f7', '#e4f2f4', '#fff0c4', '#ffe0a0'], ['#131a4a', '#222c70', '#3b4794', '#5d62a8']),
    draw: (k, t) => {
      const { of } = k, lx = 150, ly = 213, line = of(0.55, 0.22), white = of('#ffffff', '#f6e7b0');
      const dog = (x) => `<g class="${k.loop('50%{opacity:.5}', 7)}"><ellipse cx="${x}" cy="${ly}" rx="9" ry="14" fill="${k.radial(of([[0, '#fffdf0', 1], [0.4, '#ffd29a', 0.6], [1, '#ffaa98', 0]], [[0, '#fffbe6', 0.62], [0.4, '#d9d0f0', 0.3], [1, '#b9a8e8', 0]]))}"/></g>`;
      const far = t.hill(249, 5, 1.2, 70, of('#cfe6c4', '#4a66a0'), of('#bfdfb0', '#405c96'));
      const fields = [[258, '#f7a1b8', '#7d6fb6'], [268, '#ffd98a', '#8e94cc'], [281, '#f47f7a', '#6c5ea8'], [297, '#c3aaf2', '#5c68b2'], [317, '#ffbe78', '#8088c2'], [342, '#f58fa8', '#7466ae'], [374, '#ffd166', '#8a90c8'], [414, '#b79cf0', '#5a64ae'], [460, '#f2685f', '#6a5aa4']];
      return [
        k.stars(40, 226),
        k.sun(lx, ly, { r: 26, halo: 112, nightAt: [lx, ly], moonR: 15 }),
        `<ellipse class="${k.loop('50%{opacity:.6}', 11)}" cx="${lx}" cy="${ly}" rx="7" ry="68" fill="${k.radial([[0, white, of(0.85, 0.3)], [1, white, 0]])}"/>`,
        `<rect x="54" y="${ly - 0.8}" width="192" height="1.6" fill="${k.linear([[0, white, 0], [0.3, white, of(0.8, 0.3)], [0.7, white, of(0.8, 0.3)], [1, white, 0]], true)}"/>`,
        t.halo(lx, ly, 37, white, of(1, 0.45), { rim: of('#ff9f8a', '#c9b0f0') }),
        dog(lx - 37), dog(lx + 37),
        k.cloud(34, 188, 0.6, { d: 6, a: of(0.85, 0.35) }), k.cloud(270, 182, 0.6, { d: 17, a: of(0.85, 0.35) }),
        far.svg,
        ...[[20, 0.36], [29, 0.44], [38, 0.32], [262, 0.38], [271, 0.46], [280, 0.34]].map(([x, s]) => t.cypress(x, far.y(x) + 1, s, of('#86b98e', '#2f5878'), of('#b5d9a8', '#48789a'))),
        ...fields.map(([y, d, n], i) => {
          const c = of(d, n), next = fields[i + 1]?.[0] ?? 500;
          return t.hill(y, 2.5 + i * 0.9, 0.6 + i * 1.3, 56 + i * 9, mix(c, of('#ffffff', '#c9d0ff'), 0.3), c, { line, depth: Math.min(0.95, ((next - y) / (492 - y)) * 1.1) }).svg;
        }),
        ...[[40, 262, 0.5, 0], [258, 272, 0.5, 1.2], [70, 300, 0.6, 2.2], [236, 322, 0.7, 0.6], [120, 388, 0.8, 3], [210, 436, 0.9, 1.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#ffffff', '#fff6d8'))),
        k.motes(8, (a, b) => [40 + a * 220, 180 + b * 70]),
      ].join('');
    },
  },

  /* 3 Jamál, Beauty: hills in blossom, petals on the air. */
  'feast-jamal': {
    title: 'Jamál · Beauty', seed: 9,
    note: 'Hill after hill of trees in blossom. Each crown brightens in its turn, as if opening, and petals drift down through the air.',
    sky: sky(['#cfe6fa', '#f3e4f4', '#ffdfe6', '#ffd0d8'], ['#171c4e', '#2a2f74', '#4a4a94', '#7a66a4']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25);
      const far = t.hill(238, 6, 1.1, 66, of('#dfe9d6', '#5a66a8'), of('#cfe2c4', '#4d5c9c'));
      const mid = t.hill(252, 8, 3.0, 58, of('#c9e3b4', '#456a92'), of('#b5d99c', '#3a5f86'), { line });
      const near = t.hill(286, 9, 0.4, 76, of('#b5dba0', '#3a6884'), of('#9fd08a', '#2f5c78'), { line });
      const P = [[of('#f9b4c8', '#9a80c0'), of('#ffe6ee', '#d3c4ec')], [of('#fbc9d8', '#a890c8'), of('#ffffff', '#e0d8f6')], [of('#f590ae', '#8a6ab4'), of('#fdd0dc', '#c3ace2')]];
      const glow = k.radial(of([[0, '#ffffff', 0.9], [0.5, '#ffe0ea', 0.45], [1, '#ffd0dc', 0]], [[0, '#f3e8ff', 0.5], [0.5, '#d0bcf0', 0.22], [1, '#d0bcf0', 0]]));
      // a tree in blossom: the crown, and the light of its opening behind it
      const bloom = (x, y, s, i) => `<circle class="${k.loop('0%,100%{opacity:.25;transform:scale(.8)}50%{opacity:1;transform:scale(1.1)}', 12)}" ${k.at(x, y - 22 * s, (x / 300) * 12)} cx="${f(x)}" cy="${f(y - 22 * s)}" r="${f(26 * s)}" fill="${glow}"/>${t.round(x, y, s, P[i % 3], { d: i, trunk: of('#a8707a', '#3a3468') })}`;
      return [
        k.stars(40, 224), k.sun(150, 204, { r: 24, halo: 104, moon: 'crescent', nightAt: [214, 190], moonR: 16 }),
        k.veil(58, 150, of('#f9a8c4', '#9a7ad0'), of(0.2, 0.16), 14, 50), k.veil(244, 160, of('#fbc4d4', '#7f86f0'), of(0.2, 0.14), -14, 60),
        k.cloud(50, 184, 0.6, { d: 5, a: of(0.85, 0.35) }), k.cloud(262, 190, 0.5, { d: 15, a: of(0.85, 0.35) }),
        far.svg, ...[26, 50, 76, 102, 128, 174, 200, 226, 252, 278].map((x, i) => bloom(x, far.y(x) + 1, 0.34 + (i % 3) * 0.04, i)),
        mid.svg, ...[[16, 0.7], [44, 0.6], [72, 0.72], [118, 0.52], [150, 0.6], [182, 0.52], [228, 0.7], [256, 0.62], [284, 0.72]].map(([x, s], i) => bloom(x, mid.y(x) + 1, s, i + 1)),
        near.svg, bloom(30, near.y(30) + 6, 1.3, 0), bloom(272, near.y(272) + 6, 1.4, 2),
        k.land('M-10 352 Q80 330 160 346 Q240 360 310 338 V490 H-10Z', [[0, of('#a3d38e', '#31607a')], [1, of('#86c374', '#27506a')]], { line }),
        t.dots(60, 292, 480, [of('#ffffff', '#d0d4f6'), of('#fbc4d4', '#a898d0'), of('#f58fae', '#8f78c0')]),
        bloom(66, 398, 2, 1), bloom(240, 414, 2.2, 0),
        t.drift(18, [of('#f9b4c8', '#b8a0d8'), of('#fdd0dc', '#d8c8f0'), of('#ffffff', '#e6e0fa')], 164, 330),
      ].join('');
    },
  },

  /* 4 'Aẓamat, Grandeur: a wall of great mountains over small trees. */
  'feast-azamat': {
    title: "'Aẓamat · Grandeur", seed: 13,
    note: 'A wall of great mountains with a thread of falling water, mist at their feet and pines so small beneath them that the scale is felt. At night the Milky Way crosses behind them.',
    sky: sky(['#a9d8f5', '#cfeaf8', '#f2f6e6', '#ffe9c4'], ['#0f1746', '#1c2a6a', '#31478c', '#4f66a2']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25), fog = of('#ffffff', '#9fb0e0'), pineCol = of('#5f9f78', '#1c4458');
      const front = t.hill(268, 6, 1.0, 64, of('#b9dba0', '#3a6a84'), of('#a3d088', '#305e78'), { line });
      return [
        k.N ? `<g transform="rotate(-38 150 180)"><rect x="100" y="-260" width="100" height="900" fill="${k.linear([[0, '#aeb8ff', 0], [0.5, '#aeb8ff', 0.26], [1, '#aeb8ff', 0]], true)}"/>${k.specks(52, '#fff6d8', (a, b) => [150 + (a - 0.5) * 70, -120 + b * 520], 0.4, 1)}</g>` : '',
        k.stars(50, 200), k.sun(236, 196, { r: 22, halo: 100, nightAt: [242, 188], moonR: 13 }),
        k.cloud(34, 182, 0.6, { d: 6, a: of(0.85, 0.35) }),
        t.peak(40, 300, 170, 96, { a: of('#c6d6ee', '#3f5196'), b: of('#dde8f4', '#4c5fa2'), cap: 0.3 }),
        t.peak(264, 300, 180, 104, { a: of('#bfd0ec', '#3b4d92'), b: of('#dbe6f4', '#4a5da0'), cap: 0.3, lean: 0.03 }),
        k.mist(150, 258, 170, 14, fog, of(0.6, 0.22), 14, 52),
        t.peak(150, 312, 280, 136, { a: of('#a8a0dc', '#2c3a80'), b: of('#cfc9ee', '#46549c'), cap: 0.32, lean: -0.03, lit: of('#fff1e0', '#c9d4ff') }),
        `<path d="M158 234 C156 246 160 256 158 274 L164 274 C165 258 161 246 163 234Z" fill="${of('#f4fbff', '#cfe0ff')}" opacity=".9"/><path class="${k.loop('50%{opacity:.2}', 3)}" d="M160 238 v12 M161.6 252 v16" stroke="#fff" stroke-width="1" fill="none"/>`,
        k.mist(84, 266, 130, 11, fog, of(0.8, 0.28), 16, 48), k.mist(226, 270, 130, 11, fog, of(0.75, 0.26), -14, 56, 10),
        front.svg,
        ...[8, 17, 27, 36, 48, 61, 72, 84, 216, 228, 240, 251, 262, 273, 284, 294].map((x, i) => k.silPine(x, front.y(x) + 1, 0.24 + (i % 3) * 0.05, pineCol)),
        k.land('M-10 304 Q60 290 140 300 Q220 310 310 292 V490 H-10Z', [[0, of('#a9d48c', '#33627c')], [0.4, of('#90c676', '#2a5670')]], { line }),
        ...[[22, 306, 0.8], [40, 309, 0.6], [270, 300, 0.9], [290, 302, 0.65]].map(([x, y, s]) => k.silPine(x, y, s, of('#4f9468', '#173c50'))),
        k.land('M-10 364 Q90 344 180 358 Q250 368 310 350 V490 H-10Z', [[0, of('#9ccd80', '#2e5c74')], [1, of('#7fbc68', '#234a62')]], { line }),
        ...[[30, 372, 1.7], [64, 380, 1.2], [262, 366, 1.9], [226, 374, 1.1]].map(([x, y, s]) => k.silPine(x, y, s, of('#468a60', '#143448'))),
        t.dots(50, 300, 480, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#a9a0d4'), of('#c3aaf2', '#8f84c8')]),
      ].join('');
    },
  },

  /* 5 Núr, Light: shafts of light through cloud onto fields of grain. */
  'feast-nur': {
    title: 'Núr · Light', seed: 17,
    note: 'Shafts of light come down through a bank of cloud and lay a pool of brightness on the grain wherever they touch.',
    sky: sky(['#9fd4f5', '#cdeaf7', '#fff3c9', '#ffe39a'], ['#101846', '#1d296a', '#34428c', '#565aa0']),
    draw: (k, t) => {
      const { of } = k, sx = 196, sy = 180, line = of(0.6, 0.25), gold = of('#fff3c0', '#dfe4ff');
      const cloudCol = of('#fdf7f0', '#5b67b2'), under = of('#e9dfea', '#434e9c');
      const grain = [of('#f8e8a8', '#727ab8'), of('#eed688', '#6068aa')], hedge = [of('#c3e29e', '#417088'), of('#acd688', '#36647c')];
      const ends = [[46, 258], [100, 280], [150, 260], [212, 286], [266, 264]]; // where each shaft touches the land
      const hedgeRow = t.hill(274, 6, 4.1, 68, hedge[0], hedge[1], { line });
      return [
        k.stars(30, 150),
        `<circle class="${k.loop('50%{opacity:.7}', 9)}" cx="${sx}" cy="${sy}" r="100" fill="${k.radial(of([[0, '#fffdf0', 1], [0.3, '#fff0b0', 0.62], [1, '#ffe08a', 0]], [[0, '#fffbe6', 0.6], [0.3, '#e6dca8', 0.26], [1, '#e6dca8', 0]]))}"/>`,
        t.hill(244, 5, 0.9, 72, of('#d6e8c0', '#4a66a0'), of('#c6e0b0', '#405c96')).svg,
        t.hill(254, 6, 2.6, 60, grain[0], grain[1], { line }).svg,
        hedgeRow.svg,
        ...[[24, 0.5], [44, 0.4], [250, 0.42], [272, 0.52], [292, 0.4]].map(([x, s], i) => t.round(x, hedgeRow.y(x) + 1, s, [of('#7fbf6c', '#2c5f72'), of('#a9db8c', '#44808c')], { d: i })),
        t.hill(300, 7, 1.2, 80, grain[0], grain[1], { line }).svg,
        ...ends.map(([x, y], i) => t.beam(sx + (x - sx) * 0.08, 5, x, 30 + (i % 2) * 10, sy + 2, y + 8, of('#fffbe0', '#dfe4ff'), of(0.9, 0.24), 8 + i, i * 1.7)),
        ...ends.map(([x, y], i) => `<ellipse class="${k.loop('50%{opacity:.55;transform:scale(1.12)}', 8 + i)}" ${k.at(x, y + 5, i * 1.7)} cx="${x}" cy="${y + 5}" rx="${24 + (i % 2) * 6}" ry="6" fill="${k.radial([[0, gold, of(0.95, 0.5)], [1, gold, 0]])}"/>`),
        t.puff(150, 170, 2.3, under), t.puff(238, 166, 2, under), t.puff(64, 172, 2, under), t.puff(6, 178, 1.5, under), t.puff(294, 174, 1.6, under),
        t.puff(146, 160, 2.3, cloudCol), t.puff(240, 156, 2, cloudCol), t.puff(60, 162, 2, cloudCol), t.puff(4, 168, 1.5, cloudCol), t.puff(296, 164, 1.6, cloudCol),
        k.land('M-10 344 Q70 326 150 338 Q230 350 310 330 V490 H-10Z', [[0, hedge[0]], [0.5, hedge[1]]], { line }),
        k.land('M-10 396 Q90 376 170 390 Q250 402 310 382 V490 H-10Z', [[0, grain[0]], [0.6, grain[1]]], { line }),
        k.land('M-10 452 Q80 434 170 446 Q250 456 310 440 V490 H-10Z', [[0, hedge[0]], [1, hedge[1]]], { line }),
        t.round(34, 352, 1.3, [of('#7fbf6c', '#2c5f72'), of('#a9db8c', '#44808c')], { d: 1 }), t.round(270, 344, 1.4, [of('#74b862', '#285a6c'), of('#9fd484', '#3f7a86')], { d: 2 }),
        ...ends.map(([x, y], i) => k.sparkle(x + (i % 2 ? 8 : -8), y + 4, 0.55, i * 0.9, of('#ffffff', '#fff6d8'))),
        k.motes(12, (a, b) => [30 + a * 240, 190 + b * 90]),
      ].join('');
    },
  },

  /* 6 Raḥmat, Mercy: rain from one cloud, and the land green where it falls. */
  'feast-rahmat': {
    title: 'Raḥmat · Mercy', seed: 21,
    note: 'One cloud gives its rain to a dry summer land, which is green wherever the rain has passed. A rainbow stands beside it.',
    sky: sky(['#b9dcf2', '#d9ecf5', '#eef3e2', '#fde9c9'], ['#131a48', '#222c6c', '#3a4690', '#5c60a4']),
    draw: (k, t) => {
      const { of } = k, line = of(0.55, 0.22), green = of('#8fd07a', '#3f8a8a');
      const mid = t.hill(258, 7, 2.0, 62, of('#ecdfae', '#666ea8'), of('#e2cf8e', '#5a629c'), { line });
      const near = t.hill(288, 8, 4.2, 74, of('#e6d69a', '#5e66a2'), of('#d9c47e', '#525a96'), { line });
      const low = k.crest((x) => 346 + Math.sin(x / 70 + 1) * 9);
      // the land made green where the rain has fallen: a soft patch kept inside its hill
      const wet = (r, id, cx, cy, rx, ry) => `<clipPath id="${id}"><path d="${r.d}"/></clipPath><g clip-path="url(#${id})"><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${k.radial([[0, green, 1], [0.6, green, 0.75], [1, green, 0]])}"/></g>`;
      const fresh = [of('#6fbf62', '#2f7a7c'), of('#a3dc88', '#4a9a94')], thirsty = [of('#b9b06a', '#4f5890'), of('#d3cc8c', '#6a72a6')];
      const cloud = (x, y, s, col) => k.cloud(x, y, s, { col, a: 1, d: 4 });
      return [
        k.stars(34, 222), k.sun(244, 198, { r: 22, halo: 94, nightAt: [244, 192], moonR: 15 }),
        t.bow(196, 262, 78, 4.4),
        t.hill(246, 5, 0.7, 70, of('#e3e6c4', '#56649e'), of('#d9dcb0', '#4c5a94')).svg,
        mid.svg, wet(mid, 'wet1', 92, 264, 88, 30),
        t.round(62, mid.y(62) + 1, 0.6, fresh, { d: 0 }), t.round(116, mid.y(116) + 1, 0.5, fresh, { d: 1 }),
        t.round(232, mid.y(232) + 1, 0.5, thirsty, { d: 2 }), t.round(270, mid.y(270) + 1, 0.58, thirsty, { d: 3 }),
        t.rain(28, 44, 144, 200, 254, of('#6fa8e0', '#c9d4f6'), of(0.85, 0.5)),
        cloud(96, 186, 1.9, of('#dfe2f2', '#5a64ae')), cloud(62, 180, 1.3, of('#eef0f9', '#6c76bc')), cloud(130, 182, 1.1, of('#eef0f9', '#6c76bc')),
        near.svg, wet(near, 'wet2', 84, 300, 100, 34),
        k.land(low.d, [[0, of('#e0cf92', '#5a629e')], [0.6, of('#d0bb76', '#4c548e')]], { line }), wet(low, 'wet3', 70, 366, 120, 50),
        k.land('M-10 420 Q90 400 180 414 Q250 424 310 406 V490 H-10Z', [[0, of('#dccb8c', '#565e9a')], [1, of('#c9b46e', '#464e88')]], { line }),
        t.dots(34, 264, 400, [of('#ffffff', '#d0d4f6'), of('#c3aaf2', '#9f90d4'), of('#8fc7f2', '#8fa8e0')], { x0: 14, x1: 160 }),
        t.round(34, 318, 1.2, fresh, { d: 1 }), t.round(268, 312, 1.1, thirsty, { d: 2 }), t.round(60, 410, 1.9, fresh, { d: 0 }),
        ...[[70, 280, 0.6, 0], [120, 306, 0.6, 1.4], [40, 356, 0.7, 2.4], [110, 392, 0.8, 0.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* 7 Kalimát, Words: a summer lake with the light written on it. */
  'feast-kalimat': {
    title: 'Kalimát · Words', seed: 25,
    note: 'A summer lake between reeds. The light lies on the water in short strokes, row under row, like lines being written.',
    sky: sky(['#a6dbf5', '#d1eef7', '#fbf1d3', '#ffdcae'], ['#101a48', '#1c2c6c', '#324a8e', '#5266a2']),
    draw: (k, t) => {
      const { of } = k, lx = 150, line = of(0.6, 0.25), ink = of('#ffffff', '#fff6dc');
      const lake = 'M-10 216 C60 212 110 214 150 213 C200 212 250 212 310 217 V336 H-10Z';
      const far = k.ridge(203, 6, 1.4, 66), shore = k.ridge(211, 4, 3.6, 48);
      const leaf = [of('#74bb5a', '#2c6474'), of('#a6dc84', '#488c8e')];
      // the light on the water, row under row: each row a few strokes of different lengths, wider toward the viewer
      const rows = Array.from({ length: 12 }, (_, i) => {
        const y = 219 + i * 4.2 + i * i * 0.26, spread = 10 + i * 5.2, words = [];
        for (let x = -spread; x < spread;) {
          const w = Math.min((3 + k.rnd() * 6) * (1 + i * 0.16), spread - x);
          words.push(`M${f(lx + x)} ${f(y)} h${f(w)}`);
          x += w + (2 + k.rnd() * 2.5) * (1 + i * 0.12);
        }
        return `<g class="${k.loop('0%,100%{opacity:.22}35%,65%{opacity:1}', 9)}" style="animation-delay:-${f(9 - i * 0.55)}s"><path d="${words.join(' ')}" stroke="${ink}" stroke-width="${f(1.1 + i * 0.09)}" stroke-linecap="round" fill="none" opacity="${of(0.95, 0.62)}"/></g>`;
      }).join('');
      return [
        k.stars(44, 200), k.sun(lx, 190, { r: 26, halo: 116, nightAt: [lx, 188], moonR: 17 }),
        k.cloud(236, 178, 0.7, { d: 8, a: of(0.85, 0.4) }), k.cloud(50, 174, 0.55, { d: 20, a: of(0.85, 0.4) }),
        k.land(far.d, [[0, of('#cfe6d0', '#4a66a2')], [0.2, of('#bfe0c0', '#405c98')]]),
        k.land(shore.d, [[0, of('#a9d894', '#3a6c8a')], [0.2, of('#93cc80', '#30607e')]]),
        ...[[20, 0.42], [36, 0.52], [54, 0.38], [236, 0.4], [254, 0.52], [272, 0.42], [290, 0.36]].map(([x, s], i) => t.round(x, shore.y(x) + 1, s, leaf, { d: i })),
        `<clipPath id="lake"><path d="${lake}"/></clipPath>`,
        k.land(lake, of([[0, '#fff0d0'], [0.4, '#d6eef6'], [1, '#9fd0ee']], [[0, '#6f78b4'], [0.4, '#40589c'], [1, '#22347a']])),
        `<g clip-path="url(#lake)"><ellipse class="${k.loop('50%{opacity:.6}', 7)}" cx="${lx}" cy="252" rx="26" ry="52" fill="${k.radial(of([[0, '#fffdf0', 0.8], [0.5, '#ffe9a8', 0.4], [1, '#ffe08a', 0]], [[0, '#fffbe6', 0.5], [0.5, '#f1dea4', 0.22], [1, '#f1dea4', 0]]))}"/>${rows}</g>`,
        t.glints([[28, 232, 14], [246, 228, 12], [58, 262, 18], [228, 258, 16], [250, 284, 20]], of(0.6, 0.3)),
        k.land('M-10 300 C30 286 70 296 110 306 C150 314 200 314 240 302 C270 292 290 290 310 292 V490 H-10Z', [[0, of('#9fd488', '#34667c')], [0.4, of('#86c672', '#2a5870')]], { line }),
        ...[[10, 300, 46, 0], [22, 296, 58, 1], [34, 296, 40, 2], [48, 298, 52, 3], [62, 302, 36, 1], [246, 304, 38, 2], [258, 300, 54, 0], [270, 298, 42, 3], [282, 296, 60, 1], [294, 296, 44, 2]].map(([x, y, h, d]) => t.reed(x, y, h, d)),
        k.land('M-10 392 Q90 368 170 384 Q250 398 310 376 V490 H-10Z', [[0, of('#8cc974', '#2e5e74')], [1, of('#72b862', '#224c62')]], { line }),
        ...[[40, 398, 70, 0], [56, 402, 54, 2], [240, 392, 74, 1], [258, 396, 56, 3], [150, 400, 40, 2]].map(([x, y, h, d]) => t.reed(x, y, h, d)),
        t.dots(40, 312, 480, [of('#ffffff', '#c9d0f4'), of('#ffd98a', '#a9a0d4'), of('#f58fa8', '#9a86c8')]),
      ].join('');
    },
  },

  /* 8 Kamál, Perfection: one round tree in full fruit inside the ring of the sun. */
  'feast-kamal': {
    title: 'Kamál · Perfection', seed: 27,
    note: 'An orchard at the height of summer, the same on both sides. At its centre one round tree in full fruit stands inside the ring of the sun; at night, inside the full moon.',
    sky: sky(['#a3d8f5', '#d3edf5', '#fff2c7', '#ffe2a6'], ['#101846', '#1e2a6c', '#364690', '#5a60a6']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25), cx = 150, R = 24, cy = 218;
      const arc = (y0, h) => k.crest((x) => y0 + ((x - cx) / 150) ** 2 * h); // a hill that is the same on both sides
      const A = arc(258, 22), B = arc(294, 18), C = arc(350, 16), D = arc(420, 14);
      const leaf = [of('#74bb5a', '#245c6c'), of('#a6dc84', '#3f8488')], fruit = [of('#f2685f', '#f0a8c0'), of('#ffb347', '#f6dca0')];
      const pair = (dx, crest, s, i) => [-1, 1].map((side) => t.round(cx + side * dx, crest.y(cx + dx) + 1, s, leaf, { d: i, fruit: fruit[i % 2] })).join('');
      const ringed = [...Array.from({ length: 9 }, (_, i) => [Math.sin((i / 9) * Math.PI * 2) * 16.5, -Math.cos((i / 9) * Math.PI * 2) * 16.5]), ...Array.from({ length: 4 }, (_, i) => [Math.sin(((i + 0.5) / 4) * Math.PI * 2) * 7.5, -Math.cos(((i + 0.5) / 4) * Math.PI * 2) * 7.5])];
      const flowers = Array.from({ length: 40 }, (_, i) => {
        const q = k.rnd() ** 1.4, dx = 6 + k.rnd() * 140, y = 300 + q * 180, col = [of('#ffffff', '#c9d0f4'), of('#ffd166', '#b9a8d8'), of('#f58fa8', '#9a86c8')][i % 3];
        return [-1, 1].map((side) => `<circle cx="${f(cx + side * dx)}" cy="${f(y)}" r="${f(0.7 + q * 1.5)}" fill="${col}"/>`).join('');
      }).join('');
      return [
        k.stars(44, 226), k.sun(cx, 206, { r: 26, halo: 116, nightAt: [cx, 211], moonR: 31 }),
        t.halo(cx, 206, 36, of('#ffffff', '#f6e7b0'), of(1, 0.5), { rim: of('#ffc890', '#c9b0f0') }),
        k.cloud(46, 186, 0.6, { d: 6, a: of(0.85, 0.35) }), k.cloud(254, 186, 0.6, { d: 6, a: of(0.85, 0.35) }),
        k.land(k.crest((x) => 248 - Math.cos((x - cx) / 28) * 3).d, [[0, of('#cfe6c4', '#4a66a0')], [0.2, of('#bfdfb0', '#405c96')]]),
        k.land(A.d, [[0, of('#b5dc98', '#3a6a86')], [0.3, of('#9fd082', '#305e7a')]], { line }),
        pair(128, A, 0.42, 0), pair(92, A, 0.5, 1), pair(54, A, 0.6, 2),
        `<g class="${k.loop('50%{transform:rotate(1.2deg)}', 9)}" ${k.at(cx, 260)}><path d="M${cx - 3.2} 261 L${cx - 1.8} ${cy + 18} H${cx + 1.8} L${cx + 3.2} 261Z" fill="${of('#8a5a3c', '#1c1c48')}"/>
          <circle cx="${cx}" cy="${cy}" r="${R}" fill="${leaf[0]}"/><circle cx="${cx}" cy="${cy}" r="${f(R * 0.74)}" fill="${leaf[1]}" opacity=".5"/>
          ${ringed.map(([p, q], i) => `<circle cx="${f(cx + p)}" cy="${f(cy + q)}" r="2.3" fill="${fruit[i % 2]}"/>`).join('')}</g>`,
        k.land(B.d, [[0, of('#a5d688', '#33627c')], [0.35, of('#8cc872', '#2a5670')]], { line }), pair(122, B, 0.9, 1), pair(70, B, 0.8, 2),
        k.land(C.d, [[0, of('#98cf7c', '#2e5c74')], [0.5, of('#80c068', '#254e66')]], { line }), pair(116, C, 1.4, 0), pair(52, C, 1.2, 1),
        k.land(D.d, [[0, of('#8cc772', '#2a566e')], [1, of('#72b862', '#20465e')]], { line }),
        flowers, pair(96, D, 2, 2),
        ...[[-1, 0], [1, 0]].map(([side]) => k.sparkle(cx + side * 112, 314, 0.6, 1, of('#ffffff', '#fff6d8'))),
        k.motes(8, (a, b) => [cx + (a - 0.5) * 120, 176 + b * 70]),
      ].join('');
    },
  },

  /* 9 Asmá', Names: lavender at dusk, and the first stars joined into figures. */
  'feast-asma': {
    title: "Asmá' · Names", seed: 31,
    note: 'Lavender at dusk, its rows running to the horizon between cypresses. Above, the first stars are joined into figures one after another, as if each were being given its name.',
    sky: sky(['#a9b8f2', '#d6c6f0', '#fbd3d6', '#ffc9a8'], ['#141a48', '#262f72', '#454a94', '#74659f']),
    draw: (k, t) => {
      const { of } = k, vx = 150, vy = 250;
      const far = t.hill(242, 6, 2.8, 70, of('#d6c8ec', '#4f5aa6'), of('#cab9e6', '#444e9a'));
      const field = k.crest((x) => 253 + Math.sin(x / 80 + 0.6) * 3);
      const rows = Array.from({ length: 15 }, (_, i) => {
        const a = -1.36 + i * 0.194;
        return `M${vx} ${vy} L${f(vx + Math.tan(a - 0.047) * 240)} 490 L${f(vx + Math.tan(a + 0.047) * 240)} 490Z`;
      }).join('');
      const lineCol = of('#7d68c8', '#fff6d8'), star = of('#ffffff', '#fff6d8');
      const cyp = [of('#5f9a78', '#1f4a5c'), of('#9cc9a0', '#3f7a80')];
      return [
        k.stars(60, 236), k.sun(vx, 240, { r: 28, halo: 120, moon: 'crescent', nightAt: [vx, 202], moonR: 15 }),
        t.figure([[24, 202], [46, 188], [70, 198], [92, 181], [116, 192]], 0, lineCol, star),
        t.figure([[184, 188], [204, 179], [226, 193], [246, 183], [268, 198], [284, 186]], 6, lineCol, star),
        t.figure([[104, 150], [130, 140], [150, 158], [178, 146], [162, 128]], 12, lineCol, star),
        k.cloud(250, 222, 0.5, { d: 6, col: of('#ffe6ea', '#7c84c4'), a: of(0.8, 0.35) }), k.cloud(40, 226, 0.45, { d: 15, col: of('#ffe6ea', '#7c84c4'), a: of(0.8, 0.35) }),
        far.svg,
        ...[[24, 0.84], [40, 0.64], [58, 0.5], [244, 0.5], [262, 0.66], [280, 0.86]].map(([x, s]) => t.cypress(x, far.y(x) + 2, s, cyp[0], cyp[1])),
        `<clipPath id="field"><path d="${field.d}"/></clipPath>`,
        k.land(field.d, [[0, of('#d9c8f6', '#7a72c0')], [0.3, of('#b9a2ea', '#5f5aae')], [1, of('#9a7fd8', '#48449a')]], { line: of(0.5, 0.2) }),
        `<g clip-path="url(#field)"><path d="${rows}" fill="${of('#7b5ec0', '#2c2a78')}" opacity="${of(0.42, 0.5)}"/></g>`,
        t.dots(90, 258, 480, [of('#efe6ff', '#b9b0ee'), of('#c7b2f2', '#8f88d8')], { r0: 0.5, r1: 2.2 }),
        ...[[40, 300, 0.6, 0], [262, 292, 0.6, 1.4], [226, 372, 0.8, 2.4], [70, 420, 0.9, 0.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#ffffff', '#fff6d8'))),
        k.motes(8, (a, b) => [30 + a * 240, 200 + b * 70], of('#efe6ff', '#fff3c4')),
      ].join('');
    },
  },

  /* 10 'Izzat, Might: one great oak that the wind cannot move. */
  'feast-izzat': {
    title: "'Izzat · Might", seed: 35,
    note: 'One great oak on its hill as the year turns. The wind takes its leaves and bends the grass; the oak stands.',
    sky: sky(['#b5dcf3', '#e2eef0', '#ffeec4', '#ffd79c'], ['#121a48', '#202c6e', '#394890', '#5d62a4']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25), cx = 150, by = 262, S = 0.9;
      const rise = k.crest((x) => 258 + ((x - cx) / 150) ** 2 * 26 + Math.sin(x / 40) * 1.5);
      const far = t.hill(246, 6, 1.9, 66, of('#e3e4b8', '#56649e'), of('#d6d8a0', '#4a5892'));
      const bark = of('#7a4e36', '#161640');
      const cols = of(['#6fb957', '#86c968', '#a9d67a', '#e9c24f', '#f2a04a'], ['#1f5560', '#28656c', '#377878', '#6a74a6', '#7868a0']);
      const crown = [[-40, -52, 17, 2], [42, -50, 16, 4], [-30, -38, 13, 3], [32, -36, 13, 0], [-22, -68, 19, 1], [26, -68, 19, 3], [2, -78, 21, 0], [-10, -50, 20, 1], [14, -52, 20, 2], [0, -62, 18, 3]];
      const F = [[of('#f29a4a', '#8a6aa0'), of('#f8c15c', '#b094c0')], [of('#e9b949', '#8f84b0'), of('#f6dc7a', '#b9aed0')], [of('#e0604f', '#7a5a9c'), of('#f08a66', '#a07cb8')]];
      const tufts = (list) => list.map(([x, y, s]) => `<path d="M${x} ${y} q-${f(3 * s)} -${f(5 * s)} -${f(8 * s)} -${f(6 * s)} M${x + 3 * s} ${y} q-${f(2 * s)} -${f(7 * s)} -${f(7 * s)} -${f(9 * s)} M${x + 6 * s} ${y} q-${f(3 * s)} -${f(4 * s)} -${f(9 * s)} -${f(5 * s)}" stroke="${of('#8fbf6c', '#2c5c70')}" stroke-width="${f(1 + s * 0.3)}" fill="none" stroke-linecap="round"/>`).join('');
      return [
        k.stars(44, 226), k.sun(240, 216, { r: 26, halo: 112, nightAt: [242, 198], moonR: 15 }),
        k.cloud(46, 184, 0.7, { d: 5, a: of(0.85, 0.4) }),
        far.svg, ...[[20, 0.4, 1], [38, 0.34, 0], [262, 0.36, 2], [282, 0.44, 1]].map(([x, s, c], i) => t.round(x, far.y(x) + 1, s, F[c], { d: i })),
        k.land(rise.d, [[0, of('#c3dc92', '#3a6a84')], [0.3, of('#a9cf7c', '#2f5c78')]], { line }),
        `<ellipse cx="112" cy="${by + 9}" rx="46" ry="5.5" fill="${of('#4f7a4a', '#0c1c3c')}" opacity="${of(0.28, 0.4)}"/>`,
        `<path d="M${cx - 9} ${by + 1} q-12 1 -22 9 M${cx + 9} ${by + 1} q12 1 22 9 M${cx - 4} ${by + 2} q-5 6 -12 10 M${cx + 4} ${by + 2} q5 6 12 10" stroke="${bark}" stroke-width="3" fill="none" stroke-linecap="round"/>`,
        `<g class="${k.loop('50%{transform:rotate(.7deg)}', 9)}" ${k.at(cx, by)}><g transform="translate(${cx} ${by}) scale(${S})">
          <path d="M-10 2 Q-5 -20 -7 -42 L7 -42 Q6 -18 11 2Z" fill="${bark}"/><path d="M-3 -38 Q-18 -48 -27 -60 M2 -40 Q16 -50 25 -62 M0 -42 V-70" stroke="${bark}" stroke-width="4.4" fill="none" stroke-linecap="round"/>
          ${crown.map(([a, b, r, i]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${cols[i]}" opacity=".93"/>`).join('')}
          ${[[-30, -76], [10, -92], [34, -62], [-8, -70], [-46, -52], [22, -80], [46, -42], [-18, -44], [8, -56]].map(([a, b], i) => `<circle class="${k.loop('50%{opacity:.2}', 5)}" style="animation-delay:-${f(i * 0.7)}s" cx="${a}" cy="${b}" r="2.2" fill="${of('#fff3b0', '#dfe6ff')}" opacity=".75"/>`).join('')}</g></g>`,
        tufts([[40, 281, 0.8], [76, 270, 0.7], [226, 271, 0.7], [262, 282, 0.8], [282, 288, 0.9]]),
        k.land('M-10 306 Q70 292 150 300 Q230 308 310 290 V490 H-10Z', [[0, of('#b9d688', '#35647c')], [0.4, of('#a0c872', '#2b5870')]], { line }),
        tufts([[30, 322, 1.1], [96, 316, 1], [214, 320, 1.1], [270, 312, 1.2]]),
        k.land('M-10 372 Q90 352 180 366 Q250 376 310 358 V490 H-10Z', [[0, of('#accf7e', '#305e76')], [1, of('#8fbd66', '#234c64')]], { line }),
        tufts([[50, 392, 1.5], [130, 388, 1.3], [226, 392, 1.5], [280, 384, 1.6], [90, 440, 1.8], [200, 446, 1.9]]),
        t.dots(40, 310, 480, [of('#ffd166', '#b9a8d8'), of('#ffffff', '#c9d0f4'), of('#f29a4a', '#9a86c8')]),
        t.gust('M70 190 q28 -7 56 0 t56 0', 9, 0, '#ffffff', of(0.85, 0.35), 1.8, -70), t.gust('M150 236 q30 6 60 0 t60 0', 11, 4, '#ffffff', of(0.8, 0.3), 1.6, -70), t.gust('M20 222 q22 -6 44 0 t44 0', 10, 7, '#ffffff', of(0.8, 0.3), 1.5, -60),
        t.drift(14, of(['#e9b949', '#f29a4a', '#e0604f'], ['#9a8ab8', '#8f78b0', '#a890c0']), 176, 300, { dx: -64, dy: 26, seconds: 9 }),
      ].join('');
    },
  },

  /* 11 Mashíyyat, Will: a wind with one purpose. */
  'feast-mashiyyat': {
    title: 'Mashíyyat · Will', seed: 39,
    note: 'A wind with one purpose. Its lines cross the land toward the light, and the trees, the grass and the leaves all lean the way it goes.',
    sky: sky(['#aedcf5', '#dceef2', '#fff0cf', '#ffd9a8'], ['#121a48', '#202c6c', '#384890', '#5a62a4']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25), bark = of('#8a5a3c', '#1c1c48'), air = of('#ffffff', '#dfe6ff');
      const far = t.hill(244, 6, 2.6, 72, of('#dfe4bc', '#56649e'), of('#d2d8a4', '#4a5892'));
      const mid = t.hill(256, 8, 0.9, 64, of('#e6dc9c', '#5c64a4'), of('#d9ca7c', '#505896'), { line });
      const F = [[of('#f29a4a', '#8a6aa0'), of('#f8c15c', '#b094c0')], [of('#e0604f', '#7a5a9c'), of('#f08a66', '#a07cb8')], [of('#e9b949', '#8f84b0'), of('#f6dc7a', '#b9aed0')]];
      // a tree the wind has shaped: its crown swept toward the light
      const swept = (x, y, s, [a, b], d) => `<g class="${k.loop('50%{transform:rotate(3deg)}', 5)}" ${k.at(x, y, d)}><g transform="translate(${f(x)} ${f(y)}) scale(${f(s)}) skewX(-30)"><path d="M-1.8 0 L-1.1 -12 H1.1 L1.8 0Z" fill="${bark}"/><circle cx="0" cy="-22" r="12" fill="${a}"/><circle cx="-8" cy="-17" r="8" fill="${a}"/><circle cx="9" cy="-18" r="9" fill="${a}"/><ellipse cx="14" cy="-25" rx="11" ry="6" fill="${a}"/><circle cx="-3" cy="-26" r="7.5" fill="${b}" opacity=".85"/><ellipse cx="10" cy="-25" rx="7" ry="3.6" fill="${b}" opacity=".6"/></g></g>`;
      const lean = (list) => list.map(([x, y, s]) => `<path d="M${x} ${y} q${f(3 * s)} -${f(5 * s)} ${f(9 * s)} -${f(6 * s)} M${x - 3 * s} ${y} q${f(2 * s)} -${f(7 * s)} ${f(8 * s)} -${f(9 * s)} M${x - 6 * s} ${y} q${f(3 * s)} -${f(4 * s)} ${f(10 * s)} -${f(5 * s)}" stroke="${of('#c9b860', '#4a5490')}" stroke-width="${f(1 + s * 0.3)}" fill="none" stroke-linecap="round"/>`).join('');
      const wind = [['M6 186 C46 176 76 196 116 188 S186 180 226 200', 10, 0, 2], ['M-4 214 C40 206 70 222 112 214 S190 206 232 214', 12, 3, 1.7], ['M30 240 C70 232 100 246 142 238 S204 228 236 222', 11, 6, 1.6], ['M60 170 C96 164 120 176 156 170 S214 172 240 196', 13, 9, 1.4], ['M-6 262 C40 254 80 268 124 260 S196 250 230 236', 12, 1.5, 1.5]];
      return [
        k.stars(44, 226), k.sun(246, 214, { r: 26, halo: 116, nightAt: [248, 198], moonR: 15 }),
        ...[[70, 150, 60], [210, 138, 50]].map(([x, y, w], i) => `<ellipse class="${k.loop('from{transform:translateX(-18px)}to{transform:translateX(18px)}', 30, 'ease-in-out', true)}" style="animation-delay:-${i * 9}s" cx="${x}" cy="${y}" rx="${w}" ry="4" fill="${air}" opacity="${of(0.8, 0.3)}"/>`),
        far.svg, mid.svg,
        swept(34, mid.y(34) + 1, 0.9, F[0], 0), swept(98, mid.y(98) + 1, 0.7, F[1], 1), swept(160, mid.y(160) + 1, 0.8, F[2], 2),
        k.land('M-10 290 Q60 276 140 286 Q220 296 310 278 V490 H-10Z', [[0, of('#d6d68a', '#565e9c')], [0.35, of('#c3c672', '#4a5290')]], { line }),
        lean([[30, 296, 0.9], [70, 290, 0.8], [226, 296, 0.9], [276, 288, 1]]), swept(240, 292, 1.2, F[0], 3),
        k.land('M-10 352 Q90 332 180 346 Q250 356 310 338 V490 H-10Z', [[0, of('#c6cc7e', '#4f5894')], [0.5, of('#b0bb68', '#434c86')]], { line }),
        lean([[40, 366, 1.3], [110, 358, 1.2], [200, 362, 1.3], [270, 352, 1.4]]), swept(52, 362, 1.7, F[1], 1),
        k.land('M-10 424 Q80 406 170 418 Q250 428 310 412 V490 H-10Z', [[0, of('#b9c274', '#48508c')], [1, of('#a0ae5e', '#3a427c')]], { line }),
        lean([[60, 446, 1.8], [150, 440, 1.7], [240, 446, 1.9]]),
        ...wind.map(([d, seconds, delay, w]) => t.gust(d, seconds, delay, air, of(0.9, 0.4), w, 60)),
        t.drift(16, of(['#f29a4a', '#e0604f', '#e9b949'], ['#9a8ab8', '#8f78b0', '#a890c0']), 176, 300, { dx: 70, dy: 14, seconds: 8 }),
      ].join('');
    },
  },

  /* 12 'Ilm, Knowledge: an autumn wood, and the still water that holds it. */
  'feast-ilm': {
    title: "'Ilm · Knowledge", seed: 43,
    note: 'An autumn wood over water so still that it holds the whole wood again, and the light with it. By night it holds the stars.',
    sky: sky(['#bfe0f2', '#f1e9d6', '#ffdcae', '#ffc58f'], ['#131a48', '#232c6c', '#3d4690', '#63609f']),
    draw: (k, t) => {
      const { of } = k, W = 230, lx = 150, line = of(0.6, 0.25);
      const F = [[of('#f29a4a', '#8a6aa0'), of('#f8c15c', '#b094c0')], [of('#e0604f', '#7a5a9c'), of('#f08a66', '#a07cb8')], [of('#e9b949', '#8f84b0'), of('#f6dc7a', '#b9aed0')], [of('#c9a24a', '#6c6c9c'), of('#e3c670', '#9090b8')]];
      const top = (x) => W - 7 - Math.sin(x / 50 + 1) * 2.5; // the far bank's top
      let bank = `M-10 ${W}`;
      for (let x = -10; x <= 310; x += 10) bank += ` L${x} ${f(top(x))}`;
      const wood = [[10, 0.62, 0], [30, 0.8, 1], [52, 0.6, 2], [72, 0.86, 0], [94, 0.66, 3], [114, 0.5, 1], [186, 0.5, 2], [206, 0.68, 0], [228, 0.88, 1], [250, 0.62, 3], [270, 0.8, 2], [290, 0.64, 0]];
      const hills = k.ridge(214, 6, 2.2, 74);
      const shore = [
        k.land(`${hills.d.split(' V')[0]} V${W} H-10Z`, of('#e9d6c0', '#565c9e')),
        `<path d="${bank} L310 ${W}Z" fill="${of('#d9c47e', '#4a5290')}"/>`,
        ...wood.map(([x, s, c], i) => t.round(x, top(x) + 2, s, F[c], { d: i })),
      ].join('');
      // the same sky twice at night: each star above the water and again in it
      const stars = k.N ? Array.from({ length: 46 }, () => {
        const x = f(k.rnd() * 296 + 2), y = f(14 + k.rnd() * 196), r = f(0.5 + k.rnd() * 1.1), cls = k.loop('50%{opacity:.2}', 4.5), d = f(k.rnd() * 5);
        return `<circle class="${cls}" style="animation-delay:-${d}s" cx="${x}" cy="${y}" r="${r}" fill="#fff6d8"/>${2 * W - y < 322 ? `<g opacity=".6"><circle class="${cls}" style="animation-delay:-${d}s" cx="${x}" cy="${f(2 * W - y)}" r="${r}" fill="#fff6d8"/></g>` : ''}`;
      }).join('') : '';
      const light = (y, a) => `<circle cx="${lx}" cy="${y}" r="62" fill="${k.radial(of([[0, '#fffdf0', a], [0.3, '#fff0b0', a * 0.6], [1, '#ffe08a', 0]], [[0, '#fffbe6', a * 0.5], [0.3, '#f1dea4', a * 0.22], [1, '#f1dea4', 0]]))}"/>`;
      return [
        k.sun(lx, 212, { r: 26, halo: 116, nightAt: [lx, 192], moonR: 15 }),
        `<rect x="-10" y="${W}" width="320" height="120" fill="${k.linear(of([[0, '#ffd2a2'], [0.45, '#f6e4cf'], [1, '#c3e0f0']], [[0, '#5f5c9c'], [0.45, '#3d4690'], [1, '#1c2462']]))}"/>`,
        stars,
        k.N ? `<g opacity=".62"><ellipse cx="${lx}" cy="${2 * W - 192}" rx="15" ry="14" fill="#f6e8b4"/></g>` : '',
        light(2 * W - 212, 0.8),
        `<g transform="translate(0 ${2 * W}) scale(1 -1)" opacity="${of(0.62, 0.55)}">${shore}</g>`,
        `<rect x="-10" y="${W}" width="320" height="120" fill="${k.linear(of([[0, '#ffd2a2', 0], [0.5, '#e9e2dc', 0.3], [1, '#c3e0f0', 0.75]], [[0, '#3d4690', 0], [0.5, '#2c3478', 0.3], [1, '#1c2462', 0.8]]))}"/>`,
        shore,
        `<path d="M-10 ${W} H310" stroke="${of('#ffffff', '#c9d0ff')}" stroke-width="1.2" opacity="${of(0.8, 0.4)}"/>`,
        t.glints([[24, 244, 16], [236, 240, 18], [50, 268, 22], [222, 272, 24], [16, 292, 26], [252, 296, 26]], of(0.7, 0.3), 7),
        `<g opacity="${of(0.8, 0.4)}">${[236, 243, 251, 260, 270, 281].map((y, i) => `<path class="${k.loop('0%,100%{opacity:.15}50%{opacity:1}', 8)}" style="animation-delay:-${f(8 - i * 0.9)}s" d="M${f(lx - 5 - i * 2.6)} ${y} h${f(10 + i * 5.2)}" stroke="${of('#fffdf0', '#fff6dc')}" stroke-width="1.3" stroke-linecap="round" fill="none"/>`).join('')}</g>`,
        k.land('M-10 326 C40 310 100 322 150 326 C210 330 260 314 310 320 V490 H-10Z', [[0, of('#dccb86', '#4f5894')], [0.4, of('#c9b66e', '#434c86')]], { line }),
        k.land('M-10 404 Q90 384 180 398 Q250 408 310 390 V490 H-10Z', [[0, of('#d0bf7a', '#48508c')], [1, of('#b8a460', '#3a427c')]], { line }),
        t.round(30, 352, 1.6, F[1], { d: 0 }), t.round(272, 346, 1.7, F[0], { d: 2 }), t.round(70, 430, 2.1, F[2], { d: 1 }), t.round(236, 440, 2.2, F[3], { d: 3 }),
        t.dots(36, 330, 480, [of('#ffd166', '#b9a8d8'), of('#f29a4a', '#9a86c8'), of('#ffffff', '#c9d0f4')]),
        t.drift(9, of(['#f29a4a', '#e0604f', '#e9b949'], ['#9a8ab8', '#8f78b0', '#a890c0']), 176, 300, { dx: 18, dy: 60, seconds: 13 }),
      ].join('');
    },
  },

  /* 13 Qudrat, Power: the sea coming in against the rocks. */
  'feast-qudrat': {
    title: 'Qudrat · Power', seed: 47,
    note: 'The sea coming in, swell behind swell, under a setting sun, and breaking white at the foot of the rocks that stand in it.',
    sky: sky(['#a8d5f2', '#d9ecf3', '#ffe6c2', '#ffc99a'], ['#101846', '#1c2a6a', '#324688', '#4c629c']),
    draw: (k, t) => {
      const { of } = k, lx = 150;
      const sea = of(
        [['#b3e3e4', '#98d6dc'], ['#98d6dc', '#7cc7d2'], ['#7cc7d2', '#62b6c8'], ['#64b8ca', '#4ba4be'], ['#4fa8c2', '#3992b4'], ['#3f9aba', '#2e84aa'], ['#348db2', '#2577a0'], ['#2c81aa', '#1e6b96']],
        [['#5a70b0', '#4c64a6'], ['#4c64a6', '#40589c'], ['#425a9e', '#364e92'], ['#384f94', '#2d4488'], ['#2f4589', '#253a7c'], ['#283c7e', '#1f3170'], ['#223473', '#1a2a66'], ['#1d2d69', '#16245c']],
      );
      const swells = [[229, 1.4, 26, 14], [238, 2.2, 36, 12], [249, 3.4, 48, 13], [263, 4.8, 62, 11], [281, 6.2, 80, 12], [305, 7.6, 100, 10], [337, 9, 124, 11], [380, 10, 150, 10]];
      const sw = (i) => { const [y, amp, wl, seconds] = swells[i]; return t.swell(y, amp, wl, [[0, sea[i][0]], [0.5, sea[i][1]]], { line: of(0.75, 0.3), seconds, delay: i * 1.3, back: i % 2 === 1 }); };
      const rock = of('#6f6894', '#141840'), lit = of('#f8cdaa', '#5c6ab2'), grass = of('#86c070', '#285a6c');
      const foam = (x, y, rx, d) => `<ellipse class="${k.loop('50%{transform:scale(1.25,1.5);opacity:.5}', 4)}" ${k.at(x, y, d)} cx="${x}" cy="${y}" rx="${rx}" ry="3.6" fill="${k.radial([[0, '#ffffff', of(0.95, 0.6)], [1, '#ffffff', 0]])}"/>`;
      const spray = (list) => list.map(([x, y], i) => `<circle class="${k.loop('0%{transform:translateY(2px);opacity:0}30%{opacity:1}100%{transform:translateY(-15px);opacity:0}', 3.2, 'ease-out')}" style="animation-delay:-${f(i * 0.55)}s" cx="${x}" cy="${y}" r="${f(0.9 + (i % 3) * 0.35)}" fill="#fff" opacity="${of(0.9, 0.6)}"/>`).join('');
      return [
        k.stars(44, 214), k.sun(lx, 222, { r: 30, halo: 124, nightAt: [lx, 192], moonR: 17 }),
        k.cloud(52, 186, 0.7, { d: 5, col: of('#fff1e0', '#7c84c4'), a: of(0.9, 0.4) }), k.cloud(250, 178, 0.6, { d: 14, col: of('#fff1e0', '#7c84c4'), a: of(0.9, 0.4) }),
        `<rect x="-10" y="226" width="320" height="270" fill="${sea[0][0]}"/>`,
        sw(0), sw(1), sw(2),
        `<ellipse class="${k.loop('50%{opacity:.55}', 6)}" cx="${lx}" cy="252" rx="22" ry="54" fill="${k.radial(of([[0, '#fffdf0', 0.9], [0.5, '#ffe9a8', 0.45], [1, '#ffe08a', 0]], [[0, '#fffbe6', 0.55], [0.5, '#f1dea4', 0.25], [1, '#f1dea4', 0]]))}"/>`,
        t.glints([[142, 231, 16], [136, 240, 28], [144, 250, 14], [130, 258, 40]], of(0.9, 0.5), 5),
        // the rocks: a stack and a small one at the left, a headland at the right, each lit on the side toward the sun
        `<path d="M20 266 L25 226 L33 209 L46 201 L58 205 L65 223 L72 266Z" fill="${rock}"/><path d="M46 201 L58 205 L65 223 L72 266 L52 266 L50 226Z" fill="${lit}" opacity=".55"/><path d="M32 210 Q46 196 59 206 Q46 203 32 210Z" fill="${grass}"/>`,
        `<path d="M84 266 L88 244 L96 236 L103 242 L107 266Z" fill="${rock}"/><path d="M96 236 L103 242 L107 266 L98 266Z" fill="${lit}" opacity=".55"/>`,
        `<path d="M220 272 L229 234 L240 215 L256 201 L276 195 L310 190 V272Z" fill="${rock}"/><path d="M229 234 L240 215 L256 201 L263 205 L251 228 L247 272 L220 272Z" fill="${lit}" opacity=".55"/><path d="M254 202 Q276 190 310 187 V197 Q280 197 263 206Z" fill="${grass}"/>`,
        ...[[274, 196, 0.5], [288, 194, 0.62], [301, 193, 0.5]].map(([x, y, s]) => k.silPine(x, y, s, of('#4f8f68', '#143448'))),
        sw(3), foam(46, 265, 32, 0), foam(96, 266, 14, 1.3), foam(244, 270, 34, 2.1),
        spray([[26, 260], [40, 257], [58, 259], [70, 261], [92, 260], [224, 264], [236, 261], [248, 263], [262, 266]]),
        sw(4), sw(5), sw(6), sw(7),
        `<path d="M-10 440 Q60 424 150 434 T310 426 V490 H-10Z" fill="${k.linear([[0, of('#fbe6b8', '#6c72aa')], [1, of('#f2d294', '#585e96')]])}"/><path class="${k.loop('50%{opacity:.4}', 6)}" d="M-10 440 Q60 424 150 434 T310 426" stroke="#fff" stroke-width="3" fill="none" opacity="${of(0.9, 0.5)}"/>`,
      ].join('');
    },
  },

  /* 14 Qawl, Speech: a call across a valley, and its answer. */
  'feast-qawl': {
    title: 'Qawl · Speech', seed: 51,
    note: 'A valley between two bluffs in late autumn. A call crosses it as rings of sound from one side, and the far side answers, fainter.',
    sky: sky(['#c3e2f3', '#f4e8dc', '#ffd9c0', '#ffc4a6'], ['#141a48', '#252c6c', '#40468e', '#68609e']),
    draw: (k, t) => {
      const { of } = k, line = of(0.6, 0.25), twig = of('#7a5448', '#141640'), berry = of('#e0485e', '#d99ac4');
      const bluffL = 'M-10 212 C10 205 30 201 52 203 C66 204 74 211 78 223 C82 241 96 257 122 270 V490 H-10Z';
      const bluffR = 'M310 224 C292 216 272 214 254 218 C242 220 234 228 230 240 C226 254 210 266 188 274 V490 H310Z';
      const rockStops = [[0, of('#e6c9a4', '#5a5e9e')], [0.12, of('#d3a98a', '#484c8e')], [0.5, of('#b98a78', '#34387a')]];
      const voice = of('#ffffff', '#fff6d8'), warm = of('#f08a70', '#b9a2f0');
      // a call: three arcs of sound moving away from where it was made (`dir` 1 goes right, -1 left)
      const call = (x, y, dir, strength, delay) => `<g opacity="${strength}"><g class="${k.loop(`0%{transform:translateX(${-44 * dir}px) scale(.55);opacity:0}16%{opacity:1}72%{opacity:.75}100%{transform:translateX(${62 * dir}px) scale(1.4);opacity:0}`, 12, 'linear')}" ${k.at(x, y, delay)}>${[11, 18, 25].map((r, i) => {
        const p = (deg) => `${f(x - 18 * dir + Math.cos((deg * Math.PI) / 180) * r * dir)} ${f(y + Math.sin((deg * Math.PI) / 180) * r)}`;
        const d = `M${p(-44)} A${r} ${r} 0 0 ${dir > 0 ? 1 : 0} ${p(44)}`;
        return `<path d="${d}" stroke="${warm}" stroke-width="3.6" fill="none" stroke-linecap="round" opacity="${f(0.34 - i * 0.06)}"/><path d="${d}" stroke="${voice}" stroke-width="1.6" fill="none" stroke-linecap="round" opacity="${f(1 - i * 0.2)}"/>`;
      }).join('')}</g></g>`;
      return [
        k.stars(44, 226), k.sun(150, 230, { r: 26, halo: 112, nightAt: [150, 190], moonR: 15 }),
        k.cloud(150, 176, 0.6, { d: 9, col: of('#fff1e6', '#7c84c4'), a: of(0.85, 0.35) }),
        t.hill(242, 5, 0.5, 70, of('#ecdcc6', '#565c9e'), of('#e0cdb4', '#4a5092')).svg,
        t.hill(254, 6, 2.7, 60, of('#e6d6a8', '#5a62a2'), of('#d6c48c', '#4c5494'), { line }).svg,
        k.land(bluffL, rockStops, { line: of(0.8, 0.35) }), k.land(bluffR, rockStops, { line: of(0.8, 0.35) }),
        `<path d="M84 240 q10 14 30 24 M70 232 q4 22 26 40 M236 252 q-10 12 -32 18 M246 244 q-4 18 -28 34" stroke="${of('#f6e2c6', '#7078b4')}" stroke-width="1.1" fill="none" opacity=".5" stroke-linecap="round"/>`,
        t.bare(14, 208, 0.9, twig), t.bare(36, 203, 1.15, twig, berry), t.bare(60, 205, 0.85, twig, berry), k.silPine(24, 206, 0.5, of('#5f8f6c', '#1c4458')), k.silPine(48, 204, 0.42, of('#5f8f6c', '#1c4458')),
        t.bare(262, 218, 1.1, twig, berry), t.bare(284, 218, 0.9, twig), t.bare(300, 222, 0.75, twig, berry), k.silPine(272, 218, 0.46, of('#5f8f6c', '#1c4458')),
        call(124, 207, 1, 1, 0), call(184, 222, -1, 0.6, 6),
        k.land('M-10 292 Q70 280 150 290 Q230 300 310 284 V490 H-10Z', [[0, of('#dfd09a', '#565e9c')], [0.35, of('#ccba7c', '#4a5290')]], { line }),
        k.land('M-10 356 Q90 338 180 350 Q250 360 310 344 V490 H-10Z', [[0, of('#d3c48c', '#4f5894')], [0.5, of('#bca970', '#434c86')]], { line }),
        k.land('M-10 426 Q80 408 170 420 Q250 430 310 414 V490 H-10Z', [[0, of('#c9b880', '#48508c')], [1, of('#ae9a64', '#3a427c')]], { line }),
        t.stream([[150, 258, 2], [160, 272, 4], [140, 302, 9], [164, 352, 18], [138, 420, 34], [150, 494, 56]], k.linear(of([[0, '#fff0d8'], [0.3, '#dcecf6'], [1, '#a9cfee']], [[0, '#b9b4e0'], [0.3, '#6c7cc0'], [1, '#34448c']]))),
        t.bare(34, 362, 1.7, twig, berry), t.bare(270, 358, 1.8, twig), t.bare(72, 436, 3, twig), t.bare(240, 440, 3.2, twig, berry),
        t.dots(30, 296, 480, [of('#ffffff', '#c9d0f4'), of('#e9b949', '#a9a0d4')]),
        t.drift(7, of(['#f29a4a', '#e9b949', '#e0604f'], ['#9a8ab8', '#8f78b0', '#a890c0']), 180, 300, { dx: 20, dy: 60, seconds: 13 }),
      ].join('');
    },
  },

  /* 17 Sulṭán, Sovereignty: one peak over all, crowned with light. */
  'feast-sultan': {
    title: 'Sulṭán · Sovereignty', seed: 55,
    note: 'One peak stands over all the others, crowned: the light sits on its summit with rays about it, and a ring of cloud circles it below.',
    sky: sky(['#b6d6f4', '#e9e3f3', '#ffdfd3', '#ffcbb0'], ['#111946', '#1f2a6a', '#37448c', '#5a5c9e']),
    draw: (k, t) => {
      const { of } = k, line = of(0.9, 0.4), cx = 150, top = 198, white = of('#ffffff', '#dfe6ff');
      const ringArc = (back) => `<path d="M96 235 A54 7.5 0 0 ${back ? 1 : 0} 204 235" stroke="${white}" stroke-width="6" fill="none" stroke-linecap="round" opacity="${of(0.5, 0.26)}"/><path d="M96 235 A54 7.5 0 0 ${back ? 1 : 0} 204 235" stroke="${white}" stroke-width="2.6" fill="none" stroke-linecap="round" opacity="${of(0.95, 0.6)}"/>`;
      const snowy = (d, a, b) => k.land(d, [[0, a], [0.22, b]], { line });
      const dark = of('#7f8cc4', '#1a2456');
      return [
        k.stars(50, 226),
        t.fan(cx, top, 92, { count: 24, width: 0.3, col: of('#ffffff', '#f6e7b0'), a: of(1, 0.34), turn: 4, seconds: 20 }),
        k.sun(cx, top, { r: 22, halo: 104, nightAt: [cx, top - 7], moonR: 15 }),
        k.cloud(40, 200, 0.6, { d: 5, col: of('#fff1ee', '#7c84c4'), a: of(0.85, 0.35) }), k.cloud(266, 190, 0.6, { d: 14, col: of('#fff1ee', '#7c84c4'), a: of(0.85, 0.35) }),
        t.peak(44, 300, 150, 74, { a: of('#c3cde8', '#3d4f94'), b: of('#dfe3f2', '#4c5fa2'), cap: 0.42 }),
        t.peak(258, 300, 160, 80, { a: of('#bdc8e6', '#3a4c92'), b: of('#dde2f2', '#4a5da0'), cap: 0.42, lean: 0.02 }),
        `<g class="${k.loop('50%{opacity:.6}', 12)}">${ringArc(true)}</g>`,
        t.peak(cx, 306, 236, 108, { a: of('#a79fdc', '#2c3a80'), b: of('#d6d0ee', '#46549c'), cap: 0.44, lit: of('#fff1e0', '#c9d4ff') }),
        `<g class="${k.loop('50%{opacity:.6}', 12)}">${ringArc(false)}</g>`,
        k.mist(150, 266, 190, 12, white, of(0.7, 0.22), 14, 52),
        snowy(k.ridge(268, 6, 1.7, 62).d, of('#ffffff', '#ccd3f7'), of('#dde2f6', '#a3adea')),
        ...[[14, 272, 0.5], [26, 274, 0.66], [40, 273, 0.44], [262, 270, 0.5], [275, 270, 0.7], [290, 272, 0.5]].map(([x, y, s]) => k.silPine(x, y, s, dark)),
        snowy('M-10 306 Q70 292 150 300 Q230 308 310 290 V490 H-10Z', of('#f8f6fb', '#c3cbf4'), of('#d3daf2', '#98a3e0')),
        ...[[24, 318, 1.1], [48, 322, 0.8], [270, 310, 1.2], [292, 314, 0.8]].map(([x, y, s]) => k.silPine(x, y, s, dark)),
        snowy('M-10 376 Q90 356 180 370 Q250 380 310 362 V490 H-10Z', of('#f1f1fa', '#b9c2f2'), of('#c9d2ee', '#8793d4')),
        ...[[36, 392, 1.9], [78, 388, 1.3], [262, 384, 2.1], [224, 386, 1.2]].map(([x, y, s]) => k.silPine(x, y, s, dark)),
        ...[[72, 300, 0.6, 0], [226, 296, 0.6, 1.4], [150, 414, 0.8, 2.2], [40, 444, 0.7, 3], [262, 440, 0.7, 0.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
        k.snow(10, 170, 300),
      ].join('');
    },
  },

  /* 18 Mulk, Dominion: a wide valley of fields under one sky. */
  'feast-mulk': {
    title: 'Mulk · Dominion', seed: 59,
    note: 'A wide valley seen from a height at winter’s end: field beside field to the far hills, one river through them all, and the shadows of clouds passing over.',
    sky: sky(['#b9def5', '#e3f0f3', '#fdf0d2', '#ffe0b4'], ['#121a48', '#212c6c', '#3a4890', '#5c62a4']),
    draw: (k, t) => {
      const { of } = k, vx = 150, vy = 194;
      const bands = [215, 221, 229, 239, 252, 269, 291, 319, 355, 401, 459, 520];
      const slopes = [-11, -6, -3.6, -2.2, -1.35, -0.72, -0.26, 0.2, 0.66, 1.25, 2.05, 3.3, 5.6, 10];
      const edge = (i, x) => bands[i] + Math.sin(x / 70 + i * 1.7) * (0.4 + i * 0.5); // each boundary rolls a little with the land
      const tones = of(['#cfe6b4', '#b5d99a', '#ecdfa8', '#d9c690', '#f4efdc', '#a6d28c', '#dfcba2'], ['#4a6a96', '#3f5f8c', '#636aa8', '#575e9a', '#7c86c2', '#3a5a86', '#5c609c']);
      const hedge = of('#6fa468', '#1f3f66');
      const patches = [], lines = [];
      for (let i = 0; i < bands.length - 1; i++) for (let j = 0; j < slopes.length - 1; j++) {
        const a0 = vx + slopes[j] * (bands[i] - vy), a1 = vx + slopes[j + 1] * (bands[i] - vy), b0 = vx + slopes[j] * (bands[i + 1] - vy), b1 = vx + slopes[j + 1] * (bands[i + 1] - vy);
        if (Math.max(a0, b0) > 320 || Math.min(a1, b1) < -20) continue;
        const run = (x0, x1, row) => Array.from({ length: 5 }, (_, s) => { const x = x0 + ((x1 - x0) * s) / 4; return `${f(x)} ${f(edge(row, x))}`; });
        const d = `M${run(a0, a1, i).join(' L')} L${run(b1, b0, i + 1).join(' L')}Z`;
        patches.push(`<path d="${d}" fill="${tones[(i * 3 + j * 5 + ((i * j) % 4)) % 7]}"/>`);
        lines.push(d);
      }
      // something passing over the land: a shadow of cloud, or a patch of light
      const pass = (x, y, rx, ry, col, a, dx, seconds, delay) => `<ellipse class="${k.loop(`from{transform:translateX(${-dx}px)}to{transform:translateX(${dx}px)}`, seconds, 'ease-in-out', true)}" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${k.radial([[0, col, a], [0.6, col, a * 0.7], [1, col, 0]])}"/>`;
      const leaf = [of('#74b46a', '#28586c'), of('#a3d48c', '#44808c')];
      return [
        k.stars(40, 206), k.sun(230, 190, { r: 22, halo: 96, nightAt: [230, 186], moonR: 14 }),
        k.cloud(60, 178, 0.7, { d: 5, a: of(0.9, 0.4) }), k.cloud(150, 184, 0.5, { d: 14, a: of(0.9, 0.4) }),
        t.peak(52, 220, 150, 34, { a: of('#c9d8ee', '#42549a'), b: of('#dbe6f2', '#4f62a6'), cap: 0.4 }), t.peak(236, 220, 170, 40, { a: of('#c3d2ec', '#3e5096'), b: of('#d9e4f2', '#4c5fa4'), cap: 0.4, lean: 0.03 }),
        k.land(k.ridge(213, 2.5, 1.1, 60).d, [[0, of('#d9e8cc', '#4a66a0')], [0.05, of('#cfe6b4', '#4a6a96')]]),
        patches.join(''),
        `<path d="${lines.join(' ')}" fill="none" stroke="${hedge}" stroke-width=".7" stroke-linejoin="round" opacity="${of(0.4, 0.5)}"/>`,
        pass(70, 244, 50, 9, of('#3a4a8c', '#0a1238'), of(0.2, 0.3), 36, 44, 0), pass(214, 300, 76, 16, of('#3a4a8c', '#0a1238'), of(0.2, 0.3), -40, 52, 12), pass(110, 396, 100, 24, of('#3a4a8c', '#0a1238'), of(0.18, 0.28), 44, 60, 30),
        pass(190, 236, 46, 8, of('#fffbe0', '#dfe4ff'), of(0.6, 0.22), -30, 40, 8), pass(60, 320, 70, 14, of('#fffbe0', '#dfe4ff'), of(0.5, 0.18), 34, 48, 20),
        t.stream([[150, 216, 1.5], [124, 225, 3], [168, 237, 5], [214, 252, 8], [240, 272, 12], [196, 314, 20], [104, 372, 34], [128, 440, 54], [160, 496, 80]], k.linear(of([[0, '#fff3d0'], [0.2, '#d6ecf8'], [1, '#93c8ee']], [[0, '#c9c4e6'], [0.2, '#7384c8'], [1, '#34448c']]))),
        t.glints([[122, 225, 8], [170, 238, 10], [214, 254, 12], [228, 280, 16], [180, 322, 22], [104, 378, 30]], of(0.8, 0.4)),
        ...[[22, 232, 0.26], [270, 236, 0.3], [62, 262, 0.4], [248, 250, 0.36], [284, 300, 0.6], [20, 306, 0.62], [56, 380, 1], [262, 392, 1.1]].map(([x, y, s], i) => t.round(x, y, s, leaf, { d: i })),
      ].join('');
    },
  },

  /* Ayyám-i-Há: the days of joy and giving at winter's end. */
  'feast-ayyamiha': {
    title: 'Ayyám-i-Há', seed: 63,
    note: 'The days of joy and giving at winter’s end. Lights of many colours rise from the hills and are given to the sky under a double rainbow, and the first flowers stand in the last snow.',
    sky: sky(['#bfe3f7', '#e9e6f7', '#ffe3ea', '#ffd6c2'], ['#151a4a', '#272e72', '#474a94', '#76669f']),
    draw: (k, t) => {
      const { of } = k, line = of(0.8, 0.35);
      const hues = of(['#f4708e', '#ffab2e', '#4f9eec', '#9f7cf0', '#4fc084'], ['#ff9ab4', '#ffd070', '#8fc4ff', '#c4a8ff', '#8fe6b4']);
      // a light given to the sky: it rises a little way and fades, and begins again
      const gift = ([x, y, s], i) => {
        const col = hues[i % 5];
        return `<g class="${k.loop('0%{transform:translateY(26px);opacity:0}20%{opacity:1}75%{opacity:1}100%{transform:translateY(-30px);opacity:0}', 14, 'linear')}" style="animation-delay:-${f(i * 2.3)}s;animation-duration:${12 + (i % 4) * 2}s"><circle cx="${x}" cy="${y}" r="${f(15 * s)}" fill="${k.radial([[0, col, of(0.8, 0.85)], [0.4, col, of(0.36, 0.42)], [1, col, 0]])}"/><circle cx="${x}" cy="${y}" r="${f(4.4 * s)}" fill="${col}"/><circle cx="${x}" cy="${y}" r="${f(2 * s)}" fill="#fffef4"/></g>`;
      };
      const far = t.hill(246, 6, 0.9, 70, of('#f1e6f2', '#5a64ac'), of('#e6d9ec', '#4e58a0'));
      const mid = t.hill(258, 7, 2.9, 60, of('#ffffff', '#c3cbf4'), of('#e9f0e0', '#8f9cd8'), { line });
      const bud = [[of('#a9d890', '#3a7480'), of('#d6f0bc', '#5a9a98')], [of('#f9b4c8', '#9a80c0'), of('#ffe6ee', '#d3c4ec')]];
      const patch = (x, y, rx, ry) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${k.radial([[0, of('#ffffff', '#ccd3f7'), 0.95], [0.7, of('#ffffff', '#ccd3f7'), 0.8], [1, of('#ffffff', '#ccd3f7'), 0]])}"/>`;
      return [
        k.stars(44, 226), k.sun(232, 206, { r: 22, halo: 96, nightAt: [234, 196], moonR: 14 }),
        t.bow(150, 264, 142, 3.2, of(0.3, 0.12)), t.bow(150, 264, 104, 4.6),
        k.cloud(40, 180, 0.6, { d: 5, a: of(0.85, 0.35) }),
        far.svg, mid.svg,
        ...[[20, 0.5, 0], [44, 0.42, 1], [70, 0.5, 0], [230, 0.44, 1], [256, 0.52, 0], [282, 0.44, 1]].map(([x, s, c], i) => t.round(x, mid.y(x) + 1, s, bud[c], { d: i })),
        k.land('M-10 286 Q60 272 140 282 Q220 292 310 274 V490 H-10Z', [[0, of('#cfe8b8', '#3f6e88')], [0.35, of('#b5dc9c', '#33627c')]], { line }),
        patch(60, 296, 50, 7), patch(236, 292, 44, 6),
        k.land('M-10 344 Q90 324 180 338 Q250 348 310 330 V490 H-10Z', [[0, of('#bfe0a6', '#38667e')], [0.5, of('#a3d08a', '#2c5870')]], { line }),
        patch(120, 356, 70, 9), patch(270, 350, 40, 7),
        k.land('M-10 414 Q80 396 170 408 Q250 418 310 402 V490 H-10Z', [[0, of('#b0d896', '#325e76')], [1, of('#90c478', '#264c64')]], { line }),
        patch(60, 426, 60, 9), patch(220, 432, 80, 10),
        t.dots(130, 264, 480, hues, { r0: 0.7, r1: 2.4 }),
        t.round(30, 322, 1.2, bud[1], { d: 1 }), t.round(274, 316, 1.3, bud[0], { d: 2 }),
        ...[[28, 216, 1], [60, 192, 0.8], [92, 226, 1.1], [120, 200, 0.75], [150, 184, 0.9], [182, 220, 1], [212, 196, 0.8], [244, 228, 1.05], [272, 206, 0.9], [136, 240, 0.7], [44, 250, 0.75], [262, 252, 0.75]].map(gift),
        ...[[70, 300, 0.6, 0], [226, 296, 0.6, 1.4], [150, 366, 0.8, 2.2]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
      ].join('');
    },
  },

  /* 19 'Alá', Loftiness: summits above a sea of cloud at sunrise. */
  'feast-ala': {
    title: "'Alá' · Loftiness", seed: 67,
    note: 'Above the clouds at sunrise: summits standing like islands in a sea of cloud, each with the first light along its edge.',
    sky: sky(['#8fc2f0', '#cfe0f6', '#ffe2cf', '#ffc7a0'], ['#0e1544', '#1a2666', '#30408a', '#525c9e']),
    draw: (k, t) => {
      const { of } = k, lit = of('#fff1e0', '#c9d4ff');
      // one bank of the cloud sea: a row of soft domes, large and small, drifting sideways without a seam
      const bank = (y, r, col, low, seconds, back) => {
        const sizes = [1, 0.62, 0.84], period = r * 1.7 * (1 + 0.62 + 0.84);
        let d = `M${f(-2 * period)} ${y}`;
        for (let x = -2 * period; x < 300 + period; x += period) d += sizes.map((s) => ` a${f((r * 1.7 * s) / 2)} ${f(r * 0.6 * s)} 0 0 1 ${f(r * 1.7 * s)} 0`).join('');
        return `<g class="${k.loop(`from{transform:translateX(${f(back ? -period : 0)}px)}to{transform:translateX(${f(back ? 0 : -period)}px)}`, seconds, 'linear')}"><path d="${d} V490 H${f(-2 * period)}Z" fill="${k.linear([[0, col], [0.4, low]])}"/></g>`;
      };
      const wisp = (x, y, w, d) => `<ellipse class="${k.loop('from{transform:translateX(-18px)}to{transform:translateX(18px)}', 30, 'ease-in-out', true)}" style="animation-delay:-${d}s" cx="${x}" cy="${y}" rx="${w}" ry="2.6" fill="${of('#ffffff', '#c9d0ff')}" opacity="${of(0.85, 0.3)}"/>`;
      const dark = of('#6f78b8', '#141c4c');
      return [
        k.stars(60, 232), k.sun(150, 240, { r: 30, halo: 130, nightAt: [150, 196], moonR: 16 }),
        wisp(70, 182, 44, 0), wisp(226, 176, 36, 9), wisp(150, 160, 50, 17),
        bank(246, 12, of('#ffe6d8', '#5a64aa'), of('#ffd6c6', '#4e589e'), 80, false),
        t.peak(150, 292, 110, 66, { a: of('#c9c6ec', '#3d4f94'), b: of('#e3def4', '#4c5fa2'), cap: 0.4, lit }),
        bank(256, 15, of('#fff0e6', '#6a74b8'), of('#ffe0d2', '#5c66aa'), 70, true),
        t.peak(58, 304, 150, 116, { a: of('#a79fdc', '#2c3a80'), b: of('#d3cdee', '#46549c'), cap: 0.36, lit, lean: -0.02 }),
        t.peak(246, 310, 170, 132, { a: of('#a29adb', '#28367c'), b: of('#d0caee', '#42509a'), cap: 0.34, lit, lean: 0.03 }),
        bank(272, 19, of('#fff6f0', '#7c86c6'), of('#ffe8de', '#6a74b8'), 60, false),
        bank(296, 24, of('#ffffff', '#909adc'), of('#fff0e8', '#7c86c8'), 54, true),
        bank(330, 30, of('#ffffff', '#a3ade8'), of('#f6eef2', '#8c96d8'), 48, false),
        bank(374, 36, of('#ffffff', '#b3bcf0'), of('#eeeaf4', '#98a2e0'), 44, true),
        `<path d="M-10 436 L34 410 L60 420 L96 398 L128 416 L172 430 L208 408 L236 414 L270 396 L310 410 V490 H-10Z" fill="${k.linear([[0, of('#8f8ac8', '#222a66')], [1, of('#6f6aaa', '#161c4e')]])}"/>`,
        `<path d="M34 410 L60 420 L74 412 L96 398 L112 408 L128 416 L110 414 L96 406 L78 420 L60 426 L44 416Z M208 408 L236 414 L270 396 L290 404 L272 402 L250 416 L236 420 L222 414Z" fill="${of('#ffffff', '#dfe6ff')}" opacity=".9"/>`,
        k.silPine(60, 424, 1.5, dark), k.silPine(82, 418, 1, dark), k.silPine(252, 418, 1.8, dark), k.silPine(228, 418, 1.1, dark),
        ...[[52, 204, 0.6, 0], [250, 196, 0.7, 1.4], [150, 232, 0.5, 2.4]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
        k.motes(8, (a, b) => [30 + a * 240, 180 + b * 60]),
      ].join('');
    },
  },
};

/** The months this file draws. */
export const VIRTUE_IDS = Object.keys(SCENES);

/** One month's scene as a whole SVG file. */
export function paintVirtue(id, night) {
  const scene = SCENES[id];
  const k = makeKit(night, scene.seed);
  const body = scene.draw(k, tools(k));
  return k.svg(id, `${scene.title}. ${scene.note}`, night ? scene.sky.night : scene.sky.day, body, 'scripts/feast-virtues.mjs');
}
