/**
 * FreeInitial — the letter's strokes and their timing.
 *
 * The pen paths are our own drawing (src/data/free-initials.ts, built by
 * scripts/build-free-initials.py). Each stroke is drawn several times,
 * shifted along the edge of a broad nib held at a fixed angle, so it comes
 * out thick going down and thin going across, like real ink. Strokes follow
 * in writing order at an even pen speed with a short lift between them,
 * the whole letter in 1.2–2 s; then the ink settles, a gilder runs a thin
 * gold line down the middle of each stroke, and a small gold sprig (the
 * leaf of the cards' gilt corners) opens at the letter's top right.
 *
 * Every letter sits in the same square, three lines of text tall, framed
 * by a very light gold rule with a small ornament of its own (one of four,
 * picked by the letter) that is traced in while the letter is gilded. A
 * letter keeps one size and position (capital 100 of the square's 160,
 * centred) unless it is too wide or carries an accent that would not fit:
 * then it is scaled down just enough to stay inside the frame.
 *
 * Behind the letter, vines grow round the square once it is written:
 * scrolls, leaves and small flowers (src/lib/initial-vines.ts), its own
 * pattern for each letter, kept a little clear of the letter's strokes.
 *
 * The pen waits until the letter has scrolled into view (useWriteWhenSeen).
 *
 * When the text does not start a line right under the square (a short
 * opening line and then a paragraph break beside the letter), the frame
 * grows a foot down to that line (useFoot), so no gap is left under it.
 */
import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { FREE_INITIALS } from '@/data/free-initials';
import { vinesFor } from '@/lib/initial-vines';
import type { FrameStyle, GlyphLetter, GlyphScript, PenLetter, PenStroke } from './FreeInitial.types';

const SPEED = 240; // capital-height units a second
const LIFT = 0.12; // seconds between strokes
const MIN_TOTAL = 1.2;
const MAX_TOTAL = 2;
const COPIES = 9; // strokes side by side across the nib
const PAD = FREE_INITIALS.nib / 2 + 3; // room for the nib past the centre lines
const GILT_START = 0.15; // seconds after the ink settles
const GILT_PACE = 0.4; // the gilder's time per stroke, as a share of the pen's
const SPRIG = 15; // the sprig's reach from its root, units (drawn at scale 3)
/** The square, in its own units: the letter's capital is 100 of its 160. */
export const SQUARE = 160;
const INSIDE = 10; // the letter keeps this far inside the square's edge
const FRAME_TIME = 0.9; // seconds the gold rule takes to go round
const FRAMES: FrameStyle[] = ['studs', 'curls', 'diamonds', 'leaves'];
const HALO = 4.5; // clear space round the letter's strokes, square units
const VINES_AFTER = 0.1; // seconds after the ink settles

type Raw = { d: string; len: number; dx: number; dy?: number };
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

const SIGN_GAP = 24; // between an opening sign and the capital
const STACK = 19; // how far a second accent above sits over the first

/**
 * The letter's strokes, or null if we cannot write it: any opening signs
 * (¡ ¿ ‘ “ «) first, just before the capital, then the capital, then its
 * accents. A Greek accent goes before the capital, at its upper left, as
 * Greek writes it; a horn (Ư) at its top right; a second accent above sits
 * over the first.
 */
function rawStrokes(text: string): { raw: Raw[]; boxes: Box[]; sprig: readonly number[] } | null {
  const { letters, marks, extra, signs, alias } = FREE_INITIALS;
  const chars = [...text];
  const lead: string[] = [];
  while (chars.length && chars[0] in signs) lead.push(chars.shift()!);
  const letter = chars.join('').normalize('NFC');
  const own = extra[letter as keyof typeof extra];
  const nfd = letter.normalize('NFD');
  const first = own ? own.base : [...nfd][0];
  if (!first) return null;
  const key = (first in letters ? first : alias[first as keyof typeof alias]) as keyof typeof letters | undefined;
  const base = key && letters[key];
  if (!base) return null;
  const greek = /[\u0370-\u03ff]/.test(first);
  const raw: Raw[] = [];
  const boxes: Box[] = [base.box];
  // opening signs, side by side, ending a little before the capital
  let x = base.box[0] - SIGN_GAP - lead.reduce((sum, ch) => sum + signs[ch as keyof typeof signs].w, 0);
  for (const ch of lead) {
    const sign = signs[ch as keyof typeof signs];
    raw.push(...sign.strokes.map((st) => ({ ...st, dx: x })));
    boxes.push([sign.box[0] + x, sign.box[1], sign.box[2] + x, sign.box[3]]);
    x += sign.w;
  }
  raw.push(...base.strokes.map((st) => ({ ...st, dx: 0 })));
  if (own) {
    raw.push(...own.strokes.map((st) => ({ ...st, dx: 0 })));
    boxes.push(own.box);
  }
  // accents last; one we do not draw is left off
  let above = 0;
  for (const ch of own ? [] : [...nfd].slice(1)) {
    const mark = marks[(greek && ch === '\u0301' ? 'tonos' : ch) as keyof typeof marks];
    if (!mark) continue;
    let dx: number = base.anchor;
    let dy = 0;
    if (mark.place === 'left') dx = base.box[0];
    else if (mark.place === 'right') dx = base.box[2] - 8;
    else if (mark.box[3] < 0) dy = -STACK * above++;
    raw.push(...mark.strokes.map((st) => ({ ...st, dx, dy })));
    boxes.push([mark.box[0] + dx, mark.box[1] + dy, mark.box[2] + dx, mark.box[3] + dy]);
  }
  return { raw, boxes, sprig: base.sprig };
}

/** Everything the page needs to write the letter, or null. */
export function penLetter(letter: string): PenLetter | null {
  const found = rawStrokes(letter);
  if (!found) return null;
  const { raw, boxes } = found;
  const natural = raw.reduce((sum, s) => sum + s.len / SPEED, 0) + LIFT * (raw.length - 1);
  const scale = Math.min(MAX_TOTAL, Math.max(MIN_TOTAL, natural)) / natural;
  const inkAt = natural * scale;
  let at = 0;
  let gilt = inkAt + GILT_START;
  const strokes: PenStroke[] = raw.map((s) => {
    const duration = (s.len / SPEED) * scale;
    const giltDuration = duration * GILT_PACE;
    const stroke = {
      d: s.d,
      dx: s.dx,
      dy: s.dy ?? 0,
      delay: +at.toFixed(3),
      duration: +duration.toFixed(3),
      giltDelay: +gilt.toFixed(3),
      giltDuration: +giltDuration.toFixed(3),
    };
    at += duration + LIFT * scale;
    gilt += giltDuration;
    return stroke;
  });
  // the sprig roots just right of the letter's top, leaning out, and past
  // any accent above it
  const [sx, sy] = found.sprig;
  const above = boxes.slice(1).filter((b) => b[3] < 20 && b[2] > found.sprig[0] - 30);
  const clear = Math.max(sx, ...above.map((b) => b[2] + 13));
  const sprig = { x: +clear.toFixed(1), y: sy, at: +gilt.toFixed(3) };
  boxes.push([sprig.x, sprig.y - SPRIG, sprig.x + SPRIG, sprig.y]);
  const x0 = Math.min(...boxes.map((b) => b[0])) - PAD;
  const y0 = Math.min(0, ...boxes.map((b) => b[1])) - PAD;
  const x1 = Math.max(...boxes.map((b) => b[2])) + PAD;
  const y1 = Math.max(100, ...boxes.map((b) => b[3])) + PAD;
  // into the square: the capital centred at full size, unless the ink
  // (accents and sprig included) needs it smaller to stay inside
  const room = SQUARE - 2 * INSIDE;
  const size = Math.min(1, room / (x1 - x0), room / (y1 - y0));
  const base = boxes[0];
  const fit = (want: number, lo: number, hi: number) => Math.min(SQUARE - INSIDE - hi * size, Math.max(INSIDE - lo * size, want));
  const tx = fit(SQUARE / 2 - ((base[0] + base[2]) / 2) * size, x0, x1);
  const ty = fit(SQUARE / 2 - 50 * size, y0, y1);
  const frameAt = inkAt + GILT_START;
  const vines = vinesFor(letter, inkAt + VINES_AFTER);
  return {
    strokes,
    box: [+x0.toFixed(1), +y0.toFixed(1), +(x1 - x0).toFixed(1), +(y1 - y0).toFixed(1)],
    place: `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${size.toFixed(4)})`,
    nib: NIB,
    inkAt: +inkAt.toFixed(3),
    sprig,
    frame: FRAMES[letter.normalize('NFD').charCodeAt(0) % FRAMES.length],
    frameAt: +frameAt.toFixed(3),
    ornamentAt: +(frameAt + FRAME_TIME * 0.7).toFixed(3),
    vines,
    halo: +(FREE_INITIALS.nib + 3.2 + (2 * HALO) / size).toFixed(2),
  };
}

/** Share of the letter that must be on screen before the pen starts. */
const SEEN = 0.6;

/**
 * Holds the pen until the letter is on screen: false until most of the
 * element has been seen once, then true for good (it is not written again
 * when scrolled back to; a new text remounts it). Without
 * IntersectionObserver it starts at once.
 */
export function useWriteWhenSeen<T extends Element>() {
  const ref = useRef<T>(null);
  const [seen, setSeen] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === 'undefined') {
      const id = requestAnimationFrame(() => setSeen(true));
      return () => cancelAnimationFrame(id);
    }
    const watch = new IntersectionObserver(
      (entries) => {
        if (!entries.some((entry) => entry.isIntersecting)) return;
        setSeen(true);
        watch.disconnect();
      },
      { threshold: SEEN },
    );
    watch.observe(el);
    return () => watch.disconnect();
  }, []);
  return { ref, seen };
}

/* ---------- the frame's foot ---------- */

/** The square stops this far (px) short of three lines (--free-side in the styles). */
const HAIR = 0.5;
/** A gap under the square smaller than this (px) is left as it is. */
const LEAST_FOOT = 1;

/**
 * How far the square stops short of the foot of the line of text it ends
 * beside, in the square's own units (0 when the two end together).
 *
 * The square is three lines tall, so text that runs on beside it ends its
 * third line where the square ends, and the fourth starts right under it.
 * A paragraph break beside the letter (a short opening line, "O Son of
 * Man!", then the passage) pushes the lines after it down by the break:
 * the square then ends part of the way down a line, and the line under
 * it starts lower, leaving a gap. That gap is what is measured here, from
 * where the square itself ends, whatever foot the frame has now, so
 * growing the frame never changes the answer.
 *
 * Where the square ends between two paragraphs, or the text beside it is
 * shorter than it, there is no such line and nothing to close. Scripts
 * set with taller lines than the square was made for are left alone.
 */
function gapUnder(el: Element, text: Element): number {
  const square = el.getBoundingClientRect();
  const side = square.width;
  const own = el.parentElement;
  if (!side || !own) return 0;
  const line = parseFloat(getComputedStyle(own).lineHeight);
  if (!(line > 0) || Math.abs(3 * line - side) > 1.5) return 0;
  const end = square.top + side;
  for (const para of Array.from(text.children)) {
    const box = para.getBoundingClientRect();
    if (box.top >= end) break; // from here on the text starts under the square
    if (box.bottom <= end) continue; // ends beside the square, above its foot
    // the line of this paragraph the square ends beside
    const row = Math.floor((end - 0.25 - box.top) / line);
    const gap = Math.min(box.top + (row + 1) * line, box.bottom) - end - HAIR;
    return gap < LEAST_FOOT ? 0 : +((gap / side) * SQUARE).toFixed(1);
  }
  return 0;
}

/**
 * The foot the frame needs to reach the text under it (square units, 0
 * for none): measured when the letter is put in the page, and again each
 * time its text is laid out anew (a narrower window, a larger text size,
 * the page's font arriving, the page going to a printer).
 * The letter's parent is its paragraph, and that one's parent the text.
 */
export function useFoot(svg: React.RefObject<SVGSVGElement | null>): number {
  const [foot, setFoot] = useState(0);
  useLayoutEffect(() => {
    const el = svg.current;
    const text = el?.parentElement?.parentElement;
    if (!el || !text) return;
    let gone = false;
    const measure = () => {
      if (!gone) setFoot(gapUnder(el, text));
    };
    measure();
    document.fonts?.ready.then(measure);
    const watch = typeof ResizeObserver === 'undefined' ? null : new ResizeObserver(measure);
    watch?.observe(text);
    // on its way to a printer the page is laid out at the paper's width,
    // and printed as it stands when this returns: so measured at once
    const paper = typeof matchMedia === 'undefined' ? null : matchMedia('print');
    const onPaper = () => {
      if (!gone) flushSync(() => setFoot(gapUnder(el, text)));
    };
    paper?.addEventListener?.('change', onPaper);
    return () => {
      gone = true;
      watch?.disconnect();
      paper?.removeEventListener?.('change', onPaper);
    };
  }, [svg]);
  return foot;
}

/* ---------- letters set in the visitor's own font ---------- */

const SWEEP_TIME = 1.5;
const GLYPH_HEIGHT = 100; // the ink's height in the square, like a capital's
const BAND = 32; // width of the pen's sweep

/** The script a letter is written in, or null if not one we set by font. */
function scriptOf(text: string): GlyphScript | null {
  if (/\p{Script=Arabic}/u.test(text)) return 'arabic';
  if (/\p{Script=Devanagari}/u.test(text)) return 'devanagari';
  if (/\p{Script=Thai}/u.test(text)) return 'thai';
  if (/\p{Script=Ethiopic}/u.test(text)) return 'ethiopic';
  if (/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u.test(text)) return 'cjk';
  return null;
}

/**
 * The pen's path across the square: up and down in columns, from the right
 * for Arabic script and from the left otherwise; Chinese and Japanese row
 * by row from the top, as their strokes run.
 */
function sweepFor(script: GlyphScript, rtl: boolean): string {
  const at = [24, 56, 88, 120, 152];
  if (script === 'cjk') return at.map((y, i) => (i ? 'L' : 'M') + (i % 2 ? '165 ' : '-5 ') + y + ' H' + (i % 2 ? '-5' : '165')).join(' ');
  const xs = rtl ? at.map((x) => SQUARE - x + 8) : at.map((x) => x - 8);
  return xs.map((x, i) => (i ? 'L' : 'M') + x + (i % 2 ? ' 165 V-5' : ' -5 V165')).join(' ');
}

export function glyphLetter(text: string): GlyphLetter | null {
  const script = scriptOf(text);
  if (!script) return null;
  const rtl = script === 'arabic';
  const inkAt = SWEEP_TIME;
  const frameAt = inkAt + GILT_START;
  return {
    text,
    script,
    rtl,
    sweep: sweepFor(script, rtl),
    sweepTime: SWEEP_TIME,
    giltAt: +(inkAt + GILT_START).toFixed(3),
    inkAt,
    frame: FRAMES[(text.codePointAt(0) ?? 0) % FRAMES.length],
    frameAt: +frameAt.toFixed(3),
    ornamentAt: +(frameAt + FRAME_TIME * 0.7).toFixed(3),
    vines: vinesFor(text, inkAt + VINES_AFTER),
  };
}

/** Width of the band (square units) the vines keep clear round a glyph. */
export const GLYPH_HALO = 2 * HALO;
export { BAND };

/**
 * Sets a font-drawn letter in the middle of its square: measures the ink
 * of the text (not its font box) once its font is ready, and scales and
 * centres every [data-fit] group of the svg to it. Until then the letter
 * is hidden (the square keeps its size, so nothing moves).
 */
export function useFitGlyph(svg: React.RefObject<SVGSVGElement | null>, text: string | null) {
  useLayoutEffect(() => {
    const el = svg.current;
    const sample = el?.querySelector<SVGTextElement>('text[data-measure]');
    if (!el || !sample || !text) return;
    let gone = false;
    const fit = () => {
      if (gone) return;
      const ctx = document.createElement('canvas').getContext('2d');
      if (!ctx) return;
      const style = getComputedStyle(sample);
      ctx.font = `${style.fontWeight} 100px ${style.fontFamily}`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'alphabetic';
      const m = ctx.measureText(text);
      const x0 = -m.actualBoundingBoxLeft;
      const x1 = m.actualBoundingBoxRight;
      const y0 = -m.actualBoundingBoxAscent;
      const y1 = m.actualBoundingBoxDescent;
      const w = Math.max(1, x1 - x0);
      const h = Math.max(1, y1 - y0);
      // as tall as a Latin capital (100), or as wide as fits, whichever is less
      const size = Math.min((SQUARE - 2 * INSIDE - 12) / w, GLYPH_HEIGHT / h, 3.2);
      const tx = SQUARE / 2 - ((x0 + x1) / 2) * size;
      const ty = SQUARE / 2 - ((y0 + y1) / 2) * size;
      const place = `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) scale(${size.toFixed(4)})`;
      el.querySelectorAll('[data-fit]').forEach((g) => g.setAttribute('transform', place));
      el.querySelectorAll('.free-initial-glyph-halo').forEach((t) => t.setAttribute('stroke-width', (GLYPH_HALO / size).toFixed(2)));
      // an attribute React does not manage, so a re-render keeps it
      el.setAttribute('data-fitted', '');
    };
    if (document.fonts?.ready) document.fonts.ready.then(fit);
    else fit();
    return () => {
      gone = true;
    };
  }, [svg, text]);
}
