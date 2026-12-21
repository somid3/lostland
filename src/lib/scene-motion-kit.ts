/**
 * Scene motion kit — the small drawing pieces the month scenes' moving
 * layers are made of (lib/scene-motion.ts by day, lib/scene-motion-night.ts
 * by night): particles, glows, rays, clouds, rain. Each draws at one loop
 * phase, so every effect stays a pure function of p in [0, 1).
 */

export type Ctx = CanvasRenderingContext2D;
/** Draw into the rectangle (0,0)–(w,h); u is the size unit (w / 1080). */
export type Effect = (c: Ctx, w: number, h: number, p: number, u: number) => void;

export const TAU = Math.PI * 2;
export const fr = (x: number) => x - Math.floor(x);
/** Deterministic "random" in [0,1) for particle i (salt picks the stream). */
export const rnd = (i: number, salt = 0) => fr(Math.sin(i * 127.1 + salt * 311.7 + 1.3) * 43758.5453);
/** Fade in and out at the two ends of a particle's life t in [0,1). */
export const edge = (t: number, k = 0.15) => Math.max(0, Math.min(1, t / k, (1 - t) / k));
export const wave = (x: number) => Math.sin(x * TAU);

/**
 * Where a point of the 300 × 480 scene lands on the canvas, and the scale there:
 * the scene fills the canvas as the hero's picture does (centred, sliced to cover).
 */
export function scenePoint(w: number, h: number, sx: number, sy: number): [number, number, number] {
  const k = Math.max(w / 300, h / 480);
  return [(w - 300 * k) / 2 + sx * k, (h - 480 * k) / 2 + sy * k, k];
}

export const WHITE = '255,255,255';
export const GOLD = '255,224,138';
export const PASTELS = ['243,159,189', '154,134,220', '95,192,180', '231,182,74', '143,193,240', '239,143,134'];

export function dot(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

export function glow(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A fan of soft light rays around (cx, cy). */
export function rays(c: Ctx, cx: number, cy: number, len: number, n: number, rot: number, rgb: string, a: number, from = 0, to = TAU) {
  const g = c.createRadialGradient(cx, cy, 0, cx, cy, len);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  const step = TAU / n;
  for (let i = 0; i < n; i++) {
    const ang = rot + i * step;
    const mid = fr(ang / TAU) * TAU;
    if (mid < from || mid > to) continue;
    c.beginPath();
    c.moveTo(cx, cy);
    c.arc(cx, cy, len, ang - step * 0.2, ang + step * 0.2);
    c.fill();
  }
}

/** A four-point twinkle. */
export function spark(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  c.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  c.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  c.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  c.fill();
}

export function cloud(c: Ctx, x: number, y: number, s: number, a: number, rgb = WHITE) {
  c.fillStyle = `rgba(${rgb},${a})`;
  for (const [dx, dy, rx, ry] of [[0, 0, 34, 13], [-16, -9, 16, 12], [8, -13, 20, 15], [26, -5, 14, 10]]) {
    c.beginPath();
    c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU);
    c.fill();
  }
}

/** A petal / leaf: a turning ellipse. */
export function petal(c: Ctx, x: number, y: number, s: number, rot: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.ellipse(x, y, s, s * 0.5 * (0.35 + 0.65 * Math.abs(Math.cos(rot * 1.7))), rot, 0, TAU);
  c.fill();
}

/** Things falling with a sway: petals, leaves, snow. */
export function falling(c: Ctx, w: number, h: number, p: number, u: number, n: number, each: (x: number, y: number, i: number, a: number) => void, speed = 1) {
  for (let i = 0; i < n; i++) {
    const o = rnd(i, 1);
    const t = fr(p * (speed + (i % 2)) + o);
    const x = rnd(i, 2) * w * 1.1 - w * 0.05 + wave(p * 2 + o) * 34 * u + t * 50 * u;
    each(x, -24 * u + t * (h + 48 * u), i, edge(t, 0.1));
  }
}

/** Things rising with a sway: motes, fireflies, bubbles. */
export function rising(c: Ctx, w: number, h: number, p: number, u: number, n: number, each: (x: number, y: number, i: number, a: number, t: number) => void) {
  for (let i = 0; i < n; i++) {
    const o = rnd(i, 3);
    const t = fr(p * (1 + (i % 2)) + o);
    const x = rnd(i, 4) * w + wave(p * 2 + o) * 26 * u;
    each(x, h + 20 * u - t * (h + 40 * u), i, edge(t), t);
  }
}

/** Stars that twinkle in place. */
export function twinkles(c: Ctx, w: number, h: number, p: number, u: number, n: number, rgbOf: (i: number) => string, top = 0.7) {
  for (let i = 0; i < n; i++) {
    const tw = 0.5 + 0.5 * wave(p * (1 + (i % 3)) + rnd(i, 5));
    spark(c, rnd(i, 6) * w, rnd(i, 7) * h * top, (6 + 12 * tw) * u * (0.7 + rnd(i, 8)), rgbOf(i), 0.2 + 0.75 * tw);
  }
}

/** A falling star crossing in `len` of the loop, starting at phase `at`; `a` sets its brightness. */
export function shootingStar(c: Ctx, w: number, h: number, p: number, u: number, at: number, x0: number, y0: number, len = 0.22, a = 1) {
  const t = fr(p - at) / len;
  if (t >= 1) return;
  const x = w * (x0 + 0.5 * t);
  const y = h * (y0 + 0.42 * t);
  const tail = c.createLinearGradient(x, y, x - 150 * u, y - 70 * u);
  tail.addColorStop(0, `rgba(${WHITE},${0.9 * a * edge(t, 0.2)})`);
  tail.addColorStop(1, `rgba(${WHITE},0)`);
  c.strokeStyle = tail;
  c.lineWidth = 4 * u;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - 150 * u, y - 70 * u);
  c.stroke();
  glow(c, x, y, 16 * u, WHITE, a * edge(t, 0.2));
}

/**
 * Rain under one cloud. (x0…x1, y0…y1) is the box it falls through, in the
 * 300 × 480 scene, so it stays under the cloud the scene paints.
 */
export const shower = (x0: number, x1: number, y0: number, y1: number, rgb: string, a0: number): Effect => (c, w, h, p) => {
  const [left, top, k] = scenePoint(w, h, x0, y0);
  const [right, bottom] = scenePoint(w, h, x1, y1);
  c.lineCap = 'round';
  c.lineWidth = 1.3 * k;
  for (let i = 0; i < 22; i++) {
    const t = fr(p * (6 + (i % 3)) + rnd(i));
    const x = left + rnd(i, 2) * (right - left) - t * 5 * k;
    const y = top + t * (bottom - top);
    c.strokeStyle = `rgba(${rgb},${(a0 + 0.3 * rnd(i, 3)) * edge(t, 0.2)})`;
    c.beginPath();
    c.moveTo(x, y);
    c.lineTo(x - 2.2 * k, y + 8.5 * k);
    c.stroke();
  }
};

/** Clouds or mist sliding across. */
export function drifting(c: Ctx, w: number, h: number, p: number, u: number, n: number, y0: number, y1: number, size: number, a: number, rgb = WHITE) {
  for (let i = 0; i < n; i++) {
    const t = fr(p + rnd(i, 9));
    const s = size * u * (0.8 + rnd(i, 10) * 0.9);
    cloud(c, -60 * s + t * (w + 120 * s), h * (y0 + (y1 - y0) * rnd(i, 11)), s, a * edge(t, 0.12), rgb);
  }
}

export function heart(c: Ctx, x: number, y: number, s: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.moveTo(x, y + s * 0.6);
  c.bezierCurveTo(x - s * 0.9, y - s * 0.1, x - s * 0.6, y - s * 0.8, x, y - s * 0.3);
  c.bezierCurveTo(x + s * 0.6, y - s * 0.8, x + s * 0.9, y - s * 0.1, x, y + s * 0.6);
  c.fill();
}
