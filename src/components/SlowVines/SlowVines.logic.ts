/**
 * SlowVines logic — measuring the frame, and playing two and a half minutes of
 * growth cheaply. Every part is a Web Animation laid out over the whole
 * two and a half minutes, but held paused: a timer moves them on twice a second, so
 * the browser updates the page twice a second rather than every frame
 * (a running animation is serviced every frame even while it waits out
 * its delay or holds still). Only while a leaf, bud or blossom is opening
 * (a second or two) does its animation run freely, so it opens smoothly.
 * While the tab is hidden the timer stops and nothing moves; it goes on
 * where it stopped. On a resize the vines are drawn again for the new
 * frame and put back to the same moment. When everything has grown the
 * timer ends. Reduced motion shows the vines fully grown at once.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { SLOW_TOTAL, slowVines, type PacePoint, type SlowFrame, type SlowVines } from '@/lib/slow-vines';
import type { SlowVinesTest } from './SlowVines.types';

/** How often the paused growth is moved on (ms). */
const TICK = 500;

/** Test-only: ?vines=60 runs the timeline sixty times faster. */
export function readTest(search: string): SlowVinesTest {
  const speed = Number(new URLSearchParams(search).get('vines'));
  return { speed: Number.isFinite(speed) && speed > 0 ? speed : 1 };
}

/** A stem's draw as keyframes: hidden until the phase starts, then its
 *  uneven pace, its spurts and its pauses. */
export function stemKeyframes(pace: PacePoint[], startAt: number): Keyframe[] {
  const total = startAt + SLOW_TOTAL;
  const frames: Keyframe[] = [{ offset: 0, strokeDashoffset: 1, easing: 'linear' }];
  pace.forEach((point) => {
    frames.push({ offset: Math.min(1, (startAt + point.t) / total), strokeDashoffset: 1 - point.p, easing: 'linear' });
  });
  frames.push({ offset: 1, strokeDashoffset: 1 - pace[pace.length - 1].p });
  return frames;
}

/**
 * Measure the frame (the SVG's parent) and its corner, draw the vines for
 * it, and keep the growth's clock: time the tab has been visible since
 * the page opened.
 */
export function useSlowVines(startAt: number) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [frame, setFrame] = useState<SlowFrame | null>(null);
  const [still, setStill] = useState(false);
  const clock = useRef({ active: 0, since: 0 as number | null });
  /** Set by the growth: stops or restarts it when the tab hides or shows. */
  const onShown = useRef<((shown: boolean) => void) | null>(null);
  const vines: SlowVines | null = useMemo(() => (frame ? slowVines(frame) : null), [frame]);

  // the clock, and the pause while the tab is hidden
  useEffect(() => {
    setStill(window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    clock.current = { active: 0, since: document.hidden ? null : performance.now() };
    const onVisibility = () => {
      const c = clock.current;
      if (document.hidden) {
        if (c.since !== null) c.active += performance.now() - c.since;
        c.since = null;
      } else if (c.since === null) {
        c.since = performance.now();
      }
      onShown.current?.(!document.hidden);
    };
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  // the frame's size, measured again when it changes
  useEffect(() => {
    const svg = svgRef.current;
    const box = svg?.parentElement;
    if (!svg || !box) return;
    let timer = 0;
    const measure = () => {
      const corner = box.querySelector('.about-corner')?.getBoundingClientRect().width ?? 0;
      const next = { w: Math.round(box.clientWidth), h: Math.round(box.clientHeight), corner: Math.round(corner) };
      setFrame((prev) => (prev && Math.abs(prev.w - next.w) < 2 && Math.abs(prev.h - next.h) < 2 && prev.corner === next.corner ? prev : next));
    };
    const observer = new ResizeObserver(() => {
      clearTimeout(timer);
      timer = window.setTimeout(measure, 150);
    });
    measure();
    observer.observe(box);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, []);

  // the growth: one paused animation per part, moved on by a timer
  useEffect(() => {
    const svg = svgRef.current;
    if (!svg || !vines) return;
    if (still) {
      svg.dataset.ready = '';
      return;
    }
    const { speed } = readTest(window.location.search);
    const ms = (s: number) => (s * 1000) / speed;
    const now = () => {
      const c = clock.current;
      return c.active + (c.since === null ? 0 : performance.now() - c.since);
    };
    const end = ms(startAt + SLOW_TOTAL);
    const stems: Animation[] = [];
    const parts: { anim: Animation; start: number; stop: number; state: 'unset' | 'waiting' | 'open' }[] = [];
    svg.querySelectorAll<SVGPathElement>('[data-stem]').forEach((el) => {
      const stem = vines.stems[Number(el.dataset.stem)];
      stems.push(el.animate(stemKeyframes(stem.pace, startAt), { duration: end, fill: 'both' }));
    });
    svg.querySelectorAll<SVGElement>('[data-at]').forEach((el) => {
      const kind = el.dataset.kind;
      const keyframes: Keyframe[] =
        kind === 'bloom'
          ? [{ opacity: 0, transform: 'scale(0.1) rotate(-60deg)' }, { opacity: 1, transform: 'none' }]
          : kind === 'dot'
            ? [{ opacity: 0, transform: 'scale(0)' }, { opacity: 1, transform: 'none' }]
            : [{ transform: 'scale(0) rotate(-25deg)' }, { transform: 'none' }];
      const delay = ms(startAt + Number(el.dataset.at));
      const duration = Math.max(250, (kind === 'bloom' ? 1600 : kind === 'dot' ? 900 : 2600) / Math.sqrt(speed));
      const anim = el.animate(keyframes, { delay, duration, easing: kind === 'bloom' ? 'cubic-bezier(0.3, 1.3, 0.5, 1)' : 'ease-out', fill: 'both' });
      parts.push({ anim, start: delay, stop: delay + duration, state: 'unset' });
    });
    const all = [...stems, ...parts.map((p) => p.anim)];
    all.forEach((a) => a.pause());

    let timer = 0;
    const tick = () => {
      const t = now();
      for (const a of stems) a.currentTime = Math.min(t, end);
      // each part is touched only when its state changes: hidden until
      // due, then it plays on its own, smoothly, until it is open
      for (const p of parts) {
        if (p.anim.playState === 'running' || p.state === 'open') continue;
        if (t < p.start - TICK) {
          if (p.state === 'unset') p.anim.currentTime = t;
          p.state = 'waiting';
        } else if (t < p.stop) {
          p.anim.currentTime = t;
          p.anim.play();
        } else {
          p.anim.currentTime = p.stop;
          p.state = 'open';
        }
      }
      if (t >= end + 3000) {
        clearInterval(timer); // all grown: nothing more to do
        timer = 0;
      }
    };
    const start = () => {
      if (timer || now() >= end + 3000) return;
      tick();
      timer = window.setInterval(tick, TICK);
    };
    const stop = () => {
      clearInterval(timer);
      timer = 0;
      for (const p of parts) if (p.anim.playState === 'running') p.anim.pause();
    };
    onShown.current = (shown) => (shown ? start() : stop());
    tick();
    if (!document.hidden) start();
    // the moment the phase began, for the hummingbird's visits
    svg.dataset.began = String(performance.now() - now() + ms(startAt));
    svg.dataset.speed = String(speed);
    svg.dataset.ready = '';
    return () => {
      stop();
      onShown.current = null;
      all.forEach((a) => a.cancel());
    };
  }, [vines, still, startAt]);

  return { svgRef, frame, vines };
}
