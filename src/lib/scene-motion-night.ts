/**
 * Scene motion by night — the moving layer over each month's NIGHT scene
 * (Daily in dark mode, and shares made in dark mode).
 *
 * Every day effect in lib/scene-motion.ts has a night counterpart here, at
 * the same calm pace: the moon glows softly where the sun stood, stars
 * twinkle slowly, drifting clouds become a slow drift of stars or a rare
 * shooting star, birds give way to fireflies, and snow, rain and petals
 * keep falling in moonlit colours. Same rules as by day: a pure function
 * of the loop phase p, seamless at p = 0 / 1, no figures, symbols or text.
 */
import { GOLD, PASTELS, TAU, dot, drifting, edge, falling, fr, glow, petal, rays, rising, rnd, shootingStar, twinkles, wave, type Ctx, type Effect } from './scene-motion-kit';

const MOON = '226,228,255';
const STAR = '250,248,234';
const FIRE = '255,232,150';
const FIRE_CORE = '255,250,220';
const SILVER = '200,210,240';

/**
 * Where a point of the 300 × 480 scene lands on the canvas: the scene fills
 * it as the hero's picture does (centred, sliced to cover).
 */
function at(w: number, h: number, sx: number, sy: number): [number, number, number] {
  const k = Math.max(w / 300, h / 480);
  return [(w - 300 * k) / 2 + sx * k, (h - 480 * k) / 2 + sy * k, k];
}

/** The moon's soft glow, breathing slowly; (sx, sy, sr) are its place and size in the scene. */
function moonGlow(c: Ctx, w: number, h: number, p: number, sx: number, sy: number, sr: number) {
  const [x, y, k] = at(w, h, sx, sy);
  glow(c, x, y, sr * k * 3.4, MOON, 0.16 + 0.07 * wave(p * 3));
}

/** A few faint stars twinkling slowly over the top of the sky. */
const stars = (c: Ctx, w: number, h: number, p: number, u: number, n = 9, top = 0.45) =>
  twinkles(c, w, h, p * 0.5, u * 0.55, n, () => STAR, top);

/** A rare, quiet falling star: one short crossing a loop. */
const meteor = (c: Ctx, w: number, h: number, p: number, u: number, when: number, x0: number, y0: number) =>
  shootingStar(c, w, h, p, u * 0.7, when, x0, y0, 0.07, 0.65);

/** A firefly: a warm point in its glow, pulsing. */
function firefly(c: Ctx, x: number, y: number, u: number, pulse: number, a = 1) {
  glow(c, x, y, 16 * u, FIRE, 0.8 * a * pulse);
  dot(c, x, y, 2.2 * u, FIRE_CORE, a * pulse);
}

/** Fireflies wandering about where they are, over a band of the scene. */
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

/** One night effect per month, in calendar order (index 0 = Bahá), then Ayyám-i-Há. */
export const NIGHT_EFFECTS: Effect[] = [
  /* 1 Bahá — the full moon rising: its faint rays turn; silver motes lift. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 286, 60);
    const [x, y] = at(w, h, 150, 286);
    rays(c, x, y, w * 0.6, 14, (p * TAU) / 14 - Math.PI / 2, MOON, 0.1 + 0.03 * wave(p));
    stars(c, w, h, p, u);
    rising(c, w, h, p, u, 12, (mx, my, i, a) => glow(c, mx, my, (8 + 8 * rnd(i)) * u, MOON, 0.55 * a));
  },
  /* 2 Jalál — a high moon; fireflies drift over the wheat instead of chaff. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 132, 38);
    stars(c, w, h, p, u, 8, 0.35);
    for (let i = 0; i < 9; i++) {
      const o = rnd(i);
      const t = fr(p + o);
      firefly(c, -20 * u + t * (w + 40 * u), h * (0.55 + 0.4 * rnd(i, 2)) + wave(p * 2 + o) * 14 * u, u, 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 4 + o)), edge(t));
    }
  },
  /* 3 Jamál — petals still tumbling, pale in the moonlight. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 232, 112, 17);
    falling(c, w, h, p, u, 22, (x, y, i, a) =>
      petal(c, x, y, (9 + 8 * rnd(i, 3)) * u, (p * (2 + (i % 2)) + rnd(i, 4)) * TAU, i % 3 ? '214,182,214' : '222,224,246', 0.6 * a),
    );
  },
  /* 4 'Aẓamat — the cloud belt drifts on, faint; now and then a star falls. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 70, 84, 18);
    drifting(c, w, h, p, u, 6, 0.25, 0.7, 2.6, 0.09, SILVER);
    stars(c, w, h, p, u, 8, 0.3);
    meteor(c, w, h, p, u, 0.55, 0.15, 0.04);
  },
  /* 5 Núr — fireflies rising into the night (already a night scene). */
  (c, w, h, p, u) =>
    rising(c, w, h, p, u, 22, (x, y, i, a) => firefly(c, x, y, u * (0.75 + 0.6 * rnd(i)), 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 4 + rnd(i, 6))), a)),
  /* 6 Raḥmat — the rain keeps falling, silver, ringing the puddles. */
  (c, w, h, p, u) => {
    c.lineCap = 'round';
    c.lineWidth = 2.2 * u;
    for (let i = 0; i < 40; i++) {
      const t = fr(p * (2 + (i % 2)) + rnd(i));
      const x = rnd(i, 2) * w * 1.1 - t * 36 * u;
      const y = -40 * u + t * (h + 80 * u);
      c.strokeStyle = `rgba(${SILVER},${0.18 + 0.25 * rnd(i, 3)})`;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 7 * u, y + 30 * u);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const t = fr(p * 2 + rnd(i, 4));
      c.strokeStyle = `rgba(${SILVER},${0.45 * (1 - t)})`;
      c.beginPath();
      c.ellipse(rnd(i, 5) * w, h * (0.82 + 0.14 * rnd(i, 6)), t * 46 * u, t * 13 * u, 0, 0, TAU);
      c.stroke();
    }
  },
  /* 7 Kalimát — ripples spreading silver under the moon. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 222, 90, 24);
    stars(c, w, h, p, u, 7, 0.35);
    for (let i = 0; i < 4; i++) {
      const x = w * (0.16 + 0.68 * rnd(i, 2));
      const y = h * (0.5 + 0.38 * rnd(i, 3));
      for (let k = 0; k < 3; k++) {
        const t = fr(p * 2 + rnd(i) + k / 3);
        c.strokeStyle = `rgba(${MOON},${0.5 * (1 - t)})`;
        c.lineWidth = (3.4 - 2 * t) * u;
        c.beginPath();
        c.ellipse(x, y, t * 230 * u, t * 70 * u, 0, 0, TAU);
        c.stroke();
      }
      const fall = fr(p * 2 + rnd(i));
      if (fall > 0.8) dot(c, x, y - (1 - fall) * 5 * h * 0.5, 4.4 * u, MOON, 0.7);
    }
  },
  /* 8 Kamál — the two rings of light keep turning, softly. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 56, 80, 20);
    const ring = (n: number, shift: number, rx: number, ry: number, rgb: string, dir: number) => {
      for (let i = 0; i < n; i++) {
        const ang = dir * TAU * (i / n + (p * shift) / n);
        const tw = 0.6 + 0.4 * wave(p * 2 + (i % shift) / shift);
        glow(c, w / 2 + Math.cos(ang) * rx, h * 0.5 + Math.sin(ang) * ry, (14 + 9 * tw) * u, rgb, 0.65 * tw);
      }
    };
    ring(12, 3, w * 0.36, h * 0.4, GOLD, 1);
    ring(8, 2, w * 0.22, h * 0.25, MOON, -1);
  },
  /* 9 Asmá' — many-coloured stars twinkling; one falls (already a night scene). */
  (c, w, h, p, u) => {
    twinkles(c, w, h, p, u, 26, (i) => (i % 2 ? PASTELS[i % PASTELS.length] : STAR), 0.95);
    shootingStar(c, w, h, p, u, 0.1, 0.1, 0.06);
    shootingStar(c, w, h, p, u, 0.62, 0.4, 0.02);
  },
  /* 10 'Izzat — fireflies circle the old tree; a few leaves let go. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 232, 80, 22);
    for (let i = 0; i < 5; i++) {
      const ang = TAU * (i / 5 + p);
      const x = w / 2 + Math.cos(ang) * w * 0.3;
      const y = h * 0.34 + Math.sin(ang) * h * 0.14;
      firefly(c, x, y, u, 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 5 + i / 5)));
    }
    falling(c, w, h, p, u, 9, (x, y, i, a) => petal(c, x, y, (8 + 6 * rnd(i, 3)) * u, (p * 2 + rnd(i, 4)) * TAU, i % 2 ? '104,140,138' : '128,160,150', 0.65 * a));
  },
  /* 11 Mashíyyat — the night breeze sweeps through, faint, carrying seeds. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 244, 96, 15);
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
  /* 12 'Ilm — faint moonbeams sway in the deep; bubbles rise. */
  (c, w, h, p, u) => {
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + 0.2 * i) + wave(p + rnd(i)) * 30 * u;
      const half = (36 + 30 * rnd(i, 2)) * u;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(${MOON},${0.09 + 0.05 * wave(p + rnd(i, 3))})`);
      g.addColorStop(1, `rgba(${MOON},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - half, 0);
      c.lineTo(x + half, 0);
      c.lineTo(x + half * 2.4 - 90 * u, h);
      c.lineTo(x - half * 2.4 - 90 * u, h);
      c.fill();
    }
    c.lineWidth = 2 * u;
    rising(c, w, h, p, u, 20, (x, y, i, a) => {
      const r = (4 + 11 * rnd(i)) * u;
      c.strokeStyle = `rgba(${SILVER},${0.5 * a})`;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.stroke();
      dot(c, x - r * 0.35, y - r * 0.35, r * 0.2, MOON, 0.5 * a);
    });
  },
  /* 13 Qudrat — dark swells rolling in under the moon, its path glinting. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 218, 112, 30);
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
    glints(c, w, h, p, u, 10, 0.72, 0.5, 0.95);
    for (let i = 0; i < 12; i++) {
      const t = fr(p * 2 + rnd(i));
      dot(c, rnd(i, 2) * w + t * 34 * u, h * 0.68 - Math.sin(Math.PI * t) * h * 0.2 * (0.4 + rnd(i, 3)), (3 + 3 * rnd(i, 4)) * u, SILVER, 0.55 * (1 - t));
    }
  },
  /* 14 Qawl — the night bird's song floats up, note by note, in moonlit colours. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 56, 84, 20);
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
  /* 15 Masá'il — mist drifts over the path; fireflies wander (already a moonlit scene). */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 214, 98, 26);
    drifting(c, w, h, p, u, 5, 0.4, 0.9, 5, 0.06, SILVER);
    wander(c, w, h, p, u, 14, 0.15, 0.9);
  },
  /* 16 Sharaf — the lighthouse beam passes over; stars answer. */
  (c, w, h, p, u) => {
    twinkles(c, w, h, p, u, 16, () => STAR, 0.5);
    for (let k = 0; k < 2; k++) {
      const t = fr(p + k / 2);
      const x = -w * 0.4 + t * w * 1.8;
      const g = c.createLinearGradient(x - w * 0.22, 0, x + w * 0.22, 0);
      g.addColorStop(0, `rgba(255,246,200,0)`);
      g.addColorStop(0.5, `rgba(255,246,200,${0.36 * edge(t, 0.3)})`);
      g.addColorStop(1, `rgba(255,246,200,0)`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - w * 0.1, 0);
      c.lineTo(x + w * 0.1, 0);
      c.lineTo(x + w * 0.34, h);
      c.lineTo(x - w * 0.34 + w * 0.24, h);
      c.fill();
    }
  },
  /* 17 Sulṭán — a soft crown of light over a slow, moonlit sea of cloud. */
  (c, w, h, p, u) => {
    rays(c, w / 2, h * 0.3, w * 0.5, 12, (p * TAU) / 12, '244,236,206', 0.12 + 0.05 * wave(p * 2));
    stars(c, w, h, p, u, 9, 0.35);
    drifting(c, w, h, p, u, 7, 0.6, 0.98, 3.6, 0.13, SILVER);
  },
  /* 18 Mulk — seeds glint on the night wind; fireflies over the fields. */
  (c, w, h, p, u) => {
    moonGlow(c, w, h, p, 150, 252, 24);
    stars(c, w, h, p, u, 8, 0.3);
    for (let i = 0; i < 12; i++) {
      const o = rnd(i);
      const t = fr(p + o);
      const x = -20 * u + t * (w + 40 * u);
      const y = h * (0.25 + 0.75 * rnd(i, 2)) - t * 70 * u + wave(p * 2 + o) * 18 * u;
      const a = 0.55 * edge(t);
      c.strokeStyle = `rgba(${SILVER},${a})`;
      c.lineWidth = 1.3 * u;
      for (let k = -2; k <= 2; k++) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + k * 3.4 * u, y - 11 * u + Math.abs(k) * 1.6 * u);
        c.stroke();
      }
      dot(c, x, y + 2 * u, 2 * u, SILVER, a);
    }
    wander(c, w, h, p, u, 8, 0.55, 0.95, 7);
  },
  /* 19 'Alá' — quiet snow over the peaks, bluish in the moonlight; a star falls. */
  (c, w, h, p, u) => {
    falling(c, w, h, p, u, 40, (x, y, i, a) => dot(c, x, y, (2.5 + 4 * rnd(i, 3)) * u, '226,232,255', (0.4 + 0.4 * rnd(i, 4)) * a));
    meteor(c, w, h, p, u, 0.3, 0.2, 0.04);
  },
  /* Ayyám-i-Há — the garland lanterns glow on; fireflies join them over the garden. */
  (c, w, h, p, u) => {
    stars(c, w, h, p, u, 9, 0.35);
    wander(c, w, h, p, u, 12, 0.45, 0.95, 11);
  },
];

