/**
 * Painted month scenes: the drawing kit.
 *
 * Each of the 19 Bahá'í months (and Ayyám-i-Há) is a small painted landscape:
 * sky, sun, rainbow, hills, water, trees, flowers, birds and butterflies by
 * day; the same place under moon, stars and fireflies by night.
 *
 * Rules the kit keeps:
 * - No SVG filters. They redraw on every frame and made an earlier draft slow.
 *   The painted look comes from gradients, overlapping shapes and soft rims.
 * - Animations move only transform and opacity, and every moving thing rests
 *   at its own place, so the still frame under reduced motion is whole.
 * - A scene names day colours only. `c()` turns each into its moonlit twin,
 *   so light and dark mode show one place in one palette.
 */

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');

/** A day colour as moonlight shows it: the same colour dimmed, a little toward night blue. Pale tints stay pale. */
export function moonlit(colour) {
  const night = [43, 54, 110];
  const v = rgb(colour), grey = (v[0] + v[1] + v[2]) / 3;
  // richer first (so greens and pinks keep their colour in the dark), then dimmed and cooled
  return hex(v.map((n, i) => (grey + (n - grey) * 1.5) * 0.6 * 0.8 + night[i] * 0.2));
}

const f = (n) => Math.round(n * 10) / 10;
const NIGHT_SKY = ['#1b2050', '#2c3676', '#4a5296', '#7a6fa8'];

export function makeKit(N, seed0 = 7) {
  let seed = seed0;
  const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
  const c = (colour) => (N ? moonlit(colour) : colour);
  const defs = [];
  let gid = 0;
  const grad = (a, b) => {
    const id = `g${gid++}`;
    defs.push(`<linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${a}"/><stop offset="1" stop-color="${b}"/></linearGradient>`);
    return `url(#${id})`;
  };
  const rim = () => c('#3f7a45');
  const day = (s) => (N ? '' : s);
  const night = (s) => (N ? s : '');

  /* ---------- sky ---------- */
  /** The sun by day, the moon by night. `at` may move the moon (a sun half-set would hide it). */
  const sun = (x, y, { r = 26, rays = 16, halo = 84, moon = 'full', nightAt } = {}) => {
    if (N) {
      const [mx, my] = nightAt ?? [x, y];
      const R = Math.min(r, 24);
      const disc = moon === 'crescent'
        ? `<path d="M${mx} ${my - R} A${R} ${R} 0 1 0 ${mx} ${my + R} A${f(R * 0.62)} ${R} 0 1 1 ${mx} ${my - R}Z" fill="url(#moon)" transform="rotate(-24 ${mx} ${my})"/>`
        : `<circle cx="${mx}" cy="${my}" r="${R}" fill="url(#moon)"/><circle cx="${mx - 8}" cy="${my - 7}" r="4.5" fill="#e6d49a" opacity=".55"/><circle cx="${mx + 9}" cy="${my + 6}" r="3.2" fill="#e6d49a" opacity=".5"/><circle cx="${mx + 3}" cy="${my - 12}" r="2" fill="#e6d49a" opacity=".5"/>`;
      return `<circle cx="${mx}" cy="${my}" r="${R * 2.9}" fill="url(#halo)"/><g class="bob">${disc}</g>`;
    }
    const ray = (i) => {
      const w = i % 2 ? 2.4 : 3.4, len = i % 2 ? r * 0.7 : r * 1.08;
      return `<path d="M${x - w} ${y - r - 5} L${x} ${f(y - r - 5 - len)} L${x + w} ${y - r - 5}Z" fill="${i % 2 ? '#ffd98a' : '#ffc95c'}" opacity=".9" transform="rotate(${f((i * 360) / rays)} ${x} ${y})"/>`;
    };
    return `<circle cx="${x}" cy="${y}" r="${halo}" fill="url(#halo)"/>
      ${rays ? `<g class="spin" style="transform-origin:${x}px ${y}px">${Array.from({ length: rays }, (_, i) => ray(i)).join('')}</g>` : ''}
      <circle cx="${x}" cy="${y}" r="${r}" fill="url(#sunG)"/><circle cx="${f(x - r * 0.27)}" cy="${f(y - r * 0.3)}" r="${f(r * 0.42)}" fill="#fff6c8" opacity=".5"/>
      <circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#e9a43a" stroke-width="1" opacity=".45"/>`;
  };

  /** Night only: a field of small stars, a few four-point ones, and now and then a falling one. */
  const stars = (n = 46, yMax = 236, shoot = true) => night(
    Array.from({ length: n }, () => `<circle class="tw" style="animation-delay:-${f(rnd() * 5)}s" cx="${f(rnd() * 296 + 2)}" cy="${f(rnd() * yMax + 6)}" r="${f(0.5 + rnd() * 1.1)}" fill="#fff6d8"/>`).join('')
    + Array.from({ length: 5 }, (_, i) => `<path class="tw" style="animation-delay:-${f(i * 1.1)}s" transform="translate(${f(20 + rnd() * 260)} ${f(30 + rnd() * (yMax - 50))}) scale(${f(0.7 + rnd() * 0.5)})" d="M0 -6 L1.4 -1.4 6 0 1.4 1.4 0 6 -1.4 1.4 -6 0 -1.4 -1.4Z" fill="#fff1c4"/>`).join('')
    + (shoot ? `<g class="shoot"><path d="M0 0 L-34 12" stroke="url(#trail)" stroke-width="1.6" stroke-linecap="round"/><circle r="1.6" fill="#fff"/></g>` : ''));

  const cloud = (x, y, s = 1, d = 0, tint = '#ffffff') => {
    const col = N ? hex(rgb(moonlit(tint)).map((n, i) => (n + [74, 85, 150][i]) / 2)) : tint, under = c('#bcd9ea');
    return `<g class="cl" style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) scale(${s})" opacity="${N ? 0.75 : 0.95}">
      <ellipse cx="0" cy="2" rx="26" ry="9" fill="${col}"/><circle cx="-10" cy="-3" r="10" fill="${col}"/><circle cx="6" cy="-8" r="13" fill="${col}"/><circle cx="18" cy="-1" r="8" fill="${col}"/>
      <ellipse cx="0" cy="9" rx="22" ry="3" fill="${under}" opacity=".35"/></g></g>`;
  };

  const BANDS = ['#f58f9c', '#fbb779', '#fbe38a', '#a9dc9b', '#93c9f1', '#b9a4ea'];
  /** A rainbow standing on `base`; faint by night, like a moonbow. */
  const rainbow = (cx, base, r, { w = 5.6, op = 0.8 } = {}) => `<g opacity="${N ? op * 0.28 : op}">${BANDS.map((col, i) =>
    `<path d="M${f(cx - r + i * w)} ${base} A${f(r - i * w)} ${f(r - i * w)} 0 0 1 ${f(cx + r - i * w)} ${base}" stroke="${col}" stroke-width="${w + 0.2}" fill="none"/>`).join('')}
    <path d="M${cx - r} ${base} A${r} ${r} 0 0 1 ${cx + r} ${base}" stroke="#fff" stroke-width="2" fill="none" opacity=".35"/></g>`;

  /* ---------- land ---------- */
  /** A rolling hill from y0 down: wobbly top, gradient, a light wash under the crest, a soft rim. */
  const hill = (y0, amp, phase, a, b = a, { wash = true, line = true } = {}) => {
    const pts = [];
    for (let x = -10; x <= 310; x += 16) pts.push([x, y0 + Math.sin(x / 58 + phase) * amp + Math.sin(x / 21 + phase * 2) * amp * 0.18 + (rnd() - 0.5) * 1.6]);
    const top = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${f(x)} ${f(y)}`).join(' ');
    const under = pts.map(([x, y], k) => `${k ? 'L' : 'M'}${f(x)} ${f(y + 7 + Math.sin(x / 30) * 3)}`).join(' ');
    return `<path d="${top} V480 H-10Z" fill="${grad(c(a), c(b))}"/>
      ${wash ? `<path d="${under} V${y0 + 46} H-10Z" fill="#fff" opacity="${N ? 0.05 : 0.2}"/>` : ''}
      ${line ? `<path d="${top}" fill="none" stroke="${c('#3f6a45')}" stroke-width="1.1" opacity="${N ? 0.5 : 0.25}" stroke-linecap="round"/>` : ''}`;
  };

  /** A mountain: lit face, shaded face, snow on top. */
  const peak = (x, base, w, h, col, { snow = true, glow } = {}) => {
    const top = base - h;
    return `<path d="M${f(x - w / 2)} ${base} L${f(x - w * 0.2)} ${f(base - h * 0.52)} L${f(x - w * 0.1)} ${f(base - h * 0.74)} L${x} ${top} L${f(x + w * 0.14)} ${f(base - h * 0.62)} L${f(x + w * 0.27)} ${f(base - h * 0.42)} L${f(x + w / 2)} ${base}Z" fill="${grad(c(col), c(glow ?? col))}"/>
      <path d="M${x} ${top} L${f(x + w * 0.14)} ${f(base - h * 0.62)} L${f(x + w * 0.27)} ${f(base - h * 0.42)} L${f(x + w / 2)} ${base} H${f(x + w * 0.06)} L${f(x - w * 0.02)} ${f(base - h * 0.5)}Z" fill="${c('#3b3470')}" opacity=".14"/>
      ${snow ? `<path d="M${x} ${top} L${f(x - w * 0.1)} ${f(base - h * 0.74)} L${f(x - w * 0.13)} ${f(base - h * 0.66)} l${f(w * 0.045)} ${f(-h * 0.05)} l${f(w * 0.04)} ${f(h * 0.07)} l${f(w * 0.05)} ${f(-h * 0.07)} l${f(w * 0.05)} ${f(h * 0.08)} l${f(w * 0.045)} ${f(-h * 0.06)} L${f(x + w * 0.16)} ${f(base - h * 0.58)} L${f(x + w * 0.14)} ${f(base - h * 0.62)}Z" fill="${c('#ffffff')}"/>` : ''}`;
  };

  /** Water inside any outline, with a few shimmering lines. */
  const water = (d, a, b, lines = '') => `<path d="${d}" fill="${grad(c(a), c(b))}"/>${lines ? `<path d="${lines}" stroke="#fff" stroke-width="1.4" fill="none" opacity="${N ? 0.3 : 0.6}" stroke-linecap="round" class="shim"/>` : ''}`;

  /* ---------- trees ---------- */
  const swayAt = (x, y, d, inner) => `<g class="sway" style="transform-origin:${x}px ${y}px;animation-delay:-${d}s">${inner}</g>`;
  const trunk = c('#9a6a4a');

  /** A blossom tree (or any tree of soft round crowns): three shades, bright dabs. */
  const blossom = (x, y, s = 1, cols = ['#f9b4c8', '#fdd0dc', '#f590ae'], d = 0) => swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-3 0 Q-1 -18 -2 -30 L2 -30 Q2 -16 4 0Z" fill="${trunk}"/><path d="M0 -20 Q-8 -26 -12 -34 M1 -22 Q8 -28 11 -36" stroke="${trunk}" stroke-width="2" fill="none" stroke-linecap="round"/>
      ${[[-12, -40, 13, 0], [10, -42, 14, 1], [0, -54, 15, 2], [-4, -38, 11, 1], [14, -32, 9, 0]].map(([a, b, r, k]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${c(cols[k])}" opacity=".88"/>`).join('')}
      ${[[-14, -46], [4, -60], [12, -46], [-2, -44], [16, -34], [-8, -34]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2" fill="#fff" opacity="${N ? 0.3 : 0.7}"/>`).join('')}</g>`);

  /** A round tree; `fruit` dots it with fruit of that colour. */
  const round = (x, y, s = 1, cols = ['#7fc56a', '#a6db82'], d = 0, fruit) => swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})">
      <path d="M-2.5 0 L-1.5 -22 L1.5 -22 L3 0Z" fill="${trunk}"/>
      <ellipse cx="0" cy="-36" rx="15" ry="18" fill="${c(cols[0])}"/><ellipse cx="-4" cy="-41" rx="9" ry="10" fill="${c(cols[1])}" opacity=".8"/>
      <ellipse cx="0" cy="-36" rx="15" ry="18" fill="none" stroke="${rim()}" stroke-width="1" opacity=".3"/>
      ${fruit ? [[-7, -30], [5, -27], [8, -40], [-3, -44], [0, -34], [-9, -40], [6, -48]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.6" fill="${c(fruit)}"/>`).join('') : ''}</g>`);

  /** An evergreen in three tiers; `snow` lays white on each. */
  const pine = (x, y, s = 1, col = '#4f9f62', snow = false, d = 0) => swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-1.6" y="-6" width="3.2" height="6" fill="${trunk}"/>
      ${[[13, -6, -22], [10.5, -17, -33], [8, -28, -44]].map(([w, b, t]) => `<path d="M${-w} ${b} L0 ${t} L${w} ${b}Z" fill="${c(col)}"/>${snow ? `<path d="M${f(-w * 0.45)} ${f(b + (t - b) * 0.55)} L0 ${t} L${f(w * 0.45)} ${f(b + (t - b) * 0.55)} Q${f(w * 0.2)} ${f(b + (t - b) * 0.42)} 0 ${f(b + (t - b) * 0.5)} Q${f(-w * 0.2)} ${f(b + (t - b) * 0.42)} ${f(-w * 0.45)} ${f(b + (t - b) * 0.55)}Z" fill="${c('#ffffff')}"/>` : ''}`).join('')}</g>`);

  /* ---------- flowers and grass ---------- */
  const flowerIds = new Map();
  const flowerId = (col) => {
    if (!flowerIds.has(col)) {
      const id = `fl${flowerIds.size}`;
      flowerIds.set(col, id);
      defs.push(`<g id="${id}">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-3.2" rx="2" ry="3" fill="${c(col)}" transform="rotate(${a})"/>`).join('')}<circle r="1.5" fill="${N ? '#e6c27a' : '#ffd24a'}"/></g>`);
    }
    return flowerIds.get(col);
  };
  /** n small flowers scattered between y0 and y1, larger toward the viewer; `avoid(x, y)` keeps water clear. */
  const meadow = (n, y0, y1, cols, avoid = () => false) => Array.from({ length: n }, () => {
    const y = y0 + rnd() * (y1 - y0), x = rnd() * 296 + 2, s = 0.55 + ((y - y0) / (y1 - y0)) * 0.75, col = cols[Math.floor(rnd() * cols.length)];
    return avoid(x, y) ? '' : `<use href="#${flowerId(col)}" transform="translate(${f(x)} ${f(y)}) scale(${f(s)})"/>`;
  }).join('');

  const tulips = (list) => list.map(([x, y, h, col], i) => swayAt(x, y, f(i * 0.9), `
      <path d="M${x} ${y} Q${x - 2} ${f(y - h / 2)} ${x} ${y - h}" stroke="${c('#62a95a')}" stroke-width="1.8" fill="none"/>
      <path d="M${x} ${y - 3} Q${x - 9} ${y - 9} ${x - 7} ${y - 18} Q${x - 2} ${y - 11} ${x} ${y - 5}Z" fill="${c('#62a95a')}"/>
      <path d="M${x - 5} ${y - h} Q${x - 5} ${y - h - 9} ${x} ${y - h - 11} Q${x + 5} ${y - h - 9} ${x + 5} ${y - h} Q${x} ${y - h + 4} ${x - 5} ${y - h}Z" fill="${c(col)}"/>
      <path d="M${x - 1.5} ${y - h - 1} L${x} ${y - h - 10} L${x + 1.5} ${y - h - 1}Z" fill="#fff" opacity=".3"/>`)).join('');

  const grass = (n, y0, y1, avoid = () => false) => Array.from({ length: n }, () => {
    const x = f(rnd() * 300), y = f(y0 + rnd() * (y1 - y0));
    return avoid(x, y) ? '' : `<path d="M${x} ${y} q-2 -6 -1 -9 M${x + 2} ${y} q1 -5 3 -8" stroke="${rim()}" stroke-width="1" fill="none" opacity="${N ? 0.45 : 0.3}" stroke-linecap="round"/>`;
  }).join('');

  /* ---------- life ---------- */
  let birdId = 0;
  const css = [];
  /** Day only: small birds gliding across. Each rests at its own x under reduced motion. */
  const birds = (list) => day(list.map(([x, y, s, col, dur = 50], i) => {
    const id = `b${birdId++}`;
    css.push(`.${id}{animation:${id} ${dur}s linear infinite}@keyframes ${id}{from{transform:translate(${-x - 30}px,6px)}50%{transform:translate(${150 - x}px,-8px)}to{transform:translate(${330 - x}px,4px)}}`);
    return `<g class="${id}" style="animation-delay:-${f((dur * (x + 30)) / 360 + i * 0.01)}s"><g transform="translate(${x} ${y}) scale(${s})">
      <path class="wl" d="M0 0 Q-7 -9 -15 -4 Q-8 -4 0 2Z" fill="${col}"/><path class="wr" d="M0 0 Q7 -9 15 -4 Q8 -4 0 2Z" fill="${col}"/><ellipse cx="0" cy="1" rx="3.2" ry="2.2" fill="${col}"/></g></g>`;
  }).join(''));

  const butterflies = (list) => day(list.map(([x, y, col, s = 1], i) => {
    const wing = `<g class="bw"><path d="M0 0 C-9 -12 -16 -5 -10 1 C-15 6 -5 11 0 2Z" fill="${col}"/><circle cx="-8" cy="-3" r="2" fill="#fff" opacity=".85"/></g>`;
    return `<g class="flut" style="animation-delay:-${f(i * 4.7)}s"><g transform="translate(${x} ${y}) scale(${s})">${wing}<g transform="scale(-1 1)">${wing}</g><path d="M0 -4 V5" stroke="#5a4636" stroke-width="1.3" stroke-linecap="round"/></g></g>`;
  }).join(''));

  const fireflies = (n, y0 = 190, y1 = 430, col = '#ffe08a') => night(Array.from({ length: n }, () => {
    const x = f(rnd() * 290 + 5), y = f(y0 + rnd() * (y1 - y0));
    return `<g class="ff" style="animation-delay:-${f(rnd() * 8)}s;animation-duration:${f(6 + rnd() * 4)}s"><circle cx="${x}" cy="${y}" r="5.5" fill="${col}" opacity=".22"/><circle cx="${x}" cy="${y}" r="1.5" fill="#fff4c2"/></g>`;
  }).join(''));

  /** Things let go by the air: petals, leaves or snow. They drift a little way and fade, then begin again. */
  const fall = (n, kind, cols, y0 = 150, y1 = 330) => Array.from({ length: n }, (_, i) => {
    const x = f(rnd() * 290 + 5), y = f(y0 + rnd() * (y1 - y0)), col = c(cols[i % cols.length]);
    const shape = kind === 'snow' ? `<circle cx="${x}" cy="${y}" r="${f(1.2 + rnd() * 1.2)}" fill="${col}"/>`
      : kind === 'leaf' ? `<path d="M${x} ${y} q4 -6 9 -2 q-3 6 -9 2Z" fill="${col}"/>`
      : `<ellipse cx="${x}" cy="${y}" rx="3" ry="1.8" fill="${col}" transform="rotate(${f(rnd() * 180)} ${x} ${y})"/>`;
    return `<g class="fl" style="animation-delay:-${f(rnd() * 10)}s;animation-duration:${f(8 + rnd() * 5)}s">${shape}</g>`;
  }).join('');

  /* ---------- the file ---------- */
  const svg = (id, title, daySky, nightSky, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 300 480" preserveAspectRatio="xMidYMid slice" data-painted="1">
  <!-- ${id}${N ? ' at night' : ''}: ${title}. Generated by scripts/build-svg-covers.mjs from scripts/feast-painted.mjs; edit the scene there. -->
<defs>
  <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">${(N ? (nightSky ?? NIGHT_SKY) : daySky).map((col, i) => `<stop offset="${[0, 0.3, 0.5, 0.62][i]}" stop-color="${col}"/>`).join('')}</linearGradient>
  <radialGradient id="halo"><stop offset="0" stop-color="${N ? '#f6e7b0' : '#fff3b0'}" stop-opacity="${N ? 0.4 : 0.85}"/><stop offset="1" stop-color="${N ? '#f6e7b0' : '#fff3b0'}" stop-opacity="0"/></radialGradient>
  ${N ? `<radialGradient id="moon" cx=".4" cy=".35"><stop offset="0" stop-color="#fffbe6"/><stop offset="1" stop-color="#f1dea4"/></radialGradient>
  <linearGradient id="trail" x1="1" y1="0" x2="0" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>`
    : `<radialGradient id="sunG" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe58a"/><stop offset="1" stop-color="#ffbf47"/></radialGradient>`}
  ${defs.join('\n  ')}
  <style>
    .spin{animation:spin 120s linear infinite}@keyframes spin{to{transform:rotate(360deg)}}
    .bob{animation:bob 10s ease-in-out infinite}@keyframes bob{50%{transform:translateY(-3px)}}
    .cl{animation:cl 34s ease-in-out infinite alternate}@keyframes cl{from{transform:translateX(-16px)}to{transform:translateX(16px)}}
    .sway{animation:sway 7s ease-in-out infinite}@keyframes sway{50%{transform:rotate(2.2deg)}}
    .wl,.wr{animation:flap .5s ease-in-out infinite alternate}@keyframes flap{to{transform:scaleY(-.6)}}
    .flut{animation:flut 18s ease-in-out infinite}@keyframes flut{25%{transform:translate(-22px,-14px)}50%{transform:translate(8px,-22px)}75%{transform:translate(20px,-6px)}}
    .bw{animation:bw .45s ease-in-out infinite alternate}@keyframes bw{to{transform:scaleX(.35)}}
    .tw{animation:tw 4.5s ease-in-out infinite}@keyframes tw{50%{opacity:.2}}
    .ff{animation:ff 8s ease-in-out infinite}@keyframes ff{0%,100%{opacity:.1;transform:translate(0,0)}50%{opacity:1;transform:translate(7px,-9px)}}
    .shim{animation:shim 6s ease-in-out infinite}@keyframes shim{50%{opacity:.15}}
    .fl{animation:fl 10s linear infinite}@keyframes fl{0%{opacity:0;transform:translate(-8px,-40px)}15%{opacity:1}80%{opacity:1}100%{opacity:0;transform:translate(22px,90px)}}
    .wv{animation:wv 9s ease-in-out infinite alternate}@keyframes wv{from{transform:translateX(-9px)}to{transform:translateX(9px)}}
    .hop{animation:hop 5s ease-in-out infinite}@keyframes hop{0%,70%,100%{transform:translateY(0)}78%{transform:translateY(-4px)}}
    .shoot{animation:shoot 14s linear infinite}@keyframes shoot{0%,86%{opacity:0;transform:translate(60px,40px)}88%{opacity:1}100%{opacity:0;transform:translate(170px,2px)}}
    ${css.join('\n    ')}
    @media (prefers-reduced-motion: reduce){*{animation:none!important}.shoot{opacity:0}}
  </style>
</defs>
<rect width="300" height="480" fill="url(#sky)"/>
${body}
</svg>
`.replace(/\n\s*\n/g, '\n');

  return { N, c, f, rnd, grad, day, night, sun, stars, cloud, rainbow, hill, peak, water, blossom, round, pine, meadow, tulips, grass, birds, butterflies, fireflies, fall, swayAt, svg };
}
