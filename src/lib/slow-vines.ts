/**
 * The slow vines round the About page's letter: once the corner branches
 * have grown, thin stems creep out of each corner along the four edges of
 * the frame, top, bottom, left and right, towards the next corner. Over
 * five minutes they meet in the middle of each side, cross, curl in, and a
 * blossom opens where they meet, so the four corners end up joined in one
 * frame. Along the way tiny leaves unfurl, a few buds show, and now and
 * then a tendril curls off.
 *
 * Our own drawing, from the same palette and leaf shapes as the corner
 * branches (src/lib/about-branches.ts). The growth is not an even crawl:
 * each stem moves on in spurts of different lengths and speeds, with
 * pauses between.
 *
 * Units: pixels of the frame as measured on the page (the frame changes
 * with the screen, so these are made in the browser, from fixed seeds:
 * the same on every visit). Times: seconds from the start of this phase.
 */
import { seeded } from './initial-vines';

/** The whole slow phase lasts two and a half minutes, then everything rests. */
export const SLOW_TOTAL = 150;

/** The frame as measured: its size and one corner drawing's width. */
export interface SlowFrame {
  w: number;
  h: number;
  corner: number;
}

/** A moment of a stem's growth: at time `t`, `p` of it is drawn (0–1). */
export interface PacePoint {
  t: number;
  p: number;
}
export interface SlowStem {
  d: string;
  kind: 'branch' | 'tendril';
  width: number;
  pace: PacePoint[];
}
/** Anything placed on a stem: it points along `angle` (degrees). */
export interface SlowPart {
  x: number;
  y: number;
  angle: number;
  size: number;
  at: number;
}
export interface SlowLeaf extends SlowPart {
  blue: boolean;
}
export interface SlowBud extends SlowPart {
  tint: 'peach' | 'pink';
}
/** A place the hummingbird may visit once it has grown. */
export interface SlowVisit {
  x: number;
  y: number;
  at: number;
}
export interface SlowVines {
  stems: SlowStem[];
  leaves: SlowLeaf[];
  buds: SlowBud[];
  dots: SlowPart[];
  blossoms: SlowPart[];
  visits: SlowVisit[];
}

type Pt = [number, number];
const f1 = (n: number) => +n.toFixed(1);
const path = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L');
const deg = (r: number) => Math.round((r * 180) / Math.PI);
const lengthOf = (pts: Pt[]) => pts.reduce((sum, p, i) => (i ? sum + Math.hypot(p[0] - pts[i - 1][0], p[1] - pts[i - 1][1]) : 0), 0);

/**
 * An uneven pace from 0 to `p1` over `t0`–`t1`: spurts of different
 * lengths and speeds, with a pause now and then.
 */
function spurts(rand: () => number, t0: number, t1: number, p1: number): PacePoint[] {
  const parts: { dur: number; w: number }[] = [];
  let total = 0;
  while (total < t1 - t0) {
    const hold = parts.length > 0 && rand() < 0.28;
    const dur = hold ? 3 + rand() * 9 : 8 + rand() * 22;
    parts.push({ dur, w: hold ? 0 : 0.4 + rand() });
    total += dur;
  }
  const k = (t1 - t0) / total;
  const sumW = parts.reduce((s, p) => s + p.w, 0) || 1;
  const pace: PacePoint[] = [{ t: t0, p: 0 }];
  let t = t0;
  let p = 0;
  for (const part of parts) {
    t += part.dur * k;
    p += (part.w / sumW) * p1;
    pace.push({ t: +t.toFixed(2), p: +Math.min(p1, p).toFixed(4) });
  }
  pace[pace.length - 1] = { t: t1, p: p1 };
  return pace;
}

/** When a stem growing at `pace` reaches `p` of its length. */
export function timeAt(pace: PacePoint[], p: number): number {
  for (let i = 1; i < pace.length; i++) {
    const a = pace[i - 1];
    const b = pace[i];
    if (p <= b.p && b.p > a.p) return a.t + ((p - a.p) / (b.p - a.p)) * (b.t - a.t);
  }
  return pace[pace.length - 1].t;
}

/** A small curl: a stem whose bend grows until it winds round. */
function curl(x: number, y: number, h: number, turn: 1 | -1, length: number, step: number): Pt[] {
  const pts: Pt[] = [[x, y]];
  const n = Math.max(3, Math.round(length / step));
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    h += turn * (0.06 + t ** 1.6 * 0.5) * (step / (length / 14));
    x += Math.cos(h) * step;
    y += Math.sin(h) * step;
    pts.push([x, y]);
  }
  return pts;
}

interface Edge {
  /** The two ends, by the corners, and the way in from this edge. */
  a: Pt;
  b: Pt;
  inward: Pt;
}

/** The four corners' slow vines, for a frame of this size. */
export function slowVines(frame: SlowFrame, seed = 7): SlowVines {
  const rand = seeded(seed);
  const { w, h, corner } = frame;
  const u = corner / 240; // one unit of the corner drawings, in px
  const ch = corner * (200 / 240);
  const narrow = corner < 160;
  const e = 9 * u; // the corner stems run this far in from the edge
  const out: SlowVines = { stems: [], leaves: [], buds: [], dots: [], blossoms: [], visits: [] };
  const leafSize = Math.max(3.4, 5.6 * u);
  const width = Math.max(0.9, 1.15 * u);

  const edges: Edge[] = [
    { a: [0.6 * corner, e], b: [w - 0.6 * corner, e], inward: [0, 1] },
    { a: [0.6 * corner, h - e], b: [w - 0.6 * corner, h - e], inward: [0, -1] },
    { a: [e, 0.6 * ch], b: [e, h - 0.6 * ch], inward: [1, 0] },
    { a: [w - e, 0.6 * ch], b: [w - e, h - 0.6 * ch], inward: [-1, 0] },
  ];

  for (const edge of edges) {
    const span = Math.hypot(edge.b[0] - edge.a[0], edge.b[1] - edge.a[1]);
    const mid: Pt = [(edge.a[0] + edge.b[0]) / 2, (edge.a[1] + edge.b[1]) / 2];
    const [nx, ny] = edge.inward;
    // where the two meet: a blossom, a little in from the edge
    const meetAt = SLOW_TOTAL - 5 + rand() * 2;
    out.blossoms.push({ x: f1(mid[0] + nx * 2 * u), y: f1(mid[1] + ny * 2 * u), angle: Math.round(rand() * 72), size: f1(Math.max(4.2, 6.5 * u)), at: +meetAt.toFixed(2) });
    out.visits.push({ x: f1(mid[0] + nx * 10 * u), y: f1(mid[1] + ny * 10 * u), at: +meetAt.toFixed(2) });
    if (span < 24) continue; // the corners already touch: the blossom is enough

    const phase = rand() * Math.PI * 2;
    ([
      [edge.a, edge.b],
      [edge.b, edge.a],
    ] as [Pt, Pt][]).forEach(([from, to], side) => {
      const len = span / 2 + Math.min(10 * u, span * 0.08); // past the middle, so the two cross
      const dx = (to[0] - from[0]) / span;
      const dy = (to[1] - from[1]) / span;
      const amp = 1.4 * u + 0.6;
      const wave = 46 * u;
      const ph = phase + side * Math.PI; // the two wave against each other and intertwine
      const at = (s: number): Pt => {
        const off = amp * Math.sin((s / wave) * Math.PI * 2 + ph) * Math.min(1, s / 18);
        return [from[0] + dx * s + nx * off, from[1] + dy * s + ny * off];
      };
      const line: Pt[] = [];
      for (let s = 0; s <= len; s += 2) line.push(at(s));
      // it ends in a curl, turning in towards the letter
      const [lx, ly] = line[line.length - 1];
      const [px, py] = line[line.length - 2];
      const head = Math.atan2(ly - py, lx - px);
      const turn: 1 | -1 = dx * ny - dy * nx > 0 ? 1 : -1;
      const tip = curl(lx, ly, head, turn, Math.max(10, 20 * u), 1.5).slice(1);
      const pts = [...line, ...tip];
      const total = lengthOf(pts);
      const lineShare = lengthOf(line) / total;
      const end = SLOW_TOTAL - 8 + rand() * 2;
      const pace = [...spurts(rand, 0, end - 8, lineShare), { t: +end.toFixed(2), p: 1 }];
      out.stems.push({ d: path(pts), kind: 'branch', width: f1(width), pace });
      const when = (s: number) => +timeAt(pace, (s / len) * lineShare).toFixed(2);
      const headAt = (s: number) => {
        const [x0, y0] = at(Math.max(0, s - 1));
        const [x1, y1] = at(s + 1);
        return Math.atan2(y1 - y0, x1 - x0);
      };
      // where the bird may come: the first stretch beside the corner
      const [vx, vy] = at(Math.min(len * 0.25, 30));
      out.visits.push({ x: f1(vx + nx * 12 * u), y: f1(vy + ny * 12 * u), at: when(Math.min(len * 0.25, 30)) });

      // tiny leaves, on alternate sides, now and then a blue one
      let leafSide = rand() < 0.5 ? 1 : -1;
      for (let s = 12 + rand() * 8; s < len - 6; s += (narrow ? 22 : 16) * Math.max(1, u) + rand() * 14) {
        leafSide = -leafSide;
        const [x, y] = at(s);
        // the leaves on the outer side lie along the stem, so they keep inside the frame
        const inner = leafSide * turn > 0;
        const tilt = inner ? 45 + rand() * 20 : 22 + rand() * 12;
        out.leaves.push({ x: f1(x), y: f1(y), angle: deg(headAt(s)) + leafSide * tilt, size: f1(leafSize * (inner ? 1 : 0.8) * (0.85 + rand() * 0.3)), at: when(s), blue: rand() < 0.12 });
      }
      // a bud or two, on the inner side
      const budCount = narrow ? 1 : 1 + (rand() < 0.5 ? 1 : 0);
      for (let i = 0; i < budCount; i++) {
        const s = len * (0.3 + rand() * 0.45);
        const [x, y] = at(s);
        const angle = deg(headAt(s)) + turn * (55 + rand() * 15);
        out.buds.push({ x: f1(x), y: f1(y), angle, size: f1(Math.max(3.6, 5.6 * u)), at: +(when(s) + 2).toFixed(2), tint: rand() < 0.5 ? 'peach' : 'pink' });
        out.visits.push({ x: f1(x + nx * 14 * u), y: f1(y + ny * 14 * u), at: +(when(s) + 3).toFixed(2) });
      }
      // a tendril now and then, curling off inwards
      const tendrils = narrow ? 1 : 2;
      for (let i = 0; i < tendrils; i++) {
        const s = len * (0.2 + (i + rand()) * (0.6 / tendrils));
        const [x, y] = at(s);
        const start = when(s);
        const t = curl(x, y, headAt(s) + turn * (0.7 + rand() * 0.3), turn, Math.max(9, (15 + rand() * 6) * u), 1.2);
        out.stems.push({ d: path(t), kind: 'tendril', width: f1(width * 0.75), pace: [{ t: start, p: 0 }, { t: +(start + 9 + rand() * 5).toFixed(2), p: 1 }] });
      }
      // a gold dot or two inside the vine
      for (let i = 0; i < 2; i++) {
        const s = len * (0.15 + rand() * 0.7);
        const [x, y] = at(s);
        const off = (6 + rand() * 4) * u + 2;
        out.dots.push({ x: f1(x + nx * off), y: f1(y + ny * off), angle: 0, size: f1(Math.max(0.9, 1.3 * u)), at: +(when(s) + 1).toFixed(2) });
      }
    });
  }
  return out;
}
