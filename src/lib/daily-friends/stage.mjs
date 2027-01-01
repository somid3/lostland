/**
 * The stage the friends play on: draws one scene into an <svg> and moves it
 * with the Web Animations API. A scene is a short play of T seconds. Every
 * moving thing gets its own track whose keys are [second, value…], so all
 * tracks stay in step and the whole scene can rest at its best moment (the
 * `pose`): that is where it ends after `plays` times, and all it shows to
 * people who ask for less motion.
 */
import { draw, KINDS, REACH, SHOULDER, SHY } from './cast.mjs';
import { P, rnd } from './props.mjs';

const NS = 'http://www.w3.org/2000/svg';
/**
 * @typedef {{ T: number, pose: number, go: Function, x?: number, gap?: number, size?: number, clip?: boolean, calm?: boolean }} Scene
 *   gap: how far apart two friends stand; clip: they hide below the card's edge; calm: tails and ears keep still
 */

/** The clip keeps whatever rises or hides below the card's edge out of sight. */
const frame = (uid, act, flip) =>
  `<defs><radialGradient id="friends-glow"><stop offset="0" stop-color="#ffd36b" stop-opacity=".62"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient><clipPath id="${uid}"><path d="M-200-200H200V0H-200Z"/></clipPath></defs><g ${flip ? 'transform="scale(-1 1)"' : ''}><g clip-path="url(#${uid})" data-j="sky"></g><g data-j="back"></g><g ${act.clip ? `clip-path="url(#${uid})"` : ''} data-j="cast"></g><g data-j="front"></g></g>`;

/** How long a scene takes to come to rest, in seconds. */
const SLOWING = 0.9;

/**
 * Plays a scene and returns a way to end it.
 * @param {SVGSVGElement} svg
 * @param {Scene} act
 * @param {string[]} kinds one animal or two, by their names in KINDS
 * @param {{ still?: boolean, flip?: boolean, plays?: number, day?: number }} [options]
 *   still: only the pose; flip: mirrored, for right-to-left pages; plays: how
 *   many times before it rests (it never rests without it); day: which day of
 *   the Fast, 1 to 19, for the scenes that count them
 */
export const play = (svg, act, kinds, { still = false, flip = false, plays = Infinity, day = 1 } = {}) => {
  const n = kinds.length;
  const T = act.T,
    anims = [],
    uid = `c${Math.random().toString(36).slice(2, 8)}`;
  svg.innerHTML = frame(uid, act, flip);
  const q = (r, j) => r.querySelector(`[data-j="${j}"]`);
  const layer = { sky: q(svg, 'sky'), back: q(svg, 'back'), cast: q(svg, 'cast'), front: q(svg, 'front') };

  const run = (el, prop, keys, o = {}) => {
    const len = o.T || T,
      k = keys.filter(Boolean).sort((a, b) => a[0] - b[0]);
    if (k[0][0] > 0) k.unshift([0, ...k[0].slice(1)]);
    if (k.at(-1)[0] < len) k.push([len, ...k.at(-1).slice(1)]);
    const a = el.animate(
      k.map(([t, v, e]) => ({ offset: Math.min(1, Math.max(0, t / len)), [prop]: v, easing: e || 'ease-in-out' })),
      { duration: len * 1000, iterations: Infinity, delay: -(o.at || 0) * 1000, fill: 'both' },
    );
    anims.push(a);
  };
  const easeOf = (k, n_) => (typeof k[n_] === 'string' ? k[n_] : undefined);
  const c = {
    T,
    day,
    run,
    rot: (el, keys, o) =>
      run(
        el,
        'rotate',
        keys.filter(Boolean).map((k) => [k[0], `${k[1]}deg`, easeOf(k, 2)]),
        o,
      ),
    mv: (el, keys, o) =>
      run(
        el,
        'translate',
        keys.filter(Boolean).map((k) => [k[0], `${k[1].toFixed(2)}px ${k[2].toFixed(2)}px`, easeOf(k, 3)]),
        o,
      ),
    sc: (el, keys, o) =>
      run(
        el,
        'scale',
        keys.filter(Boolean).map((k) => [k[0], `${k[1]} ${typeof k[2] === 'number' ? k[2] : k[1]}`, easeOf(k, 3) || easeOf(k, 2)]),
        o,
      ),
    op: (el, keys, o) =>
      run(
        el,
        'opacity',
        keys.filter(Boolean).map((k) => [k[0], k[1], easeOf(k, 2)]),
        o,
      ),
    /* seen only between t0 and t1 */
    on: (el, t0, t1, f = 0.18) =>
      c.op(el, [t0 > 0 && [0, 0], t0 > 0 && [t0, 0, 'linear'], [t0 + (t0 > 0 ? f : 0), 1], [t1 >= T ? T : t1 - f, 1, 'linear'], t1 < T && [t1, 0], t1 < T && [T, 0]]),
    /* several windows: on(el) where list = [[from,to],…] */
    flick: (el, list, yes = 1) => {
      const no = 1 - yes,
        k = [[0, no, 'step-end']];
      list.forEach(([x, y]) => k.push([x, yes, 'step-end'], [Math.min(y, T), no, 'step-end']));
      c.op(el, k);
    },
    pop: (el, t0, t1 = T, f = 0.35) => c.sc(el, [[0, 0], [t0, 0], [t0 + f * 0.7, 1.22], [t0 + f, 1], t1 < T ? [t1 - 0.25, 1] : [T - 0.3, 1], [Math.min(t1, T - 0.05), 0], [T, 0]]),
    add: (where, x, y, body) => {
      const g = document.createElementNS(NS, 'g');
      g.setAttribute('transform', `translate(${x} ${y})`);
      g.innerHTML = `<g>${body}</g>`;
      (layer[where] || where).append(g);
      return g.firstElementChild;
    },
    /* something small that rises and fades: hearts, notes, Zs */
    float: (body, x, y, t0, dur = 1.7, dx = 3, dy = -17, k = 1, where = 'front') => {
      const e = c.add(where, x, y, body);
      c.mv(e, [[t0, 0, 0, 'ease-out'], [t0 + dur, dx, dy]]);
      c.sc(e, [[0, 0], [t0, 0], [t0 + dur * 0.28, k * 1.1], [t0 + dur * 0.45, k], [t0 + dur, k * 0.9], [t0 + dur + 0.02, 0]]);
      c.op(e, [[0, 0], [t0, 0], [t0 + dur * 0.15, 1], [t0 + dur * 0.68, 1], [t0 + dur, 0], [T, 0]]);
      return e;
    },
    heart: (x, y, t0, o = {}) => c.float(P.heart(o.c), x, y, t0, 1.9, o.dx ?? 3, -16, o.k || 1),
    spark: (x, y, t0, col) => {
      const e = c.add('front', x, y, P.spark(col));
      c.sc(e, [[0, 0.2], [t0, 0.2, 'ease-out'], [t0 + 0.4, 1.15], [T, 1.15]]);
      c.op(e, [[0, 0], [t0, 0, 'step-end'], [t0 + 0.02, 1], [t0 + 0.28, 1], [t0 + 0.5, 0], [T, 0]]);
    },
    note: (x, y, t0, i = 0, dx = 5) =>
      c.float(`<g transform="scale(${flip ? -1 : 1} 1)">${P.note(['#8a6fd0', '#e0708f', '#3f9fc9', '#e29a35'][i % 4])}</g>`, x, y, t0, 1.8, dx, -19, 0.95),
    /* a smooth flight through points [t,x,y]; `turn` also points it where it is going */
    fly: (el, pts, turn) => {
      const at = (i) => pts[Math.max(0, Math.min(pts.length - 1, i))],
        mk = [],
        rk = [];
      let prev = 0;
      for (let i = 0; i < pts.length - 1; i++)
        for (let j = 0; j < 7; j++) {
          const u = j / 7,
            [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
          const f = (d) => 0.5 * (2 * p1[d] + (p2[d] - p0[d]) * u + (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u * u + (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u ** 3);
          const g = (d) => 0.5 * (p2[d] - p0[d] + 2 * (2 * p0[d] - 5 * p1[d] + 4 * p2[d] - p3[d]) * u + 3 * (3 * p1[d] - p0[d] - 3 * p2[d] + p3[d]) * u * u);
          const t = p1[0] + (p2[0] - p1[0]) * u;
          mk.push([t, f(1), f(2), 'linear']);
          if (Math.hypot(g(1), g(2)) > 0.5) {
            let a = (Math.atan2(g(2), g(1)) * 180) / Math.PI;
            while (a - prev > 180) a -= 360;
            while (a - prev < -180) a += 360;
            prev = a;
          }
          rk.push([t, prev, 'linear']);
        }
      const last = pts.at(-1);
      mk.push([last[0], last[1], last[2], 'linear']);
      rk.push([last[0], turn === 'flat' ? 0 : prev, 'linear']);
      c.mv(el, mk);
      if (turn) c.rot(el, rk);
    },
    /* a thrown thing: keys along an arc h high */
    arc: (t0, [x0, y0], t1, [x1, y1], h) =>
      Array.from({ length: 9 }, (_, i) => {
        const u = i / 8;
        return [t0 + (t1 - t0) * u, x0 + (x1 - x0) * u, y0 + (y1 - y0) * u - 4 * h * u * (1 - u), 'linear'];
      }),
    wig: (t0, t1, n_, amp, base = 0) => Array.from({ length: n_ + 1 }, (_, i) => [t0 + ((t1 - t0) * i) / n_, i === 0 || i === n_ ? base : base + (i % 2 ? amp : -amp)]),
  };

  /* an actor: d is +1 when its friend (or the free side) is to the right. 'i' is the arm on that side */
  const actor = (kind, x, d, seed) => {
    const k = KINDS[kind],
      s = k.s * (act.size || 1);
    const g = document.createElementNS(NS, 'g');
    g.setAttribute('transform', `translate(${x} 0) scale(${s})`);
    g.innerHTML = draw(kind);
    layer.cast.append(g);
    const j = (name) => q(g, name),
      side = { i: d > 0 ? 'R' : 'L', o: d > 0 ? 'L' : 'R' },
      m = { i: d, o: -d };
    const sx = k.bird ? 9.4 : SHOULDER,
      sy = k.bird ? 18 : SHY;
    const a = {
      k,
      s,
      x,
      d,
      g,
      j,
      bird: k.bird,
      name: k.name,
      top: -(k.bird ? 39.5 : 41.5) * s,
      nose: { x: x + d * 1.5 * s, y: -26.5 * s },
      mouthAt: { x: x + d * 2 * s, y: -24 * s },
      /* where a hand is when the arm is lifted: 0 hangs down, 90 is level, 180 is straight up */
      hand: (w, lift, dx = 0) => {
        const r = (lift * Math.PI) / 180;
        return [x + dx + s * m[w] * (sx + Math.sin(r) * REACH), s * (-sy + Math.cos(r) * REACH)];
      },
      aim: (w, px, py) => {
        const vx = ((px - x) / s) * m[w] - sx,
          vy = py / s + sy;
        let r = (Math.atan2(vx, vy) * 180) / Math.PI;
        if (r < -100) r += 360;
        return r;
      },
      arm: (w, keys) => {
        const f = -m[w],
          kk = keys.filter(Boolean);
        a.used[w] = 1;
        c.rot(
          j(`arm${side[w]}`),
          kk.map(([t, v, e]) => [t, f * v, e]),
        );
        c.rot(
          j(`hand${side[w]}`),
          kk.map(([t, v, e]) => [t, -f * v, e]),
        );
      },
      hold: (w, body) => c.add(j(`hand${side[w]}`), 0, 0, `<g transform="scale(${1 / s})">${body}</g>`),
      put: (slot, body, px = 0, py = 0) => c.add(j(slot), px, py, body),
      used: {},
      look: (keys) => {
        a.used.look = 1;
        c.mv(
          j('face'),
          keys.map(([t, dx, dy = 0, e]) => [t, d * dx, dy, e]),
        );
      },
      tilt: (keys) => {
        a.used.tilt = 1;
        c.rot(
          j('head'),
          keys.map(([t, v, e]) => [t, d * v, e]),
        );
      },
      nod: (keys) =>
        c.mv(
          j('head'),
          keys.map(([t, y, e]) => [t, 0, y, e]),
        ),
      lean: (keys) =>
        c.rot(
          j('torso'),
          keys.map(([t, v, e]) => [t, d * v, e]),
        ),
      walk: (keys) =>
        c.mv(
          j('walk'),
          keys.map(([t, dx, dy = 0, e]) => [t, (d * dx) / s, dy / s, e]),
        ),
      squash: (keys) => {
        a.used.sq = 1;
        c.sc(j('torso'), keys);
      },
      hops: (list) => {
        const kk = [[0, 0, 0]],
          sq = [[0, 1, 1]];
        list.forEach(([t, h = 8, len = 0.42]) => {
          kk.push([t, 0, 0, 'cubic-bezier(.2,.7,.5,1)'], [t + len / 2, 0, -h / s, 'cubic-bezier(.5,0,.8,.3)'], [t + len, 0, 0]);
          sq.push([t - 0.12, 1, 1], [t - 0.02, 1.07, 0.9], [t + len * 0.3, 0.95, 1.06], [t + len, 1.08, 0.9], [t + len + 0.16, 1, 1]);
        });
        c.mv(j('hop'), kk);
        if (!a.used.sq) a.squash(sq);
      },
      /* wings or arms beating */
      flap: (t0, t1) =>
        ['i', 'o'].forEach((w) => {
          const kk = [[0, 14]],
            nn = Math.round((t1 - t0) / 0.1);
          kk.push([t0, 14]);
          for (let i = 0; i <= nn; i++) kk.push([t0 + 0.1 * i, i % 2 ? 50 : 135]);
          kk.push([t1 + 0.25, 14]);
          a.arm(w, kk);
        }),
      mood: {},
      feel: (what, ...list) => {
        a.mood[what] = list;
      },
      finish: () => {
        if (!a.used.i)
          a.arm('i', [[0, 14], [T / 2, 19], [T, 14]]);
        if (!a.used.o)
          a.arm('o', [[0, 14], [T / 2, 19], [T, 14]]);
        if (!a.used.look)
          a.look([[0, 1], [T * 0.3, 1], [T * 0.36, -0.6], [T * 0.55, -0.6], [T * 0.61, 1]]);
        if (!a.used.sq) {
          const nn = Math.round(T / 2.6);
          c.sc(
            j('torso'),
            [[0, 1, 1], [T / nn / 2, 1.012, 0.975], [T / nn, 1, 1]],
            { T: T / nn },
          );
        }
        const M = a.mood,
          shut = M.shut || [],
          happy = M.happy || [],
          wide = M.wide || [],
          open = M.open || [],
          oh = M.oh || [];
        c.flick(j('ec'), shut);
        c.flick(j('eh'), happy);
        c.flick(j('ew'), wide);
        c.flick(
          j('eo'),
          [...shut, ...happy, ...wide].sort((p, r) => p[0] - r[0]),
          0,
        );
        c.flick(j('mo'), open);
        c.flick(j('mw'), oh);
        c.flick(
          j('ms'),
          [...open, ...oh].sort((p, r) => p[0] - r[0]),
          0,
        );
        /* blinks, two a loop */
        const blink = [];
        [0.22 + 0.2 * rnd(seed), 0.68 + 0.2 * rnd(seed + 3)].forEach((u) => blink.push([u * T - 0.08, 1, 1], [u * T, 1, 0.1], [u * T + 0.09, 1, 1]));
        const ey = j('eyes'),
          mid = k.bird ? -9 : -10.6;
        ey.style.transformOrigin = `0 ${mid}px`;
        c.sc(ey, [[0, 1, 1], ...blink, [T, 1, 1]]);
        if (k.tail && !act.calm)
          c.rot(
            j('tail'),
            [[0, -5], [0.7, 7], [1.4, -5]],
            { T: 1.4 },
          );
        if (!act.calm)
          ['earL', 'earR'].forEach(
            (e, i) =>
              j(e) &&
              c.rot(j(e), [[0, 0], [T * 0.4, 0], [T * 0.43, i ? 7 : -7], [T * 0.46, 0], [T, 0]]),
          );
        if (k.crest && !a.used.crest)
          c.rot(j('crest'), [[0, 0], [T * 0.5, 4], [T, 0]]);
      },
    };
    return a;
  };

  const cast = [];
  if (n === 1) {
    const a = actor(kinds[0], act.x ?? -11, 1, 1);
    cast.push(a);
    act.go(c, a);
  } else {
    /* two friends stand so that two level arms just meet */
    const [ka, kb] = kinds.map((k) => KINDS[k]),
      sz = act.size || 1,
      reach = (k) => k.s * sz * ((k.bird ? 9.4 : SHOULDER) + REACH);
    const ra = reach(ka),
      rb = reach(kb),
      gap = (act.gap ?? 2) + (ka.wide || 0) + (kb.wide || 0),
      xa = -(ra + rb + gap) / 2,
      xb = -xa;
    const a = actor(kinds[0], xa, 1, 2),
      b = actor(kinds[1], xb, -1, 7);
    /* where their hands meet */
    c.meet = { x: xa + ra + gap / 2, y: -19 * sz * ((ka.s + kb.s) / 2) };
    cast.push(a, b);
    act.go(c, a, b);
  }
  cast.forEach((a) => a.finish());
  const freeze = (sec) =>
    anims.forEach((an) => {
      an.pause();
      an.currentTime = sec * 1000;
    });
  const stop = new AbortController();
  /* the last time round, everything slows down together and rests at the pose */
  const rest = (from) => {
    const t0 = performance.now();
    const step = (now) => {
      if (stop.signal.aborted) return;
      const u = Math.min(SLOWING, Math.max(0, (now - t0) / 1000));
      freeze(from + u - (u * u) / (2 * SLOWING));
      if (u < SLOWING) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  };
  const start = () => {
    const t0 = document.timeline.currentTime;
    anims.forEach((an) => {
      an.play();
      an.startTime = t0;
    });
    if (plays === Infinity) return;
    const from = (plays - 1) * T + act.pose - SLOWING / 2,
      timer = setTimeout(() => rest(from), from * 1000);
    stop.signal.addEventListener('abort', () => clearTimeout(timer));
  };
  if (still) freeze(act.pose);
  else if (document.hidden) {
    /* opened in a tab behind: wait until someone is there to see it */
    freeze(0);
    document.addEventListener('visibilitychange', start, { once: true, signal: stop.signal });
  } else start();
  return {
    freeze,
    end: () => {
      stop.abort();
      anims.forEach((an) => an.cancel());
      svg.innerHTML = '';
    },
  };
};
