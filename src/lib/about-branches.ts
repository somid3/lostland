/**
 * The growing branches round the About page's message, in the manner of an
 * old illuminated border: in each corner two olive acanthus stems set off
 * from the corner, one along the top edge and one down the side, taper as
 * they go and wind into open spirals that end in a curling blue acanthus
 * leaf. Lobed leaves sprout along them; thin green twigs branch off with
 * small pointed leaves, and end in ruffled peach flowers, small pink
 * blossoms or buds; a few gold dots are scattered between. Our own
 * drawing, made by the same rules as the Daily initial's vines
 * (src/lib/initial-vines.ts): a stem whose curvature grows towards its
 * end, stopping short of the edge and of other stems, and every part
 * carrying the moment it appears, so the page can grow it.
 *
 * Units: one corner's box, CORNER_W × CORNER_H, with the corner at 0 0.
 * The page draws the top-left corner as is and mirrors it for the other
 * three, each from its own seed so no two corners are quite alike.
 * Plants only: no figures or symbols.
 */
import { seeded } from './initial-vines';

/** A stem: an acanthus ribbon (a filled, tapering shape drawn on by a
 *  mask along `d`) or a thin twig (a plain stroke). */
export interface BranchStem {
  /** The centre line, which grows. */
  d: string;
  /** The tapering ribbon's outline (acanthus stems only). */
  ribbon?: string;
  /** Widest width of the ribbon, for the mask's pen. */
  width: number;
  kind: 'acanthus' | 'twig';
  /** When it starts growing, and how long it takes (s). */
  at: number;
  time: number;
}
/** Anything placed on a stem: it points along `angle` (degrees). */
export interface BranchPart {
  x: number;
  y: number;
  angle: number;
  size: number;
  at: number;
}
export interface BranchLobe extends BranchPart {
  /** The curling blue leaves; the others are olive. */
  blue: boolean;
  /** Mirror it, so it curls to the other side of its stem. */
  flip: boolean;
}
export interface BranchFlower extends BranchPart {
  kind: 'rose' | 'blossom' | 'bud';
}
export interface BranchCorner {
  stems: BranchStem[];
  lobes: BranchLobe[];
  leaves: BranchPart[];
  flowers: BranchFlower[];
  dots: BranchPart[];
  /** Level stretches of stem where a small bird can sit (corner units). */
  perches: { x: number; y: number }[];
  /** When its last part has appeared (s). */
  end: number;
}

export const CORNER_W = 240;
export const CORNER_H = 200;
const EDGE = 5; // keep inside the box
const STEP = 2; // units between points
const GROW = 100; // units a second
const GAP = 7; // the least space between two stems

type Pt = [number, number];

/** Where stems already run, so a new one stops short instead of crossing. */
class Room {
  private cells = new Map<string, [number, number, number][]>();
  taken(x: number, y: number, self: number, gap = GAP): boolean {
    const cx = Math.floor(x / GAP);
    const cy = Math.floor(y / GAP);
    const reach = Math.ceil(gap / GAP);
    for (let i = -reach; i <= reach; i++)
      for (let j = -reach; j <= reach; j++)
        for (const [px, py, owner] of this.cells.get(`${cx + i},${cy + j}`) ?? [])
          if (owner !== self && Math.hypot(px - x, py - y) < gap) return true;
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

const outside = (x: number, y: number, m = 0) => x < EDGE - m || y < EDGE - m || x > CORNER_W - EDGE + m || y > CORNER_H - EDGE + m;

/** A stem that bends gently, then winds into an open spiral. */
function grow(room: Room, id: number, x: number, y: number, heading: number, length: number, side: 1 | -1, tight: number, bend: number): { pts: Pt[]; heads: number[] } {
  const pts: Pt[] = [[x, y]];
  const heads: number[] = [heading];
  let h = heading;
  const n = Math.round(length / STEP);
  const own = new Room();
  for (let i = 1; i <= n; i++) {
    const t = i / n;
    let k = side * (bend + t ** 2.4 * tight);
    // near the edge of the box, steer back inside
    if (outside(x + Math.cos(h) * STEP * 7, y + Math.sin(h) * STEP * 7)) k = side * Math.max(Math.abs(k), 0.08);
    h += k * STEP;
    x += Math.cos(h) * STEP;
    y += Math.sin(h) * STEP;
    if (outside(x, y, 2)) break;
    if (i > 6 && room.taken(x, y, id)) break; // clear of its parent first
    if (own.taken(x, y, -1, 10)) break;
    if (pts.length > 6) own.mark([pts[pts.length - 6]], 0);
    pts.push([x, y]);
    heads.push(h);
  }
  return { pts, heads };
}

const f1 = (n: number) => +n.toFixed(1);
const path = (pts: Pt[]) => 'M' + pts.map(([x, y]) => `${f1(x)} ${f1(y)}`).join('L');

/** The outline of a stem that tapers from `w0` to `w1` wide. */
function ribbon(pts: Pt[], heads: number[], w0: number, w1: number): string {
  const left: Pt[] = [];
  const right: Pt[] = [];
  pts.forEach(([x, y], i) => {
    const w = (w0 + (w1 - w0) * (i / (pts.length - 1)) ** 0.8) / 2;
    const nx = -Math.sin(heads[i]);
    const ny = Math.cos(heads[i]);
    left.push([x + nx * w, y + ny * w]);
    right.push([x - nx * w, y - ny * w]);
  });
  return path([...left, ...right.reverse()]) + 'Z';
}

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

/** One corner's branches, growing from `start` seconds. */
export function branchCorner(seed: number, start: number): BranchCorner {
  const rand = seeded(seed);
  const room = new Room();
  const out: BranchCorner = { stems: [], lobes: [], leaves: [], flowers: [], dots: [], perches: [], end: 0 };
  const deg = (r: number) => Math.round((r * 180) / Math.PI);
  const blooms: Pt[] = [];
  const clear = (x: number, y: number, min: number) => blooms.every(([bx, by]) => Math.hypot(bx - x, by - y) > min);

  // two acanthus stems from the corner: one along the top, winding down
  // and in at its end; one down the side, winding in towards the text
  const queue: Bud[] = [
    { x: 17, y: 9, heading: -0.03 + rand() * 0.05, length: 230 + rand() * 20, side: 1, tight: 0.07 + rand() * 0.015, bend: 0.0015, at: 0, depth: 0 },
    { x: 9, y: 17, heading: Math.PI / 2 + 0.03 - rand() * 0.05, length: 190 + rand() * 15, side: -1, tight: 0.075 + rand() * 0.015, bend: 0.0015, at: 0.12, depth: 0 },
  ];

  // where the two stems part, a leaf turned into the corner joins them
  out.lobes.push({ x: 9, y: 9, angle: 45, size: 15, at: +(start + 0.05).toFixed(3), blue: false, flip: rand() < 0.5 });

  for (let id = 0; id < queue.length && id < 40; id++) {
    const bud = queue[id];
    const { pts, heads } = grow(room, id, bud.x, bud.y, bud.heading, bud.length, bud.side, bud.tight, bud.bend);
    if (pts.length < 8) continue;
    room.mark(pts, id);
    const { at, depth } = bud;
    const time = (pts.length * STEP) / GROW;
    const t0 = +(start + at).toFixed(3);
    const when = (i: number) => +(start + at + (i / pts.length) * time).toFixed(3);
    const last = pts.length - 1;
    const [ex, ey] = pts[last];
    out.end = Math.max(out.end, at + time);
    // a level stretch in the middle of the stem, for the hummingbird
    for (let i = Math.round(last * 0.3); i < last * 0.75; i++)
      if (Math.abs(Math.sin(heads[i])) < 0.35) {
        out.perches.push({ x: f1(pts[i][0]), y: f1(pts[i][1]) });
        break;
      }

    if (depth === 0) {
      // the olive acanthus stem, tapering from the corner
      out.stems.push({ d: path(pts), ribbon: ribbon(pts, heads, 6, 1.4), width: 6, kind: 'acanthus', at: t0, time: +time.toFixed(3) });
      // lobed leaves along it, alternating sides, smaller towards the end;
      // the last few curl blue, as the stem winds in
      let side = 1;
      for (let i = 9; i < last - 6; i += 9 + Math.floor(rand() * 4)) {
        side = -side;
        const t = i / last;
        const blue = t > 0.62 && side === -bud.side;
        const [lx, ly] = pts[i];
        out.lobes.push({ x: f1(lx), y: f1(ly), angle: deg(heads[i]) + side * (32 + rand() * 18), size: f1(22 - t * 8 + rand() * 3), at: when(i), blue, flip: side === 1 });
      }
      // a big blue acanthus leaf curling from the heart of the spiral
      out.lobes.push({ x: f1(ex), y: f1(ey), angle: deg(heads[last]), size: 26, at: when(last), blue: true, flip: bud.side === 1 });
      out.end = Math.max(out.end, at + time + 0.6);
    } else {
      // a thin green twig with pointed leaves
      out.stems.push({ d: path(pts), width: 1.2, kind: 'twig', at: t0, time: +time.toFixed(3) });
      let side = rand() < 0.5 ? 1 : -1;
      for (let i = 4 + Math.floor(rand() * 2); i < last - 3; i += 5 + Math.floor(rand() * 3)) {
        side = -side;
        const [lx, ly] = pts[i];
        out.leaves.push({ x: f1(lx), y: f1(ly), angle: deg(heads[i]) + side * (40 + rand() * 20), size: f1(7 + rand() * 2.5), at: when(i) });
      }
      // a ruffled flower, a small blossom or a bud at the end
      const pick = rand();
      const kind: BranchFlower['kind'] = depth === 1 && pick < 0.6 && clear(ex, ey, 30) ? 'rose' : pick < 0.8 && clear(ex, ey, 16) ? 'blossom' : 'bud';
      const size = kind === 'rose' ? 10 + rand() * 2 : kind === 'blossom' ? 6.5 : 5;
      out.flowers.push({ x: f1(ex), y: f1(ey), angle: deg(heads[last]), size: f1(size), at: when(last), kind });
      if (kind !== 'bud') blooms.push([ex, ey]);
      out.end = Math.max(out.end, at + time + 0.7);
      // and a gold dot or two beside it
      if (rand() < 0.7) {
        const a = heads[last] + (rand() < 0.5 ? 1 : -1) * (1.2 + rand() * 0.6);
        const r = size + 6 + rand() * 4;
        const dx = ex + Math.cos(a) * r;
        const dy = ey + Math.sin(a) * r;
        if (!outside(dx, dy) && !room.taken(dx, dy, -1, 5)) out.dots.push({ x: f1(dx), y: f1(dy), angle: 0, size: f1(1.3 + rand() * 0.6), at: when(last) + 0.3 });
      }
    }

    // twigs branch off inwards; the first-level twigs may branch again
    if (depth < 2) {
      const first = depth === 0 ? 20 : 8;
      const every = depth === 0 ? 26 : 12;
      for (let i = first + Math.floor(rand() * 6); i < last - (depth === 0 ? 18 : 6); i += every + Math.floor(rand() * 8)) {
        const turn = (depth === 0 ? -bud.side : rand() < 0.5 ? 1 : -1) as 1 | -1;
        queue.push({ x: pts[i][0], y: pts[i][1], heading: heads[i] - turn * (0.6 + rand() * 0.35), length: (depth ? 26 : 52) + rand() * 20, side: turn, tight: 0.06 + rand() * 0.05, bend: 0.01, at: at + (i / pts.length) * time, depth: depth + 1 });
      }
    }
  }
  out.end = +out.end.toFixed(3);
  return out;
}

/** The four corners: top left, top right, bottom left, bottom right. */
export const BRANCH_SEEDS = [11, 23, 37, 53] as const;
