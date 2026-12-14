/**
 * Scene motion — a moving layer for each Bahá'í month's scene.
 *
 * The month scenes are animated SVGs, but an SVG drawn onto a canvas is a
 * still picture, so a shared VIDEO showed almost no movement. This module
 * draws a second, livelier layer on a canvas — one effect per month,
 * matched to its scene (petals for Jamál, rain for Raḥmat, fireflies for
 * Núr …) — and the SAME code runs over the hero on Daily and inside the
 * share card, so what people see is what they send.
 *
 * Every effect is a pure function of a phase p in [0, 1) and loops
 * seamlessly (p = 0 and p = 1 draw the same frame), so the recorded video
 * repeats without a jump. Abstract light, weather and nature only — no
 * figures, symbols or text, like the scenes themselves.
 *
 * Each month also has a night layer (lib/scene-motion-night.ts) for the
 * night scene shown in dark mode: a night scene path (…/night/feast-*.svg)
 * picks it, and the hero cross-fades between the two when the mode flips.
 * The drawing pieces live in lib/scene-motion-kit.ts.
 */
import { NIGHT_EFFECTS } from './scene-motion-night';
import { isNightArt, nightArt } from './scene-mode';
import { GOLD, PASTELS, TAU, WHITE, bird, dot, drifting, edge, falling, fr, glow, heart, petal, rays, rising, rnd, shootingStar, twinkles, wave, type Ctx, type Effect } from './scene-motion-kit';


/** The gentle default (game decks, unknown art): twinkles and rising hearts. */
const fallback: Effect = (c, w, h, p, u) => {
  twinkles(c, w, h, p, u, 10, () => WHITE, 0.8);
  rising(c, w, h, p, u, 6, (x, y, i, a) => heart(c, x, y, (10 + 8 * rnd(i)) * u, PASTELS[0], 0.6 * a));
};

/** One effect per month, in calendar order (index 0 = Bahá), then Ayyám-i-Há. */
const EFFECTS: Effect[] = [
  /* 1 Bahá — Splendour: the sunrise turns its rays; golden motes lift. */
  (c, w, h, p, u) => {
    rays(c, w / 2, h * 0.92, w * 0.75, 14, (p * TAU) / 14 - Math.PI / 2, GOLD, 0.34 + 0.08 * wave(p));
    rising(c, w, h, p, u, 16, (x, y, i, a) => glow(c, x, y, (10 + 12 * rnd(i)) * u, GOLD, 0.9 * a));
  },
  /* 2 Jalál — Glory: long rays from on high; chaff drifts off the wheat. */
  (c, w, h, p, u) => {
    rays(c, w / 2, -h * 0.12, h * 1.5, 18, (p * TAU) / 18, '255,240,190', 0.38, 0, Math.PI);
    for (let i = 0; i < 18; i++) {
      const o = rnd(i);
      const t = fr(p + o);
      dot(c, -20 * u + t * (w + 40 * u), h * (0.5 + 0.45 * rnd(i, 2)) + wave(p * 2 + o) * 12 * u, (2.5 + 3 * rnd(i, 3)) * u, GOLD, 0.85 * edge(t));
    }
  },
  /* 3 Jamál — Beauty: blossom petals tumbling down. */
  (c, w, h, p, u) =>
    falling(c, w, h, p, u, 26, (x, y, i, a) =>
      petal(c, x, y, (9 + 8 * rnd(i, 3)) * u, (p * (2 + (i % 2)) + rnd(i, 4)) * TAU, i % 3 ? '255,203,220' : WHITE, 0.9 * a),
    ),
  /* 4 'Aẓamat — Grandeur: a belt of cloud slides by; a bird soars. */
  (c, w, h, p, u) => {
    drifting(c, w, h, p, u, 6, 0.25, 0.7, 2.6, 0.6);
    bird(c, w * (0.5 + 0.34 * wave(p)), h * (0.28 + 0.1 * wave(p * 2 + 0.2)), 26 * u, wave(p * 6), '214,96,110', 0.8);
  },
  /* 5 Núr — Light: fireflies rising into the night. */
  (c, w, h, p, u) =>
    rising(c, w, h, p, u, 22, (x, y, i, a) => {
      const pulse = 0.35 + 0.65 * (0.5 + 0.5 * wave(p * 4 + rnd(i, 6)));
      glow(c, x, y, (12 + 14 * rnd(i)) * u, '255,232,150', a * pulse);
      dot(c, x, y, 2.4 * u, '255,250,220', a * pulse);
    }),
  /* 6 Raḥmat — Mercy: a gentle rain, and its rings on the ground. */
  (c, w, h, p, u) => {
    c.lineCap = 'round';
    c.lineWidth = 2.6 * u;
    for (let i = 0; i < 46; i++) {
      const t = fr(p * (2 + (i % 2)) + rnd(i));
      const x = rnd(i, 2) * w * 1.1 - t * 36 * u;
      const y = -40 * u + t * (h + 80 * u);
      c.strokeStyle = `rgba(${WHITE},${0.3 + 0.4 * rnd(i, 3)})`;
      c.beginPath();
      c.moveTo(x, y);
      c.lineTo(x - 7 * u, y + 30 * u);
      c.stroke();
    }
    for (let i = 0; i < 7; i++) {
      const t = fr(p * 2 + rnd(i, 4));
      c.strokeStyle = `rgba(${WHITE},${0.7 * (1 - t)})`;
      c.beginPath();
      c.ellipse(rnd(i, 5) * w, h * (0.82 + 0.14 * rnd(i, 6)), t * 46 * u, t * 13 * u, 0, 0, TAU);
      c.stroke();
    }
  },
  /* 7 Kalimát — Words: ripples spreading from where each drop lands. */
  (c, w, h, p, u) => {
    for (let i = 0; i < 4; i++) {
      const x = w * (0.16 + 0.68 * rnd(i, 2));
      const y = h * (0.5 + 0.38 * rnd(i, 3));
      for (let k = 0; k < 3; k++) {
        const t = fr(p * 2 + rnd(i) + k / 3);
        c.strokeStyle = `rgba(${WHITE},${0.8 * (1 - t)})`;
        c.lineWidth = (4 - 2.5 * t) * u;
        c.beginPath();
        c.ellipse(x, y, t * 230 * u, t * 70 * u, 0, 0, TAU);
        c.stroke();
      }
      const fall = fr(p * 2 + rnd(i));
      if (fall > 0.8) dot(c, x, y - (1 - fall) * 5 * h * 0.5, 5 * u, WHITE, 0.9); // the next drop
    }
  },
  /* 8 Kamál — Perfection: two rings of light turning against each other. */
  (c, w, h, p, u) => {
    const ring = (n: number, shift: number, rx: number, ry: number, rgb: string, dir: number) => {
      for (let i = 0; i < n; i++) {
        const ang = dir * TAU * (i / n + (p * shift) / n);
        const tw = 0.6 + 0.4 * wave(p * 2 + (i % shift) / shift);
        const y = h * 0.5 + Math.sin(ang) * ry;
        glow(c, w / 2 + Math.cos(ang) * rx, y, (16 + 10 * tw) * u, rgb, 0.95 * tw);
      }
    };
    ring(12, 3, w * 0.36, h * 0.4, GOLD, 1);
    ring(8, 2, w * 0.22, h * 0.25, WHITE, -1);
  },
  /* 9 Asmá' — Names: many-coloured stars twinkling; one falls. */
  (c, w, h, p, u) => {
    twinkles(c, w, h, p, u, 30, (i) => (i % 2 ? PASTELS[i % PASTELS.length] : WHITE), 0.95);
    shootingStar(c, w, h, p, u, 0.1, 0.1, 0.06);
    shootingStar(c, w, h, p, u, 0.62, 0.4, 0.02);
  },
  /* 10 'Izzat — Might: birds wheel round the old tree; leaves let go. */
  (c, w, h, p, u) => {
    for (let i = 0; i < 4; i++) {
      const ang = TAU * (i / 4 + p / 2);
      bird(c, w / 2 + Math.cos(ang) * w * 0.34, h * 0.3 + Math.sin(ang) * h * 0.16, (16 + 8 * (0.5 + 0.5 * Math.sin(ang))) * u, wave(p * 8 + i / 4), '110,150,220', 0.75);
    }
    falling(c, w, h, p, u, 12, (x, y, i, a) => petal(c, x, y, (8 + 6 * rnd(i, 3)) * u, (p * 2 + rnd(i, 4)) * TAU, i % 2 ? '111,189,127' : '163,214,157', 0.85 * a));
  },
  /* 11 Mashíyyat — Will: the breeze sweeps through, carrying seeds. */
  (c, w, h, p, u) => {
    c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const t = fr(p * 2 + rnd(i));
      const x0 = -320 * u + t * (w + 640 * u);
      const y0 = h * (0.12 + 0.76 * rnd(i, 2));
      c.strokeStyle = `rgba(${WHITE},${0.75 * edge(t, 0.25)})`;
      c.lineWidth = (2 + 2 * rnd(i, 3)) * u;
      c.beginPath();
      for (let k = 0; k <= 12; k++) {
        const x = x0 + (k / 12) * 280 * u;
        const y = y0 + Math.sin(k / 2 + rnd(i, 4) * 6) * 12 * u;
        if (k) c.lineTo(x, y);
        else c.moveTo(x, y);
      }
      c.stroke();
    }
    for (let i = 0; i < 12; i++) {
      const o = rnd(i, 5);
      const t = fr(p + o);
      dot(c, -20 * u + t * (w + 40 * u), h * rnd(i, 6) + wave(p * 2 + o) * 26 * u - t * 40 * u, 3.4 * u, WHITE, 0.9 * edge(t));
    }
  },
  /* 12 'Ilm — Knowledge: shafts of light sway in the deep; bubbles rise. */
  (c, w, h, p, u) => {
    for (let i = 0; i < 5; i++) {
      const x = w * (0.1 + 0.2 * i) + wave(p + rnd(i)) * 30 * u;
      const half = (36 + 30 * rnd(i, 2)) * u;
      const g = c.createLinearGradient(0, 0, 0, h);
      g.addColorStop(0, `rgba(${WHITE},${0.2 + 0.12 * wave(p + rnd(i, 3))})`);
      g.addColorStop(1, `rgba(${WHITE},0)`);
      c.fillStyle = g;
      c.beginPath();
      c.moveTo(x - half, 0);
      c.lineTo(x + half, 0);
      c.lineTo(x + half * 2.4 - 90 * u, h);
      c.lineTo(x - half * 2.4 - 90 * u, h);
      c.fill();
    }
    c.lineWidth = 2 * u;
    rising(c, w, h, p, u, 24, (x, y, i, a) => {
      const r = (4 + 11 * rnd(i)) * u;
      c.strokeStyle = `rgba(${WHITE},${0.8 * a})`;
      c.beginPath();
      c.arc(x, y, r, 0, TAU);
      c.stroke();
      dot(c, x - r * 0.35, y - r * 0.35, r * 0.2, WHITE, 0.8 * a);
    });
  },
  /* 13 Qudrat — Power: swell after swell rolling in, spray leaping. */
  (c, w, h, p, u) => {
    for (let j = 0; j < 3; j++) {
      const base = h * (0.66 + 0.1 * j);
      c.fillStyle = `rgba(${WHITE},${0.2 + 0.07 * j})`;
      c.beginPath();
      c.moveTo(0, h);
      for (let x = 0; x <= w; x += w / 60) {
        const k = x / w;
        c.lineTo(x, base + Math.sin(TAU * (k * (2 + j) - p * (j + 1)) + j) * (26 - 5 * j) * u + Math.sin(TAU * (k * 5 + p * 2)) * 5 * u);
      }
      c.lineTo(w, h);
      c.fill();
    }
    for (let i = 0; i < 16; i++) {
      const t = fr(p * 2 + rnd(i));
      dot(c, rnd(i, 2) * w + t * 34 * u, h * 0.68 - Math.sin(Math.PI * t) * h * 0.2 * (0.4 + rnd(i, 3)), (3 + 3 * rnd(i, 4)) * u, WHITE, 0.9 * (1 - t));
    }
    bird(c, w * (0.5 + 0.36 * wave(p)), h * (0.2 + 0.07 * wave(p * 2)), 20 * u, wave(p * 6), WHITE, 0.9);
  },
  /* 14 Qawl — Speech: the birds' song floats up, note by note. */
  (c, w, h, p, u) =>
    rising(c, w, h, p, u, 14, (x, y, i, a) => {
      const s = (9 + 6 * rnd(i)) * u;
      const rgb = PASTELS[i % PASTELS.length];
      const lean = wave(p * 2 + rnd(i, 3)) * 0.25;
      c.save();
      c.translate(x, y);
      c.rotate(lean);
      c.fillStyle = `rgba(${rgb},${0.95 * a})`;
      c.strokeStyle = `rgba(${rgb},${0.95 * a})`;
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
    }),
  /* 15 Masá'il — Questions: mist drifts over the path; fireflies wander. */
  (c, w, h, p, u) => {
    drifting(c, w, h, p, u, 5, 0.4, 0.9, 5, 0.14);
    for (let i = 0; i < 14; i++) {
      const x = w * (rnd(i) + 0.09 * wave(p + rnd(i, 2)));
      const y = h * (0.15 + 0.75 * rnd(i, 3) + 0.1 * wave(p * 2 + rnd(i, 4)));
      const pulse = 0.3 + 0.7 * (0.5 + 0.5 * wave(p * 3 + rnd(i, 5)));
      glow(c, x, y, 20 * u, '255,236,160', pulse);
      dot(c, x, y, 2.6 * u, '255,250,220', pulse);
    }
  },
  /* 16 Sharaf — Honour: the lighthouse beam passes over; stars answer. */
  (c, w, h, p, u) => {
    twinkles(c, w, h, p, u, 16, () => WHITE, 0.5);
    for (let k = 0; k < 2; k++) {
      const t = fr(p + k / 2);
      const x = -w * 0.4 + t * w * 1.8;
      const g = c.createLinearGradient(x - w * 0.22, 0, x + w * 0.22, 0);
      g.addColorStop(0, `rgba(255,246,200,0)`);
      g.addColorStop(0.5, `rgba(255,246,200,${0.42 * edge(t, 0.3)})`);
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
  /* 17 Sulṭán — Sovereignty: a crown of light above a moving sea of cloud. */
  (c, w, h, p, u) => {
    rays(c, w / 2, h * 0.3, w * 0.55, 12, (p * TAU) / 12, '255,244,214', 0.3 + 0.12 * wave(p * 2));
    drifting(c, w, h, p, u, 8, 0.6, 0.98, 3.6, 0.7);
  },
  /* 18 Mulk — Dominion: seeds on the wind and a flock crossing the land. */
  (c, w, h, p, u) => {
    for (let i = 0; i < 16; i++) {
      const o = rnd(i);
      const t = fr(p + o);
      const x = -20 * u + t * (w + 40 * u);
      const y = h * (0.25 + 0.75 * rnd(i, 2)) - t * 70 * u + wave(p * 2 + o) * 18 * u;
      const a = 0.9 * edge(t);
      c.strokeStyle = `rgba(${WHITE},${a})`;
      c.lineWidth = 1.4 * u;
      for (let k = -2; k <= 2; k++) {
        c.beginPath();
        c.moveTo(x, y);
        c.lineTo(x + k * 3.4 * u, y - 11 * u + Math.abs(k) * 1.6 * u);
        c.stroke();
      }
      dot(c, x, y + 2 * u, 2 * u, WHITE, a);
    }
    for (let i = 0; i < 5; i++) {
      const side = i === 0 ? 0 : (i % 2 ? 1 : -1) * Math.ceil(i / 2);
      const x = -160 * u + p * (w + 320 * u) - Math.abs(side) * 34 * u;
      bird(c, x, h * (0.22 - 0.04 * wave(p)) + side * 20 * u, 15 * u, wave(p * 7 + i * 0.13), '226,128,70', 0.75 * edge(p, 0.08));
    }
  },
  /* 19 'Alá' — Loftiness: quiet snow over the peaks; a star falls. */
  (c, w, h, p, u) => {
    falling(c, w, h, p, u, 44, (x, y, i, a) => dot(c, x, y, (2.5 + 4 * rnd(i, 3)) * u, WHITE, (0.5 + 0.45 * rnd(i, 4)) * a));
    shootingStar(c, w, h, p, u, 0.3, 0.2, 0.04);
  },
  /* Ayyám-i-Há — days of giving: bright petals drift down like gentle confetti; the garlands twinkle. */
  (c, w, h, p, u) => {
    twinkles(c, w, h, p, u, 10, (i) => PASTELS[i % PASTELS.length], 0.6);
    falling(c, w, h, p, u, 24, (x, y, i, a) => petal(c, x, y, (7 + 6 * rnd(i, 3)) * u, (p * (2 + (i % 2)) + rnd(i, 4)) * TAU, PASTELS[i % PASTELS.length], 0.85 * a));
  },
];

const MONTH_SLUGS = ['baha', 'jalal', 'jamal', 'azamat', 'nur', 'rahmat', 'kalimat', 'kamal', 'asma', 'izzat', 'mashiyyat', 'ilm', 'qudrat', 'qawl', 'masail', 'sharaf', 'sultan', 'mulk', 'ala', 'ayyamiha'];

function effectFor(art: string | null): Effect {
  const slug = art?.match(/feast-([a-z]+)\.svg/)?.[1];
  const i = slug ? MONTH_SLUGS.indexOf(slug) : -1;
  return (isNightArt(art) ? NIGHT_EFFECTS[i] : EFFECTS[i]) ?? fallback;
}

/** Draw the moving layer for a scene image at loop phase p (0…1). */
export function drawSceneMotion(ctx: Ctx, art: string | null, w: number, h: number, phase: number): void {
  ctx.save();
  effectFor(art)(ctx, w, h, fr(phase), w / 1080);
  ctx.restore();
}

/** How long the day and night layers take to trade places (as the hero's pictures do). */
const FADE_MS = 600;

/**
 * Play a scene's moving layer on a canvas laid over the picture. Returns
 * the stop function. Draws nothing under prefers-reduced-motion.
 *
 * With `isNight`, the day and night layers of a month scene cross-fade
 * whenever its answer changes (the visitor switched light / dark mode).
 */
export function playSceneMotion(canvas: HTMLCanvasElement, art: string | null, periodMs = 36000, isNight?: () => boolean): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  const day = art ? art.replace('/night/', '/') : null;
  const night = day ? nightArt(day) : null;
  let mix = isNight ? (isNight() ? 1 : 0) : isNightArt(art) ? 1 : 0; // 0 = day layer, 1 = night layer
  let last = 0;
  let raf = 0;
  const frame = (now: number) => {
    if (isNight) {
      const target = isNight() ? 1 : 0;
      const step = last ? (now - last) / FADE_MS : 1;
      mix = target > mix ? Math.min(target, mix + step) : Math.max(target, mix - step);
    }
    last = now;
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (w && h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      const phase = now / periodMs;
      if (mix < 1) {
        ctx.globalAlpha = 1 - mix;
        drawSceneMotion(ctx, day, w, h, phase);
      }
      if (mix > 0) {
        ctx.globalAlpha = mix;
        drawSceneMotion(ctx, night, w, h, phase);
      }
      ctx.globalAlpha = 1;
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
