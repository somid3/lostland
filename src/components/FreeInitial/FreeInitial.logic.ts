/**
 * FreeInitial — the letter's strokes and their timing.
 *
 * The pen paths are our own drawing (src/data/free-initials.ts, built by
 * scripts/build-free-initials.py). Each stroke is drawn several times,
 * shifted along the edge of a broad nib held at a fixed angle, so it comes
 * out thick going down and thin going across, like real ink. Strokes follow
 * in writing order at an even pen speed with a short lift between them,
 * the whole letter in 1.2–2 s; then the ink settles.
 */
import { FREE_INITIALS } from '@/data/free-initials';
import type { PenLetter, PenStroke } from './FreeInitial.types';

const SPEED = 240; // capital-height units a second
const LIFT = 0.12; // seconds between strokes
const MIN_TOTAL = 1.2;
const MAX_TOTAL = 2;
const COPIES = 9; // strokes side by side across the nib
const PAD = FREE_INITIALS.nib / 2 + 3; // room for the nib past the centre lines

type Raw = { d: string; len: number; dx: number };
type Box = readonly number[];

function nibCopies(): [number, number][] {
  const a = (FREE_INITIALS.angle * Math.PI) / 180;
  const ex = Math.cos(a) * FREE_INITIALS.nib;
  const ey = -Math.sin(a) * FREE_INITIALS.nib;
  return Array.from({ length: COPIES }, (_, i) => {
    const t = i / (COPIES - 1) - 0.5;
    return [+(t * ex).toFixed(2), +(t * ey).toFixed(2)];
  });
}
const NIB = nibCopies();

/** The letter's strokes (base, then accents), or null if we cannot write it. */
function rawStrokes(letter: string): { raw: Raw[]; boxes: Box[] } | null {
  const { letters, marks, extra } = FREE_INITIALS;
  const own = extra[letter as keyof typeof extra];
  const nfd = letter.normalize('NFD');
  const baseKey = (own ? own.base : nfd[0]) as keyof typeof letters;
  const base = letters[baseKey];
  if (!base) return null;
  const raw: Raw[] = base.strokes.map((s) => ({ ...s, dx: 0 }));
  const boxes: Box[] = [base.box];
  if (own) {
    raw.push(...own.strokes.map((s) => ({ ...s, dx: 0 })));
    boxes.push(own.box);
  }
  // accents last, each over the letter's anchor; one we do not draw is left off
  for (const ch of own ? '' : nfd.slice(1)) {
    const mark = marks[ch as keyof typeof marks];
    if (!mark) continue;
    raw.push(...mark.strokes.map((s) => ({ ...s, dx: base.anchor })));
    boxes.push([mark.box[0] + base.anchor, mark.box[1], mark.box[2] + base.anchor, mark.box[3]]);
  }
  return { raw, boxes };
}

/** Everything the page needs to write the letter, or null. */
export function penLetter(letter: string): PenLetter | null {
  const found = rawStrokes(letter);
  if (!found) return null;
  const { raw, boxes } = found;
  const natural = raw.reduce((sum, s) => sum + s.len / SPEED, 0) + LIFT * (raw.length - 1);
  const scale = Math.min(MAX_TOTAL, Math.max(MIN_TOTAL, natural)) / natural;
  let at = 0;
  const strokes: PenStroke[] = raw.map((s) => {
    const duration = (s.len / SPEED) * scale;
    const stroke = { d: s.d, dx: s.dx, delay: +at.toFixed(3), duration: +duration.toFixed(3) };
    at += duration + LIFT * scale;
    return stroke;
  });
  const x0 = Math.min(...boxes.map((b) => b[0])) - PAD;
  const y0 = Math.min(0, ...boxes.map((b) => b[1])) - PAD;
  const x1 = Math.max(...boxes.map((b) => b[2])) + PAD;
  const y1 = Math.max(100, ...boxes.map((b) => b[3])) + PAD;
  return {
    strokes,
    box: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
    nib: NIB,
    inkAt: +(at - LIFT * scale).toFixed(3),
  };
}
