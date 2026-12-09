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
 */

type Ctx = CanvasRenderingContext2D;
/** Draw into the rectangle (0,0)–(w,h); u is the size unit (w / 1080). */
type Effect = (c: Ctx, w: number, h: number, p: number, u: number) => void;

const TAU = Math.PI * 2;
const fr = (x: number) => x - Math.floor(x);
/** Deterministic "random" in [0,1) for particle i (salt picks the stream). */
const rnd = (i: number, salt = 0) => fr(Math.sin(i * 127.1 + salt * 311.7 + 1.3) * 43758.5453);
/** Fade in and out at the two ends of a particle's life t in [0,1). */
const edge = (t: number, k = 0.15) => Math.max(0, Math.min(1, t / k, (1 - t) / k));
const wave = (x: number) => Math.sin(x * TAU);

const WHITE = '255,255,255';
const GOLD = '255,224,138';
const PASTELS = ['243,159,189', '154,134,220', '95,192,180', '231,182,74', '143,193,240', '239,143,134'];

function dot(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.arc(x, y, r, 0, TAU);
  c.fill();
}

function glow(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, `rgba(${rgb},${a})`);
  g.addColorStop(0.35, `rgba(${rgb},${a * 0.45})`);
  g.addColorStop(1, `rgba(${rgb},0)`);
  c.fillStyle = g;
  c.fillRect(x - r, y - r, r * 2, r * 2);
}

/** A fan of soft light rays around (cx, cy). */
function rays(c: Ctx, cx: number, cy: number, len: number, n: number, rot: number, rgb: string, a: number, from = 0, to = TAU) {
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
function spark(c: Ctx, x: number, y: number, r: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.moveTo(x, y - r);
  c.quadraticCurveTo(x + r * 0.16, y - r * 0.16, x + r, y);
  c.quadraticCurveTo(x + r * 0.16, y + r * 0.16, x, y + r);
  c.quadraticCurveTo(x - r * 0.16, y + r * 0.16, x - r, y);
  c.quadraticCurveTo(x - r * 0.16, y - r * 0.16, x, y - r);
  c.fill();
}

/** A small bird seen from afar: two wing strokes; flap in [-1, 1]. */
function bird(c: Ctx, x: number, y: number, s: number, flap: number, rgb: string, a: number) {
  c.strokeStyle = `rgba(${rgb},${a})`;
  c.lineWidth = Math.max(1, s * 0.16);
  c.lineCap = 'round';
  const tip = -s * (0.15 + 0.4 * flap);
  c.beginPath();
  c.moveTo(x - s, y + tip);
  c.quadraticCurveTo(x - s * 0.45, y - s * 0.45, x, y);
  c.quadraticCurveTo(x + s * 0.45, y - s * 0.45, x + s, y + tip);
  c.stroke();
}

function cloud(c: Ctx, x: number, y: number, s: number, a: number) {
  c.fillStyle = `rgba(${WHITE},${a})`;
  for (const [dx, dy, rx, ry] of [[0, 0, 34, 13], [-16, -9, 16, 12], [8, -13, 20, 15], [26, -5, 14, 10]]) {
    c.beginPath();
    c.ellipse(x + dx * s, y + dy * s, rx * s, ry * s, 0, 0, TAU);
    c.fill();
  }
}

/** A petal / leaf: a turning ellipse. */
function petal(c: Ctx, x: number, y: number, s: number, rot: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.ellipse(x, y, s, s * 0.5 * (0.35 + 0.65 * Math.abs(Math.cos(rot * 1.7))), rot, 0, TAU);
  c.fill();
}

/** Things falling with a sway: petals, leaves, snow. */
function falling(c: Ctx, w: number, h: number, p: number, u: number, n: number, each: (x: number, y: number, i: number, a: number) => void, speed = 1) {
  for (let i = 0; i < n; i++) {
    const o = rnd(i, 1);
    const t = fr(p * (speed + (i % 2)) + o);
    const x = rnd(i, 2) * w * 1.1 - w * 0.05 + wave(p * 2 + o) * 34 * u + t * 50 * u;
    each(x, -24 * u + t * (h + 48 * u), i, edge(t, 0.1));
  }
}

/** Things rising with a sway: motes, fireflies, bubbles. */
function rising(c: Ctx, w: number, h: number, p: number, u: number, n: number, each: (x: number, y: number, i: number, a: number, t: number) => void) {
  for (let i = 0; i < n; i++) {
    const o = rnd(i, 3);
    const t = fr(p * (1 + (i % 2)) + o);
    const x = rnd(i, 4) * w + wave(p * 2 + o) * 26 * u;
    each(x, h + 20 * u - t * (h + 40 * u), i, edge(t), t);
  }
}

/** Stars that twinkle in place. */
function twinkles(c: Ctx, w: number, h: number, p: number, u: number, n: number, rgbOf: (i: number) => string, top = 0.7) {
  for (let i = 0; i < n; i++) {
    const tw = 0.5 + 0.5 * wave(p * (1 + (i % 3)) + rnd(i, 5));
    spark(c, rnd(i, 6) * w, rnd(i, 7) * h * top, (6 + 12 * tw) * u * (0.7 + rnd(i, 8)), rgbOf(i), 0.2 + 0.75 * tw);
  }
}

function shootingStar(c: Ctx, w: number, h: number, p: number, u: number, at: number, x0: number, y0: number) {
  const t = fr(p - at) / 0.22;
  if (t >= 1) return;
  const x = w * (x0 + 0.5 * t);
  const y = h * (y0 + 0.42 * t);
  const tail = c.createLinearGradient(x, y, x - 150 * u, y - 70 * u);
  tail.addColorStop(0, `rgba(${WHITE},${0.9 * edge(t, 0.2)})`);
  tail.addColorStop(1, `rgba(${WHITE},0)`);
  c.strokeStyle = tail;
  c.lineWidth = 4 * u;
  c.lineCap = 'round';
  c.beginPath();
  c.moveTo(x, y);
  c.lineTo(x - 150 * u, y - 70 * u);
  c.stroke();
  glow(c, x, y, 16 * u, WHITE, edge(t, 0.2));
}

/** Clouds or mist sliding across. */
function drifting(c: Ctx, w: number, h: number, p: number, u: number, n: number, y0: number, y1: number, size: number, a: number) {
  for (let i = 0; i < n; i++) {
    const t = fr(p + rnd(i, 9));
    const s = size * u * (0.8 + rnd(i, 10) * 0.9);
    cloud(c, -60 * s + t * (w + 120 * s), h * (y0 + (y1 - y0) * rnd(i, 11)), s, a * edge(t, 0.12));
  }
}

function heart(c: Ctx, x: number, y: number, s: number, rgb: string, a: number) {
  c.fillStyle = `rgba(${rgb},${a})`;
  c.beginPath();
  c.moveTo(x, y + s * 0.6);
  c.bezierCurveTo(x - s * 0.9, y - s * 0.1, x - s * 0.6, y - s * 0.8, x, y - s * 0.3);
  c.bezierCurveTo(x + s * 0.6, y - s * 0.8, x + s * 0.9, y - s * 0.1, x, y + s * 0.6);
  c.fill();
}

/** The gentle default (game decks, unknown art): twinkles and rising hearts. */
const fallback: Effect = (c, w, h, p, u) => {
  twinkles(c, w, h, p, u, 10, () => WHITE, 0.8);
  rising(c, w, h, p, u, 6, (x, y, i, a) => heart(c, x, y, (10 + 8 * rnd(i)) * u, PASTELS[0], 0.6 * a));
};

/** One effect per month, in calendar order (index 0 = Bahá). */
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
    bird(c, w * (0.5 + 0.34 * wave(p)), h * (0.28 + 0.1 * wave(p * 2 + 0.2)), 26 * u, wave(p * 6), '59,70,104', 0.8);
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
      bird(c, w / 2 + Math.cos(ang) * w * 0.34, h * 0.3 + Math.sin(ang) * h * 0.16, (16 + 8 * (0.5 + 0.5 * Math.sin(ang))) * u, wave(p * 8 + i / 4), '59,70,104', 0.75);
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
    drifting(c, w, h, p, u, 5, 0.4, 0.9, 5, 0.32);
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
      bird(c, x, h * (0.22 - 0.04 * wave(p)) + side * 20 * u, 15 * u, wave(p * 7 + i * 0.13), '59,70,104', 0.75 * edge(p, 0.08));
    }
  },
  /* 19 'Alá' — Loftiness: quiet snow over the peaks; a star falls. */
  (c, w, h, p, u) => {
    falling(c, w, h, p, u, 44, (x, y, i, a) => dot(c, x, y, (2.5 + 4 * rnd(i, 3)) * u, WHITE, (0.5 + 0.45 * rnd(i, 4)) * a));
    shootingStar(c, w, h, p, u, 0.3, 0.2, 0.04);
  },
];

const MONTH_SLUGS = ['baha', 'jalal', 'jamal', 'azamat', 'nur', 'rahmat', 'kalimat', 'kamal', 'asma', 'izzat', 'mashiyyat', 'ilm', 'qudrat', 'qawl', 'masail', 'sharaf', 'sultan', 'mulk', 'ala'];

function effectFor(art: string | null): Effect {
  const slug = art?.match(/feast-([a-z]+)\.svg/)?.[1];
  return EFFECTS[slug ? MONTH_SLUGS.indexOf(slug) : -1] ?? fallback;
}

/** Draw the moving layer for a scene image at loop phase p (0…1). */
export function drawSceneMotion(ctx: Ctx, art: string | null, w: number, h: number, phase: number): void {
  ctx.save();
  effectFor(art)(ctx, w, h, fr(phase), w / 1080);
  ctx.restore();
}

/**
 * Play a scene's moving layer on a canvas laid over the picture. Returns
 * the stop function. Draws nothing under prefers-reduced-motion.
 */
export function playSceneMotion(canvas: HTMLCanvasElement, art: string | null, periodMs = 36000): () => void {
  const ctx = canvas.getContext('2d');
  if (!ctx || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return () => {};
  let raf = 0;
  const frame = (now: number) => {
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.round(canvas.clientWidth * ratio);
    const h = Math.round(canvas.clientHeight * ratio);
    if (w && h) {
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }
      ctx.clearRect(0, 0, w, h);
      drawSceneMotion(ctx, art, w, h, now / periodMs);
    }
    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
