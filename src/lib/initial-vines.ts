/**
 * Vine scrollwork for the free illuminated initial: stems that run round
 * the square and curl into spirals, with side shoots, leaves and small
 * five-petalled flowers, after the floral initials of old printed books.
 * Our own drawing, made here by a few simple rules: every letter gets its
 * own pattern (seeded by the letter, so it is the same on every visit),
 * and every part carries the moment it appears, so the page can grow it.
 * Abstract ornament only: no figures or symbols.
 *
 * Square units (0–160). The letter is drawn over it; FreeInitial masks the
 * vines out around the letter's strokes so they seem to pass behind it.
 */

export interface VineStem {
  d: string;
  /** When it starts growing, and how long it takes (s). */
  at: number;
  time: number;
}
export interface VineLeaf {
  x: number;
  y: number;
  /** Degrees; the leaf points along this heading. */
  angle: number;
  size: number;
  at: number;
}
export interface VineFlower {
  x: number;
  y: number;
  r: number;
  turn: number;
  at: number;
}
export interface Vines {
  stems: VineStem[];
  leaves: VineLeaf[];
  flowers: VineFlower[];
  /** When the last part has appeared, from the vines' start (s). */
  end: number;
}

const SIDE = 160;
const LO = 11; // keep inside the frame
const HI = SIDE - 11;
const STEP = 2; // units between points
const GROW = 110; // units a second

/** A small, repeatable random sequence (mulberry32). */
export function seeded(seed: number) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

type Pt = [number, number];

/** Where stems already run, so a new one stops short instead of crossing. */
class Room {
  private cells = new Map<string, [number, number, number][]>();
  taken(x: number, y: number, self: number): boolean {
    const cx = Math.floor(x / GAP);
    const cy = Math.floor(y / GAP);
    for (let i = -1; i <= 1; i++)
      for (let j = -1; j <= 1; j++)
        for (const [px, py, owner] of this.cells.get(`${cx + i},${cy + j}`) ?? [])
          if (owner !== self && Math.hypot(px - x, py - y) < GAP) return true;
    return false;
  }
  mark(pts: Pt[], self: number) {
    for (const [x, y] of pts) {
      const key = `${Math.floor(x / GAP)},${Math.floor(y / GAP)}`;
      const cell = this.cells.get(key) ?? [];
      cell.push([x, y, self]);
      this.cells.set(key, cell);
    }
  }
}
const GAP = 4.5; // the least space between two stems

/**
 * A stem that bends gently and then winds into a spiral: its curvature
 * grows towards the end. It turns away from the frame when it nears it,
 * and stops short of the frame and of other stems (and of its own earlier
 * turns, so a spiral never closes on itself).
 */
function scroll(room: Room, id: number, x: number, y: number, heading: number, length: number, side: 1 | -1, tight: number, bend: number): { pts: Pt[]; heads: number[] } {
  const pts: Pt[] = [[x, y]];
  const heads: number[] = [heading];
  let h = heading;
  const n = Math.round(length / STEP);
  const own = new Room();
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    let k = side * (bend + t ** 2.2 * tight);
    // near the frame, steer back inside
    const nx = x + Math.cos(h) * STEP * 6;
    const ny = y + Math.sin(h) * STEP * 6;
    if (nx < LO || nx > HI || ny < LO || ny > HI) k = side * Math.max(Math.abs(k), 0.09);
    h += k * STEP;
    x += Math.cos(h) * STEP;
    y += Math.sin(h) * STEP;
    if (x < LO - 2 || x > HI + 2 || y < LO - 2 || y > HI + 2) break;
    if (i > 3 && room.taken(x, y, id)) break;
    if (own.taken(x, y, -1)) break;
    if (pts.length > 4) own.mark([pts[pts.length - 4]], 0);
    pts.push([x, y]);
    heads.push(h);
  }
  return { pts, heads };
}

const path = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L');

interface Bud {
  x: number;
  y: number;
  heading: number;
  length: number;
  side: 1 | -1;
  tight: number;
  bend: number;
  at: number;
  depth: number;
}

/** The vines for one letter, growing from `start` seconds. */
export function vinesFor(letter: string, start: number): Vines {
  const rand = seeded([...letter].reduce((s, c) => s * 31 + c.codePointAt(0)!, 7));
  const room = new Room();
  const stems: VineStem[] = [];
  const leaves: VineLeaf[] = [];
  const flowers: VineFlower[] = [];
  let end = 0;
  const deg = (r: number) => (r * 180) / Math.PI;
  const spaced = (x: number, y: number, min: number) => flowers.every((f) => Math.hypot(f.x - x, f.y - y) > min);

  // four main stems, one from near each corner, running clockwise along
  // the frame and winding in; the shoots come after, so the main scrolls
  // have the room first
  const queue: Bud[] = [
    [LO + 3, LO + 9, -0.3],
    [HI - 9, LO + 3, Math.PI / 2 - 0.3],
    [HI - 3, HI - 9, Math.PI - 0.3],
    [LO + 9, HI - 3, -Math.PI / 2 - 0.3],
  ].map(([x, y, h], i) => ({ x, y, heading: h + (rand() - 0.5) * 0.3, length: 135 + rand() * 35, side: 1, tight: 0.13 + rand() * 0.05, bend: 0.008 + rand() * 0.006, at: i * 0.12, depth: 0 }));

  for (let id = 0; id < queue.length && id < 60; id++) {
    const bud = queue[id];
    const { pts, heads } = scroll(room, id, bud.x, bud.y, bud.heading, bud.length, bud.side, bud.tight, bud.bend);
    if (pts.length < 6) continue;
    room.mark(pts, id);
    const { at, depth } = bud;
    const time = (pts.length * STEP) / GROW;
    stems.push({ d: path(pts), at: +(start + at).toFixed(3), time: +time.toFixed(3) });
    const when = (i: number) => +(start + at + (i / pts.length) * time).toFixed(3);
    const last = pts.length - 1;
    end = Math.max(end, at + time);
    // a flower at the heart of the spiral, or a leaf
    const [ex, ey] = pts[last];
    const r = depth === 0 ? 6.4 : depth === 1 ? 5.6 : 4.4;
    if ((depth > 0 ? rand() < 0.75 : rand() < 0.6) && spaced(ex, ey, r * 2.6)) {
      flowers.push({ x: +ex.toFixed(1), y: +ey.toFixed(1), r, turn: Math.round(rand() * 72), at: when(last) });
      end = Math.max(end, at + time + 0.45);
    } else {
      leaves.push({ x: +ex.toFixed(1), y: +ey.toFixed(1), angle: Math.round(deg(heads[last])), size: depth ? 6 : 7.5, at: when(last) });
    }
    // leaves along the stem, on alternate sides
    let side = rand() < 0.5 ? 1 : -1;
    for (let i = 5 + Math.floor(rand() * 3); i < last - 5; i += 6 + Math.floor(rand() * 4)) {
      side = -side;
      const [lx, ly] = pts[i];
      if (!spaced(lx, ly, 7)) continue;
      leaves.push({ x: +lx.toFixed(1), y: +ly.toFixed(1), angle: Math.round(deg(heads[i]) + side * (50 + rand() * 20)), size: +((depth ? 4.4 : 5.6) + rand()).toFixed(1), at: when(i) });
    }
    // side shoots that curl the other way
    if (depth < 2) {
      let turn: 1 | -1 = rand() < 0.5 ? 1 : -1;
      for (let i = 9 + Math.floor(rand() * 4); i < last - 8; i += 9 + Math.floor(rand() * 6)) {
        turn = turn === 1 ? -1 : 1;
        queue.push({ x: pts[i][0], y: pts[i][1], heading: heads[i] + turn * (0.6 + rand() * 0.4), length: (depth ? 26 : 44) + rand() * 18, side: turn, tight: 0.2 + rand() * 0.08, bend: 0.015, at: at + (i / pts.length) * time, depth: depth + 1 });
      }
    }
  }
  return { stems, leaves, flowers, end: +end.toFixed(3) };
}
