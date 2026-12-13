/**
 * HummingBird logic — the tour and the flight. The bird sets off from a
 * branch on the left of the letter and visits 20 places: branches on
 * either side, open air round the letter where it hovers, close to the
 * viewer, and deep among the branches behind them; it rests, then goes
 * round again. Twice a round it comes to the newest growth of the slow
 * vines. Positions are measured on the page at each take-off, so it
 * stays on its branches at any width and in either writing direction.
 */
import { useEffect, useRef } from 'react';
import type { CornerPoint, Pose, Stop } from './HummingBird.types';

/** The 20 places of one round, after the first branch on the left. */
export const TOUR: Stop[] = [
  { kind: 'hover', fx: 0.5, fy: 0.05 },
  { kind: 'perch', side: 'right', n: 0 },
  { kind: 'near', fx: 0.64, fy: 0.36, scale: 2 },
  { kind: 'behind', corner: 'tr', x: 150, y: 62 },
  { kind: 'perch', side: 'right', n: 1 },
  { kind: 'hover', fx: 0.5, fy: 0.97 },
  { kind: 'behind', corner: 'bl', x: 62, y: 140 },
  { kind: 'perch', side: 'left', n: 1 },
  { kind: 'near', fx: 0.3, fy: 0.58, scale: 2.3 },
  { kind: 'vine', side: 'right' },
  { kind: 'behind', corner: 'br', x: 140, y: 58 },
  { kind: 'perch', side: 'right', n: 2 },
  { kind: 'hover', fx: 0.5, fy: 0.03 },
  { kind: 'near', fx: 0.5, fy: 0.5, scale: 2.7 },
  { kind: 'behind', corner: 'tl', x: 58, y: 132 },
  { kind: 'perch', side: 'left', n: 2 },
  { kind: 'vine', side: 'left' },
  { kind: 'perch', side: 'right', n: 3 },
  { kind: 'hover', fx: 0.5, fy: 0.96 },
  { kind: 'perch', side: 'left', n: 0 },
];

/** How long it stays at each kind of stop (ms), before the next. */
const STAY: Record<Stop['kind'], [number, number]> = {
  perch: [2200, 3400],
  hover: [1300, 2300],
  near: [1600, 2400],
  behind: [1200, 1900],
  vine: [1600, 2600],
};
/** The rest on a branch after a round, before the next. */
const REST = 9000;
/** The bird's own size at scale 1, and where its feet are in it (px). */
export const BIRD = { w: 44, h: 36, footX: 20, footY: 31 };

/** A point in a corner's drawing, in pixels from the frame's top left. */
function cornerToFrame(frame: HTMLElement, p: CornerPoint): { x: number; y: number } | null {
  const svg = frame.querySelector<SVGSVGElement>(`.about-corner--${p.corner}`);
  const ctm = svg?.getScreenCTM();
  if (!svg || !ctm) return null;
  const at = new DOMPoint(p.x, p.y).matrixTransform(ctm);
  const box = frame.getBoundingClientRect();
  return { x: at.x - box.left, y: at.y - box.top };
}

/**
 * The newest grown place of the slow vines on one side (SlowVines marks
 * them with data-visit, the phase second each has grown by), in frame
 * pixels; null before anything there has grown.
 */
function newestGrowth(frame: HTMLElement, side: 'left' | 'right'): { x: number; y: number } | null {
  const svg = frame.querySelector<SVGSVGElement>('.slow-vines');
  const ctm = svg?.getScreenCTM();
  if (!svg || !ctm || svg.dataset.began === undefined) return null;
  const now = ((performance.now() - Number(svg.dataset.began)) / 1000) * Number(svg.dataset.speed ?? 1);
  const box = frame.getBoundingClientRect();
  let best: { x: number; y: number; at: number } | null = null;
  for (const el of svg.querySelectorAll<SVGCircleElement>('[data-visit]')) {
    const at = Number(el.dataset.visit);
    if (at > now) continue;
    const p = new DOMPoint(el.cx.baseVal.value, el.cy.baseVal.value).matrixTransform(ctm);
    const x = p.x - box.left;
    if ((side === 'left') !== x < box.width / 2) continue;
    if (!best || at > best.at) best = { x, y: p.y - box.top, at };
  }
  return best;
}

/** Where a stop is, on the page as it stands now. */
export function locate(frame: HTMLElement, stop: Stop, perches: CornerPoint[]): Pose {
  const w = frame.clientWidth;
  const h = frame.clientHeight;
  const place = (fx: number, fy: number) => ({ x: fx * w, y: fy * h });
  if (stop.kind === 'hover') return { ...place(stop.fx, stop.fy), scale: 1, back: false };
  if (stop.kind === 'near') return { ...place(stop.fx, stop.fy), scale: stop.scale, back: false };
  if (stop.kind === 'vine') return { ...(newestGrowth(frame, stop.side) ?? place(stop.side === 'left' ? 0.05 : 0.95, 0.5)), scale: 1, back: false };
  if (stop.kind === 'behind') return { ...(cornerToFrame(frame, stop) ?? place(0.5, 0.5)), scale: 0.78, back: true };
  const seats = perches
    .map((p) => cornerToFrame(frame, p))
    .filter((p): p is { x: number; y: number } => p !== null)
    .filter((p) => (stop.side === 'left' ? p.x < w / 2 : p.x >= w / 2))
    .sort((a, b) => a.y - b.y || a.x - b.x);
  // perches 0–3 spread from the top of that side to the bottom
  const seat = seats.length ? seats[Math.round(((stop.n % 4) * (seats.length - 1)) / 3)] : place(stop.side === 'left' ? 0.08 : 0.92, 0.5);
  return { ...seat, scale: 1, back: false };
}

const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2);
const between = ([lo, hi]: [number, number]) => lo + Math.random() * (hi - lo);

/**
 * Fly the bird round its tour. Each frame writes the bird's transform and
 * its state ("perched", "hovering" or "flying", and "back" when it is
 * behind the branches) straight onto the element, with no re-render.
 * With reduced motion it simply sits on the first branch on the left.
 */
export function useHummingBird(perches: CornerPoint[], arriveAt: number) {
  const birdRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const bird = birdRef.current;
    const frame = bird?.parentElement;
    if (!bird || !frame) return;
    // test only: ?bird=0 keeps it away, to measure the page without it
    if (new URLSearchParams(window.location.search).get('bird') === '0') return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const first: Stop = { kind: 'perch', side: 'left', n: 0 };

    let facing = 1; // 1 = facing right
    const draw = (p: Pose, tilt: number, state: string) => {
      bird.style.transform = `translate3d(${(p.x - BIRD.footX).toFixed(1)}px, ${(p.y - BIRD.footY).toFixed(1)}px, 0) scale(${(p.scale * facing).toFixed(3)}, ${p.scale.toFixed(3)}) rotate(${tilt.toFixed(1)}deg)`;
      bird.dataset.state = state;
      bird.dataset.layer = p.back ? 'back' : 'front';
    };
    const faceCentre = (p: Pose) => {
      facing = p.x < frame.clientWidth / 2 ? 1 : -1;
    };

    if (still) {
      const p = locate(frame, first, perches);
      faceCentre(p);
      draw(p, 0, 'perched');
      bird.dataset.shown = '';
      return;
    }

    let raf = 0;
    let timer = 0;
    let stopped = false;
    let pose: Pose = locate(frame, first, perches);
    let turn = 1;

    // one flight, along a gentle curve, then a stay at the stop
    const fly = (to: Stop, after: () => void) => {
      const from = pose;
      const end = locate(frame, to, perches);
      const dx = end.x - from.x;
      const dy = end.y - from.y;
      const dist = Math.hypot(dx, dy);
      if (Math.abs(dx) > 4) facing = dx > 0 ? 1 : -1;
      turn = -turn;
      const cx = (from.x + end.x) / 2 - (dy / (dist || 1)) * dist * 0.22 * turn;
      const cy = (from.y + end.y) / 2 + (dx / (dist || 1)) * dist * 0.22 * turn - dist * 0.08;
      const time = Math.min(1900, Math.max(650, 380 + dist * 2.4 + Math.abs(end.scale - from.scale) * 350));
      const t0 = performance.now();
      const step = (now: number) => {
        if (stopped) return;
        const t = Math.min(1, (now - t0) / time);
        const e = ease(t);
        const u = 1 - e;
        const x = u * u * from.x + 2 * u * e * cx + e * e * end.x;
        const y = u * u * from.y + 2 * u * e * cy + e * e * end.y;
        const scale = from.scale + (end.scale - from.scale) * e;
        // it changes layer halfway, as it passes the branches
        const back = t < 0.5 ? from.back : end.back;
        const lean = Math.sin(t * Math.PI) * 18;
        draw({ x, y, scale, back }, lean, 'flying');
        if (t < 1) raf = requestAnimationFrame(step);
        else {
          pose = end;
          after();
        }
      };
      raf = requestAnimationFrame(step);
    };

    // a stay: sitting still on a branch, or hovering with a slight bob
    const stay = (stop: Stop, ms: number, next: () => void) => {
      if (stop.kind === 'perch') {
        faceCentre(pose);
        draw(pose, 0, 'perched');
        timer = window.setTimeout(next, ms);
        return;
      }
      const t0 = performance.now();
      let glanced = stop.kind === 'near'; // close up, it keeps its eye on you
      const bob = (now: number) => {
        if (stopped) return;
        const s = (now - t0) / 1000;
        if (!glanced && now - t0 > ms / 2) {
          facing = -facing; // a glance back the other way
          glanced = true;
        }
        draw({ ...pose, x: pose.x + Math.sin(s * 2.1) * 2, y: pose.y + Math.sin(s * 5.3) * 3 }, -14, 'hovering');
        if (now - t0 < ms) raf = requestAnimationFrame(bob);
        else next();
      };
      raf = requestAnimationFrame(bob);
    };

    const round = (i: number) => {
      if (i >= TOUR.length) {
        timer = window.setTimeout(() => round(0), REST);
        return;
      }
      fly(TOUR[i], () => stay(TOUR[i], between(STAY[TOUR[i].kind]), () => round(i + 1)));
    };

    // it comes in from beyond the left edge to its first branch, once the
    // branches have grown, and sits a moment before setting off
    timer = window.setTimeout(() => {
      const seat = locate(frame, first, perches);
      pose = { x: -60, y: seat.y - 40, scale: 1, back: false };
      bird.dataset.shown = '';
      fly(first, () => stay(first, 2600, () => round(0)));
    }, arriveAt * 1000);

    return () => {
      stopped = true;
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [perches, arriveAt]);

  return birdRef;
}
