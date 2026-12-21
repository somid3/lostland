/**
 * Painted month scenes: the cuter pieces.
 *
 * Round snowy pines, soft hills and peaks, and a few small animals with
 * faces. A scene asks for them with `const q = makeCute(k)` and mixes them
 * with the kit's sky, clouds and flowers (feast-painted-kit.mjs).
 *
 * The kit's rules hold here too: no filters, animations move only transform
 * and opacity, and every moving part rests where it is drawn. Animals only,
 * no people; an animal that is awake by day can be drawn asleep by night
 * (`asleep`), and the other way round.
 */

const CSS = `.q-blink{animation:q-blink 5.5s ease-in-out infinite}@keyframes q-blink{0%,93%,100%{transform:scaleY(1)}96%{transform:scaleY(.1)}}
    .q-tilt{animation:q-tilt 8s ease-in-out infinite}@keyframes q-tilt{0%,48%,100%{transform:rotate(0)}58%,88%{transform:rotate(15deg)}}
    .q-ear{animation:q-ear 6s ease-in-out infinite}@keyframes q-ear{0%,78%,100%{transform:rotate(0)}83%{transform:rotate(-16deg)}89%{transform:rotate(5deg)}}
    .q-wag{animation:q-wag 1.8s ease-in-out infinite alternate}@keyframes q-wag{to{transform:rotate(13deg)}}
    .q-breathe{animation:q-breathe 4.5s ease-in-out infinite}@keyframes q-breathe{50%{transform:scale(1.03,.95)}}
    .q-look{animation:q-look 11s ease-in-out infinite}@keyframes q-look{0%,40%,100%{transform:rotate(0)}52%,84%{transform:rotate(-11deg)}}
    .q-slide{animation:q-slide 7s ease-in-out infinite alternate}@keyframes q-slide{to{transform:translateX(26px)}}`;

const rgb = (hex) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
const hex = (v) => '#' + v.map((n) => Math.round(Math.max(0, Math.min(255, n))).toString(16).padStart(2, '0')).join('');

export function makeCute(k) {
  const { N, c, f } = k;
  k.style(CSS);
  /** An animal's colour: itself by day; by night dimmed less than the land is, so the little ones stay easy to see. */
  const a = (col) => {
    if (!N) return col;
    const v = rgb(col), grey = (v[0] + v[1] + v[2]) / 3;
    return hex(v.map((n, i) => (grey + (n - grey) * 1.3) * 0.66 + [70, 80, 150][i] * 0.2));
  };
  /** The same colour a little deeper, for a wing or a far leg. */
  const deep = (col) => hex(rgb(col).map((n) => n * 0.84));
  const ink = N ? '#1d2340' : '#4a3a3a';
  const blush = a('#f8a3b6');
  const trunk = c('#9a6a4a');
  const at = (x, y, d) => `style="transform-origin:${x}px ${y}px${d ? `;animation-delay:-${d}s` : ''}"`;

  /** Snow: three tones from crest to shade. Moonlight would grey it, so the night has its own blue. */
  const sn = (i = 0) => (N ? ['#ccd3f7', '#aab4ea', '#8c98d8'] : ['#ffffff', '#f6f0f7', '#e4e8f8'])[i];

  /** Land inside any outline: a gradient, and a bright line along its crest (the path up to the first V). */
  const land = (d, a, b, { crest = true } = {}) => `<path d="${d}" fill="${k.grad(a, b)}"/>${crest ? `<path d="${d.split(' V')[0]}" fill="none" stroke="${N ? '#e3e7ff' : '#ffffff'}" stroke-width="2.2" stroke-linecap="round" opacity="${N ? 0.45 : 0.9}"/>` : ''}`;

  /** A soft blue shadow lying on the snow under something. */
  const shade = (x, y, rx, ry = rx / 4) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${N ? '#5562b0' : '#c9d3f2'}" opacity="${N ? 0.5 : 0.6}"/>`;

  /** A mountain with a round top and a cap of snow that drips like icing. */
  let peakId = 0;
  const softPeak = (x, base, w, h, col, glow = col) => {
    const top = base - h, id = `qp${peakId++}`;
    const d = `M${f(x - w / 2)} ${base} C${f(x - w * 0.3)} ${f(base - h * 0.3)} ${f(x - w * 0.13)} ${top} ${x} ${top} C${f(x + w * 0.13)} ${top} ${f(x + w * 0.3)} ${f(base - h * 0.3)} ${f(x + w / 2)} ${base}Z`;
    const capY = top + h * 0.36, n = 5, step = (w * 0.56) / n;
    const drips = Array.from({ length: n }, (_, i) => `q${f(-step / 2)} ${i % 2 ? 9 : 6} ${f(-step)} 0`).join(' ');
    return `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${k.grad(c(col), c(glow))}"/>
      <g clip-path="url(#${id})"><path d="M${f(x)} ${top} C${f(x + w * 0.13)} ${top} ${f(x + w * 0.3)} ${f(base - h * 0.3)} ${f(x + w / 2)} ${base} H${f(x + w * 0.04)}Z" fill="${c('#3b3470')}" opacity=".1"/>
      <path d="M${f(x - w / 2)} ${top - 4} H${f(x + w / 2)} V${f(capY)} H${f(x + w * 0.28)} ${drips} H${f(x - w / 2)}Z" fill="${sn(0)}"/></g>`;
  };

  /** A plump pine in three round tiers, each with its dollop of snow. */
  const puffPine = (x, y, s = 1, col = '#5fb383', d = 0) => k.swayAt(x, y, d, `<g transform="translate(${x} ${y}) scale(${s})">
      <rect x="-2" y="-7" width="4" height="8" rx="1.2" fill="${trunk}"/>
      ${[[15, -5, -25], [12, -17, -36], [9, -29, -47]].map(([w, b, t]) => {
    const p = 0.52, ym = t + (b - t) * p, wd = (2 * w * p) / 3;
    return `<path d="M${-w} ${b} Q0 ${b + 3.5} ${w} ${b} L0 ${t}Z" fill="${c(col)}" stroke="${c(col)}" stroke-width="3" stroke-linejoin="round"/>
        <path d="M0 ${t} L${f(w * p)} ${f(ym)} ${[0, 1, 2].map(() => `q${f(-wd / 2)} 3.6 ${f(-wd)} 0`).join(' ')}Z" fill="${sn(0)}" stroke="${sn(0)}" stroke-width="2.6" stroke-linejoin="round"/>`;
  }).join('')}</g>`);

  /** A round bush under a blanket of snow, with winter berries. */
  const berryBush = (x, y, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">
      <ellipse cx="0" cy="-6" rx="14" ry="8.5" fill="${c('#5fb383')}"/>
      <path d="M-13 -8 Q-11 -17 0 -17 Q11 -17 13 -8 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0 q-3.2 3.4 -6.5 0Z" fill="${sn(0)}"/>
      ${[[-7, -3.4], [1, -1.6], [8, -4], [-1.6, -5.6]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="2.3" fill="${c('#ee5a70')}"/><circle cx="${a - 0.7}" cy="${b - 0.7}" r=".7" fill="#fff" opacity=".7"/>`).join('')}</g>`;

  /** A small four-point sparkle that twinkles. */
  const sparkle = (x, y, s = 1, d = 0, col = N ? '#fff6d8' : '#ffffff') => `<path class="tw" style="animation-delay:-${d}s" transform="translate(${x} ${y}) scale(${s})" d="M0 -6 Q.9 -.9 6 0 Q.9 .9 0 6 Q-.9 .9 -6 0 Q-.9 -.9 0 -6Z" fill="${col}"/>`;

  /** Two eyes: open (and blinking) or closed in sleep. `r` is their size, `gap` their distance from the middle. */
  const eyes = (y, gap, r, asleep, d = 0) => asleep
    ? `<path d="M${f(-gap - r)} ${y} q${r} ${f(r * 1.1)} ${2 * r} 0 M${f(gap - r)} ${y} q${r} ${f(r * 1.1)} ${2 * r} 0" stroke="${ink}" stroke-width="${f(Math.max(0.9, r * 0.55))}" fill="none" stroke-linecap="round"/>`
    : `<g class="q-blink" ${at(0, y, d)}>${[-gap, gap].map((ex) => `<circle cx="${ex}" cy="${y}" r="${r}" fill="${ink}"/><circle cx="${f(ex + r * 0.35)}" cy="${f(y - r * 0.4)}" r="${f(r * 0.36)}" fill="#fff"/>`).join('')}</g>`;

  /** A sitting bunny, head tilted as if asking something. Stands on (x, y). */
  const bunny = (x, y, s = 1, { flip = false, asleep = false, fur = '#eec9a6', belly = '#fff5e6', d = 0 } = {}) => {
    const F = a(fur), B = a(belly), P = a('#f7b2c2');
    const ear = (ex, rot, cls) => `<g ${cls ? `class="${cls}" ` : ''}${at(ex, -33, d)}><g transform="rotate(${rot} ${ex} -33)"><ellipse cx="${ex}" cy="-45" rx="3.8" ry="12" fill="${F}"/><ellipse cx="${ex}" cy="-44" rx="1.8" ry="8" fill="${P}"/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shade(0, 0, 15, 3)}
      <circle cx="-10.5" cy="-6" r="4.4" fill="${B}"/>
      <g ${asleep ? 'class="q-breathe" ' : ''}${at(0, 0)}>
        <ellipse cx="0" cy="-10" rx="11.5" ry="10.5" fill="${F}"/><ellipse cx="0" cy="-8" rx="6.6" ry="7.4" fill="${B}"/>
        <ellipse cx="-6" cy="-1.8" rx="4.8" ry="2.7" fill="${F}"/><ellipse cx="6" cy="-1.8" rx="4.8" ry="2.7" fill="${F}"/>
      </g>
      <g transform="rotate(${asleep ? 4 : -9} 0 -18)"><g ${asleep ? '' : 'class="q-tilt" '}${at(0, -18, d)}>
        ${ear(-5, asleep ? -52 : -9)}${ear(5, asleep ? 46 : 13, asleep ? '' : 'q-ear')}
        <ellipse cx="0" cy="-26" rx="12.4" ry="10.2" fill="${F}"/><ellipse cx="0" cy="-22.4" rx="5.4" ry="3.6" fill="${B}"/>
        ${eyes(-26, 5, 1.8, asleep, d)}
        <ellipse cx="0" cy="-23.8" rx="1.4" ry="1" fill="${P}"/>
        <path d="M0 -22.8 v.8 M-1.8 -21.6 q.9 1.1 1.8 0 q.9 1.1 1.8 0" stroke="${ink}" stroke-width=".7" fill="none" stroke-linecap="round"/>
        <circle cx="-8.4" cy="-22.6" r="2.3" fill="${blush}" opacity=".65"/><circle cx="8.4" cy="-22.6" r="2.3" fill="${blush}" opacity=".65"/>
      </g></g></g>`;
  };

  /** A small round owl on its perch at (x, y). Asleep by day; by night it looks about. */
  const owl = (x, y, s = 1, { asleep = false, d = 0 } = {}) => {
    const body = a('#c7976a'), dark = a('#a8794f'), cream = a('#feecd4'), beak = a('#f4a83e');
    const lid = asleep
      ? `<path d="M-7.6 -17.2 q3 2.8 6 0 M1.6 -17.2 q3 2.8 6 0" stroke="${ink}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`
      : `<g class="q-blink" ${at(0, -17.5, d)}>${[-4.6, 4.6].map((ex) => `<circle cx="${ex}" cy="-17.5" r="4" fill="#fffdf4"/><circle cx="${ex}" cy="-17.5" r="2.6" fill="${ink}"/><circle cx="${ex + 0.9}" cy="-18.5" r=".9" fill="#fff"/>`).join('')}</g>`;
    return `<g transform="translate(${x} ${y}) scale(${s})"><g class="${asleep ? 'q-breathe' : 'q-look'}" ${at(0, 0, d)}>
      <path d="M-8.6 -21.5 L-10.6 -28.5 L-3.6 -24.4Z M8.6 -21.5 L10.6 -28.5 L3.6 -24.4Z" fill="${dark}" stroke="${dark}" stroke-width="1.2" stroke-linejoin="round"/>
      <ellipse cx="0" cy="-12.6" rx="10.8" ry="12.6" fill="${body}"/><ellipse cx="0" cy="-7.6" rx="6.8" ry="7.4" fill="${cream}"/>
      <path d="M-3.2 -8.6 q1.1 1.3 2.2 0 M1 -8.6 q1.1 1.3 2.2 0 M-1.1 -5 q1.1 1.3 2.2 0" stroke="${dark}" stroke-width=".8" fill="none" stroke-linecap="round"/>
      <path d="M-10.2 -15 Q-14.2 -6 -8.4 -1.6 Q-7.6 -8 -10.2 -15Z M10.2 -15 Q14.2 -6 8.4 -1.6 Q7.6 -8 10.2 -15Z" fill="${dark}"/>
      <circle cx="-4.6" cy="-17.5" r="5.6" fill="${cream}"/><circle cx="4.6" cy="-17.5" r="5.6" fill="${cream}"/>
      ${lid}<path d="M-1.6 -15.6 L0 -12.6 L1.6 -15.6Z" fill="${beak}" stroke="${beak}" stroke-width=".6" stroke-linejoin="round"/>
      <circle cx="-8.6" cy="-13.2" r="1.8" fill="${blush}" opacity=".7"/><circle cx="8.6" cy="-13.2" r="1.8" fill="${blush}" opacity=".7"/>
      <path d="M-4.6 -.4 h3.2 M1.4 -.4 h3.2" stroke="${beak}" stroke-width="1.8" stroke-linecap="round"/></g></g>`;
  };

  const tweetBody = (col, belly, asleep) => `<path d="M-4.6 -5.4 L-11.4 -8.6 L-9.6 -2.6Z" fill="${a(deep(col))}" stroke="${a(deep(col))}" stroke-width="1" stroke-linejoin="round"/>
      <path d="M-1.4 -11.4 L1.6 -15.6 L3.4 -10.6Z" fill="${a(col)}" stroke="${a(col)}" stroke-width="1" stroke-linejoin="round"/>
      <circle cx="0" cy="-6.2" r="6.4" fill="${a(col)}"/><ellipse cx="1.6" cy="-4.2" rx="3.9" ry="3.4" fill="${a(belly)}"/>
      <path d="M5.8 -7.8 l3.6 1.3 -3.6 1.5Z" fill="${a('#f4a83e')}" stroke="${a('#f4a83e')}" stroke-width=".5" stroke-linejoin="round"/>
      ${asleep ? `<path d="M2 -7.6 q1.2 1.1 2.4 0" stroke="${ink}" stroke-width=".9" fill="none" stroke-linecap="round"/>` : `<circle cx="3.2" cy="-7.8" r="1.05" fill="${ink}"/><circle cx="3.55" cy="-8.15" r=".36" fill="#fff"/>`}
      <circle cx="4.6" cy="-5.2" r="1.3" fill="${blush}" opacity=".7"/>`;

  /** A round little bird sitting on (x, y), giving a hop now and then. */
  const tweet = (x, y, s = 1, col = '#ee5a63', { belly = '#ffd9cf', flip = false, asleep = false, d = 0 } = {}) => `<g ${asleep ? '' : 'class="hop" '}style="animation-delay:-${d}s"><g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">
      <path d="M-1.6 -.6 v1.8 M1.6 -.6 v1.8" stroke="${a('#c98a5a')}" stroke-width="1" stroke-linecap="round"/>${tweetBody(col, belly, asleep)}
      <path d="M-5.6 -7.4 Q-2 -9.6 .6 -6.6 Q-1.4 -2.6 -5.4 -3.2 Q-6.6 -5 -5.6 -7.4Z" fill="${a(deep(col))}"/></g></g>`;

  /** Day only: the same round birds on the wing, crossing the sky. Each rests at its own place. */
  let flyId = 0;
  const flock = (list) => k.day(list.map(([x, y, s, col, dur = 52, belly = '#ffd9cf'], i) => {
    const id = `qf${flyId++}`;
    k.style(`.${id}{animation:${id} ${dur}s linear infinite}@keyframes ${id}{from{transform:translate(${-x - 30}px,7px)}50%{transform:translate(${150 - x}px,-9px)}to{transform:translate(${330 - x}px,5px)}}`);
    return `<g class="${id}" style="animation-delay:-${f((dur * (x + 30)) / 360 + i * 0.01)}s"><g transform="translate(${x} ${y}) scale(${s})">${tweetBody(col, belly, false)}
      <g transform="translate(-.6 -7)"><path class="wl" d="M0 0 Q-2.6 -10.6 -10.6 -9.6 Q-8.6 -3 -2.6 1.4Z" fill="${a(deep(col))}" stroke="${a(deep(col))}" stroke-width=".8" stroke-linejoin="round"/></g></g></g>`;
  }).join(''));

  /** A fawn standing on (x, y), looking ahead; its ear flicks and its tail wags. `rider` is drawn on its back (a tweet at about -5, -24). */
  const fawn = (x, y, s = 1, { flip = false, fur = '#e0a36c', rider = '', d = 0 } = {}) => {
    const F = a(fur), far = a(deep(fur)), B = a('#fff3e0'), hoof = a('#7d5338'), P = a('#f7b2c2');
    const leg = (lx, col, h = 12) => `<rect x="${lx}" y="${-h}" width="3.4" height="${h}" rx="1.6" fill="${col}"/><rect x="${lx}" y="-2.6" width="3.4" height="2.6" rx="1.2" fill="${hoof}"/>`;
    const ear = (ex, ey, rot, cls) => `<g ${cls ? `class="${cls}" ` : ''}${at(ex, ey + 5, d)}><g transform="rotate(${rot} ${ex} ${ey + 5})"><ellipse cx="${ex}" cy="${ey}" rx="3" ry="6.4" fill="${F}"/><ellipse cx="${ex}" cy="${ey + 0.6}" rx="1.4" ry="4.2" fill="${P}"/></g></g>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shade(1, 0, 17, 3)}
      ${leg(-8.6, far, 11)}${leg(5.4, far, 11)}
      <g class="q-wag" ${at(-11.5, -19)}><path d="M-11 -21.5 Q-18.5 -24 -18 -17.4 Q-14 -15.4 -10.6 -18Z" fill="${F}"/><path d="M-14.6 -22.6 Q-18.8 -22.4 -18 -17.4 Q-15.6 -16.2 -13.6 -17Z" fill="${B}"/></g>
      <ellipse cx="0" cy="-16.6" rx="13.4" ry="8.2" fill="${F}"/><ellipse cx="1" cy="-11.6" rx="9" ry="3.2" fill="${B}"/>
      ${[[-7, -20.4, 1.4], [-2, -22, 1.2], [-9, -16.4, 1.1], [3, -20.2, 1.3], [-4, -17.6, 1]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="${B}"/>`).join('')}
      ${leg(-11.4, F)}${leg(7.8, F)}${rider}
      <path d="M5 -21 Q8.4 -29 9.6 -35 L19.4 -32 Q16 -24 13 -12.6Z" fill="${F}"/>
      <g class="q-look" ${at(13, -30, d)}>
        ${ear(7.6, -47.4, -34)}${ear(17.4, -49, 16, 'q-ear')}
        <ellipse cx="14.2" cy="-36.8" rx="10" ry="8.8" fill="${F}"/><ellipse cx="21.4" cy="-33.6" rx="5.4" ry="4.2" fill="${B}"/>
        <ellipse cx="25.4" cy="-35" rx="1.7" ry="1.3" fill="${hoof}"/>
        <path d="M22.4 -31.6 q1.4 1 2.6 -.2" stroke="${ink}" stroke-width=".7" fill="none" stroke-linecap="round"/>
        <g class="q-blink" ${at(16.6, -38.2, d)}><ellipse cx="16.6" cy="-38.2" rx="1.9" ry="2.3" fill="${ink}"/><circle cx="17.3" cy="-39.1" r=".75" fill="#fff"/></g>
        <circle cx="14.6" cy="-33.4" r="2.2" fill="${blush}" opacity=".65"/>
      </g></g>`;
  };

  /** A fox cub sitting on (x, y), tail curled round; asleep it keeps its eyes shut and breathes slowly. */
  const fox = (x, y, s = 1, { flip = false, asleep = false, d = 0 } = {}) => {
    const F = a('#f28f4f'), B = a('#fff3e0'), sock = a('#8a5238');
    const ear = (m) => `<g transform="scale(${m} 1)"><path d="M-11.6 -26.4 L-9.4 -38.4 L-2.4 -30Z" fill="${F}" stroke="${F}" stroke-width="1.4" stroke-linejoin="round"/><path d="M-9.6 -28.8 L-8.8 -35 L-4.8 -30.6Z" fill="${sock}"/></g>`;
    return `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${shade(3, 0, 17, 3)}
      <g ${asleep ? '' : 'class="q-wag" '}${at(7, -3)}><path d="M5 -1.4 Q23 0 22 -15 Q21 -22 15.4 -20 Q18 -10.4 6.4 -8.4Z" fill="${F}"/><path d="M22 -15 Q21 -22 15.4 -20 Q16.8 -16.4 16.4 -13.4 Q19.4 -13 22 -15Z" fill="${B}"/></g>
      <g ${asleep ? 'class="q-breathe" ' : ''}${at(0, 0)}>
        <path d="M-8.8 -.4 Q-10.6 -14 0 -18.4 Q10.6 -14 8.8 -.4Z" fill="${F}"/><ellipse cx="0" cy="-8" rx="4.9" ry="6.6" fill="${B}"/>
        <ellipse cx="-3.5" cy="-1.3" rx="2.9" ry="1.8" fill="${sock}"/><ellipse cx="3.5" cy="-1.3" rx="2.9" ry="1.8" fill="${sock}"/>
      </g>
      <g ${asleep ? '' : 'class="q-tilt" '}${at(0, -16, d)}>${ear(1)}${ear(-1)}
        <path d="M-13.4 -22 Q-12.4 -31.6 0 -32 Q12.4 -31.6 13.4 -22 Q8 -14.8 0 -14.2 Q-8 -14.8 -13.4 -22Z" fill="${F}"/>
        <path d="M-13.4 -22 Q-8 -14.8 0 -14.2 Q8 -14.8 13.4 -22 Q7 -21.6 3.4 -24.4 Q0 -20.4 -3.4 -24.4 Q-7 -21.6 -13.4 -22Z" fill="${B}"/>
        ${eyes(-24, 5.2, 1.6, asleep, d)}<ellipse cx="0" cy="-17.8" rx="1.6" ry="1.2" fill="${ink}"/>
        <circle cx="-8.6" cy="-19.8" r="2" fill="${blush}" opacity=".7"/><circle cx="8.6" cy="-19.8" r="2" fill="${blush}" opacity=".7"/>
      </g></g>`;
  };

  return { sn, land, shade, softPeak, puffPine, berryBush, sparkle, bunny, owl, tweet, flock, fawn, fox };
}
