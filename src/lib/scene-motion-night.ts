/**
 * Scene motion by night — the moving layer over each month's NIGHT scene
 * (Daily in dark mode, and shares made in dark mode).
 *
 * Every day effect in lib/scene-motion.ts has a night counterpart here, at
 * the same calm pace: the moon glows softly where the sun stood, stars
 * twinkle slowly, drifting clouds become a slow drift of stars or a rare
 * shooting star, small warm lights wander over the land, and snow, rain and
 * petals keep falling in moonlit colours. Same rules as by day: a pure function
 * of the loop phase p, seamless at p = 0 / 1, no figures, symbols or text.
 *
 * The moon's place in each effect is where that month's night scene paints it
 * (scripts/feast-virtues.mjs and feast-between.mjs): keep the two in step.
 */
import { PASTELS, TAU, dot, drifting, edge, falling, fr, glow, petal, rising, rnd, scenePoint, shootingStar, shower, twinkles, wave, type Ctx, type Effect } from './scene-motion-kit';

const MOON = '226,228,255';
const STAR = '250,248,234';
const FIRE = '255,232,150';
const FIRE_CORE = '255,250,220';
const SILVER = '200,210,240';

/** The moon's soft glow, breathing slowly; (sx, sy, sr) are its place and size in the scene. */
function moonGlow(c: Ctx, w: number, h: number, p: number, sx: number, sy: number, sr: number) {
  const [x, y, k] = scenePoint(w, h, sx, sy);
  glow(c, x, y, sr * k * 3.4, MOON, 0.16 + 0.07 * wave(p * 3));
}

/** A few faint stars twinkling slowly over the top of the sky. */
const stars = (c: Ctx, w: number, h: number, p: number, u: number, n = 9, top = 0.45) =>
  twinkles(c, w, h, p * 0.5, u * 0.55, n, () => STAR, top);

/** A rare, quiet falling star: one short crossing a loop. */
const meteor = (c: Ctx, w: number, h: number, p: number, u: number, when: number, x0: number, y0: number) =>
  shootingStar(c, w, h, p, u * 0.7, when, x0, y0, 0.07, 0.65);

/** A small warm light in its glow, pulsing. */
function firefly(c: Ctx, x: number, y: number, u: number, pulse: number, a = 1) {
  glow(c, x, y, 16 * u, FIRE, 0.8 * a * pulse);
  dot(c, x, y, 2.2 * u, FIRE_CORE, a * pulse);
}

/** Small lights wandering about where they are, over a band of the scene. */
function wander(c: Ctx, w: number, h: number, p: number, u: number, n: number, y0: number, y1: number, salt = 0) {
  for (let i = 0; i < n; i++) {
    const x = w * (rnd(i, 30 + salt) + 0.06 * wave(p + rnd(i, 31 + salt)));
    const y = h * (y0 + (y1 - y0) * rnd(i, 32 + salt) + 0.05 * wave(p * 2 + rnd(i, 33 + salt)));
    firefly(c, x, y, u, 0.3 + 0.7 * (0.5 + 0.5 * wave(p * 3 + rnd(i, 34 + salt))));
  }
}

/** Glints on moonlit water: short silver strokes that come and go. */
function glints(c: Ctx, w: number, h: number, p: number, u: number, n: number, cx: number, y0: number, y1: number) {
  for (let i = 0; i < n; i++) {
    const tw = 0.5 + 0.5 * wave(p * 2 + rnd(i, 40));
    const x = w * (cx + (rnd(i, 41) - 0.5) * 0.16);
    const y = h * (y0 + (y1 - y0) * rnd(i, 42));
    c.fillStyle = `rgba(${MOON},${0.5 * tw})`;
    c.fillRect(x - (10 + 18 * rnd(i, 43)) * u, y, (20 + 36 * rnd(i, 43)) * u, 2.4 * u);
  }
}

/**
 * The usual night: the moon breathing where the scene paints it (mx, my in
 * the 300 × 480 scene), slow stars, and whatever else the month adds.
 */
const night = (mx: number, my: number, ...more: Effect[]): Effect => (c, w, h, p, u) => {
  moonGlow(c, w, h, p, mx, my, 24);
  stars(c, w, h, p, u);
  more.forEach((f) => f(c, w, h, p, u));
};

const flies = (n: number, y0 = 0.4, y1 = 0.95, salt = 0): Effect => (c, w, h, p, u) => wander(c, w, h, p, u, n, y0, y1, salt);

/** Petals, leaves or snow still falling, pale in the moonlight. */
const adrift = (n: number, rgbs: string[]): Effect => (c, w, h, p, u) =>
  falling(c, w, h, p, u, n, (x, y, i, a) => petal(c, x, y, (8 + 7 * rnd(i, 3)) * u, (p * (2 + (i % 2)) + rnd(i, 4)) * TAU, rgbs[i % rgbs.length], 0.6 * a));
const snow = (n: number): Effect => (c, w, h, p, u) =>
  falling(c, w, h, p, u, n, (x, y, i, a) => dot(c, x, y, (2.5 + 3.5 * rnd(i, 3)) * u, '226,232,255', (0.4 + 0.4 * rnd(i, 4)) * a));
const falls = (when: number, x0: number, y0: number): Effect => (c, w, h, p, u) => meteor(c, w, h, p, u, when, x0, y0);

const PALE_LEAVES = ['170,128,110', '176,150,104', '160,110,112'];

/** One night effect per month, in calendar order (index 0 = Bahá), then Ayyám-i-Há. */
export const NIGHT_EFFECTS: Effect[] = [
  /* 1 Bahá — the full moon and its rays over the spring hills; small lights. */
  night(150, 198, flies(10)),
  /* 2 Jalál — the moon in its ring; small lights drift over the tulip fields. */
  night(150, 213, flies(12, 0.5)),
  /* 3 Jamál — petals still tumbling, pale in the moonlight. */
  night(214, 190, adrift(20, ['214,182,214', '214,182,214', '222,224,246'])),
  /* 4 'Aẓamat — a faint belt of cloud past the peaks; now and then a star falls. */
  night(242, 188, (c, w, h, p, u) => drifting(c, w, h, p, u, 6, 0.25, 0.7, 2.6, 0.09, SILVER), falls(0.55, 0.15, 0.04)),
  /* 5 Núr — the moon behind the cloud; small lights rising through its beams. */
  night(196, 180, (c, w, h, p, u) =>
    rising(c, w, h, p, u, 20, (x, y, i, a) => firefly(c, x, y, u * (0.75 + 0.6 * rnd(i)), 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 4 + rnd(i, 6))), a))),
  /* 6 Raḥmat — rain under the one cloud, silver under the moon. */
  night(244, 192, shower(44, 146, 198, 262, SILVER, 0.3)),
  /* 7 Kalimát — the moon's path glinting on the lake. */
  night(150, 188, (c, w, h, p, u) => glints(c, w, h, p, u, 10, 0.5, 0.6, 0.95), flies(8, 0.5)),
  /* 8 Kamál — small lights among the fruit trees, under the full moon behind the round tree. */
  night(150, 211, flies(12, 0.45)),
  /* 9 Asmá' — many-coloured stars twinkling; one falls. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 202, 24);
    twinkles(c, w, h, p, u, 24, (i) => (i % 2 ? PASTELS[i % PASTELS.length] : STAR), 0.6);
    shootingStar(c, w, h, p, u, 0.1, 0.1, 0.06);
    shootingStar(c, w, h, p, u, 0.62, 0.4, 0.02);
  },
  /* 10 'Izzat — small lights circle the old oak; a few leaves let go. */
  night(242, 198, (c, w, h, p, u) => {
    for (let i = 0; i < 5; i++) {
      const ang = TAU * (i / 5 + p);
      firefly(c, w / 2 + Math.cos(ang) * w * 0.3, h * 0.4 + Math.sin(ang) * h * 0.14, u, 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 5 + i / 5)));
    }
  }, adrift(9, PALE_LEAVES)),
  /* 11 Mashíyyat — the night breeze sweeps through, faint, carrying seeds. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 248, 198, 24);
    stars(c, w, h, p, u, 8, 0.4);
    c.lineCap = 'round';
    for (let i = 0; i < 7; i++) {
      const t = fr(p * 2 + rnd(i));
      const x0 = -320 * u + t * (w + 640 * u);
      const y0 = h * (0.12 + 0.76 * rnd(i, 2));
      c.strokeStyle = `rgba(${SILVER},${0.32 * edge(t, 0.25)})`;
      c.lineWidth = (1.6 + 1.6 * rnd(i, 3)) * u;
      c.beginPath();
      for (let k = 0; k <= 12; k++) {
        const x = x0 + (k / 12) * 280 * u;
        const y = y0 + Math.sin(k / 2 + rnd(i, 4) * 6) * 12 * u;
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 10; i++) {
      const o = rnd(i, 5);
      const t = fr(p + o);
      dot(c, -20 * u + t * (w + 40 * u), h * rnd(i, 6) + wave(p * 2 + o) * 26 * u - t * 40 * u, 3 * u, SILVER, 0.6 * edge(t));
    }
  },
  /* 12 'Ilm — leaves drifting to the moonlit water. */
  night(150, 192, adrift(12, PALE_LEAVES), (c, w, h, p, u) => glints(c, w, h, p, u, 8, 0.5, 0.62, 0.9)),
  /* 13 Qudrat — dark swells rolling in under the moon, its path glinting. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 192, 24);
    stars(c, w, h, p, u, 7, 0.3);
    for (let j = 0; j < 3; j++) {
      const base = h * (0.66 + 0.1 * j);
      c.fillStyle = `rgba(${SILVER},${0.08 + 0.04 * j})`;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += w / 60) {
        const k = x / w;
        c.lineTo(x, base + Math.sin(TAU * (k * (2 + j) - p * (j + 1)) + j) * (26 - 5 * j) * u + Math.sin(TAU * (k * 5 + p * 2)) * 5 * u);
      }
      c.lineTo(w, h);
      c.fill();
    }
    glints(c, w, h, p, u, 10, 0.5, 0.6, 0.95);
    for (let i = 0; i < 12; i++) {
      const t = fr(p * 2 + rnd(i));
      dot(c, rnd(i, 2) * w + t * 34 * u, h * 0.68 - Math.sin(Math.PI * t) * h * 0.2 * (0.4 + rnd(i, 3)), (3 + 3 * rnd(i, 4)) * u, SILVER, 0.55 * (1 - t));
    }
  },
  /* 14 Qawl — the call across the valley floats up, note by note, in moonlit colours. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 190, 24);
    stars(c, w, h, p, u, 7, 0.35);
    rising(c, w, h, p, u, 11, (x, y, i, a) => {
      const s = (9 + 6 * rnd(i)) * u;
      const rgb = PASTELS[i % PASTELS.length];
      c.save();
      c.translate(x, y);
      c.rotate(wave(p * 2 + rnd(i, 3)) * 0.25);
      c.fillStyle = `rgba(${rgb},${0.55 * a})`;
      c.strokeStyle = `rgba(${rgb},${0.55 * a})`;
      c.lineWidth = s * 0.22;
      c.lineCap = 'round';
      c.beginPath();
      c.ellipse(0, 0, s, s * 0.72, -0.4, 0, TAU);
      c.fill();
      c.beginPath();
      c.moveTo(s * 0.85, -s * 0.2);
      c.lineTo(s * 0.85, -s * 3);
      c.quadraticCurveTo(s * 2.2, -s * 2.6, s * 1.9, -s * 1.5);
      c.stroke();
      c.restore();
    });
  },
  /* 15 Masá'il — quiet snow over the lake; a few small lights keep watch. */
  night(150, 194, snow(20), flies(6, 0.5)),
  /* 16 Sharaf — the moon behind the tallest tree; snow and bright stars. */
  night(150, 197, snow(14), (c, w, h, p, u) => twinkles(c, w, h, p, u, 14, () => STAR, 0.5)),
  /* 17 Sulṭán — snow off the great peak under the moon; a star falls. */
  night(150, 191, snow(16), falls(0.3, 0.2, 0.04)),
  /* 18 Mulk — small lights over the sleeping fields. */
  night(230, 186, flies(12, 0.5, 0.95, 7)),
  /* 19 'Alá' — the moonlit sea of cloud drifts; a star falls. */
  night(150, 196, (c, w, h, p, u) => drifting(c, w, h, p, u, 7, 0.6, 0.98, 3.6, 0.13, SILVER), falls(0.3, 0.2, 0.04)),
  /* Ayyám-i-Há — the rising lights glow on; small warm lights join them over the hills. */
  night(234, 196, flies(12, 0.45, 0.95, 11)),
];
