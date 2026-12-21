/**
 * In-between month scenes: an experiment between the painted landscapes
 * (feast-painted.mjs) and the abstract scenes (feast-abstract.mjs, on its own
 * branch).
 *
 *   node scripts/feast-between.mjs
 *
 * For Masá'il and Sharaf it draws six versions each, by day and by night, on a
 * ladder from "mostly landscape" (1) to "mostly abstract" (6). The land and the
 * sky lead; there are no animals beyond two birds far off in version 1 and 2.
 *
 * It writes .cache/between/<month>-<level>.svg, night/<month>-<level>.svg and
 * index.json (names and notes for a preview page). `.cache/` is not part of the
 * site, so nothing that ships reads these files.
 *
 * Rules, shared with the painted and the abstract scenes:
 * - No people or figures, no religious symbols, no text.
 * - No SVG filters. Softness comes from gradients and overlapping shapes.
 * - Animations move only transform and opacity, and every moving part is drawn
 *   where it rests, so the still frame under prefers-reduced-motion is whole.
 * - The same file is Daily's banner and a 300×480 cover. The banner shows about
 *   y 169–311 on a desktop and y 134–346 on a phone, with the date plate over the
 *   lower middle (x 79–222, from y 229 down), so the heart sits at y 180–250.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', '.cache', 'between');
const f = (n) => Math.round(n * 100) / 100;

/* ---------- the kit (feast-virtues.mjs draws the other months with it) ---------- */
export function makeKit(N, seed0 = 11) {
  let seed = seed0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  /** The day value in light mode, the night value in dark mode. */
  const of = (day, night) => (N ? night : day);
  const defs = [];
  const css = [];
  const made = new Map();
  let n = 0;

  const gradient = (tag, attrs, list) => {
    const key = `${tag}${attrs}>${list.map(([o, col, a = 1]) => `<stop offset="${o}" stop-color="${col}"${a < 1 ? ` stop-opacity="${f(a)}"` : ''}/>`).join('')}`;
    if (!made.has(key)) {
      made.set(key, `g${n++}`);
      defs.push(`<${tag} id="${made.get(key)}"${key.slice(tag.length)}</${tag}>`);
    }
    return `url(#${made.get(key)})`;
  };
  /** A soft light: stops are [offset, colour, opacity] from the centre out. */
  const radial = (list) => gradient('radialGradient', '', list);
  /** A band: stops run top to bottom, or side to side with `across`. */
  const linear = (list, across = false) => gradient('linearGradient', ` x1="0" y1="0" x2="${across ? 1 : 0}" y2="${across ? 0 : 1}"`, list);
  /** A looping animation (transform and opacity only); returns its class. */
  const loop = (frames, seconds, timing = 'ease-in-out', alternate = false) => {
    const key = `${frames}|${seconds}|${timing}|${alternate}`;
    if (!made.has(key)) {
      made.set(key, `m${n++}`);
      css.push(`.${made.get(key)}{animation:${made.get(key)} ${f(seconds)}s ${timing} infinite${alternate ? ' alternate' : ''}}@keyframes ${made.get(key)}{${frames}}`);
    }
    return made.get(key);
  };
  const at = (x, y, delay = 0) => `style="transform-origin:${f(x)}px ${f(y)}px${delay ? `;animation-delay:-${f(delay)}s` : ''}"`;

  /* ---------- sky ---------- */
  /** The sun as a soft glow by day; by night the moon, full or a crescent, at `nightAt`. */
  const sun = (x, y, { r = 26, halo = 100, moon = 'full', nightAt, moonR } = {}) => {
    if (!N) {
      return `<circle class="${loop('50%{opacity:.72}', 9)}" cx="${x}" cy="${y}" r="${halo}" fill="${radial([[0, '#fff3b0', 0.6], [1, '#fff3b0', 0]])}"/>
      <circle cx="${x}" cy="${y}" r="${f(r * 1.7)}" fill="${radial([[0, '#fffdf0'], [0.22, '#fff3bf', 0.95], [0.5, '#ffe08a', 0.55], [1, '#ffd46a', 0]])}"/>`;
    }
    const [mx, my] = nightAt ?? [x, y], R = moonR ?? Math.min(r, 22);
    const face = radial([[0, '#fffbe6'], [1, '#f1dea4']]);
    const disc = moon === 'crescent'
      ? `<path d="M${mx} ${my - R} A${R} ${R} 0 1 0 ${mx} ${my + R} A${f(R * 0.62)} ${R} 0 1 1 ${mx} ${my - R}Z" fill="${face}" transform="rotate(-24 ${mx} ${my})"/>`
      : `<circle cx="${mx}" cy="${my}" r="${R}" fill="${face}"/><circle cx="${mx - 8}" cy="${my - 7}" r="4.2" fill="#e6d49a" opacity=".55"/><circle cx="${mx + 8}" cy="${my + 6}" r="3" fill="#e6d49a" opacity=".5"/><circle cx="${mx + 3}" cy="${my - 11}" r="1.9" fill="#e6d49a" opacity=".5"/>`;
    return `<circle cx="${mx}" cy="${my}" r="${f(R * 3.2)}" fill="${radial([[0, '#f6e7b0', 0.42], [1, '#f6e7b0', 0]])}"/><g class="${loop('50%{transform:translateY(-3px)}', 10)}">${disc}</g>`;
  };

  /** A small four-point sparkle that twinkles. */
  const sparkle = (x, y, s = 1, d = 0, col = of('#ffffff', '#fff6d8')) => `<g class="${loop('50%{opacity:.2}', 4.5)}" style="animation-delay:-${f(d)}s"><path transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" d="M0 -6 Q.9 -.9 6 0 Q.9 .9 0 6 Q-.9 .9 -6 0 Q-.9 -.9 0 -6Z" fill="${col}"/></g>`;

  /** Night only: small stars, and a few four-point ones. */
  const stars = (count = 46, yMax = 232) => {
    if (!N) return '';
    const tw = loop('50%{opacity:.2}', 4.5);
    return Array.from({ length: count }, () => `<circle class="${tw}" style="animation-delay:-${f(rnd() * 5)}s" cx="${f(rnd() * 296 + 2)}" cy="${f(rnd() * yMax + 6)}" r="${f(0.5 + rnd() * 1.1)}" fill="#fff6d8"/>`).join('')
      + Array.from({ length: 5 }, (_, i) => sparkle(20 + rnd() * 260, 30 + rnd() * (yMax - 50), 0.7 + rnd() * 0.5, i * 1.1, '#fff1c4')).join('');
  };

  /** A cloud that drifts a little: soft and round, or a flat `pill` for the paper-cut scenes. */
  const cloud = (x, y, s = 1, { col = of('#fff4ef', '#7c84c4'), a = of(0.95, 0.6), d = 0, pill = false } = {}) => {
    const drift = loop('from{transform:translateX(-16px)}to{transform:translateX(16px)}', 34, 'ease-in-out', true);
    const shape = pill
      ? `<rect x="-26" y="-5" width="52" height="10" rx="5" fill="${col}"/><rect x="-12" y="-11.5" width="28" height="10" rx="5" fill="${col}"/>`
      : `<ellipse cx="0" cy="2" rx="26" ry="9" fill="${col}"/><circle cx="-10" cy="-3" r="10" fill="${col}"/><circle cx="6" cy="-8" r="13" fill="${col}"/><circle cx="18" cy="-1" r="8" fill="${col}"/>`;
    return `<g class="${drift}" style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) scale(${s})" opacity="${a}">${shape}</g></g>`;
  };

  /** Snow let go by the air: each flake drifts a little way and fades, then begins again. */
  const snow = (count, y0 = 150, y1 = 330, col = of('#ffffff', '#dfe5ff')) => {
    const fall = loop('0%{opacity:0;transform:translate(-8px,-40px)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(22px,90px)}', 10, 'linear');
    return Array.from({ length: count }, () => `<circle class="${fall}" style="animation-delay:-${f(rnd() * 10)}s;animation-duration:${f(8 + rnd() * 5)}s" cx="${f(rnd() * 290 + 5)}" cy="${f(y0 + rnd() * (y1 - y0))}" r="${f(1.1 + rnd() * 1.1)}" fill="${col}"/>`).join('');
  };

  /** Day only: birds so far off they are two small strokes, gliding across. Each rests at its own x. */
  const farBirds = (list) => (N ? '' : list.map(([x, y, s, dur]) => {
    const glide = loop(`from{transform:translate(${-x - 20}px,5px)}50%{transform:translate(${150 - x}px,-6px)}to{transform:translate(${320 - x}px,3px)}`, dur, 'linear');
    const flap = loop('to{transform:scaleY(-.4)}', 0.7, 'ease-in-out', true);
    return `<g class="${glide}" style="animation-delay:-${f((dur * (x + 20)) / 340)}s"><g transform="translate(${x} ${y}) scale(${s})"><path class="${flap}" d="M-7 -3 Q-3.5 -4.6 0 0 Q3.5 -4.6 7 -3" stroke="#a9869f" stroke-width="1.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></g></g>`;
  }).join(''));

  /** Northern lights as flowing bands (night only), each breathing in its own time. */
  const aurora = (bands) => (N ? bands.map(([col, y, d, a = 0.2]) => `<g class="${loop('50%{opacity:.25}', 6)}" style="animation-delay:-${d}s"><path d="M-10 ${y} Q60 ${y - 40} 130 ${y - 8} T310 ${y - 30} V${y + 16} Q230 ${y + 6} 150 ${y + 26} T-10 ${y + 34}Z" fill="${col}" opacity="${a}"/></g>`).join('') : '');

  /** A veil of colour, wide and faint, drifting sideways. */
  const veil = (x, w, col, a, dx, seconds) => `<rect class="${loop(`50%{transform:translateX(${dx}px)}`, seconds)}" x="${f(x - w / 2)}" y="-10" width="${w}" height="500" fill="${linear([[0, col, 0], [0.5, col, a], [1, col, 0]], true)}"/>`;

  /** A slow wash of colour, so a ground is never flat. */
  const wash = (x, y, rx, ry, col, a, dx, dy, seconds) => `<ellipse class="${loop(`50%{transform:translate(${dx}px,${dy}px)}`, seconds)}" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${radial([[0, col, a], [0.55, col, a * 0.45], [1, col, 0]])}"/>`;

  /** A band of mist lying across the land, drifting sideways. */
  const mist = (x, y, rx, ry, col, a, dx, seconds, delay = 0) => `<ellipse class="${loop(`50%{transform:translateX(${dx}px)}`, seconds)}" style="animation-delay:-${delay}s" cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${radial([[0, col, a], [0.6, col, a * 0.5], [1, col, 0]])}"/>`;

  /* ---------- land ---------- */
  /** The outline of land under a crest given as y(x); it runs off the bottom of the picture. */
  const crest = (y) => {
    let d = '';
    for (let x = -10; x <= 310; x += 5) d += `${d ? ' L' : 'M'}${x} ${f(y(x))}`;
    return { d: `${d} V490 H-10Z`, y };
  };
  /** A rolling ridge: a long wave with a shorter one on it. */
  const ridge = (y0, amp, phase, wl = 60, rough = 0.18) => crest((x) => y0 + Math.sin(x / wl + phase) * amp + Math.sin(x / (wl * 0.37) + phase * 2.3) * amp * rough);
  /** Land inside an outline: a gradient (or any fill), and optionally a bright line along its crest (the path up to the first V). */
  const land = (d, stops, { line = 0, lineCol = of('#ffffff', '#e3e7ff') } = {}) => `<path d="${d}" fill="${typeof stops === 'string' ? stops : linear(stops)}"/>${line ? `<path d="${d.split(' V')[0]}" fill="none" stroke="${lineCol}" stroke-width="2.2" stroke-linecap="round" opacity="${line}"/>` : ''}`;
  /** A layer of cut paper: the land, with the thin shadow it throws on the layer behind. */
  const paper = (d, col) => `<path d="${d}" transform="translate(0 -2.5)" fill="${of('#7a6fb0', '#0b0f34')}" opacity="${of(0.12, 0.26)}"/><path d="${d}" fill="${col}"/>`;

  /** A path that winds from (x0, y0) down to y1, widening toward the viewer. */
  const trail = (x0, y0, y1, w0, w1, sway, turns, phase, fill) => {
    const L = [], R = [];
    for (let i = 0; i <= 48; i++) {
      const t = i / 48, y = y0 + (y1 - y0) * t ** 1.25, w = w0 + (w1 - w0) * t ** 1.6;
      const x = x0 + Math.sin(t * turns * Math.PI + phase) * sway * (0.25 + 0.75 * t) - Math.sin(phase) * sway * 0.25;
      L.push(`${f(x - w / 2)} ${f(y)}`);
      R.unshift(`${f(x + w / 2)} ${f(y)}`);
    }
    return `<path d="M${L.join(' L')} L${R.join(' L')}Z" fill="${fill}"/>`;
  };

  /* ---------- trees and peaks ---------- */
  const trunk = of('#9a6a4a', '#5a4660');
  const white = of('#ffffff', '#ccd3f7');
  /** A plump pine in three round tiers, each with its dollop of snow; it sways a little. */
  const pine = (x, y, s = 1, d = 0, col = of(d % 2 ? '#5fb383' : '#4fa377', d % 2 ? '#35777a' : '#2c686e')) => `<g class="${loop('50%{transform:rotate(2deg)}', 7)}" ${at(x, y, d)}><g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-2" y="-7" width="4" height="8" rx="1.2" fill="${trunk}"/>
      ${[[15, -5, -25], [12, -17, -36], [9, -29, -47]].map(([w, b, t]) => {
    const p = 0.52, ym = t + (b - t) * p, wd = (2 * w * p) / 3;
    return `<path d="M${-w} ${b} Q0 ${b + 3.5} ${w} ${b} L0 ${t}Z" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M0 ${t} L${f(w * p)} ${f(ym)} ${[0, 1, 2].map(() => `q${f(-wd / 2)} 3.6 ${f(-wd)} 0`).join(' ')}Z" fill="${white}" stroke="${white}" stroke-width="2.6" stroke-linejoin="round"/>`;
  }).join('')}</g></g>`;
  /** A pine cut from paper: one triangle, its lit half, and a cap of snow. */
  const flatPine = (x, y, s = 1, col = of('#4f9f78', '#2c686e'), lit = of('#74bf92', '#3c8488')) => `<g transform="translate(${f(x)} ${f(y)}) scale(${f(s)})">
      <rect x="-1.5" y="-5" width="3" height="6" fill="${trunk}"/>
      <path d="M-10 -4 L0 -40 L10 -4Z" fill="${col}" stroke="${col}" stroke-width="3" stroke-linejoin="round"/>
      <path d="M0 -39.4 L9.6 -4.4 L0 -4.4Z" fill="${lit}"/>
      <path d="M-4.4 -25 L0 -40 L4.4 -25 L2.2 -27.4 L0 -24 L-2.2 -27.4Z" fill="${white}" stroke="${white}" stroke-width="1.6" stroke-linejoin="round"/></g>`;
  /** A pine as a plain silhouette. */
  const silPine = (x, y, s, col) => `<path transform="translate(${f(x)} ${f(y)}) scale(${f(s)})" d="M-1.2 1 V-5 H-9 L-3.5 -15 H-7 L-2.5 -25 H-5 L0 -36 L5 -25 H2.5 L7 -15 H3.5 L9 -5 H1.2 V1Z" fill="${col}"/>`;
  /** A round bush under a blanket of snow, with winter berries. */
  const bush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="-6" rx="14" ry="8.5" fill="${of('#5fb383', '#35777a')}"/>
      <path d="M-13 -8 Q-11 -17 0 -17 Q11 -17 13 -8 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0Z" fill="${white}"/>
      ${[[-7, -3.4], [1, -1.6], [8, -4], [-1.6, -5.6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.3" fill="${of('#ee5a70', '#a04a78')}"/>`).join('')}</g>`;
  /** A mountain with a round top and a cap of snow that drips like icing. */
  let clips = 0;
  const softPeak = (x, base, w, h, a, b) => {
    const top = base - h, id = `c${clips++}`;
    const d = `M${f(x - w / 2)} ${base} C${f(x - w * 0.3)} ${f(base - h * 0.3)} ${f(x - w * 0.13)} ${top} ${x} ${top} C${f(x + w * 0.13)} ${top} ${f(x + w * 0.3)} ${f(base - h * 0.3)} ${f(x + w / 2)} ${base}Z`;
    const capY = top + h * 0.36, count = 5, step = (w * 0.56) / count;
    const drips = Array.from({ length: count }, (_, i) => `q${f(-step / 2)} ${i % 2 ? 9 : 6} ${f(-step)} 0`).join(' ');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${linear([[0, a], [1, b]])}"/>
      <g clip-path="url(#${id})"><path d="M${x} ${top} C${f(x + w * 0.13)} ${top} ${f(x + w * 0.3)} ${f(base - h * 0.3)} ${f(x + w / 2)} ${base} H${f(x + w * 0.04)}Z" fill="${of('#3b3470', '#0c1436')}" opacity=".1"/>
      <path d="M${f(x - w / 2)} ${top - 4} H${f(x + w / 2)} V${f(capY)} H${f(x + w * 0.28)} ${drips} H${f(x - w / 2)}Z" fill="${white}"/></g>`;
  };
  /** A mountain cut from paper: a triangle, its shaded face, and a cap of snow with a zigzag hem. */
  const flatPeak = (x, base, w, h, col, shade, cap = white) => {
    const top = base - h, hw = w / 2, capY = top + h * 0.34, e = hw * 0.34;
    return `<path d="M${f(x - hw)} ${base} L${x} ${top} L${f(x + hw)} ${base}Z" fill="${col}"/>
      <path d="M${x} ${top} L${f(x + hw)} ${base} H${f(x + w * 0.1)} L${f(x - w * 0.03)} ${f(base - h * 0.42)}Z" fill="${shade}"/>
      <path d="M${x} ${top} L${f(x + e)} ${f(capY)} L${f(x + e * 0.5)} ${f(capY - h * 0.07)} L${f(x + e * 0.1)} ${f(capY + h * 0.05)} L${f(x - e * 0.4)} ${f(capY - h * 0.06)} L${f(x - e)} ${f(capY)}Z" fill="${cap}"/>`;
  };

  /* ---------- the pieces that come from the abstract scenes ---------- */
  /**
   * One ring of a ripple: it widens from r0 to r1 and fades as it goes. It is
   * drawn at the size and strength its `phase` (0…1) gives, and the animation
   * starts from there. `flat` below 1 lays the ring down on water.
   */
  const ring = (x, y, r0, r1, seconds, phase, fill, peak, flat = 1) => {
    const r = r0 + (r1 - r0) * phase;
    const mid = peak * 0.55;
    const shown = phase < 0.16 ? 0 : phase < 0.5 ? (peak * (phase - 0.16)) / 0.34 : phase < 0.76 ? peak + ((mid - peak) * (phase - 0.5)) / 0.26 : mid * (1 - (phase - 0.76) / 0.24);
    const cls = loop(`0%{transform:scale(${f(r0 / r)});opacity:0}16%{opacity:0}50%{opacity:${f(peak)}}76%{opacity:${f(mid)}}100%{transform:scale(${f(r1 / r)});opacity:0}`, seconds, 'linear');
    return `<ellipse class="${cls}" ${at(x, y, phase * seconds)} cx="${x}" cy="${y}" rx="${f(r)}" ry="${f(r * flat)}" fill="${fill}" opacity="${f(shown)}"/>`;
  };
  /** The fill of a ring: clear inside, a pale band near the edge, a tinted rim. */
  const band = (tint, pale = of('#ffffff', '#fff6dc'), strength = 1) => radial([[0, pale, 0], [0.7, pale, 0], [0.84, pale, of(0.2, 0.09) * strength], [0.925, pale, of(0.74, 0.36) * strength], [0.96, tint, of(0.3, 0.26) * strength], [1, tint, 0]]);
  /** A small light that breathes. */
  const lamp = (x, y, s, seconds, delay = 0) => `<g class="${loop('50%{transform:scale(1.22);opacity:.82}', seconds)}" ${at(x, y, delay)}>
      <circle cx="${x}" cy="${y}" r="${f(16 * s)}" fill="${radial(of([[0, '#fffdf0', 1], [0.26, '#fff1c2', 0.9], [0.6, '#ffd9a2', 0.36], [1, '#ffcf9a', 0]], [[0, '#fffbe6', 1], [0.26, '#fbe7ad', 0.8], [0.6, '#eec98a', 0.28], [1, '#eec98a', 0]]))}"/>
      <circle cx="${x}" cy="${y}" r="${f(2.6 * s)}" fill="#fffef4"/></g>`;
  /** A spark that feels its way along a few stops; it is drawn at the stop it rests on. */
  const seek = (stops, stop, seconds, delay, r) => {
    const rest = stops[stop], last = stops.length - 1;
    const frames = stops.map(([x, y], i) => `${f((i / last) * 100)}%{transform:translate(${f(x - rest[0])}px,${f(y - rest[1])}px);opacity:${i === 0 || i === last ? 0 : 1}}`).join('');
    return `<g class="${loop(frames, seconds)}" style="animation-delay:-${delay}s"><circle cx="${rest[0]}" cy="${rest[1]}" r="${f(r * 3.4)}" fill="${radial([[0, '#fff3c4', 0.6], [1, '#fff3c4', 0]])}"/><circle cx="${rest[0]}" cy="${rest[1]}" r="${r}" fill="#fffdf0"/></g>`;
  };
  /** A standing light from its foot up to its top: a soft body, a fine clear core, and light climbing through it. */
  const upright = (x, top, foot, w, col, a, seconds, delay, climbs = true) => {
    const h = foot - top, cy = (top + foot) / 2, core = of('#ffffff', '#fffbe6');
    const climb = loop(`0%{transform:translateY(${f(h * 0.34)}px);opacity:0}30%{opacity:1}70%{opacity:1}100%{transform:translateY(${f(-h * 0.34)}px);opacity:0}`, seconds, 'linear');
    return `<ellipse cx="${x}" cy="${f(cy)}" rx="${f(w * 6.5)}" ry="${f(h * 0.52)}" fill="${radial([[0, col, a * 0.6], [0.45, col, a * 0.26], [1, col, 0]])}"/>
        <rect x="${f(x - w * 1.2)}" y="${top}" width="${f(w * 2.4)}" height="${f(h)}" rx="${f(w * 1.2)}" fill="${linear([[0, col, 0], [0.2, col, a * 0.62], [0.8, col, a * 0.62], [1, col, 0]])}"/>
        <rect x="${f(x - w / 2)}" y="${top}" width="${w}" height="${f(h)}" rx="${f(w / 2)}" fill="${linear([[0, core, 0], [0.16, core, a], [0.82, core, a], [1, core, 0]])}"/>
        ${climbs ? `<ellipse class="${climb}" style="animation-delay:-${f(delay)}s" cx="${x}" cy="${f(cy)}" rx="${f(w * 2.6)}" ry="${f(h * 0.17)}" fill="${radial([[0, core, 1], [0.4, core, 0.5], [1, core, 0]])}" opacity=".7"/>` : ''}`;
  };
  /** Small still lights that brighten and dim, each in its own time. */
  const specks = (count, col, place, r0 = 0.5, r1 = 1.1) => {
    const cls = loop('50%{opacity:.18}', 7);
    return Array.from({ length: count }, () => {
      const [x, y] = place(rnd(), rnd());
      return `<circle class="${cls}" style="animation-delay:-${f(rnd() * 7)}s;animation-duration:${f(6 + rnd() * 5)}s" cx="${f(x)}" cy="${f(y)}" r="${f(r0 + rnd() * (r1 - r0))}" fill="${col}" opacity="${f(0.5 + rnd() * 0.4)}"/>`;
    }).join('');
  };
  /** Motes rising straight up. */
  const motes = (count, place, col = of('#fffaf0', '#fff3c4')) => {
    const rise = loop('0%{transform:translateY(34px);opacity:0}25%{opacity:.9}75%{opacity:.9}100%{transform:translateY(-34px);opacity:0}', 16, 'linear');
    return Array.from({ length: count }, () => {
      const [x, y] = place(rnd(), rnd());
      return `<circle class="${rise}" style="animation-delay:-${f(rnd() * 16)}s;animation-duration:${f(13 + rnd() * 9)}s" cx="${f(x)}" cy="${f(y)}" r="${f(0.6 + rnd() * 0.7)}" fill="${col}" opacity=".7"/>`;
    }).join('');
  };

  /* ---------- the file ---------- */
  const svg = (id, title, sky, body, source = 'scripts/feast-between.mjs') => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 480" preserveAspectRatio="xMidYMid slice" data-painted="1">
  <!-- ${id}${N ? ' at night' : ''}: ${title}. Generated by ${source}; edit the scene there. -->
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${sky.map(([o, col]) => `<stop offset="${o}" stop-color="${col}"/>`).join('')}</linearGradient>
  ${defs.join('\n  ')}
  <style>
    ${css.join('\n    ')}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}}
  </style>
</defs>
<rect width="300" height="480" fill="url(#sky)"/>
${body}
</svg>
`.replace(/\n\s*\n/g, '\n');

  return { N, of, rnd, radial, linear, loop, at, sun, sparkle, stars, cloud, snow, farBirds, aurora, veil, wash, mist, crest, ridge, land, paper, trail, pine, flatPine, silPine, bush, softPeak, flatPeak, ring, band, lamp, seek, upright, specks, motes, svg };
}

/* ---------- skies ---------- */
const SKY = {
  masail: { day: [[0, '#cfe4f6'], [0.3, '#f6e6ee'], [0.5, '#ffd9cf'], [0.62, '#ffc7b0']], night: [[0, '#161b4c'], [0.3, '#262f72'], [0.5, '#434b94'], [0.62, '#6f66a8']] },
  masailAbstract: { day: [[0, '#d5e4f6'], [0.3, '#eee3f1'], [0.5, '#fbdfd6'], [0.74, '#f6c5b6'], [1, '#e7aeb0']], night: [[0, '#11163c'], [0.3, '#1c2259'], [0.5, '#2a2e72'], [0.74, '#3f3a86'], [1, '#594a90']] },
  sharaf: { day: [[0, '#bcd8f2'], [0.3, '#f3e3ea'], [0.5, '#ffd6b0'], [0.62, '#ffbf7a']], night: [[0, '#10204a'], [0.3, '#1d3a6a'], [0.5, '#2c5a84'], [0.62, '#4a7a94']] },
  sharafAbstract: { day: [[0, '#c9dcf2'], [0.22, '#ecdfe8'], [0.4, '#fbd3b2'], [0.6, '#f5b687'], [0.82, '#ea9c7c'], [1, '#dc8a7e']], night: [[0, '#0c1740'], [0.28, '#152b60'], [0.5, '#1f4474'], [0.74, '#2a5d80'], [1, '#3a7488']] },
};

/* ---------- Masá'il, Questions ---------- */
/** The three lights that ask, their rings, and the sparks that seek the greater light at `LIGHT`. */
function asking(k, askers, LIGHT, { flat = 1, strength = 1 } = {}) {
  const { of } = k;
  const rings = askers.map(({ x, y, s, seconds, rings: count, reach, strength: own, tint }, a) =>
    Array.from({ length: count }, (_, i) => k.ring(x, y, 14 * s, reach, seconds, ((i + 0.3 + a * 0.21) / count) % 1, k.band(tint), own * strength * of(1, 0.95), flat)).join('')).join('');
  const lights = askers.map(({ x, y, s, seconds }, a) => k.lamp(x, y, s, seconds / 3, a * 2.3)).join('');
  const sparks = LIGHT ? askers.map(({ x, y }, a) => {
    const steps = 3 + a, stops = [[x, y]];
    for (let i = 1; i <= steps; i++) stops.push([x + ((LIGHT[0] - x) * i) / (steps + 1), y + ((LIGHT[1] - y) * i) / (steps + 1) + (i % 2 ? -14 : 8) * (1 - a * 0.2)]);
    stops.push(LIGHT);
    return k.seek(stops, 2, 30 + a * 7, 6 + a * 9, 1.5 - a * 0.2);
  }).join('') : '';
  return { rings, lights, sparks };
}

const masail = [
  {
    level: 1, name: 'Quiet valley', seed: 7, sky: SKY.masail,
    note: 'The painted valley with the animals gone: snowy pines, clouds, and a path winding up to the sunrise. Two birds pass far off by day.',
    draw: (k) => {
      const { of } = k, line = of(0.9, 0.45);
      const sn = [of('#ffffff', '#ccd3f7'), of('#f6f0f7', '#aab4ea'), of('#e4e8f8', '#8c98d8')];
      return [
        k.stars(46, 236), k.sun(196, 228, { r: 26, halo: 112, nightAt: [206, 198] }),
        k.cloud(60, 168, 0.9, { d: 5 }), k.cloud(128, 132, 0.7, { d: 14 }), k.cloud(262, 150, 0.6, { d: 9 }),
        k.farBirds([[84, 196, 0.8, 70], [112, 208, 0.6, 82]]),
        k.land('M-10 250 Q40 230 100 246 Q150 258 204 240 Q262 224 310 242 V490 H-10Z', [[0, of('#fdeff0', '#8f9ad6')], [1, of('#f0e2f0', '#7480c4')]], { line }),
        ...[[72, 242, 0.5], [6, 251, 0.55], [44, 240, 0.42], [262, 233, 0.55], [288, 238, 0.45]].map(([x, y, s], i) => k.pine(x, y, s, i)),
        k.land('M-10 268 C40 262 90 250 140 250 C190 250 230 262 262 262 C282 262 298 258 310 254 V490 H-10Z', [[0, sn[0]], [1, sn[2]]], { line }),
        k.pine(24, 276, 0.95, 1), k.pine(54, 284, 1.2, 2), k.pine(288, 292, 1.1, 0), k.pine(250, 272, 0.75, 3),
        k.trail(181, 252, 490, 9, 86, 44, 2.6, 0.5, k.linear([[0, of('#f8e0c6', '#b3a0c6')], [1, of('#ecc9a2', '#8d79ac')]])),
        k.pine(84, 336, 1.5, 1), k.pine(266, 352, 1.7, 0), k.pine(36, 356, 1.1, 3),
        k.bush(98, 384, 1), k.bush(284, 448, 1.4), k.bush(40, 428, 1.3),
        ...[[60, 300, 0.7, 0], [22, 392, 0.7, 3], [268, 312, 0.6, 2.2], [246, 420, 0.8, 0.6], [112, 452, 0.8, 1.2]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
        k.snow(12, 170, 330),
      ].join('');
    },
  },
  {
    level: 2, name: 'Paper hills', seed: 13, sky: SKY.masail,
    note: 'The same valley cut from paper: flat layered hills, two-tone pines, pill clouds. The path still winds toward the light in the gap between the hills.',
    draw: (k) => {
      const { of } = k;
      return [
        k.stars(40, 230), k.sun(118, 234, { r: 28, halo: 118, nightAt: [118, 194] }),
        k.cloud(212, 172, 1, { pill: true, d: 6 }), k.cloud(52, 150, 0.75, { pill: true, d: 15 }), k.cloud(258, 126, 0.6, { pill: true, d: 22 }),
        k.farBirds([[196, 206, 0.7, 76]]),
        k.paper('M-10 244 Q52 214 116 252 Q196 290 310 220 V490 H-10Z', of('#f1d6e4', '#646db8')),
        ...[[20, 236, 0.45], [40, 231, 0.4], [250, 247, 0.42], [268, 239, 0.5], [288, 231, 0.42]].map(([x, y, s]) => k.flatPine(x, y, s, of('#7fb59a', '#3a6f86'), of('#9bcbb0', '#4a8494'))),
        k.paper('M-10 268 Q80 294 170 266 Q240 244 310 266 V490 H-10Z', of('#f8e6ee', '#7f8ad0')),
        ...[[212, 257, 0.7], [234, 253, 0.9], [288, 262, 0.75], [26, 276, 0.85], [50, 283, 0.65]].map(([x, y, s]) => k.flatPine(x, y, s)),
        k.paper('M-10 310 Q60 276 150 292 Q240 308 310 290 V490 H-10Z', of('#ffffff', '#b9c2f2')),
        k.trail(150, 292, 490, 10, 82, 50, 2.3, 2.2, of('#f6d3b6', '#9a8cc4')),
        ...[[70, 322, 1.25], [100, 312, 0.85], [244, 318, 1.1], [276, 330, 1.5], [28, 356, 1.6]].map(([x, y, s]) => k.flatPine(x, y, s)),
        k.paper('M-10 440 Q40 408 96 430 Q130 446 120 490 H-10Z', of('#eef0fb', '#a3adea')),
        k.paper('M310 424 Q262 400 214 430 Q190 448 200 490 H310Z', of('#eef0fb', '#a3adea')),
        k.flatPine(44, 440, 1.9), k.flatPine(270, 436, 2),
        k.snow(10, 170, 330),
      ].join('');
    },
  },
  {
    level: 3, name: 'Misty ridges', seed: 19, sky: SKY.masail,
    note: 'Only ridges, one behind another, paler with distance, with mist drifting between them and the light behind the farthest. A few pines for scale.',
    draw: (k) => {
      const { of } = k;
      const layers = [
        [232, 12, 0.6, 64, of('#f0d0d8', '#6267ae'), of('#f9e4e2', '#7c7ab8')],
        [250, 14, 2.4, 54, of('#e2c9de', '#5257a2'), of('#f0dde8', '#696eb0')],
        [272, 13, 4.1, 70, of('#cfc0e0', '#434892'), of('#e3d6ea', '#585da2')],
        [300, 16, 1.2, 60, of('#b9b6de', '#343980'), of('#d0cdea', '#474c92')],
        [338, 16, 3.3, 80, of('#a3abd8', '#272c6a'), of('#bcc3e6', '#383d7e')],
        [388, 14, 5.0, 66, of('#8d9ed0', '#1b1f54'), of('#a6b6de', '#2a2f68')],
        [440, 12, 0.3, 74, of('#7b8fc8', '#131741'), of('#93a6d6', '#1f245a')],
      ].map(([y0, amp, phase, wl, col, fade], i, all) => {
        const r = k.ridge(y0, amp, phase, wl), depth = ((all[i + 1]?.[0] ?? y0 + 90) - y0) * 1.5;
        return { r, col, svg: `<path d="${r.d}" fill="${k.linear([[0, col], [f(Math.min(0.9, depth / (490 - y0 + amp))), fade], [1, fade]])}"/>` };
      });
      const pines = (i, list) => list.map(([x, s]) => k.silPine(x, layers[i].r.y(x) + 1, s, layers[i].col)).join('');
      const fog = of('#fff3ee', '#8f93cc');
      return [
        k.stars(44, 226), k.sun(176, 220, { r: 30, halo: 132, nightAt: [176, 198] }),
        layers[0].svg, k.mist(90, 250, 150, 14, fog, of(0.7, 0.3), 16, 48),
        layers[1].svg, k.mist(220, 270, 160, 14, fog, of(0.65, 0.28), -18, 56, 12),
        layers[2].svg, pines(2, [[40, 0.4], [50, 0.5], [61, 0.36], [232, 0.42], [243, 0.5]]), k.mist(110, 296, 170, 16, fog, of(0.6, 0.26), 20, 62, 30),
        layers[3].svg, pines(3, [[96, 0.7], [110, 0.9], [124, 0.6], [264, 0.75], [278, 0.55]]), k.mist(200, 332, 190, 18, fog, of(0.5, 0.22), -16, 70, 8),
        layers[4].svg, k.mist(70, 380, 170, 20, fog, of(0.4, 0.18), 14, 76, 40),
        layers[5].svg, k.mist(230, 432, 170, 18, fog, of(0.32, 0.14), -12, 82, 20),
        layers[6].svg,
        k.snow(8, 170, 330, of('#ffffff', '#c9d0fa')),
      ].join('');
    },
  },
  {
    level: 4, name: 'The lake that asks', seed: 23, sky: SKY.masail,
    note: 'A still lake between the hills. Where a snowflake touches the water a ring widens and fades: the first of the abstract scene’s rings, laid down on the land.',
    draw: (k) => {
      const { of } = k, tint = of('#f0a8a0', '#f4dca4');
      const lake = 'M-10 222 C60 216 110 219 150 218 C200 217 250 216 310 224 V284 H-10Z';
      // where the flakes touch: one each side of Daily's date plate, one above it
      const drops = [[60, 246, 54, 26, 1], [186, 234, 40, 31, 0.8], [250, 252, 46, 36, 0.9]];
      const dark = of('#8a90c8', '#1c2256');
      const far = k.ridge(206, 9, 0.9, 70), near = k.ridge(214, 6, 3.2, 52);
      return [
        k.stars(44, 204), k.sun(150, 196, { r: 28, halo: 122, nightAt: [150, 194], moonR: 20 }),
        k.cloud(240, 178, 0.7, { d: 8, a: of(0.8, 0.45) }), k.cloud(50, 166, 0.55, { d: 20, a: of(0.8, 0.45) }),
        k.land(far.d, [[0, of('#f3dbe6', '#6c75be')], [0.2, of('#f9e6ea', '#7a80c4')]]),
        k.land(near.d, [[0, of('#e8d3e6', '#5a63b0')], [0.2, of('#f3e2ec', '#6a70b8')]]),
        ...[[24, 0.34], [33, 0.42], [42, 0.3], [262, 0.4], [272, 0.32]].map(([x, s]) => k.silPine(x, near.y(x) + 1, s, of('#c3b4d8', '#3f4896'))),
        `<clipPath id="lake"><path d="${lake}"/></clipPath>`,
        k.land(lake, of([[0, '#ffe6d6'], [0.45, '#f6e0ec'], [1, '#cfe0f6']], [[0, '#7a70ae'], [0.45, '#4b4f9a'], [1, '#262f72']])),
        `<g clip-path="url(#lake)">`,
        `<ellipse class="${k.loop('50%{opacity:.55}', 6)}" cx="150" cy="248" rx="15" ry="34" fill="${k.radial(of([[0, '#fffdf0', 0.95], [0.5, '#ffe9a8', 0.5], [1, '#ffe08a', 0]], [[0, '#fffbe6', 0.7], [0.5, '#f1dea4', 0.3], [1, '#f1dea4', 0]]))}"/>`,
        ...drops.map(([x, y, reach, seconds, own], a) => Array.from({ length: 3 }, (_, i) => k.ring(x, y, 4, reach, seconds, ((i + 0.3 + a * 0.21) / 3) % 1, k.band(tint), own, 0.3)).join('')),
        `<path class="${k.loop('50%{opacity:.2}', 6)}" d="M96 228 q10 2.4 20 0 M216 226 q9 2.2 18 0 M118 266 q12 2.6 24 0 M20 270 q8 2 16 0" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="${of(0.7, 0.35)}"/>`,
        `</g>`,
        ...drops.map(([x, y], a) => `<g class="${k.loop('50%{transform:scale(1.5);opacity:.6}', 5)}" ${k.at(x, y, a * 1.7)}><ellipse cx="${x}" cy="${y}" rx="5" ry="1.8" fill="${k.radial([[0, '#fffdf0', 0.9], [1, '#fff3c4', 0]])}"/></g>`),
        k.land('M-10 286 C30 274 76 286 124 278 C186 268 238 288 310 276 V490 H-10Z', [[0, of('#ffffff', '#ccd3f7')], [0.5, of('#eef0fb', '#a3adea')], [1, of('#dfe3f6', '#8c98d8')]], { line: of(0.9, 0.45) }),
        ...[[20, 288, 1.3], [44, 290, 0.9], [64, 287, 0.6], [284, 282, 1.4], [260, 286, 0.95], [240, 288, 0.6]].map(([x, y, s]) => k.silPine(x, y, s, dark)),
        k.land('M-10 378 Q80 356 160 372 Q240 386 310 364 V490 H-10Z', [[0, of('#f6f0f7', '#b3bcf0')], [1, of('#dfe3f6', '#8793d4')]], { line: of(0.7, 0.3) }),
        ...[[72, 328, 0.7, 0], [226, 338, 0.6, 1.4], [150, 414, 0.8, 2.2], [40, 432, 0.7, 3], [262, 428, 0.7, 0.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d)),
        k.snow(14, 140, 286),
      ].join('');
    },
  },
  {
    level: 5, name: 'Rings over the snow', seed: 29, sky: SKY.masail,
    note: 'The land is down to a horizon and a far ridge. Three small lights rest on it and send out wide rings; sparks feel their way toward the greater light at the right.',
    draw: (k) => {
      const { of, radial } = k, LIGHT = [234, 220];
      const askers = [
        { x: 86, y: 214, s: 1, seconds: 34, rings: 4, reach: 196, strength: 1, tint: of('#f6b0a6', '#f4dca4') },
        { x: 154, y: 226, s: 0.72, seconds: 39, rings: 3, reach: 132, strength: 0.72, tint: of('#c3b6f0', '#c9b9f4') },
        { x: 36, y: 228, s: 0.56, seconds: 45, rings: 3, reach: 100, strength: 0.56, tint: of('#f6cd8c', '#f0cd92') },
      ];
      const a = asking(k, askers, LIGHT);
      const far = k.ridge(232, 7, 1.4, 80);
      return [
        k.stars(30, 200),
        k.wash(30, 170, 170, 130, of('#b9c4ee', '#3a48a6'), of(0.5, 0.45), 12, -8, 46),
        `<circle class="${k.loop('50%{transform:scale(1.08);opacity:.8}', 20)}" ${k.at(...LIGHT)} cx="${LIGHT[0]}" cy="${LIGHT[1]}" r="150" fill="${radial(of(
          [[0, '#fffef8', 1], [0.12, '#fffae6', 0.96], [0.3, '#fff0c6', 0.7], [0.55, '#ffe2b2', 0.3], [0.8, '#ffd9ac', 0.08], [1, '#ffd6a6', 0]],
          [[0, '#fffbe8', 0.85], [0.12, '#f8ecc2', 0.62], [0.3, '#e6d3c6', 0.32], [0.55, '#c3b2e6', 0.14], [0.8, '#b7a8e6', 0.04], [1, '#b7a8e6', 0]],
        ))}"/>`,
        `<path d="${far.d}" fill="${of('#e6c6dc', '#4a4f9c')}" opacity="${of(0.6, 0.7)}"/>`,
        a.rings,
        k.land('M-10 244 Q70 237 150 242 Q230 247 310 239 V490 H-10Z', of([[0, '#ffffff', 0.74], [0.3, '#efe6f7', 0.82], [1, '#cdd3f0', 0.95]], [[0, '#b3bcf0', 0.7], [0.3, '#7f8ad2', 0.8], [1, '#414c9c', 0.94]]), { line: of(0.9, 0.4) }),
        k.land('M-10 336 Q90 316 170 330 Q250 344 310 322 V490 H-10Z', [[0, of('#ffffff', '#c3cbf4'), of(0.6, 0.3)], [0.6, of('#ffffff', '#c3cbf4'), 0]], { line: of(0.5, 0.2) }),
        `<ellipse cx="${LIGHT[0]}" cy="272" rx="64" ry="30" fill="${radial(of([[0, '#fff3c4', 0.7], [1, '#ffe2b2', 0]], [[0, '#f8ecc2', 0.32], [1, '#f8ecc2', 0]]))}"/>`,
        a.lights, a.sparks,
        k.specks(14, of('#ffffff', '#fff3cf'), (x, y) => [8 + x * 284, 40 + y * 400]),
      ].join('');
    },
  },
  {
    level: 6, name: 'Almost abstract', seed: 23, sky: SKY.masailAbstract,
    note: 'The abstract scene (lights, crossing rings, the greater light) with only the ghost of two ridges left under it.',
    draw: (k) => {
      const { of, radial } = k, LIGHT = [240, 190];
      const askers = [
        { x: 94, y: 206, s: 1, seconds: 34, rings: 4, reach: 204, strength: 1, tint: of('#f6b0a6', '#f4dca4') },
        { x: 164, y: 192, s: 0.72, seconds: 39, rings: 3, reach: 138, strength: 0.72, tint: of('#c3b6f0', '#c9b9f4') },
        { x: 42, y: 184, s: 0.56, seconds: 45, rings: 3, reach: 104, strength: 0.56, tint: of('#f6cd8c', '#f0cd92') },
      ];
      const a = asking(k, askers, LIGHT);
      const ghost = of('#ffffff', '#0b0f34');
      return [
        k.wash(30, 236, 170, 150, of('#b9c4ee', '#3a48a6'), of(0.62, 0.5), 12, -8, 46),
        k.wash(196, 400, 190, 130, of('#f3a9bb', '#7b4c9c'), of(0.5, 0.42), -14, 6, 58),
        k.wash(120, 60, 170, 110, of('#cfe0f7', '#1f2a70'), of(0.5, 0.5), 8, 6, 52),
        `<circle class="${k.loop('50%{transform:scale(1.08);opacity:.8}', 20)}" ${k.at(...LIGHT)} cx="${LIGHT[0]}" cy="${LIGHT[1]}" r="160" fill="${radial(of(
          [[0, '#fffef8', 1], [0.12, '#fffae6', 0.96], [0.3, '#fff0c6', 0.7], [0.55, '#ffe2b2', 0.3], [0.8, '#ffd9ac', 0.08], [1, '#ffd6a6', 0]],
          [[0, '#fffbe8', 0.85], [0.12, '#f8ecc2', 0.62], [0.3, '#e6d3c6', 0.32], [0.55, '#c3b2e6', 0.14], [0.8, '#b7a8e6', 0.04], [1, '#b7a8e6', 0]],
        ))}"/>`,
        `<path d="${k.ridge(262, 13, 0.8, 74).d}" fill="${k.linear([[0, ghost, of(0.34, 0.3)], [0.5, ghost, 0]])}"/>`,
        `<path d="${k.ridge(306, 16, 2.6, 92).d}" fill="${k.linear([[0, ghost, of(0.4, 0.36)], [0.6, ghost, 0]])}"/>`,
        a.rings, a.lights, a.sparks,
        k.specks(16, of('#ffffff', '#fff3cf'), (x, y) => [8 + x * 284, 30 + y * 420]),
      ].join('');
    },
  },
];

/* ---------- Sharaf, Honour ---------- */
/** The colours of the standing lights: each hue by day, and its northern-lights twin by night. */
const hues = (of) => ({ rose: of('#ff8aa2', '#f0a2d6'), gold: of('#ffcc52', '#f4e2a2'), clear: of('#fff0c2', '#8ff0c6'), lilac: of('#b49cf2', '#9db4ff') });

const sharaf = [
  {
    level: 1, name: 'Quiet sunset', seed: 7, sky: SKY.sharaf,
    note: 'The painted valley with the animals gone: round snowy peaks, pines and a frozen pond in the last light. At night, the northern lights.',
    draw: (k) => {
      const { of } = k, line = of(0.9, 0.45);
      return [
        k.aurora([['#7df0c0', 150, 0], ['#a0f0a0', 176, 2], ['#f09ad8', 204, 4]]),
        k.stars(60, 240), k.sun(150, 236, { r: 30, halo: 124, moon: 'crescent', nightAt: [226, 196] }),
        k.cloud(50, 188, 0.9, { d: 5, col: of('#ffe9d6', '#6f86b4') }), k.cloud(250, 172, 0.8, { d: 14, col: of('#ffe9d6', '#6f86b4') }),
        k.softPeak(40, 290, 150, 74, of('#c9c2e6', '#5d6aa4'), of('#ecd0dc', '#7286b4')), k.softPeak(264, 290, 160, 82, of('#c2bce4', '#566499'), of('#ecd0dc', '#7286b4')),
        k.farBirds([[70, 206, 0.8, 72], [96, 198, 0.6, 84]]),
        k.land('M-10 270 C30 266 80 252 138 250 C186 248 214 266 256 266 C280 266 296 260 310 256 V490 H-10Z', [[0, of('#fff8f1', '#ccd3f7')], [1, of('#fbe2d4', '#8c98d8')]], { line }),
        k.pine(20, 280, 1, 1), k.pine(44, 290, 0.75, 2), k.pine(284, 282, 1.05, 0), k.pine(258, 276, 0.7, 3),
        k.land('M-10 300 Q80 288 160 296 Q240 304 310 290 V490 H-10Z', [[0, of('#fffaf5', '#c3cbf4')], [1, of('#f6e6e2', '#8c98d8')]], { line }),
        `<path d="M86 326 C86 311 214 311 214 326 C214 343 86 343 86 326Z" fill="${k.linear([[0, of('#ffe2b8', '#a4dcd8')], [1, of('#f6c4a0', '#74a8d6')]])}"/><path class="${k.loop('50%{opacity:.15}', 6)}" d="M108 322 q12 4 24 0 M166 332 q14 4 28 0" stroke="#fff" stroke-width="1.4" fill="none" opacity="${of(0.7, 0.4)}" stroke-linecap="round"/>`,
        k.land('M-10 356 Q70 344 150 352 Q230 360 310 346 V490 H-10Z', [[0, of('#fffdf9', '#ccd3f7')], [1, of('#ece9f6', '#8793d4')]], { line }),
        k.pine(36, 396, 1.6, 1), k.pine(84, 380, 1.1, 2), k.pine(264, 398, 1.7, 0), k.pine(216, 384, 1, 3),
        k.bush(150, 408, 1.2), k.bush(118, 452, 1.4), k.bush(196, 446, 1.1),
        ...[[130, 420, 0.7, 0], [176, 470, 0.8, 1], [60, 440, 0.7, 2], [240, 432, 0.7, 3], [150, 304, 0.6, 1.6], [40, 312, 0.6, 2.6], [268, 316, 0.6, 0.4]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#ffd98a', '#fff6d8'))),
        k.snow(8, 170, 320),
      ].join('');
    },
  },
  {
    level: 2, name: 'Paper peaks', seed: 13, sky: SKY.sharaf,
    note: 'The valley cut from paper: two sharp peaks with the sun in the gap between them, flat hills, tall two-tone pines, pill clouds.',
    draw: (k) => {
      const { of } = k;
      const pineA = [of('#4f9f78', '#2a6672'), of('#74bf92', '#3a8288')];
      return [
        k.aurora([['#7df0c0', 146, 0, 0.22], ['#f09ad8', 190, 3, 0.2]]),
        k.stars(50, 232), k.sun(146, 238, { r: 30, halo: 126, moon: 'crescent', nightAt: [146, 192] }),
        k.cloud(54, 178, 0.9, { pill: true, d: 5, col: of('#ffe9d6', '#6f86b4') }), k.cloud(246, 150, 0.7, { pill: true, d: 16, col: of('#ffe9d6', '#6f86b4') }),
        k.flatPeak(62, 274, 190, 96, of('#d2c4e6', '#5d6ca6'), of('#b9aad6', '#46558e')),
        k.flatPeak(234, 274, 210, 116, of('#c8bce4', '#55649e'), of('#ad9fd2', '#3e4d86')),
        k.farBirds([[80, 208, 0.7, 74]]),
        k.paper('M-10 276 Q80 254 150 268 Q230 284 310 262 V490 H-10Z', of('#ffeede', '#a9b4e6')),
        ...[[24, 268, 0.8], [44, 264, 1], [66, 262, 0.7], [240, 272, 0.75], [262, 268, 1], [284, 264, 0.8]].map(([x, y, s]) => k.flatPine(x, y, s, ...pineA)),
        k.paper('M-10 312 Q90 328 180 300 Q250 280 310 304 V490 H-10Z', of('#fff7ee', '#bcc5f0')),
        `<path d="M70 344 C70 332 190 330 190 342 C190 356 70 358 70 344Z" fill="${of('#ffd9b0', '#8fc8d4')}"/><path class="${k.loop('50%{opacity:.15}', 6)}" d="M92 340 h22 M140 348 h26" stroke="#fff" stroke-width="1.6" fill="none" opacity="${of(0.8, 0.45)}" stroke-linecap="round"/>`,
        k.paper('M-10 372 Q70 346 160 364 Q240 380 310 356 V490 H-10Z', of('#ffffff', '#ccd3f7')),
        ...[[30, 392, 1.7], [70, 380, 1.1], [228, 384, 1.2], [272, 396, 1.9]].map(([x, y, s]) => k.flatPine(x, y, s, ...pineA)),
        k.paper('M-10 446 Q100 420 190 440 Q260 454 310 432 V490 H-10Z', of('#f6ecf0', '#a3adea')),
        k.snow(8, 170, 320),
      ].join('');
    },
  },
  {
    level: 3, name: 'The high peak', seed: 19, sky: SKY.sharaf,
    note: 'One mountain standing in the last light, with a pillar of light above its summit and mist across the ridges at its foot. At night the northern lights hang behind it.',
    draw: (k) => {
      const { of, radial } = k;
      const fog = of('#fff3ea', '#9fc0d6');
      const ridges = [
        [262, 9, 0.4, 66, of('#d2b2d0', '#3f5c8e'), of('#ecd2dc', '#587aa6')],
        [286, 11, 2.2, 58, of('#e2c6d6', '#527098'), of('#f6e2e0', '#6c8cb4')],
        [318, 13, 4.0, 76, of('#f1dbd8', '#7088b8'), of('#fff1ea', '#8ca0cc')],
        [366, 14, 1.0, 68, of('#fff3ea', '#9aaad8'), of('#f6e4e4', '#8695d0')],
        [424, 12, 3.1, 84, of('#fbe9e6', '#8492cf'), of('#ecdbe6', '#6f7ec0')],
      ].map(([y0, amp, phase, wl, col, fade]) => {
        const r = k.ridge(y0, amp, phase, wl);
        return { r, svg: `<path d="${r.d}" fill="${k.linear([[0, col], [0.3, fade], [1, fade]])}"/>` };
      });
      return [
        ...(k.N ? [k.veil(70, 150, '#35c8a8', 0.26, 14, 52), k.veil(238, 160, '#7f86f0', 0.3, -14, 61), k.veil(150, 120, '#f09ad8', 0.16, 10, 70)] : []),
        k.stars(56, 230), k.sun(150, 202, { r: 34, halo: 150, moon: 'crescent', nightAt: [236, 178] }),
        `<ellipse class="${k.loop('50%{transform:scaleY(1.12);opacity:.6}', 14)}" ${k.at(150, 186)} cx="150" cy="118" rx="9" ry="78" fill="${radial(of([[0, '#fffdf0', 0.9], [0.5, '#ffe9a8', 0.4], [1, '#ffe08a', 0]], [[0, '#d8fff0', 0.5], [0.5, '#8ff0c6', 0.22], [1, '#8ff0c6', 0]]))}"/>`,
        `<g transform="translate(150 300) scale(1.2 1.05) translate(-150 -300)">`,
        `<path d="M18 300 L70 258 L96 240 L118 214 L132 204 L150 184 L166 202 L182 212 L204 240 L232 262 L284 300Z" fill="${k.linear(of([[0, '#f4bcb0'], [0.45, '#cba9d2'], [1, '#ada4dc']], [[0, '#8fa6cc'], [0.5, '#5f78a8'], [1, '#3f5a8c']]))}"/>`,
        `<path d="M150 184 L166 202 L182 212 L204 240 L232 262 L284 300 H170 L158 252 L162 222Z" fill="${of('#4a3a80', '#081230')}" opacity="${of(0.22, 0.3)}"/>`,
        `<path d="M150 184 L166 202 L174 207 L166 214 L158 208 L150 219 L141 209 L133 216 L126 208 L132 204Z" fill="${of('#fff6ea', '#e3ecff')}"/>`,
        `</g>`,
        k.mist(96, 264, 150, 12, fog, of(0.75, 0.3), 18, 50),
        ridges[0].svg, k.mist(214, 284, 150, 13, fog, of(0.7, 0.28), -16, 58, 14),
        ridges[1].svg, ...[[58, 0.5], [70, 0.62], [82, 0.44], [236, 0.5], [247, 0.6]].map(([x, s]) => k.silPine(x, ridges[1].r.y(x) + 1, s, of('#c9aec8', '#35527e'))),
        k.mist(120, 316, 170, 15, fog, of(0.6, 0.24), 18, 66, 30),
        ridges[2].svg, k.mist(210, 362, 180, 16, fog, of(0.5, 0.2), -14, 74, 6),
        ridges[3].svg, ridges[4].svg,
        ...[[60, 392, 0.7, 0], [236, 404, 0.7, 1.6], [150, 448, 0.8, 2.6]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#ffd98a', '#fff6d8'))),
        k.snow(7, 170, 320),
      ].join('');
    },
  },
  {
    level: 4, name: 'Standing trees', seed: 31, sky: SKY.sharaf,
    note: 'A row of tall trees on a ridge against the last light, the tallest at the centre. Above each one a faint column of light goes on upward: the abstract scene’s standing lights, still rooted in the land.',
    draw: (k) => {
      const { of } = k, h = hues(of);
      const baseY = (x) => 244 + ((x - 150) / 150) ** 2 * 12;
      const rise = k.crest(baseY);
      const trees = [[26, 38, h.lilac], [57, 54, h.rose], [88, 44, h.gold], [119, 61, h.clear], [150, 70, h.gold], [181, 58, h.rose], [212, 48, h.clear], [243, 56, h.lilac], [274, 40, h.rose]];
      const body = of('#6f5f98', '#14304c'), lit = of('#ffdcb4', '#6fc0b4');
      const tree = ([x, ht]) => {
        const base = baseY(x) + 1, top = base - ht, w = Math.max(5, ht * 0.14), side = x < 150 ? 1 : -1;
        const down = (s) => `C${f(x + s * w)} ${f(top + ht * 0.3)} ${f(x + s * w)} ${f(base - ht * 0.34)} ${x} ${f(base - ht * 0.12)}`;
        const up = (s) => `C${f(x + s * w)} ${f(base - ht * 0.34)} ${f(x + s * w)} ${f(top + ht * 0.3)} ${x} ${f(top)}`;
        return `<rect x="${x - 0.9}" y="${f(base - ht * 0.16)}" width="1.8" height="${f(ht * 0.16 + 1)}" fill="${body}"/>
          <path d="M${x} ${f(top)} ${down(1)} ${up(-1)}Z" fill="${body}"/>
          <path d="M${x} ${f(top)} ${down(side)}Z" fill="${lit}" opacity="${of(0.8, 0.6)}"/>${x === 150 ? `<path d="M${x} ${f(top)} ${down(-side)}Z" fill="${lit}" opacity="${of(0.8, 0.6)}"/><path d="M${x} ${f(top + 5)} C${f(x + w * 0.5)} ${f(top + ht * 0.34)} ${f(x + w * 0.5)} ${f(base - ht * 0.36)} ${x} ${f(base - ht * 0.16)} C${f(x - w * 0.5)} ${f(base - ht * 0.36)} ${f(x - w * 0.5)} ${f(top + ht * 0.34)} ${x} ${f(top + 5)}Z" fill="${body}"/>` : ''}`;
      };
      const shadow = ([x]) => {
        const base = baseY(x) + 1, dx = (x - 150) * 0.9;
        return `<path d="M${x - 1.6} ${f(base)} L${x + 1.6} ${f(base)} L${f(x + dx + 7)} ${f(base + 120)} L${f(x + dx - 7)} ${f(base + 120)}Z" fill="${k.linear([[0, of('#a48cc8', '#0c1840'), of(0.34, 0.4)], [1, of('#a48cc8', '#0c1840'), 0]])}"/>`;
      };
      const column = ([x, ht, col], i) => {
        const top = baseY(x) + 1 - ht;
        return k.upright(x, f(top - 30 - ht * 0.9), f(top + 8), 1.1, col, of(0.5, 0.6), 17 + ((i * 7) % 11), i * 4.3);
      };
      const far = k.ridge(236, 7, 2.0, 84);
      return [
        k.veil(40, 150, of('#ee93b0', '#35c8a8'), of(0.2, 0.2), 14, 52), k.veil(262, 160, of('#b9a2ea', '#7f86f0'), of(0.22, 0.26), -14, 61),
        k.stars(54, 220), k.sun(150, 226, { r: 32, halo: 136, nightAt: [150, 197], moonR: 24 }),
        trees.map(column).join(''),
        k.land(far.d, [[0, of('#e3c6da', '#3f5c8e')], [0.2, of('#f3dcdc', '#527098')]]),
        k.land(rise.d, [[0, of('#fff8f1', '#ccd3f7')], [0.5, of('#fbe6dc', '#a3adea')], [1, of('#f1dbe2', '#8c98d8')]], { line: of(0.9, 0.45) }),
        trees.map(shadow).join(''), trees.map(tree).join(''),
        k.land('M-10 400 Q80 380 160 394 Q240 406 310 386 V490 H-10Z', [[0, of('#fffaf5', '#c3cbf4'), 0.9], [1, of('#f1e2ea', '#8c98d8')]]),
        ...[[40, 330, 0.6, 0], [268, 322, 0.6, 1.4], [226, 420, 0.7, 2.4], [70, 436, 0.8, 0.8]].map(([x, y, s, d]) => k.sparkle(x, y, s, d, of('#ffd98a', '#fff6d8'))),
        k.motes(10, (a, b) => [20 + a * 260, 150 + b * 90]),
      ].join('');
    },
  },
  {
    level: 5, name: 'Pillars on the ice', seed: 37, sky: SKY.sharaf,
    note: 'The land is down to a low far shore and a frozen lake. The standing lights rise from the shore, the tallest at the centre, and the ice gives each one back, fainter.',
    draw: (k) => {
      const { of, radial } = k, h = hues(of);
      const shore = k.ridge(243, 3.5, 1.1, 46, 0.4);
      const company = [[20, 206, h.lilac, 0.7, 1.3], [52, 172, h.rose, 0.82, 1.5], [86, 198, h.gold, 0.76, 1.3], [118, 150, h.clear, 0.88, 1.7], [184, 188, h.gold, 0.82, 1.5], [220, 158, h.rose, 0.86, 1.6], [254, 204, h.clear, 0.74, 1.3], [283, 180, h.lilac, 0.78, 1.4]];
      const foot = 244, ice = 250;
      const stand = ([x, top, col, a, w], i) => k.upright(x, top, foot, w, col, of(a, a * 0.9), 17 + ((i * 7) % 11), i * 4.3 + k.rnd() * 5);
      const mirror = ([x, top, col, a, w]) => k.upright(x, ice - 6, f(ice + (foot - top) * 0.62), w, col, of(a, a * 0.9) * 0.34, 20, 0, false);
      return [
        k.veil(34, 150, of('#ee93b0', '#35c8a8'), of(0.3, 0.2), 14, 52), k.veil(262, 160, of('#b9a2ea', '#7f86f0'), of(0.34, 0.26), -14, 61), k.veil(150, 190, of('#fff0c4', '#bfeacb'), of(0.42, 0.1), 8, 70),
        k.stars(40, 220),
        `<ellipse class="${k.loop('50%{transform:scale(1.1);opacity:.76}', 16)}" ${k.at(150, 214)} cx="150" cy="214" rx="96" ry="100" fill="${radial(of([[0, '#fffef4', 0.96], [0.2, '#fff5d2', 0.8], [0.5, '#ffe6ae', 0.36], [1, '#ffdc9c', 0]], [[0, '#fff8d8', 0.55], [0.2, '#f3e2a8', 0.34], [0.5, '#e6cf96', 0.13], [1, '#e6cf96', 0]]))}"/>`,
        company.map(stand).join(''),
        k.upright(150, 60, foot, 2.3, of('#ffe08c', '#f8e9b4'), 1, 21, 9),
        `<path d="M-10 ${ice - 2} H310 V490 H-10Z" fill="${k.linear(of([[0, '#ffe9cf'], [0.3, '#f8d6c6'], [1, '#e2c0d6']], [[0, '#4a8496'], [0.3, '#2c5a80'], [1, '#162c5a']]))}"/>`,
        company.map(mirror).join(''),
        k.upright(150, ice - 6, f(ice + (foot - 60) * 0.62), 2.3, of('#ffe08c', '#f8e9b4'), 0.4, 20, 0, false),
        `<path d="${shore.d.split(' V')[0]} V${ice + 2} H-10Z" fill="${of('#b497c4', '#1c3c62')}"/>`,
        `<path class="${k.loop('50%{opacity:.2}', 6)}" d="M30 276 h26 M206 268 h34 M96 310 h30 M232 330 h40 M40 352 h36 M150 372 h44" stroke="#fff" stroke-width="1.2" fill="none" stroke-linecap="round" opacity="${of(0.7, 0.3)}"/>`,
        k.land('M-10 424 Q80 400 170 416 Q250 430 310 408 V490 H-10Z', [[0, of('#fffaf5', '#c3cbf4'), 0.92], [1, of('#f3e2e6', '#8c98d8')]], { line: of(0.8, 0.4) }),
        k.motes(12, (a, b) => [65 + a * 170, 150 + b * 80]),
      ].join('');
    },
  },
  {
    level: 6, name: 'Almost abstract', seed: 41, sky: SKY.sharafAbstract,
    note: 'The abstract scene (standing lights, drifting veils, the glow that holds the tallest) with only the ghost of a mountain and a ridge left behind it.',
    draw: (k) => {
      const { of, radial } = k, h = hues(of);
      const ghost = of('#ffffff', '#081230');
      const company = [[17, 224, 430, 1.3, h.lilac, 0.7], [49, 178, 446, 1.5, h.rose, 0.82], [85, 208, 436, 1.3, h.gold, 0.76], [119, 150, 452, 1.7, h.clear, 0.88],
        [185, 198, 440, 1.5, h.gold, 0.82], [222, 160, 450, 1.6, h.rose, 0.86], [257, 214, 434, 1.3, h.clear, 0.74], [285, 186, 444, 1.4, h.lilac, 0.78]];
      return [
        k.veil(34, 150, of('#ee93b0', '#35c8a8'), of(0.36, 0.2), 14, 52), k.veil(262, 160, of('#b9a2ea', '#7f86f0'), of(0.4, 0.26), -14, 61), k.veil(150, 190, of('#fff0c4', '#bfeacb'), of(0.5, 0.1), 8, 70),
        `<ellipse cx="150" cy="10" rx="240" ry="200" fill="${radial(of([[0, '#fffdf2', 0.92], [0.5, '#fff1cf', 0.4], [1, '#ffe9c0', 0]], [[0, '#e9f6e4', 0.34], [0.5, '#bfe6dc', 0.13], [1, '#bfe6dc', 0]]))}"/>`,
        `<ellipse cx="150" cy="462" rx="230" ry="70" fill="${radial(of([[0, '#fff6dc', 0.8], [0.6, '#ffe6b8', 0.3], [1, '#ffe0b0', 0]], [[0, '#d8f2dc', 0.3], [0.6, '#a9dccd', 0.1], [1, '#a9dccd', 0]]))}"/>`,
        `<path d="M-10 356 L60 300 L96 276 L124 242 L150 214 L174 240 L204 274 L244 304 L310 352 V490 H-10Z" fill="${k.linear([[0, ghost, of(0.34, 0.34)], [0.7, ghost, 0]])}"/>`,
        `<path d="${k.ridge(330, 12, 1.6, 80).d}" fill="${k.linear([[0, ghost, of(0.36, 0.34)], [0.7, ghost, 0]])}"/>`,
        `<ellipse class="${k.loop('50%{transform:scale(1.1);opacity:.76}', 16)}" ${k.at(150, 206)} cx="150" cy="206" rx="86" ry="100" fill="${radial(of([[0, '#fffef4', 0.96], [0.2, '#fff5d2', 0.8], [0.5, '#ffe6ae', 0.36], [1, '#ffdc9c', 0]], [[0, '#fff8d8', 0.62], [0.2, '#f3e2a8', 0.4], [0.5, '#e6cf96', 0.15], [1, '#e6cf96', 0]]))}"/>`,
        company.map(([x, top, foot, w, col, a], i) => k.upright(x, top, foot, w, col, of(a, a * 0.9), 17 + ((i * 7) % 11), i * 4.3 + k.rnd() * 5)).join(''),
        k.upright(150, 34, 458, 2.3, of('#ffe08c', '#f8e9b4'), 1, 21, 9),
        k.motes(12, (a, b) => [65 + a * 170, 150 + b * 140]),
        k.specks(of(8, 22), of('#ffffff', '#fff6d8'), (a, b) => [6 + a * 288, 16 + b * of(440, 300)]),
      ].join('');
    },
  },
];

/* ---------- one scene, and the whole ladder ---------- */
const MONTHS = [
  { key: 'masail', month: "Masá'il", meaning: 'Questions', scenes: masail },
  { key: 'sharaf', month: 'Sharaf', meaning: 'Honour', scenes: sharaf },
];

/** One version of one month as a whole SVG file. `id` names it in the file's comment. */
export function paintBetween(key, level, night, id = `${key}-${level}`) {
  const { month, meaning, scenes } = MONTHS.find((m) => m.key === key);
  const scene = scenes.find((s) => s.level === level);
  const k = makeKit(night, scene.seed);
  const body = scene.draw(k);
  return k.svg(id, `${month} · ${meaning}, version ${scene.level}: ${scene.name}`, night ? scene.sky.night : scene.sky.day, body);
}

// Run directly, it writes the whole ladder to .cache/between/ for comparing. Imported, it writes nothing.
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(join(OUT, 'night'), { recursive: true });
  const index = [];
  for (const { key, month, meaning, scenes } of MONTHS) {
    for (const scene of scenes) {
      const id = `${key}-${scene.level}`;
      for (const N of [false, true]) writeFileSync(join(OUT, N ? 'night' : '', `${id}.svg`), paintBetween(key, scene.level, N));
      index.push({ id, key, month, meaning, level: scene.level, name: scene.name, note: scene.note });
    }
  }
  writeFileSync(join(OUT, 'index.json'), JSON.stringify(index, null, 2));
  console.log(`wrote ${index.length * 2} in-between scenes to .cache/between/ and .cache/between/night/`);
}
