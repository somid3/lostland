/**
 * Scene motion — a moving layer for each Bahá'í month's scene.
 *
 * The month scenes are animated SVGs, but an SVG drawn onto a canvas is a
 * still picture, so a shared VIDEO showed almost no movement. This module
 * draws a second, livelier layer on a canvas — one effect per month,
 * matched to its scene (petals for Jamál, rain for Raḥmat, snow for
 * Masá'il …) — and the SAME code runs over the hero on Daily and inside the
 * share card, so what people see is what they send.
 *
 * Every effect is a pure function of a phase p in [0, 1) and loops
 * seamlessly (p = 0 and p = 1 draw the same frame), so the recorded video
 * repeats without a jump. Light, weather and things the air carries only — no
 * animals, figures, symbols or text, like the scenes themselves.
 *
 * Each month also has a night layer (lib/scene-motion-night.ts) for the
 * night scene shown in dark mode: a night scene path (…/night/feast-*.svg)
 * picks it, and the hero cross-fades between the two when the mode flips.
 * The drawing pieces live in lib/scene-motion-kit.ts.
 */
import { NIGHT_EFFECTS } from './scene-motion-night';
import { isNightArt, nightArt } from './scene-mode';
import { GOLD, PASTELS, TAU, WHITE, dot, drifting, edge, falling, fr, glow, heart, petal, rising, rnd, shower, twinkles, wave, type Ctx, type Effect } from './scene-motion-kit';


/** The gentle default (unknown art): twinkles and rising hearts. */
const fallback: Effect = (c, w, h, p, u) => {
  twinkles(c, w, h, p, u, 10, () => WHITE, 0.8);
  rising(c, w, h, p, u, 6, (x, y, i, a) => heart(c, x, y, (10 + 8 * rnd(i)) * u, PASTELS[0], 0.6 * a));
};

/** Golden motes lifting through the light. */
const motes = (n: number, rgb = GOLD): Effect => (c, w, h, p, u) =>
  rising(c, w, h, p, u, n, (x, y, i, a) => glow(c, x, y, (8 + 10 * rnd(i)) * u, rgb, 0.8 * a));

/** Petals or leaves let go, turning as they fall. */
const adrift = (n: number, rgbs: string[], a0 = 0.85): Effect => (c, w, h, p, u) =>
  falling(c, w, h, p, u, n, (x, y, i, a) => petal(c, x, y, (8 + 7 * rnd(i, 3)) * u, (p * (2 + (i % 2)) + rnd(i, 4)) * TAU, rgbs[i % rgbs.length], a0 * a));

/** Quiet snow. */
const snow = (n: number): Effect => (c, w, h, p, u) =>
  falling(c, w, h, p, u, n, (x, y, i, a) => dot(c, x, y, (2.5 + 3.5 * rnd(i, 3)) * u, WHITE, (0.5 + 0.45 * rnd(i, 4)) * a));

const both = (...fx: Effect[]): Effect => (c, w, h, p, u) => fx.forEach((f) => f(c, w, h, p, u));

const LEAVES = ['242,154,74', '233,185,73', '224,96,79'];

/**
 * One effect per month, in calendar order (index 0 = Bahá), then Ayyám-i-Há.
 * The scenes already move by themselves (light, water, leaves), so this
 * layer stays light: it is what gives a shared video its life.
 */
const EFFECTS: Effect[] = [
  /* 1 Bahá — Splendour: golden motes lift in the rays of the first spring morning. */
  motes(16),
  /* 2 Jalál — Glory: motes drift in the light of the haloed sun, over the tulip fields. */
  motes(18, '255,240,190'),
  /* 3 Jamál — Beauty: blossom petals tumbling down. */
  adrift(24, ['255,203,220', '255,203,220', WHITE], 0.9),
  /* 4 'Aẓamat — Grandeur: a belt of cloud slides past the great peaks. */
  (c, w, h, p, u) => drifting(c, w, h, p, u, 6, 0.25, 0.7, 2.6, 0.5),
  /* 5 Núr — Light: motes of light rising through the shafts of sun. */
  motes(20, '255,232,150'),
  /* 6 Raḥmat — Mercy: rain under the one cloud, where the land is green. */
  shower(44, 146, 198, 262, '111,168,224', 0.45),
  /* 7 Kalimát — Words: light dancing off the lake. */
  motes(12, WHITE),
  /* 8 Kamál — Perfection: the orchard's golden air. */
  motes(14),
  /* 9 Asmá' — Names: the first stars prick the dusk over the lavender. */
  both((c, w, h, p, u) => twinkles(c, w, h, p, u, 12, () => WHITE, 0.4), motes(10, '214,196,250')),
  /* 10 'Izzat — Might: the wind takes the great oak's leaves. */
  adrift(14, LEAVES),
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
  /* 12 'Ilm — Knowledge: leaves drifting down to the still water. */
  adrift(16, LEAVES),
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
  },
  /* 14 Qawl — Speech: the call across the valley floats up, note by note. */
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
  /* 15 Masá'il — Questions: the first quiet snow over the lake. */
  snow(22),
  /* 16 Sharaf — Honour: snow glittering in the last gold of the day. */
  both(snow(16), (c, w, h, p, u) => twinkles(c, w, h, p, u, 10, () => GOLD, 0.9)),
  /* 17 Sulṭán — Sovereignty: snow blowing lightly off the great peak. */
  snow(18),
  /* 18 Mulk — Dominion: seeds on the wind, crossing field after field. */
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
  },
  /* 19 'Alá' — Loftiness: the sea of cloud moves slowly. */
  (c, w, h, p, u) => drifting(c, w, h, p, u, 8, 0.6, 0.98, 3.6, 0.55),
  /* Ayyám-i-Há — days of giving: bright petals drift down like gentle confetti among the rising lights. */
  both((c, w, h, p, u) => twinkles(c, w, h, p, u, 10, (i) => PASTELS[i % PASTELS.length], 0.6), adrift(24, PASTELS)),
];

/**
 * Scenes that are not a month's: [by day, by night].
 * Meditation (scripts/build-meditation-scene.mjs): motes lift through the light
 * behind the dial; by night a few stars twinkle slowly and the motes are silver.
 */
const SECTION_EFFECTS: Record<string, [Effect, Effect]> = {
  meditation: [
    motes(14, '255,236,170'),
    both((c, w, h, p, u) => twinkles(c, w, h, p * 0.5, u * 0.55, 8, () => '250,248,234', 0.4), motes(10, '226,228,255')),
  ],
};

/**
 * The game decks' painted covers (scripts/game-painted.mjs), [by day, by night]:
 * each is a land with lights in it, so motes lift through that light and a few
 * sparks come and go; by night the sparks are slow stars and the motes silver.
 */
const GAME_EFFECTS: [Effect, Effect] = [
  both((c, w, h, p, u) => twinkles(c, w, h, p, u, 6, () => WHITE, 0.6), motes(12, '255,236,170')),
  both((c, w, h, p, u) => twinkles(c, w, h, p * 0.5, u * 0.6, 8, () => '250,248,234', 0.5), motes(9, '226,228,255')),
];
const GAME_ART = /\/decks\/(?:night\/)?(?!feast-)[a-z-]+\.svg$/;

const MONTH_SLUGS = ['baha', 'jalal', 'jamal', 'azamat', 'nur', 'rahmat', 'kalimat', 'kamal', 'asma', 'izzat', 'mashiyyat', 'ilm', 'qudrat', 'qawl', 'masail', 'sharaf', 'sultan', 'mulk', 'ala', 'ayyamiha'];

function effectFor(art: string | null): Effect {
  const section = SECTION_EFFECTS[art?.match(/\/scenes\/(?:night\/)?([a-z-]+)\.svg$/)?.[1] ?? ''];
  if (section) return section[isNightArt(art) ? 1 : 0];
  if (art && GAME_ART.test(art)) return GAME_EFFECTS[isNightArt(art) ? 1 : 0];
  const slug = art?.match(/feast-([a-z]+)\.svg/)?.[1];
  const i = slug ? MONTH_SLUGS.indexOf(slug) : -1;
  return (isNightArt(art) ? NIGHT_EFFECTS[i] : EFFECTS[i]) ?? fallback;
}

/** Whether a picture has a moving layer of its own (a month's scene, a game deck's cover, or a section's): other art gets the gentle default. */
export const hasSceneMotion = (art: string | null): boolean => effectFor(art) !== fallback;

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
