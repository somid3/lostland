/**
 * The thirty everyday scenes, each for one friend and for two. `a` is the
 * friend on the left and `b` the one on the right (mirrored in right-to-left
 * languages). T is how long a scene lasts in seconds, `pose` its best moment:
 * where it comes to rest, and all that is shown to people who ask for less
 * motion. `x` is where a single friend stands; that stage runs from -45 to 45.
 */
import { line } from './cast.mjs';
import { COLORS, GOLD, LEAF, MINT, P, PINK, RED, SKY, rnd } from './props.mjs';

const comeIn = (c, a, t0) => {
  if (a.bird) {
    a.walk([[t0, -130, -48], [t0 + 1, -42, -34], [t0 + 1.35, -8, -12], [t0 + 1.6, 0, 0, 'ease-in']]);
    a.lean([[t0, 16], [t0 + 1, 8], [t0 + 1.35, -12], [t0 + 1.65, 0]]);
    a.flap(t0, t0 + 1.6);
    a.squash([[t0 + 1.58, 1, 1], [t0 + 1.7, 1.12, 0.84], [t0 + 1.9, 0.96, 1.05], [t0 + 2.05, 1, 1]]);
  } else {
    a.walk([[t0, -125, 0, 'linear'], [t0 + 1.6, 0, 0]]);
    a.hops([0, 1, 2, 3].map((i) => [t0 + i * 0.4, 11, 0.4]));
    a.arm('i', [[t0, 30], ...c.wig(t0, t0 + 1.6, 8, 35, 60), [t0 + 1.9, 14]]);
    a.arm('o', [[t0, 30], ...c.wig(t0, t0 + 1.6, 8, 35, 60), [t0 + 1.9, 14]]);
  }
  c.op(a.g, [[0, 0], [t0, 0], [t0 + 0.25, 1], [c.T - 0.35, 1], [c.T, 0]]);
};
/* come and go together, for scenes that end in another place than they start */
export const fade = (c, ...els) =>
  els.forEach((e) =>
    c.op(e, [[0, 0], [0.3, 1], [c.T - 0.35, 1], [c.T, 0]]),
  );

/** @type {Record<string, { one: import('./stage.mjs').Scene, two: import('./stage.mjs').Scene }>} */
export const SCENES = {
  /* Arrive. One: Birds fly in and land; the others hop in. Two: One arrives, the other waves. */
  land: {
    one: {
      T: 6.5,
      pose: 3.4,
      go(c, a) {
        comeIn(c, a, 0.1);
        a.look([[2, 1], [2.4, -3], [3.1, -3], [3.5, 3], [4.3, 3], [4.7, 0]]);
        a.tilt([[2, 0], [2.4, -9], [3.1, -9], [3.5, 9], [4.3, 9], [4.7, 0]]);
        a.feel('happy', [4.8, 6.5]);
      },
    },
    two: {
      T: 7,
      pose: 3.6,
      go(c, a, b) {
        comeIn(c, b, 0.9);
        a.look([[0, 0], [0.9, 2.5], [5.6, 2.5], [6.2, 0]]);
        a.hops([[2.5, 9], [3, 6]]);
        a.feel('wide', [0.9, 2.4]);
        a.feel('happy', [2.5, 5.6]);
        b.feel('happy', [2.9, 5.6]);
        b.look([[2.6, 1], [3, 2.5], [6.5, 2.5]]);
        a.arm('o', [[2.4, 14], [2.8, 140], ...c.wig(2.8, 4.4, 6, 18, 140), [4.8, 14]]);
        c.heart(c.meet.x, c.meet.y - 22, 3.1);
      },
    },
  },

  /* Hand over a flower. One: Holds it out to you. Two: Gives it to the friend. */
  flower: {
    one: {
      T: 5.5,
      pose: 3,
      go(c, a) {
        const f = a.hold('i', P.flower());
        c.pop(f, 0.7, 5);
        a.arm('i', [[0, 14], [0.6, -30], [1.3, 92, 'cubic-bezier(.3,1.500,.5,1)'], [4.6, 92], [5.2, 14]]);
        a.look([[0, -2], [0.8, 2], [1.6, 0], [5, 0]]);
        a.tilt([[1.4, 0], [1.8, 8], [4.4, 8], [4.9, 0]]);
        a.feel('happy', [1.7, 4.6]);
        a.hops([[2, 5]]);
        c.heart(a.x + 2, a.top - 5, 2.2);
      },
    },
    two: {
      T: 6.5,
      pose: 4,
      go(c, a, b) {
        const A = a.hand('i', 84),
          B = b.hand('i', 84),
          f = c.add('front', 0, 0, P.flower());
        c.mv(f, [[0, ...a.hand('i', 20)], [0.5, ...a.hand('i', 20)], [1.2, ...A], [2.3, ...A], [2.9, ...B], [3.6, ...B], [4, ...b.hand('i', 112)], [6.1, ...b.hand('i', 112)]]);
        c.pop(f, 0.3, 6.3);
        a.arm('i', [[0.5, 20], [1.2, 84], [3, 84], [3.6, 14]]);
        b.arm('i', [[1.5, 14], [2.2, 84], [3.6, 84], [4, 112], [6, 112], [6.4, 14]]);
        a.look([[0, 2], [6.5, 2]]);
        b.look([[0, 0], [0.8, 2.5], [6, 2.5]]);
        b.feel('wide', [1, 2.7]);
        b.feel('happy', [2.9, 6.1]);
        a.feel('happy', [3.1, 6.1]);
        b.tilt([[3.4, 0], [4, 9], [5.8, 9], [6.3, 0]]);
        b.hops([[3, 6]]);
        c.heart(c.meet.x, c.meet.y - 24, 3.2);
      },
    },
  },

  /* Sleep. One: Sleeps in a nightcap, with Zs. Two: Sleep against each other under a blanket. */
  sleep: {
    one: {
      T: 6,
      pose: 3.4,
      go(c, a) {
        a.feel('shut', [0, 6]);
        a.put('hat', P.cap());
        a.nod([[0, 2.5], [1.5, 4], [3, 2.5], [4.5, 4], [6, 2.5]]);
        a.tilt([[0, 10], [3, 13], [6, 10]]);
        a.look([[0, 1.5, 1.5]]);
        a.squash([[0, 1, 1], [1.5, 1.04, 0.94], [3, 1, 1], [4.5, 1.04, 0.94], [6, 1, 1]]);
        a.arm('i', [[0, -38]]);
        a.arm('o', [[0, -38]]);
        [0, 2, 4].forEach((at) => zed(c, a, at));
      },
    },
    two: {
      T: 6,
      pose: 3.4,
      gap: -13,
      go(c, a, b) {
        [a, b].forEach((z, i) => {
          z.feel('shut', [0, 6]);
          z.lean([[0, 4]]);
          z.nod([[0, 3], [1.5, 4.2], [3, 3], [4.5, 4.2], [6, 3]]);
          z.tilt([[0, 11], [3, 13], [6, 11]]);
          z.look([[0, 1.5, 1.5]]);
          z.squash(
            i
              ? [
                  [0, 1.03, 0.95],
                  [1.5, 1, 1],
                  [3, 1.03, 0.95],
                  [4.5, 1, 1],
                  [6, 1.03, 0.95],
                ]
              : [
                  [0, 1, 1],
                  [1.5, 1.03, 0.95],
                  [3, 1, 1],
                  [4.5, 1.03, 0.95],
                  [6, 1, 1],
                ],
          );
        });
        const w = (b.x - a.x) / 2 + 13;
        const bl = c.add('front', 0, 0, P.blanket(w));
        c.sc(bl, [[0, 1, 1], [1.5, 1, 1.05], [3, 1, 1], [4.5, 1, 1.05], [6, 1, 1]]);
        zed(c, a, 0, -1);
        zed(c, b, 3, -1);
        zed(c, a, 2, -1);
        zed(c, b, 5, -1);
      },
    },
  },

  /* Sing. One: A short solo. Two: Take turns, then sing together. */
  sing: {
    one: {
      T: 5,
      pose: 3.4,
      go(c, a) {
        const o = [[0.3, 0.8], [1, 1.5], [1.8, 2.1], [2.5, 3.9]];
        a.feel('open', ...o);
        a.feel('happy', [2.4, 4.1]);
        a.tilt([[0, 0], [0.5, -7], [1.2, 7], [1.9, -7], [2.6, 8], [3.9, 8], [4.5, 0]]);
        a.arm('i', [[2.2, 14], [2.7, 105], [3.9, 112], [4.4, 14]]);
        a.arm('o', [[2.2, 14], [2.7, 60], [3.9, 66], [4.4, 14]]);
        a.squash([[0, 1, 1], [2.3, 1.05, 0.93], [2.8, 0.97, 1.05], [3.8, 0.97, 1.05], [4.3, 1, 1]]);
        c.note(12, -26, 0.5, 0);
        c.note(16, -30, 1.2, 1, 8);
        c.note(10, -34, 2.6, 2, 2);
        c.note(20, -28, 3.1, 3, 9);
      },
    },
    two: {
      T: 6,
      pose: 4.3,
      go(c, a, b) {
        a.feel('open', [0.3, 1.3], [3.3, 5]);
        b.feel('open', [1.8, 2.8], [3.3, 5]);
        a.feel('happy', [3.2, 5.2]);
        b.feel('happy', [3.2, 5.2]);
        a.look([[0, 2], [6, 2]]);
        b.look([[0, 2], [6, 2]]);
        a.tilt([[0, 0], [0.5, 9], [1.3, 9], [1.8, -4], [2.8, -4], [3.4, 10], [4.2, -6], [5, 10], [5.6, 0]]);
        b.tilt([[0, -4], [1.3, -4], [1.9, 9], [2.8, 9], [3.4, 10], [4.2, -6], [5, 10], [5.6, 0]]);
        a.arm('o', [[3, 14], [3.5, 100], [4.8, 110], [5.4, 14]]);
        b.arm('o', [[3, 14], [3.5, 100], [4.8, 110], [5.4, 14]]);
        c.note(a.x + 14, -34, 0.5, 0);
        c.note(a.x + 18, -30, 1, 1);
        c.note(b.x - 14, -34, 2, 2, -5);
        c.note(b.x - 18, -30, 2.5, 3, -5);
        [0, 1, 2, 3].forEach((i) => c.note(c.meet.x - 9 + i * 6, -36, 3.4 + i * 0.35, i, -6 + i * 4));
      },
    },
  },

  /* Wave hello. One: Waves at you. Two: Wave at each other, then at you. */
  wave: {
    one: {
      T: 4.5,
      pose: 2,
      go(c, a) {
        a.arm('i', [[0.5, 14], [0.9, 145], ...c.wig(0.9, 3.3, 8, 22, 145), [3.8, 14]]);
        a.look([[0, 0]]);
        a.feel('happy', [1, 3.4]);
        a.feel('open', [1, 2]);
        a.tilt([[0.6, 0], [1, 9], [3.3, 9], [3.8, 0]]);
        a.hops([[0.9, 6]]);
      },
    },
    two: {
      T: 6,
      pose: 4.4,
      go(c, a, b) {
        a.look([[0, 0], [0.4, 3], [2.9, 3], [3.3, 0]]);
        b.look([[0, 0], [0.8, 3], [2.9, 3], [3.3, 0]]);
        a.arm('o', [[0.4, 14], [0.8, 150], ...c.wig(0.8, 2.2, 6, 20, 150), [2.6, 14], [3.3, 14], [3.7, 150], ...c.wig(3.7, 5.2, 6, 20, 150), [5.7, 14]]);
        b.arm('o', [[1, 14], [1.4, 150], ...c.wig(1.4, 2.6, 5, 20, 150), [3, 14], [3.3, 14], [3.7, 150], ...c.wig(3.7, 5.2, 6, 20, 150), [5.7, 14]]);
        [a, b].forEach((z) => {
          z.feel('happy', [1.3, 2.7], [3.7, 5.3]);
          z.feel('open', [3.7, 4.6]);
          z.hops([[3.6, 6]]);
        });
      },
    },
  },

  /* Dance. One: A few steps and a twirl. Two: Hand in hand, then a twirl each. */
  dance: {
    one: {
      T: 4.8,
      pose: 0.9,
      go(c, a) {
        a.walk([[0, -5], [0.6, 5], [1.2, -5], [1.8, 5], [2.4, -5], [3, 0], [4.2, 0], [4.8, -5]]);
        a.lean([[0, -7], [0.6, 7], [1.2, -7], [1.8, 7], [2.4, -7], [3, 0], [4.2, 0], [4.8, -7]]);
        a.arm('i', [[0, 40], [0.6, 150], [1.2, 40], [1.8, 150], [2.4, 40], [3, 165], [4.2, 165], [4.8, 40]]);
        a.arm('o', [[0, 150], [0.6, 40], [1.2, 150], [1.8, 40], [2.4, 150], [3, 165], [4.2, 165], [4.8, 150]]);
        a.squash([[2.9, 1, 1], [3.15, -1, 1.04], [3.4, 1, 1], [3.65, -1, 1.04], [3.9, 1, 1]]);
        a.look([[0, 0]]);
        a.feel('happy', [0, 2.8], [3.9, 4.8]);
        a.feel('open', [3, 4.2]);
        c.note(20, -30, 0.3, 1);
        c.note(-28, -32, 1.9, 2, -4);
      },
    },
    two: {
      T: 5.4,
      pose: 1,
      go(c, a, b) {
        const st = [[0, -6], [0.6, 6], [1.2, -6], [1.8, 6], [2.4, -6], [3, 0], [4.8, 0], [5.4, -6]];
        const ln = st.map(([t, v]) => [t, v]);
        a.walk(st);
        b.walk(st.map(([t, v]) => [t, -v]));
        a.lean(ln);
        b.lean(ln.map(([t, v]) => [t, -v]));
        [a, b].forEach((z, i) => {
          z.arm('i', [[0, 88], [0.6, 80], [1.2, 88], [1.8, 80], [2.4, 88], [3, 150], [4.6, 150], [5.3, 88]]);
          z.arm('o', [[0, i ? 40 : 120], [0.6, i ? 120 : 40], [1.2, i ? 40 : 120], [1.8, i ? 120 : 40], [2.4, i ? 40 : 120], [3, 150], [4.6, 150], [5.4, i ? 40 : 120]]);
          z.squash([[3 + i * 0.1, 1, 1], [3.25 + i * 0.1, -1, 1.04], [3.5 + i * 0.1, 1, 1], [3.75 + i * 0.1, -1, 1.04], [4 + i * 0.1, 1, 1]]);
          z.feel('happy', [0, 5.4]);
          z.look([[0, 2], [2.8, 2], [3, 0], [4.6, 0], [5.3, 2]]);
        });
        c.note(0, -44, 0.2, 0);
        c.note(-4, -42, 1.6, 3, -5);
        c.note(4, -44, 2.8, 1);
      },
    },
  },

  /* Stretch and yawn. One: One big stretch, then wide awake. Two: One yawns and the other catches it. */
  yawn: {
    one: {
      T: 6,
      pose: 1.9,
      go(c, a) {
        a.arm('i', [[0.5, 14], [1.3, 160], [2.6, 172], [3.1, 14]]);
        a.arm('o', [[0.5, 14], [1.3, 160], [2.6, 172], [3.1, 14]]);
        a.squash([[0.4, 1, 1], [1.4, 0.95, 1.1], [2.6, 0.94, 1.12], [3, 1.06, 0.93], [3.3, 1, 1]]);
        a.feel('shut', [0.6, 2.9]);
        a.feel('oh', [0.9, 2.7]);
        a.tilt([[0.6, 0], [1.4, -9], [2.6, -9], [3, 0], ...c.wig(3.3, 4, 6, 7), [4.2, 0]]);
        a.feel('happy', [4.2, 5.8]);
        a.look([[0, 0]]);
      },
    },
    two: {
      T: 7.5,
      pose: 4.2,
      go(c, a, b) {
        yawn(c, a, 0.3);
        yawn(c, b, 2.9);
        b.look([[0, 0], [0.9, 3], [2.7, 3], [3, 0], [5.4, 0], [5.8, 3], [7.4, 3], [7.5, 0]]);
        a.look([[0, 0], [2.9, 0], [3.3, 3], [7.4, 3], [7.5, 0]]);
        [a, b].forEach((z) => {
          z.feel('happy', [5.8, 7.3]);
          z.hops([[6, 3, 0.3], [6.35, 3, 0.3], [6.7, 3, 0.3]]);
        });
        b.feel('wide', [1.3, 2.7]);
      },
    },
  },

  /* Hide and seek. One: Peeks over the card, then jumps up. Two: One covers its eyes, one hides and pops up. */
  hide: {
    clip: true,
    one: {
      T: 7,
      pose: 5.4,
      clip: true,
      x: 0,
      go(c, a) {
        const H = 62,
          P2 = 21 * a.s;
        a.walk([[0, -24, H], [0.4, -24, H], [0.9, -24, P2], [1.9, -24, P2], [2.2, -24, H], [2.3, 24, H], [2.8, 24, P2], [3.8, 24, P2], [4.1, 24, H], [4.2, 0, H], [4.9, 0, 0, 'cubic-bezier(.3,.7,.4,1)'], [6.3, 0, 0], [6.8, 0, H], [7, 0, H]]);
        a.look([[0.9, 0], [1.2, 3], [1.9, 3], [2.2, 0], [2.9, 0], [3.1, -3], [3.8, -3], [4.1, 0]]);
        a.arm('i', [[4.3, 14], [4.9, 150], [6, 150], [6.5, 14]]);
        a.arm('o', [[4.3, 14], [4.9, 150], [6, 150], [6.5, 14]]);
        a.feel('happy', [4.9, 6.4]);
        a.feel('open', [4.9, 5.9]);
        c.spark(0, a.top - 2, 4.9);
      },
    },
    two: {
      T: 8,
      pose: 5.7,
      clip: true,
      go(c, a, b) {
        const H = 62;
        a.arm('i', [[0.3, 14], [0.8, -164], [3.6, -164], [4, 14], [5.3, 14], [5.6, 150], [6.8, 150], [7.2, 14]]);
        a.arm('o', [[0.3, 14], [0.8, -164], [3.6, -164], [4, 14], [5.3, 14], [5.6, 150], [6.8, 150], [7.2, 14]]);
        a.feel('shut', [0.5, 3.8]);
        a.look([[0, 0], [4, 0], [4.3, -4], [4.8, -4], [5.1, 3.5], [7.4, 3.5], [7.8, 0]]);
        b.walk([[0, 0, 0], [1, 0, 0], [1.25, 0, -6], [1.6, 0, H], [4.4, 0, H], [4.7, 0, 21 * b.s], [5, 0, 21 * b.s], [5.3, 0, -5], [5.5, 0, 0], [8, 0, 0]]);
        b.arm('i', [[5, 14], [5.35, 150], [6.8, 150], [7.2, 14]]);
        b.arm('o', [[5, 14], [5.35, 150], [6.8, 150], [7.2, 14]]);
        a.feel('wide', [4, 5.5]);
        a.feel('happy', [5.6, 7.3]);
        b.feel('happy', [0.3, 1.5], [5.3, 7.3]);
        a.feel('open', [5.5, 6.6]);
        b.feel('open', [5.3, 6.4]);
        a.hops([[5.5, 9], [6, 6]]);
        c.spark(b.x, b.top - 2, 5.3);
      },
    },
  },

  /* Giggle. One: Thinks of something funny and giggles. Two: One whispers, then both giggle. */
  giggle: {
    one: {
      T: 5,
      pose: 2.6,
      go(c, a) {
        a.arm('i', [[0.9, 14], [1.3, -131], [3.8, -131], [4.3, 14]]);
        a.look([[0, 2.5, -1.5], [0.9, 2.5, -1.5], [1.3, 0, 0], [4.3, 0, 0], [5, 2.5, -1.5]]);
        a.feel('happy', [1.1, 4.1]);
        a.hops(Array.from({ length: 8 }, (_, i) => [1.4 + i * 0.28, 2.6, 0.22]));
        a.tilt([[1, 0], ...c.wig(1.4, 3.8, 8, 4, 6), [4.3, 0]]);
      },
    },
    two: {
      T: 6.5,
      pose: 4,
      gap: -4,
      go(c, a, b) {
        a.lean([[0.3, 0], [0.8, 9], [2.6, 9], [3, 0]]);
        a.arm('i', [[0.3, 14], [0.8, 172], [2.6, 172], [3, 14], [3.1, -131], [5.6, -131], [6, 14]]);
        a.look([[0, 1], [0.8, 3], [2.7, 3], [3.2, 1], [6.2, 1]]);
        a.feel('open', [1, 1.25], [1.45, 1.7], [1.9, 2.2]);
        b.look([[0, 1], [0.8, -1, -1.5], [2.3, -1, -1.5], [3, 1, 0]]);
        b.tilt([[0.4, 0], [0.9, 8], [2.5, 8], [3, 0], ...c.wig(3.2, 5.4, 8, 5), [5.8, 0]]);
        b.feel('wide', [1.7, 2.9]);
        b.arm('o', [[2.7, 14], [3.1, -131], [5.6, -131], [6, 14]]);
        [a, b].forEach((z, i) => {
          z.feel('happy', [2.9, 5.9]);
          z.hops(Array.from({ length: 8 }, (_, n) => [3 + i * 0.13 + n * 0.3, 3, 0.24]));
        });
        const d = c.add('front', c.meet.x, a.top * 0.5 + b.top * 0.5 - 6, P.dots());
        c.on(d, 1, 2.6);
      },
    },
  },

  /* Hug. One: Hugs a big soft heart. Two: Hug each other. */
  hug: {
    one: {
      T: 5,
      pose: 2.4,
      go(c, a) {
        const h = a.put('lap', P.heart('#ee6f86', 2.5), 0, -12.5);
        c.pop(h, 0.4, 4.9);
        a.arm('i', [[0.3, 50], [0.9, 50], [1.3, -36], [4.4, -36], [4.8, 50]]);
        a.arm('o', [[0.3, 50], [0.9, 50], [1.3, -36], [4.4, -36], [4.8, 50]]);
        a.feel('happy', [1.2, 4.5]);
        a.squash([[1.1, 1, 1], [1.4, 1.06, 0.95], [1.9, 1, 1], [2.6, 1.05, 0.96], [3.2, 1, 1]]);
        a.tilt([[1, 0], [1.6, 8], [2.6, -8], [3.6, 8], [4.5, 0]]);
        a.look([[0, 0]]);
        c.heart(14, -30, 1.8, { k: 0.8 });
        c.heart(-30, -32, 2.7, { k: 0.7, dx: -3 });
      },
    },
    two: {
      T: 6,
      pose: 3,
      go(c, a, b) {
        const m = (b.x - a.x) / 2 - (a.s + b.s) * 7.5;
        [a, b].forEach((z) => {
          z.walk([[0.4, 0], [1.2, m], [4.7, m], [5.5, 0]]);
          z.arm('i', [[0.2, 14], [0.7, 95], [1.2, 88], [1.5, 72], [4.5, 72], [5, 95], [5.6, 14]]);
          z.arm('o', [[0.2, 14], [0.7, 95], [1.3, -48], [4.5, -48], [5, 60], [5.6, 14]]);
          z.tilt([[1, 0], [1.5, 13], [4.5, 13], [5, 0]]);
          z.look([[0, 2]]);
          z.feel('happy', [0.5, 5.6]);
        });
        a.lean([[1.3, 0], [2, 3], [2.8, -3], [3.6, 3], [4.5, 0]]);
        b.lean([[1.3, 0], [2, -3], [2.8, 3], [3.6, -3], [4.5, 0]]);
        c.heart(0, Math.min(a.top, b.top) - 3, 1.8, { dx: 2, k: 1.1 });
        c.heart(-9, Math.min(a.top, b.top) + 1, 2.6, { dx: -4, k: 0.8 });
        c.heart(9, Math.min(a.top, b.top) + 1, 3.3, { dx: 4, k: 0.8 });
      },
    },
  },

  /* Clap and high five. One: Claps, then jumps. Two: Jump and slap hands. */
  five: {
    one: {
      T: 4.5,
      pose: 1.5,
      go(c, a) {
        const cl = [[0.5, 20]];
        for (let i = 0; i < 6; i++) cl.push([0.7 + i * 0.32, 26], [0.86 + i * 0.32, -52]);
        cl.push([2.8, 26], [3.1, 150], [3.9, 150], [4.3, 14]);
        a.arm('i', [[0, 14], ...cl]);
        a.arm('o', [[0, 14], ...cl]);
        a.feel('happy', [0.5, 4.2]);
        a.feel('open', [3, 3.9]);
        a.look([[0, 0]]);
        a.hops([[3, 11, 0.5]]);
        c.spark(a.x - 8, a.top - 1, 3.2);
        c.spark(a.x + 12, a.top + 2, 3.3, PINK);
      },
    },
    two: {
      T: 4.5,
      pose: 1.95,
      go(c, a, b) {
        [a, b].forEach((z) => {
          z.arm('i', [[0.6, 14], [1.3, 50], [1.8, 118], [2.1, 118], [2.7, 14]]);
          z.arm('o', [[1.2, 14], [1.8, 100], [2.4, 14], [2.8, 14], [3.1, 150], [3.5, 110], [3.9, 14]]);
          z.hops([[1.55, 13, 0.6], [3, 6]]);
          z.look([[0, 2.5]]);
          z.feel('happy', [1.7, 4.2]);
          z.feel('open', [1.7, 2.5]);
          z.feel('wide', [0.6, 1.6]);
        });
        c.spark(c.meet.x, a.hand('i', 118)[1] * 0.5 + b.hand('i', 118)[1] * 0.5 - 14, 1.85);
      },
    },
  },

  /* Drink tea. One: Sips a glass of hot tea. Two: Clink glasses, then sip. */
  tea: {
    one: {
      T: 6,
      pose: 1,
      go(c, a) {
        const g = a.hold('i', P.tea());
        a.arm('i', [[0, 70], [1.3, 70], [2, -90], [3.3, -96], [4, 70]]);
        a.arm('o', [[0, 14]]);
        a.feel('shut', [1.9, 3.4]);
        a.feel('happy', [3.6, 5.6]);
        a.tilt([[1.4, 0], [2, -6], [3.3, -6], [3.8, 7], [5.2, 7], [5.8, 0]]);
        a.look([[0, 2], [1.3, 2], [1.8, 1], [3.5, 1], [4, 0], [5.4, 0], [6, 2]]);
        [0, 1.3, 2.6].forEach((at) => puff(c, g, at));
      },
    },
    two: {
      T: 6.5,
      pose: 1.35,
      gap: 10,
      go(c, a, b) {
        [a, b].forEach((z) => {
          const g = z.hold('i', P.tea());
          z.arm('i', [[0, 62], [0.8, 62], [1.25, 92], [1.6, 84], [2.1, 62], [2.5, 62], [3.1, -90], [4.5, -96], [5.2, 62]]);
          z.arm('o', [[0, 14]]);
          z.look([[0, 2], [2.6, 2], [3, 0.5], [4.6, 0.5], [5, 2]]);
          z.feel('happy', [1.1, 2.3], [5, 6.3]);
          z.feel('shut', [3, 4.7]);
          z.tilt([[2.5, 0], [3.1, -6], [4.5, -6], [5, 8], [6, 8], [6.4, 0]]);
          [0, 1.3, 2.6].forEach((at) => puff(c, g, at));
        });
        c.spark(c.meet.x, c.meet.y - 8, 1.25);
      },
    },
  },

  /* Share a snack. One: Eats a slice of watermelon. Two: Break a biscuit in half and share it. */
  snack: {
    one: {
      T: 6,
      pose: 1,
      go(c, a) {
        const w = a.hold('i', ''),
          steps = [0, 1, 2, 3].map((n) => c.add(w, 0, 0, eaten(n)));
        const at = [0, 1.7, 2.9, 4.1, 6];
        steps.forEach((e, i) => c.flick(e, [[at[i], at[i + 1]]]));
        a.arm('i', [[0, 70], [1, 70], [1.5, -98], [1.9, -98], [2.3, -58], [2.7, -98], [3.1, -98], [3.5, -58], [3.9, -98], [4.3, -98], [4.8, 70]]);
        a.arm('o', [[0, 14]]);
        a.feel('open', [1.35, 1.7], [2.55, 2.9], [3.75, 4.1]);
        a.feel('happy', [1.7, 2.5], [2.9, 3.7], [4.1, 5.7]);
        a.nod([[1.7, 0], ...c.wig(1.8, 2.5, 4, 0.9), ...c.wig(3, 3.7, 4, 0.9), ...c.wig(4.2, 5, 6, 0.9)]);
        a.look([[0, 2], [1, 2], [1.5, 0], [6, 2]]);
      },
    },
    two: {
      T: 6.5,
      pose: 2.5,
      go(c, a, b) {
        const A = a.hand('i', 84),
          B = b.hand('i', 84),
          M = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2 - 4],
          up = (z) => [z.x + z.d * 6, -23 * z.s];
        const whole = c.add('front', ...M, P.cookie());
        c.flick(whole, [[0, 1.5]]);
        [a, b].forEach((z, i) => {
          const h = c.add('front', 0, 0, P.half(i ? 1 : -1)),
            Z = z.hand('i', 84);
          c.flick(h, [[1.5, 6.5]]);
          c.mv(h, [[1.5, ...M], [1.8, Z[0] - z.d * 2, Z[1] - 4], [2.9, Z[0] - z.d * 2, Z[1] - 4], [3.4, ...up(z)], [5.2, ...up(z)]]);
          c.sc(h, [[3.5, 1], [3.6, 0.8], [4.1, 0.8], [4.2, 0.55], [4.8, 0.55], [4.9, 0]]);
          z.arm('i', [[0, 84], [2.9, 84], [3.4, -138], [5, -138], [5.5, 84]]);
          z.look([[0, 2.5], [2.8, 2.5], [3.3, 1], [5, 1], [5.5, 2.5]]);
          z.feel('open', [3.2, 3.5], [3.9, 4.1], [4.6, 4.8]);
          z.feel('happy', [1.6, 3.1], [3.5, 6.3]);
          z.nod([[3.5, 0], ...c.wig(3.5, 5.6, 12, 0.9)]);
        });
        b.feel('wide', [0.3, 1.5]);
        c.op(whole, [[0, 0], [0.3, 1], [1.5, 1, 'step-end'], [1.51, 0]]);
        c.spark(M[0], M[1] - 5, 1.5);
      },
    },
  },

  /* Read. One: Reads, and stars float out of the book. Two: Share one book. */
  read: {
    one: {
      T: 6.5,
      pose: 4.6,
      go(c, a) {
        a.put('lap', P.book(), 0, -6.5);
        const pg = a.put('lap', '<path d="M0-9C4-11.800 8-12 11.500-11V-9.600C8-10.600 4-10 0-7.800Z" fill="#fff" stroke="#d9cdb8" stroke-width=".500"/>', 0, -6.5);
        c.sc(pg, [[2.6, 1, 1], [3, -1, 1.25], [3.05, -1, 1]]);
        c.flick(pg, [[2.6, 3.05]]);
        a.arm('i', [[0, -14], [2.4, -14], [2.7, -40], [3, -14]]);
        a.arm('o', [[0, -14]]);
        a.look([[0, -2, 2], [1.1, 2, 2], [1.3, -2, 2], [2.5, 2, 2], [3.1, -2, 2], [4.1, 2, 2], [4.5, 0, 0], [5.9, 0, 0], [6.5, -2, 2]]);
        a.nod([[0, 1.5], [4.1, 1.5], [4.5, 0], [5.9, 0], [6.5, 1.5]]);
        a.feel('wide', [3.3, 4.2]);
        a.feel('happy', [4.4, 5.9]);
        c.float(P.star(GOLD, 0.6), -14, -26, 3.2, 1.7, -7, -22);
        c.float(P.heart(PINK), -6, -26, 3.7, 1.7, 9, -24, 0.9);
        c.float(P.star(SKY, 0.5), -10, -26, 4.3, 1.7, 1, -26);
      },
    },
    two: {
      T: 7,
      pose: 4.9,
      gap: -8,
      go(c, a, b) {
        c.add('front', c.meet.x, -4, `<g transform="scale(1.16)">${P.book('#4f8fb8')}</g>`);
        const pg = c.add(
          'front',
          c.meet.x,
          -4,
          '<path transform="scale(1.160)" d="M0-9C4-11.800 8-12 11.500-11V-9.600C8-10.600 4-10 0-7.800Z" fill="#fff" stroke="#d9cdb8" stroke-width=".500"/>',
        );
        c.sc(pg, [[2.8, 1, 1], [3.2, -1, 1.25], [3.25, -1, 1]]);
        c.flick(pg, [[2.8, 3.25]]);
        [a, b].forEach((z, i) => {
          z.lean([[0, 3]]);
          z.tilt([[0, 12], [4, 12], [4.5, 2], [6.3, 2], [7, 12]]);
          z.look([[0, 2, 2.2], [1.2, 3.2, 2.2], [1.4, 2, 2.2], [2.7, 3.2, 2.2], [3.2, 2, 2.2], [4, 3, 2.2], [4.5, 3, 0], [6.3, 3, 0], [7, 2, 2.2]]);
          z.arm('i', [
            [0, 34],
            ...(i
              ? [
                  [2.6, 34],
                  [2.9, 60],
                  [3.2, 34],
                ]
              : []),
          ]);
          z.arm('o', [[0, -20]]);
          z.feel('happy', [4.4, 6.3]);
          z.feel('wide', [3.4, 4.3]);
          z.hops([[4.7, 3, 0.3], [5.1, 3, 0.3]]);
        });
        c.float(P.star(GOLD, 0.6), c.meet.x - 3, -24, 3.4, 1.7, -9, -24);
        c.float(P.heart(PINK), c.meet.x, -24, 3.8, 1.7, 1, -27, 0.9);
        c.float(P.star(MINT, 0.5), c.meet.x + 3, -24, 4.2, 1.7, 9, -23);
      },
    },
  },

  /* Paint a rainbow. One: Paints it overhead with two brushes. Two: Each paints one half. */
  rainbow: {
    one: {
      T: 6.5,
      pose: 4,
      x: 0,
      go(c, a) {
        const R = 37;
        bow(c, 0, R, R + 15, 0.7, 2.7, 6.1, 'back');
        [1, -1].forEach((m) => {
          const w = m > 0 ? 'i' : 'o',
            br = c.add('front', 0, 0, P.brush(m > 0 ? RED : SKY)),
            ks = [];
          for (let i = 0; i <= 10; i++) {
            const u = i / 10,
              r = u * 88 * (Math.PI / 180);
            ks.push([0.7 + 2 * u, m * Math.cos(r) * (R - 4), -Math.sin(r) * (R + 11) + 3, 'linear']);
          }
          c.mv(br, ks);
          c.rot(br, [[0.7, m * 60], [2.7, m * 5]]);
          c.pop(br, 0.2, 3.3);
          a.arm(w, [[0.2, 14], [0.6, 80], [2.7, 172], [3.1, 172], [3.5, 40], [4, 40], [5.8, 14]]);
        });
        a.look([[0, 0, 0], [0.8, 3, 0], [2.5, 0, -2.5], [3.2, 0, 0]]);
        a.feel('wide', [2, 3]);
        a.feel('happy', [3.1, 6]);
        a.hops([[3.3, 6]]);
      },
    },
    two: {
      T: 6.5,
      pose: 4,
      gap: 36,
      go(c, a, b) {
        const A = a.hand('i', 70),
          B = b.hand('i', 70),
          rx = (B[0] - A[0]) / 2 - 1,
          mx = (A[0] + B[0]) / 2;
        bow(c, mx, rx, 44, 0.8, 2.8, 6.1, 'front');
        [a, b].forEach((z, i) => {
          const m = i ? 1 : -1,
            br = c.add('front', 0, 0, P.brush(i ? SKY : RED)),
            ks = [];
          for (let k = 0; k <= 10; k++) {
            const u = k / 10,
              r = u * 84 * (Math.PI / 180);
            ks.push([0.8 + 2 * u, mx + m * Math.cos(r) * (rx + 1), -Math.sin(r) * 40 + 1, 'linear']);
          }
          c.mv(br, ks);
          c.rot(br, [[0.8, -m * 30], [2.8, -m * 50]]);
          c.pop(br, 0.2, 3.3);
          z.arm('i', [[0.2, 14], [0.7, 50], [2.8, 138], [3.1, 138], [3.6, 30], [5.8, 14]]);
          z.look([[0, 2, 0], [2.6, 3, -2], [3.2, 3, 0]]);
          z.feel('happy', [3, 6]);
          z.hops([[3.2, 7]]);
          z.arm('o', [[3, 14], [3.4, 140], [4.2, 140], [4.7, 14]]);
        });
        c.heart(mx, -50, 3.1);
      },
    },
  },

  /* Play a drum. One: Plays a small drum. Two: One plays, the other dances. */
  drum: {
    one: {
      T: 4,
      pose: 0.3,
      size: 0.97,
      go(c, a) {
        drums(c, a);
        a.look([[0, 0, 0]]);
        a.feel('happy', [0, 4]);
        a.feel('open', [3, 3.7]);
      },
    },
    two: {
      T: 4,
      pose: 1.3,
      gap: 12,
      go(c, a, b) {
        drums(c, a);
        a.look([[0, 2.5]]);
        a.feel('happy', [0, 4]);
        const st = [[0, -4], [0.5, 4], [1, -4], [1.5, 4], [2, -4], [2.5, 4], [3, -4], [3.5, 4], [4, -4]];
        b.walk(st);
        b.lean(st.map(([t, v]) => [t, v * 2]));
        b.hops([0, 1, 2, 3, 4, 5, 6, 7].map((i) => [i * 0.5 + 0.02, 5, 0.34]));
        b.arm(
          'i',
          st.map(([t, v]) => [t, 95 + v * 13]),
        );
        b.arm(
          'o',
          st.map(([t, v]) => [t, 95 - v * 13]),
        );
        b.look([[0, 1]]);
        b.feel('happy', [0, 4]);
        b.feel('open', [1, 2], [3, 3.6]);
      },
    },
  },

  /* Blow bubbles. One: Blows them and watches them rise. Two: One blows, the other pops one. */
  bubbles: {
    one: {
      T: 6,
      pose: 3.1,
      go(c, a) {
        a.hold('i', P.wand());
        a.arm('i', [[0, 60], [0.5, 112], [2.9, 112], [3.5, 60]]);
        const W = a.hand('i', 112);
        a.feel('oh', [0.7, 1.3], [1.8, 2.5]);
        a.feel('wide', [2.9, 4.2]);
        a.feel('happy', [4.4, 5.8]);
        a.look([[0, 2], [0.6, 3], [2.7, 3], [3.2, 2, -2.5], [4.6, 2, -2.5], [5.2, 0]]);
        a.squash([[0.3, 1, 1], [0.6, 1.05, 0.96], [1.3, 0.98, 1.02], [1.7, 1.05, 0.96], [2.5, 0.98, 1.02], [3, 1, 1]]);
        [[0.8, 4.6, 8, -30, 3.4], [1.1, 3, 16, -20, 3], [1.9, 5.4, -4, -33, 3.3], [2.1, 2.6, 12, -32, 2.6], [2.4, 3.6, 18, -12, 2.6]].forEach(([t, r, dx, dy, d]) => bub(c, W[0] + 1, W[1] - 8, t, r, dx, dy, d));
      },
    },
    two: {
      T: 6,
      pose: 2.7,
      gap: 10,
      go(c, a, b) {
        a.hold('i', P.wand());
        a.arm('i', [[0, 50], [0.5, 108], [2.6, 108], [3.2, 50]]);
        const W = a.hand('i', 108);
        a.feel('oh', [0.7, 2.2]);
        a.look([[0, 2], [5.5, 2.5]]);
        const px = b.hand('i', 140);
        bub(c, W[0], W[1] - 8, 0.8, 5.6, px[0] - W[0], px[1] - W[1] + 2, 2.7, 1);
        [[1.2, 3, -6, -30, 2.6], [1.6, 4, 6, -34, 2.8], [2, 2.6, -2, -24, 2.4]].forEach(([t, r, dx, dy, d]) => bub(c, W[0], W[1] - 8, t, r, dx, dy, d));
        b.look([[0, 2], [1, 3], [1.6, 3, -2], [3.4, 3, -2], [3.8, 2]]);
        b.arm('i', [[2.6, 14], [3.1, 110], [3.5, 140], [4, 14]]);
        b.feel('wide', [1, 3.5]);
        b.feel('happy', [3.6, 5.8]);
        a.feel('happy', [3.6, 5.8]);
        b.hops([[3.6, 7]]);
      },
    },
  },

  /* Blow a dandelion. One: Blows the seeds away. Two: Blow it together. */
  dandelion: {
    one: {
      T: 6,
      pose: 2.5,
      go(c, a) {
        const d = a.hold('i', `${line('M0 4V-7', '#7fae62', 1.5)}<g transform="translate(0 -11)"><g data-j="fluff">${P.puff()}</g><circle r="1.700" fill="#a89a7c"/></g>`);
        c.sc(d.querySelector('[data-j=fluff]'), [[0, 0], [0.1, 0], [0.5, 1], [1.7, 1], [2.1, 0], [6, 0]]);
        a.arm('i', [[0, 60], [0.7, 110], [3, 110], [3.6, 40], [5.6, 40], [6, 60]]);
        const W = a.hand('i', 110);
        a.squash([[0.8, 1, 1], [1.4, 1.06, 0.95], [1.9, 0.97, 1.03], [2.4, 1, 1]]);
        a.feel('oh', [1.5, 2.3]);
        a.look([[0, 2.5], [2.4, 2.5], [3, 2, -2.5], [4.6, 2, -2.5], [5.2, 0]]);
        a.feel('wide', [2.4, 4.2]);
        a.feel('happy', [4.4, 5.8]);
        for (let i = 0; i < 8; i++) seed(c, W[0], W[1] - 11, 1.6 + i * 0.09, 6 + rnd(i) * 22, -14 - rnd(i + 9) * 26, 2.8 + rnd(i + 4));
      },
    },
    two: {
      T: 6,
      pose: 2.6,
      go(c, a, b) {
        const x = c.meet.x,
          y = c.meet.y;
        const d = c.add('front', x, y, `${line('M0 5V-8', '#7fae62', 1.5)}<g transform="translate(0 -12)"><g data-j="fluff">${P.puff()}</g><circle r="1.700" fill="#a89a7c"/></g>`);
        c.sc(d.querySelector('[data-j=fluff]'), [[0, 0], [0.1, 0], [0.5, 1], [1.7, 1], [2.1, 0], [6, 0]]);
        [a, b].forEach((z) => {
          z.arm('i', [[0, 86]]);
          z.squash([[0.8, 1, 1], [1.4, 1.06, 0.95], [1.9, 0.97, 1.03], [2.4, 1, 1]]);
          z.feel('oh', [1.5, 2.3]);
          z.look([[0, 2.5], [2.3, 2.5], [2.8, 2, -3], [4.4, 2, -3], [4.9, 2]]);
          z.feel('wide', [2.4, 4.2]);
          z.feel('happy', [4.4, 5.8]);
          z.tilt([[1, 0], [1.5, 6], [2.3, 6], [2.8, 0]]);
        });
        for (let i = 0; i < 11; i++) seed(c, x, y - 12, 1.6 + i * 0.07, (rnd(i) - 0.5) * 70, -14 - rnd(i + 9) * 18, 2.8 + rnd(i + 4));
      },
    },
  },

  /* Water a plant. One: Waters a pot until it flowers. Two: One waters, the other claps when it opens. */
  water: {
    one: {
      T: 6.5,
      pose: 4,
      x: -18,
      go(c, a) {
        grow(c, 24, RED);
        const k = a.hold('i', P.can());
        c.rot(k, [[0.6, 0], [1, 24], [3, 24], [3.5, 0]]);
        a.arm('i', [[0, 40], [0.9, 98], [3, 98], [3.6, 40]]);
        const W = a.hand('i', 98);
        rain(c, W[0] + 15, W[1] + 5, -12, 1);
        a.look([[0, 2, 1], [3, 2.5, 1], [3.6, 2.5, -1], [6, 2.5, -1]]);
        a.feel('wide', [2, 3.6]);
        a.feel('happy', [3.7, 6]);
        a.hops([[3.9, 7]]);
      },
    },
    two: {
      T: 6.5,
      pose: 4,
      gap: 30,
      go(c, a, b) {
        const m = (a.hand('i', 90)[0] + b.hand('i', 90)[0]) / 2 + 5;
        grow(c, m, GOLD);
        const k = a.hold('i', P.can());
        c.rot(k, [[0.6, 0], [1, 24], [3, 24], [3.5, 0]]);
        a.arm('i', [[0, 40], [0.9, 104], [3, 104], [3.6, 40]]);
        const W = a.hand('i', 104);
        rain(c, W[0] + 15, W[1] + 5, -12, 1);
        [a, b].forEach((z) => {
          z.look([[0, 2, 1], [3, 2.5, 1], [3.6, 2.5, -1], [6, 2.5, -1]]);
          z.feel('happy', [3.7, 6]);
          z.hops([[3.9, 7]]);
        });
        b.feel('wide', [1.6, 3.6]);
        const cl = [];
        for (let i = 0; i < 5; i++) cl.push([3.8 + i * 0.32, 26], [3.96 + i * 0.32, -52]);
        b.arm('i', [[3.5, 14], ...cl, [5.8, 14]]);
        b.arm('o', [[3.5, 14], ...cl, [5.8, 14]]);
      },
    },
  },

  /* Play ball. One: Bounces it on its head. Two: One throws, the other heads it back. */
  ball: {
    one: {
      T: 4.5,
      pose: 0.9,
      x: 0,
      size: 0.94,
      go(c, a) {
        const top = a.top - 3,
          b = c.add('front', 0, 0, P.ball(5)),
          ks = [];
        [[0, 0.9, 15], [0.9, 1.8, 15], [1.8, 2.7, 15], [2.7, 3.6, 15], [3.6, 4.5, 15]].forEach(([t, u, h], i) => ks.push(...c.arc(t, [i % 2 ? 2 : -2, top], u, [i % 2 ? -2 : 2, top], h).slice(i ? 1 : 0)));
        ks.at(-1)[1] = -2;
        ks[0][1] = -2;
        c.mv(b, ks);
        c.rot(b, [[0, 0, 'linear'], [4.5, 720]]);
        const sq = [[0, 1.05, 0.93]];
        for (let i = 1; i <= 5; i++) sq.push([i * 0.9 - 0.72, 0.98, 1.03], [i * 0.9 - 0.2, 1, 1], [i * 0.9, 1.05, 0.93]);
        a.squash(sq);
        a.arm('i', [[0, 70], ...c.wig(0, 4.5, 10, 14, 70)]);
        a.arm('o', [[0, 70], ...c.wig(0, 4.5, 10, -14, 70)]);
        a.look([[0, 0, -2.5]]);
        a.feel('happy', [2.7, 4.5]);
      },
    },
    two: {
      T: 4.4,
      pose: 0.75,
      gap: 24,
      go(c, a, b) {
        const A = a.hand('i', 110),
          B = [b.x - 2, b.top - 4],
          M = a.hand('i', 84),
          e = c.add('front', 0, 0, P.ball(5));
        c.mv(e, [[0, ...M], [0.3, ...M], [0.5, ...A], ...c.arc(0.55, A, 1.45, B, 14), ...c.arc(1.5, B, 2.4, M, 15), [2.9, ...M], [4.4, ...M]]);
        c.rot(e, [[0.5, 0, 'linear'], [1.45, 300, 'linear'], [2.4, -60]]);
        a.arm('i', [[0, 84], [0.3, 60], [0.55, 120], [1.2, 84]]);
        a.arm('o', [[1.8, 14], [2.3, 50], [2.9, 14]]);
        b.look([[0, 2.5], [0.6, 2.5], [1.2, 1, -3], [1.6, 2.5]]);
        a.look([[0, 2.5]]);
        b.feel('wide', [0.5, 1.4]);
        b.feel('happy', [1.6, 4.2]);
        a.feel('wide', [1.5, 2.4]);
        a.feel('happy', [2.5, 4.2]);
        b.hops([[1.28, 5, 0.34], [2.7, 7]]);
        b.arm('i', [[0.9, 14], [1.4, 60], [2, 14], [2.7, 130], [3.3, 14]]);
        b.arm('o', [[0.9, 14], [1.4, 60], [2, 14], [2.7, 130], [3.3, 14]]);
        a.hops([[2.7, 6]]);
      },
    },
  },

  /* Juggle. One: Three balls. Two: Four balls, back and forth. */
  juggle: {
    one: {
      T: 3.6,
      pose: 1.1,
      x: 0,
      go(c, a) {
        const L = a.hand('o', 62),
          R = a.hand('i', 62),
          h = 30;
        [RED, GOLD, SKY].forEach((col, i) => {
          const e = c.add('front', 0, 0, P.ball(3.9, col, '#ffffffb0'));
          const ks = [...c.arc(0, R, 1.3, L, h), [1.3, ...L], [1.55, L[0] + 2, L[1] + 2.5], ...c.arc(1.8, L, 3.1, R, h), [3.35, R[0] - 2, R[1] + 2.5], [3.6, ...R]];
          c.mv(e, ks, { T: 3.6, at: i * 1.2 });
        });
        a.arm('i', c.wig(0, 3.6, 12, 9, 62));
        a.arm('o', c.wig(0, 3.6, 12, -9, 62));
        a.look([[0, -2.5, -2.5], [0.9, 2.5, -2.5], [1.8, -2.5, -2.5], [2.7, 2.5, -2.5], [3.6, -2.5, -2.5]]);
        a.feel('open', [0.2, 1.6]);
        a.feel('happy', [1.8, 3.4]);
        a.hops([0, 1, 2, 3, 4, 5].map((i) => [i * 0.6 + 0.1, 1.5, 0.4]));
      },
    },
    two: {
      T: 3.2,
      pose: 0.5,
      gap: 16,
      go(c, a, b) {
        const A = a.hand('i', 92),
          B = b.hand('i', 92),
          A2 = [A[0] - 3, A[1] + 4],
          B2 = [B[0] + 3, B[1] + 4];
        [RED, GOLD, SKY, MINT].forEach((col, i) => {
          const e = c.add('front', 0, 0, P.ball(3.9, col, '#ffffffb0'));
          c.mv(e, [...c.arc(0, A, 1.2, B, 22), [1.4, ...B2], ...c.arc(1.6, B2, 2.8, A2, 5), [3.2, ...A]], { T: 3.2, at: i * 0.8 });
        });
        a.arm('i', c.wig(0, 3.2, 8, 9, 88));
        b.arm('i', c.wig(0, 3.2, 8, -9, 88));
        [a, b].forEach((z) => {
          z.look([[0, 3, -1.5], [0.8, 3, 1], [1.6, 3, -1.5], [2.4, 3, 1], [3.2, 3, -1.5]]);
          z.feel('open', [0.2, 1.2]);
          z.feel('happy', [1.4, 3]);
          z.hops([0, 1, 2, 3].map((i) => [i * 0.8 + 0.1, 2, 0.4]));
        });
      },
    },
  },

  /* Fly a kite. One: Holds on in the wind. Two: One holds it, the other jumps for it. */
  kite: {
    one: {
      T: 6,
      pose: 2,
      x: -19,
      size: 0.92,
      go(c, a) {
        a.arm('i', [[0, 112], [1.5, 122], [3, 108], [4.5, 120], [6, 112]]);
        kite(c, a.hand('i', 114), 33, -31);
        a.look([[0, 3, -3]]);
        a.tilt([[0, -4], [3, -8], [6, -4]]);
        a.lean([[0, -4], [1.5, -7], [3, -3], [4.5, -7], [6, -4]]);
        a.feel('happy', [2.5, 5]);
        a.hops([[2.6, 6]]);
      },
    },
    two: {
      T: 6,
      pose: 3,
      gap: 20,
      go(c, a, b) {
        a.arm('i', [[0, 112], [1.5, 122], [3, 108], [4.5, 120], [6, 112]]);
        kite(c, a.hand('i', 114), 15, -32);
        a.look([[0, 3, -3], [3.6, 3, -3], [4, 3, 0], [5.4, 3, 0], [6, 3, -3]]);
        a.lean([[0, -3], [1.5, -6], [3, -2], [4.5, -6], [6, -3]]);
        a.feel('happy', [3.8, 5.6]);
        b.look([[0, 3, -3]]);
        b.hops([[0.8, 9], [1.4, 11], [2, 9], [2.7, 11], [3.4, 9]]);
        b.arm('i', [[0.4, 14], [0.9, 150], ...c.wig(0.9, 4, 8, 14, 150), [4.5, 14]]);
        b.arm('o', [[0.4, 14], [0.9, 130], ...c.wig(0.9, 4, 8, 14, 130), [4.5, 14]]);
        b.feel('wide', [0.4, 2.4]);
        b.feel('happy', [2.5, 5.6]);
        b.feel('open', [0.8, 2.2]);
      },
    },
  },

  /* Throw a paper plane. One: It loops back and lands on its head. Two: Throw it there and back. */
  plane: {
    one: {
      T: 5.5,
      pose: 1.35,
      x: -14,
      size: 0.94,
      go(c, a) {
        const H = a.hand('i', 110),
          e = c.add('front', 0, 0, P.plane()),
          t = a.top;
        c.fly(
          e,
          [[0, H[0] + 2, H[1]], [0.5, H[0] - 3, H[1]], [0.8, H[0] + 4, H[1] - 2], [1.3, 36, -34], [1.8, 32, -60], [2.3, 4, -64], [2.8, -26, -56], [3.2, -32, t - 4], [3.6, a.x, t - 4.5]],
          1,
        );
        c.rot(e.parentNode, [[0, 0]]);
        c.op(e, [[0, 0], [0.25, 1], [5.1, 1], [5.5, 0]]);
        a.arm('i', [[0, 100], [0.5, 128], [0.8, 84], [1.5, 14]]);
        a.look([[0, 2.5], [0.9, 3], [1.8, 2, -3], [2.4, -1, -3], [3, -3, -2], [3.7, 0, -3], [4.3, 0, -3], [4.7, 0]]);
        a.feel('wide', [1, 3.7]);
        a.feel('happy', [4, 5.4]);
      },
    },
    two: {
      T: 6,
      pose: 1.5,
      gap: 22,
      go(c, a, b) {
        const A = a.hand('i', 104),
          B = b.hand('i', 104),
          e = c.add('front', 0, 0, P.plane());
        c.mv(e, [...c.arc(0.7, A, 2, B, 20), [3.3, ...B], ...c.arc(3.5, B, 4.8, A, 20)]);
        c.rot(e, [[0.7, -35, 'linear'], [1.35, 0, 'linear'], [2, 30], [2.4, 0], [3.3, 0]]);
        c.sc(e, [[2.8, 1, 1], [3.1, -1, 1], [5.2, -1, 1], [5.5, 1, 1]]);
        c.rot(e.parentNode, [[0, 0]]);
        a.arm('i', [[0, 104], [0.4, 124], [0.75, 92], [1.3, 14], [4, 14], [4.6, 104]]);
        b.arm('i', [[1.2, 14], [1.9, 104], [3, 104], [3.3, 124], [3.55, 92], [4.2, 14]]);
        a.look([[0, 2.5], [1.3, 3, -3], [2, 3, 0], [3.5, 3, 0], [4.2, 3, -3], [4.8, 2.5, 0]]);
        b.look([[0, 2.5], [1.3, 3, -3], [2, 3, 0], [3.5, 3, 0], [4.2, 3, -3], [4.8, 2.5, 0]]);
        b.feel('wide', [0.8, 2]);
        b.feel('happy', [2.1, 3.4], [4.9, 5.9]);
        a.feel('wide', [3.6, 4.8]);
        a.feel('happy', [2.1, 3.3], [4.9, 5.9]);
        b.hops([[2.15, 6]]);
        a.hops([[4.9, 6]]);
      },
    },
  },

  /* Hold a balloon. One: It lifts the animal a little. Two: One gives it away, and the friend floats up. */
  balloon: {
    one: {
      T: 6,
      pose: 2.6,
      size: 0.84,
      go(c, a) {
        const b = a.hold('i', P.balloon());
        c.rot(b, [[0, -5], [1.5, 6], [3, -5], [4.5, 6], [6, -5]]);
        a.arm('i', [[0, 100], [1.2, 104], [2, 135], [3.8, 135], [4.8, 100]]);
        a.walk([[1, 0, 0], [2.3, 0, -11], [3, 0, -9], [3.7, 0, -11], [4.9, 0, 0]]);
        ['legL', 'legR'].forEach((l, i) => c.rot(a.j(l), [[1.2, 0], ...c.wig(1.6, 4.4, 8, i ? 16 : -16), [4.9, 0]]));
        a.feel('wide', [1.2, 2.5]);
        a.feel('oh', [1.3, 2.2]);
        a.feel('happy', [2.6, 5.7]);
        a.look([[0, 2, -2], [1.2, 2, -2], [1.7, 0, 2.5], [2.5, 0, 2.5], [3, 1, 0]]);
        a.squash([[4.8, 1, 1], [4.95, 1.07, 0.91], [5.2, 1, 1]]);
      },
    },
    two: {
      T: 7,
      pose: 3.9,
      size: 0.84,
      go(c, a, b) {
        const A = a.hand('i', 96),
          B = b.hand('i', 96),
          C = b.hand('i', 135),
          e = c.add('front', 0, 0, P.balloon(PINK));
        c.mv(e, [[0, ...A], [1, ...A], [1.9, ...B], [2.4, ...B], [3.5, C[0], C[1] - 11], [4.2, C[0], C[1] - 9], [4.8, C[0], C[1] - 11], [5.9, ...B], [6.5, ...B]]);
        fade(c, e);
        a.arm('i', [[0, 96], [2, 96], [2.6, 14], [3.3, 14], [3.7, 130], [5, 130], [5.6, 14], [6.5, 14], [7, 96]]);
        b.arm('i', [[0.7, 14], [1.5, 96], [2.4, 96], [3.5, 135], [4.8, 135], [5.9, 96], [6.5, 96], [7, 14]]);
        b.walk([[2.4, 0, 0], [3.5, 0, -11], [4.2, 0, -9], [4.8, 0, -11], [5.9, 0, 0]]);
        ['legL', 'legR'].forEach((l, i) => c.rot(b.j(l), [[2.6, 0], ...c.wig(2.9, 5.3, 7, i ? 16 : -16), [5.9, 0]]));
        b.feel('wide', [0.7, 1.8], [2.6, 3.5]);
        b.feel('happy', [1.9, 2.6], [3.6, 6.6]);
        a.look([[0, 2], [2.5, 2], [3.4, 3, -3], [4.9, 3, -3], [5.9, 2]]);
        b.look([[0, 2], [2.5, 2], [3, 1, 2.5], [3.5, 2, 0]]);
        a.feel('wide', [2.9, 3.7]);
        a.feel('happy', [1.9, 2.8], [3.8, 6.6]);
      },
    },
  },

  /* Meet a butterfly. One: It sits on the nose for a while. Two: It visits one, then the other. */
  butterfly: {
    one: {
      T: 7,
      pose: 3.6,
      go(c, a) {
        const N = [a.nose.x - 0.5, a.nose.y - 1.5];
        flyer(c, [[0, 52, -60], [0.7, 30, -40], [1.3, 8, -58], [1.9, -24, -52], [2.4, -18, -38], [2.8, ...N], [3.6, ...N], [4.8, ...N], [5.3, 10, -46], [5.9, 24, -58], [6.6, 50, -74], [7, 60, -80]]);
        a.look([[0, 3, -2], [1.3, 1, -3], [1.9, -3, -2], [2.6, 0, -0.5], [4.8, 0, -0.5], [5.6, 3, -3], [6.6, 3, -3], [7, 3, -2]]);
        a.feel('wide', [0.5, 4.4]);
        a.feel('happy', [4.5, 6.8]);
        a.nod([[0, 0]]);
      },
    },
    two: {
      T: 7.5,
      pose: 4.9,
      go(c, a, b) {
        const A = [a.x, a.top - 1],
          B = [b.nose.x + 0.5, b.nose.y - 1.5];
        flyer(c, [[0, -60, -66], [0.7, -30, -58], [1.3, A[0] + 12, A[1] - 12], [1.8, ...A], [2.6, ...A], [3.2, ...A], [3.7, 0, -58], [4.1, 8, -44], [4.5, ...B], [5.2, ...B], [6, ...B], [6.5, b.x + 16, -58], [7.2, b.x + 42, -72], [7.5, b.x + 50, -76]]);
        a.look([[0, -2, -3], [1.3, 1, -3], [3.2, 0, -3], [3.8, 3, -2], [6, 3, 0], [7, 3, -2], [7.5, -2, -3]]);
        b.look([[0, 2, -2], [3.3, 3, -2], [4.5, 0, -0.5], [6, 0, -0.5], [6.6, -3, -3], [7.3, -3, -3], [7.5, 2, -2]]);
        a.feel('wide', [1.3, 3.3]);
        b.feel('wide', [3.6, 5.6]);
        a.feel('happy', [4.7, 7.2]);
        b.feel('happy', [2, 3.4], [6.2, 7.3]);
        a.hops([[5, 3, 0.3], [5.4, 3, 0.3]]);
      },
    },
  },

  /* Sneeze. One: A feather tickles its nose. Two: The friend jumps, then comforts it. */
  sneeze: {
    one: {
      T: 6,
      pose: 3.3,
      go(c, a) {
        sneeze(c, a);
        a.feel('happy', [4.6, 5.9]);
      },
    },
    two: {
      T: 7,
      pose: 3.3,
      gap: 4,
      go(c, a, b) {
        sneeze(c, a);
        a.feel('happy', [4.9, 6.8]);
        b.look([[0, 2, -2], [1.9, 3, 0], [6.8, 3, 0]]);
        b.feel('wide', [1.9, 4]);
        b.hops([[3.28, 12, 0.5]]);
        const m = (b.x - a.x) * 0.24;
        b.walk([[3.2, 0], [3.7, -5], [4, -5], [4.6, m], [6.2, m], [6.8, 0]]);
        b.arm('i', [[4, 14], [4.6, 104], ...c.wig(4.6, 6, 6, 9, 104), [6.5, 14]]);
        b.arm('o', [[3.1, 14], [3.4, 120], [3.9, 14]]);
        b.feel('happy', [4.7, 6.7]);
        c.heart(c.meet.x - 4, Math.min(a.top, b.top) - 3, 5);
      },
    },
  },

  /* Open a present. One: The lid flies off and stars come out. Two: One brings it, the other opens it. */
  gift: {
    one: {
      T: 6,
      pose: 2.9,
      x: -18,
      go(c, a) {
        present(c, 21, 1.5);
        a.arm('i', [[0.6, 14], [1.2, 72], [1.5, 120], [2, 150], [3.8, 150], [4.4, 14]]);
        a.arm('o', [[1.5, 14], [2, 150], [3.8, 150], [4.4, 14]]);
        a.look([[0, 2.5, 1.5], [1.5, 2.5, 1.5], [2, 2.5, -1], [5.5, 2.5, -1]]);
        a.feel('wide', [0.5, 2.2]);
        a.feel('open', [1.8, 3]);
        a.feel('happy', [2.3, 5.8]);
        a.hops([[1.9, 9], [2.5, 7]]);
      },
    },
    two: {
      T: 6.5,
      pose: 3.4,
      gap: 24,
      go(c, a, b) {
        const m = (a.hand('i', 90)[0] + b.hand('i', 90)[0]) / 2;
        present(c, m, 2);
        a.arm('i', [[0.2, 14], [0.7, 62], [1.3, 62], [1.8, 14]]);
        b.arm('i', [[1, 14], [1.6, 72], [2, 120], [2.5, 150], [4, 150], [4.6, 14]]);
        b.arm('o', [[2, 14], [2.5, 150], [4, 150], [4.6, 14]]);
        a.look([[0, 3, 0], [6, 3, 0]]);
        b.look([[0, 2.5, 1.5], [2, 2.5, 1.5], [2.5, 2.5, -1], [3.9, 3, 0]]);
        b.feel('wide', [0.6, 2.7]);
        b.feel('open', [2.3, 3.5]);
        b.feel('happy', [2.8, 6.3]);
        a.feel('happy', [0.5, 6.3]);
        b.hops([[2.4, 9], [3, 7]]);
        a.hops([[3.1, 7]]);
      },
    },
  },

  /* Flower crown. One: Puts it on. Two: Puts it on the friend. */
  crown: {
    one: {
      T: 6,
      pose: 3.4,
      go(c, a) {
        const top = [a.x, a.top + 3.5 * a.s],
          e = c.add('front', 0, 0, `<g transform="scale(${a.s})">${P.crown()}</g>`);
        c.mv(e, [[0, a.x + 1, -9], [0.9, a.x + 1, -9], [1.7, top[0], top[1] - 7], [2, ...top]]);
        fade(c, e);
        a.arm('i', [[0, 10], [0.9, 10], [1.7, 168], [2.1, 168], [2.7, 62], [3.9, 62], [4.4, 14], [5.6, 14]]);
        a.arm('o', [[0, 10], [0.9, 10], [1.7, 168], [2.1, 168], [2.7, 62], [3.9, 62], [4.4, 14], [5.6, 14]]);
        a.look([[0, 0, 2.5], [0.9, 0, 2.5], [1.6, 0, -2], [2.3, 0, 0], [5.6, 0, 0], [6, 0, 2.5]]);
        a.feel('happy', [2.2, 5.5]);
        a.tilt([[0, 0]]);
        c.spark(a.x - 20, a.top + 4, 2.3);
        c.spark(a.x + 20, a.top + 2, 2.6, PINK);
      },
    },
    two: {
      T: 6.5,
      pose: 3.6,
      gap: -6,
      go(c, a, b) {
        const A = a.hand('i', 92),
          top = [b.x, b.top + 3.5 * b.s],
          e = c.add('front', 0, 0, `<g transform="scale(${b.s})">${P.crown()}</g>`);
        c.mv(e, [[0, A[0] - 4, A[1] - 2], [0.8, A[0] - 4, A[1] - 2], [1.6, c.meet.x + 2, top[1] - 12], [2.2, top[0], top[1] - 6], [2.5, ...top]]);
        fade(c, e);
        a.arm('i', [[0, 92], [0.8, 92], [1.6, 140], [2.5, 124], [3, 14], [6, 14], [6.5, 92]]);
        a.arm('o', [[0, 14]]);
        a.walk([[0.8, 0], [2, 7], [2.6, 7], [3.2, 0]]);
        a.look([[0, 2.5], [6, 2.5]]);
        b.look([[0, 2.5], [1.2, 2, -3], [2.6, 0, -3], [3.1, 2, 0]]);
        b.nod([[1, 0], [1.6, 0]]);
        b.feel('wide', [0.5, 2.6]);
        b.feel('happy', [2.8, 6.2]);
        a.feel('happy', [2.6, 6.2]);
        b.arm('i', [[2.9, 14], [3.3, 62], [4.6, 62], [5.1, 14]]);
        b.arm('o', [[2.9, 14], [3.3, 62], [4.6, 62], [5.1, 14]]);
        b.tilt([[0, 0]]);
        c.spark(b.x + 19, b.top + 4, 2.7);
        c.heart(c.meet.x, Math.min(a.top, b.top) - 2, 3.1);
      },
    },
  },

  /* Catch a falling star. One: Catches it in both hands. Two: Catch it together. */
  star: {
    one: {
      T: 6.5,
      pose: 3.6,
      x: 0,
      go(c, a) {
        const E = [a.x, -15 * a.s];
        starfall(c, E, 2.4);
        const up = [[0.3, 14], [0.9, 132], [1.9, 132], [2.4, -38], [5.9, -38], [6.3, 14]];
        a.arm('i', up);
        a.arm('o', up);
        a.look([[0, 2, -3], [1.2, 1, -3], [2.2, 0, 1.5], [3.2, 0, 1.5], [3.7, 0, 0], [6, 0, 0], [6.5, 2, -3]]);
        a.feel('wide', [0.3, 2.9]);
        a.feel('happy', [3, 6.1]);
        a.squash([[2.3, 1, 1], [2.5, 1.07, 0.92], [2.8, 1, 1]]);
      },
    },
    two: {
      T: 6.5,
      pose: 3.4,
      go(c, a, b) {
        starfall(c, [c.meet.x, c.meet.y - 6], 2.4);
        [a, b].forEach((z) => {
          z.arm('i', [[0.3, 14], [0.9, 128], [1.9, 128], [2.4, 84], [5.9, 84], [6.3, 14]]);
          z.look([[0, 2.5, -3], [1.8, 2.5, -3], [2.4, 3, 0]]);
          z.feel('wide', [0.3, 2.7]);
          z.feel('happy', [2.9, 6.1]);
          z.hops([[2.45, 4, 0.3]]);
          z.tilt([[2.6, 0], [3.2, 8], [5.6, 8], [6.2, 0]]);
        });
      },
    },
  },

  /* Light a candle. One: Sits quietly in its light. Two: One flame lights the other. */
  candle: {
    one: {
      T: 6,
      pose: 3,
      go(c, a) {
        a.hold('i', P.candle());
        a.arm('i', [[0, 68]]);
        a.arm('o', [[0, 14]]);
        const H = a.hand('i', 68);
        light(c, H[0], H[1] - 10.5, 0.7);
        a.look([[0, 2.5, 0.5], [6, 2.5, 0.5]]);
        a.feel('wide', [0.7, 1.6]);
        a.feel('happy', [1.7, 2.9]);
        a.feel('shut', [2.9, 5.6]);
        a.tilt([[1.6, 0], [3, 8], [5.4, 8], [6, 0]]);
      },
    },
    two: {
      T: 6.5,
      pose: 3.6,
      gap: 12,
      go(c, a, b) {
        const A = a.hand('i', 74),
          B = b.hand('i', 74),
          L = a.hold('i', P.candle());
        b.hold('i', P.candle());
        c.rot(L, [[0.7, 0], [1.3, 26], [1.9, 26], [2.4, 0]]);
        [a, b].forEach((z) => {
          z.arm('i', [[0, 74]]);
          z.arm('o', [[0, 14]]);
          z.look([[0, 2.5, 0.5], [6, 2.5, 0.5]]);
          z.tilt([[2.6, 0], [3.4, 7], [5.8, 7], [6.4, 0]]);
        });
        light(c, A[0], A[1] - 10.5, 0, [[0.7, 0, 0], [1.3, 5.5, 1.8], [1.9, 5.5, 1.8], [2.4, 0, 0]]);
        light(c, B[0], B[1] - 10.5, 1.7);
        b.feel('wide', [0.8, 2.5]);
        b.feel('happy', [2.6, 3.9]);
        a.feel('happy', [2.6, 3.9]);
        a.feel('shut', [3.9, 6.1]);
        b.feel('shut', [3.9, 6.1]);
      },
    },
  },
};

/* ---------- pieces several activities share ---------- */
export function zed(c, a, at, dir = 1) {
  const e = c.add('front', a.mouthAt.x + a.d * dir * 3, a.mouthAt.y + 1, `<g transform="scale(${c.flip ? -1 : 1} 1)">${P.z()}</g>`),
    dx = a.d * dir;
  c.mv(
    e,
    [[0, 0, 0, 'linear'], [0.7, dx * 12, -3, 'linear'], [1.6, dx * 16, -15, 'linear'], [2.6, dx * 21, -30]],
    { T: c.T, at: (c.T - at) % c.T },
  );
  c.sc(
    e,
    [[0, 0.3, 'linear'], [2.6, 1.35]],
    { T: c.T, at: (c.T - at) % c.T },
  );
  c.op(
    e,
    [[0, 0], [0.3, 1], [1.9, 1], [2.6, 0], [c.T, 0]],
    { T: c.T, at: (c.T - at) % c.T },
  );
}
export function yawn(c, a, t) {
  const up = [[t + 0.2, 14], [t + 0.9, 160], [t + 2, 170], [t + 2.5, 14]];
  a.arm('i', up);
  a.arm('o', up);
  a.squash([[t, 1, 1], [t + 1, 0.95, 1.1], [t + 2, 0.94, 1.12], [t + 2.4, 1.06, 0.93], [t + 2.7, 1, 1]]);
  a.feel('shut', [t + 0.3, t + 2.4]);
  a.feel('oh', [t + 0.5, t + 2.2]);
  a.tilt([[t + 0.3, 0], [t + 1, -8], [t + 2, -8], [t + 2.4, 0]]);
}
export function puff(c, g, at) {
  const e = c.add(g, 0, -7.5, P.steam());
  c.mv(
    e,
    [[0, 0, 1, 'linear'], [2, 0, -7]],
    { T: 2, at: at % 2 },
  );
  c.op(
    e,
    [[0, 0], [0.5, 0.9], [1.3, 0.7], [2, 0]],
    { T: 2, at: at % 2 },
  );
}
function eaten(n) {
  const hole = [
    '',
    '<circle cx="4.500" cy="-5" r="3.600" fill="#000"/>',
    '<circle cx="4.500" cy="-5" r="3.600" fill="#000"/><circle cx="-1.500" cy="-4.400" r="3.800" fill="#000"/>',
    '<path d="M-20-20H20V-.4H-20Z" fill="#000"/>',
  ][n];
  const id = `bite${n}`;
  return `<mask id="${id}"><path d="M-20-20H20V20H-20Z" fill="#fff"/>${hole}</mask><g mask="url(#${id})">${P.melon()}</g>`;
}
function bow(c, x, rx, ry, t0, t1, out, where) {
  ['#ef6b62', '#f6a23c', '#f9d24c', '#6cbf73', '#5fa8e6', '#9a80dc'].forEach((col, i) => {
    const a = rx - i * 2.2 - 0,
      b = ry - i * 2.2;
    [-1, 1].forEach((m) => {
      const e = c.add(
        where,
        x,
        0,
        `<path d="M${m * a} 0A${a} ${b} 0 0 ${m < 0 ? 1 : 0} 0 ${-b}" pathLength="100" stroke="${col}" stroke-width="2.400" fill="none" stroke-dasharray="100 300"/>`,
      );
      c.run(e.firstElementChild, 'strokeDashoffset', [[0, '100.500'], [t0, '100.500', 'linear'], [t1, '-.2'], [c.T, '-.2']]);
      c.op(e, [[0, 0], [t0, 0], [t0 + 0.05, 1], [out, 1], [out + 0.35, 0], [c.T, 0]]);
    });
  });
}
function drums(c, a) {
  const x = a.x;
  c.add('front', x + a.d * 1, 0.2, `<g transform="scale(${a.s * 0.95})">${P.drum()}</g>`);
  ['i', 'o'].forEach((w, n) => {
    const st = a.hold(w, `<g transform="rotate(${(w === 'i' ? -1 : 1) * a.d * 52})">${P.stick()}</g>`),
      k = [];
    for (let i = 0; i < 8; i++) {
      const t = i * 0.5 + (n ? 0.25 : 0);
      k.push([t, 30], [Math.min(4, t + 0.25), 62]);
    }
    k.push([4, n ? 62 : 30]);
    a.arm(w, k);
    c.sc(st, [[0, 1]]);
  });
  a.nod(c.wig(0, 4, 16, 1.1));
  c.note(x + a.d * 15, -30, 0.3, 1, a.d * 4);
  c.note(x - a.d * 15, -32, 1.5, 2, -a.d * 4);
  c.note(x + a.d * 13, -32, 2.3, 3, a.d * 5);
}
function bub(c, x, y, t, r, dx, dy, d, popped) {
  const e = c.add('front', x, y, P.bubble(r));
  c.mv(e, [[t, 0, 0, 'ease-out'], [t + d * 0.5, dx * 0.4 + 3, dy * 0.5], [t + d, dx, dy]]);
  c.sc(e, [[0, 0], [t, 0], [t + 0.5, 1], [t + 1, 1.05, 0.96], [t + 1.5, 0.97, 1.04], [t + d, 1], [t + d + 0.12, 1.4]]);
  c.op(e, [[0, 1], [t + d, 1], [t + d + 0.12, 0], [c.T, 0]]);
  if (popped) c.spark(x + dx, y + dy + 1, t + d, SKY);
}
function seed(c, x, y, t, dx, dy, d) {
  const e = c.add('front', x, y, P.seed());
  c.mv(e, [[t, 0, 0, 'cubic-bezier(.1,.6,.4,1)'], [t + d * 0.45, dx * 0.65, dy * 0.45], [t + d, dx, dy]]);
  c.rot(e, [[t, dx], [t + d * 0.5, dx * -0.4], [t + d, dx * 0.5]]);
  c.op(e, [[0, 0], [t, 0], [t + 0.1, 1], [t + d * 0.7, 1], [t + d, 0], [c.T, 0]]);
}
export function grow(c, x, col) {
  c.add('front', x, 0, P.pot());
  const g = c.add(
    'back',
    x,
    -8,
    `${line('M0 0C1-6-1-12 0-18', LEAF, 1.9)}<path d="M0-6C4-11 8-10 9-9 7-5 4-4 0-6ZM0-9C-4-14-8-13-9-12-7-8-4-7 0-9Z" fill="${LEAF}"/><g transform="translate(0 -20)"><g data-j="bl">${P.bloom(col, 1.25)}</g></g>`,
  );
  c.sc(g, [[0, 0.3], [1.5, 0.3], [3.2, 1], [3.6, 1.03, 0.97], [4, 1], [6.1, 1], [6.5, 0.3]]);
  c.sc(g.querySelector('[data-j=bl]'), [[0, 0], [3, 0], [3.5, 1.25], [3.8, 1], [6, 1], [6.3, 0]]);
}
export function rain(c, x, y, to, t0) {
  for (let i = 0; i < 6; i++) {
    const e = c.add('front', x + (i % 3) * 1.5, y, P.drop()),
      t = t0 + 0.1 + i * 0.3;
    c.mv(e, [[t, 0, 0, 'ease-in'], [t + 0.38, 1.5, to - y]]);
    c.op(e, [[0, 0], [t, 0, 'step-end'], [t + 0.01, 1], [t + 0.36, 1], [t + 0.38, 0], [c.T, 0]]);
  }
}
function kite(c, H, dx, dy) {
  const e = c.add(
    'back',
    H[0],
    H[1],
    `${line(`M0 0Q${dx * 0.62} ${dy * 0.2} ${dx} ${dy}`, '#a39b90', 0.8)}<g transform="translate(${dx} ${dy}) rotate(24)"><g data-j="tail2">${line('M0 11C-4 14 3 17-2 21 -4 23-1 25-3 27', '#6fb1e6', 1.1)}<path d="M-3 15L2 18 2 15-3 18ZM-4 22L1 25 1 22-4 25Z" fill="${PINK}"/></g>${P.kite()}</g>`,
  );
  c.rot(e, [[0, -3], [1.5, 6], [3, -6], [4.5, 7], [6, -3]]);
  c.rot(
    e.querySelector('[data-j=tail2]'),
    [[0, -7], [0.75, 7], [1.5, -7]],
    { T: 1.5 },
  );
}
function flyer(c, pts) {
  const e = c.add(
    'front',
    0,
    0,
    `<g transform="scale(.74)">${line('M0-4V3.600', '#5b4452', 1.3)}${line('M0-4C-.6-6-1.600-6.600-2.400-7M0-4C.6-6 1.600-6.600 2.400-7', '#5b4452', 0.7)}<g data-j="w1">${P.wing('#7f8fe6', '#b9a6f2')}</g><g transform="scale(-1 1)"><g data-j="w2">${P.wing('#7f8fe6', '#b9a6f2')}</g></g></g>`,
  );
  ['w1', 'w2'].forEach((w) =>
    c.sc(
      e.querySelector(`[data-j=${w}]`),
      [[0, 1, 1], [0.13, 0.25, 1], [0.26, 1, 1]],
      { T: 0.26 },
    ),
  );
  c.fly(e, pts);
  c.op(e, [[0, 0], [0.4, 1], [c.T - 0.5, 1], [c.T, 0]]);
  return e;
}
function sneeze(c, a) {
  const N = a.nose,
    e = c.add('front', 0, 0, P.feather());
  c.mv(e, [[0, N.x + 24, -66], [0.6, N.x - 8, -54], [1.2, N.x + 12, -42], [1.8, N.x + 3, N.y - 2], [3.25, N.x + 3, N.y - 2, 'cubic-bezier(.1,.7,.3,1)'], [3.9, N.x + 34 * a.d, -54], [4.8, N.x + 40 * a.d, -30]]);
  c.rot(e, [[0, 20], [0.6, -24], [1.2, 22], [1.8, 0], [2.2, 8], [2.6, -8], [3.2, 0], [3.8, 260], [4.8, 320]]);
  c.op(e, [[0, 0], [0.3, 1], [4.2, 1], [4.8, 0], [c.T, 0]]);
  a.look([[0, 1, -3], [1.8, 1, 0], [2.2, 0, -1], [3.1, 0, -3], [3.25, 2, 3], [3.7, 1, 0]]);
  a.tilt([[2, 0], [3.1, -14], [3.25, 14], [3.8, 0]]);
  a.feel('wide', [0.3, 2.1]);
  a.feel('shut', [2.2, 3.7]);
  a.feel('oh', [2.3, 3.2]);
  a.feel('open', [3.2, 3.6]);
  a.squash([[2.1, 1, 1], [3.1, 0.95, 1.08], [3.25, 1.12, 0.84], [3.6, 0.98, 1.03], [3.9, 1, 1]]);
  a.hops([[3.25, 5, 0.3]]);
  a.arm('i', [[2.9, 14], [3.25, 80], [3.9, 14]]);
  a.arm('o', [[2.9, 14], [3.25, 80], [3.9, 14]]);
  [[-16, 9], [0, 12], [16, 9]].forEach(([r, len]) => {
    const p = c.add('front', a.mouthAt.x + a.d * 7, a.mouthAt.y, `<g transform="rotate(${r * a.d})">${line(`M${a.d * 3} 0H${a.d * len}`, '#a8bcd0', 1.5)}</g>`);
    c.op(p, [[0, 0], [3.2, 0, 'step-end'], [3.22, 1], [3.5, 1], [3.7, 0], [c.T, 0]]);
    c.mv(p, [[3.2, 0, 0, 'ease-out'], [3.7, a.d * 8, 0]]);
  });
}
function present(c, x, t) {
  const b = c.add('front', x, 0, P.box()),
    l = c.add('back', x, -12.5, P.lid());
  c.rot(b, [[t - 0.9, 0], ...c.wig(t - 0.8, t, 6, 4), [t, 0]]);
  c.sc(b, [[t, 1, 1], [t + 0.1, 1.1, 0.88], [t + 0.35, 1, 1]]);
  c.mv(l, [[t, 0, 0, 'cubic-bezier(.2,.7,.4,1)'], [t + 0.4, 7, -24, 'cubic-bezier(.5,0,.9,.5)'], [t + 0.95, 13, 11.5]]);
  c.rot(l, [[t, 0], [t + 0.95, 24]]);
  fade(c, l);
  for (let i = 0; i < 9; i++) {
    const col = COLORS[i % 6],
      p = c.add('back', x, -9, i % 3 === 0 ? P.star(col, 0.5) : i % 3 === 1 ? P.heart(col, 0.8) : `<circle r="1.900" fill="${col}"/>`),
      dx = (i - 4) * 6.5,
      h = 20 + ((i * 7) % 9) * 3.4;
    c.mv(p, [[t, 0, 0, 'cubic-bezier(.1,.7,.4,1)'], [t + 0.7, dx * 0.7, -h, 'ease-in'], [t + 2.6, dx, -h * 0.35]]);
    c.rot(p, [[t, 0], [t + 2.6, dx * 9]]);
    c.op(p, [[0, 0], [t, 0, 'step-end'], [t + 0.02, 1], [t + 1.8, 1], [t + 2.6, 0], [c.T, 0]]);
  }
}
function starfall(c, E, t) {
  const g = c.add('back', 0, 0, P.glow(30)),
    s = c.add('front', 0, 0, P.star());
  const from = [[0.2, E[0] + 30, -76], [1, E[0] + 16, -58], [1.8, E[0] + 4, -42], [t, ...E]];
  c.fly(s, [[0, E[0] + 32, -80], ...from]);
  c.fly(g, [[0, E[0] + 32, -80], ...from]);
  c.rot(s, [[0, 0], [t, 360], [3.4, 350], [4.4, 370], [5.4, 355]]);
  c.op(s, [[0, 0], [0.4, 1], [6, 1], [6.4, 0]]);
  c.op(g, [[0, 0], [0.4, 0.5], [t, 1], [3.2, 0.6], [4, 1], [4.8, 0.6], [6, 0.9], [6.4, 0]]);
  for (let i = 0; i < 5; i++) {
    const u = 0.5 + i * 0.35,
      k = (u - 0.2) / (t - 0.2);
    const p = c.add('front', E[0] + 30 * (1 - k) ** 1.2, -76 + (E[1] + 76) * k ** 0.9, P.star('#fbe08a', 0.28));
    c.op(p, [[0, 0], [u, 0], [u + 0.15, 1], [u + 0.9, 0], [c.T, 0]]);
  }
}
export function light(c, x, y, t, moves) {
  const g = c.add('back', x, y - 3, P.glow(36)),
    f = c.add('front', x, y, `<g data-j="fl">${P.flame()}</g>`);
  const on = t
    ? [
        [0, 0],
        [t, 0],
        [t + 0.35, 1],
        [c.T - 0.35, 1],
        [c.T, 0],
      ]
    : [[0, 1]];
  c.op(g, on);
  c.sc(
    f,
    t
      ? [
          [0, 0],
          [t, 0],
          [t + 0.3, 1.25],
          [t + 0.5, 1],
          [c.T - 0.3, 1],
          [c.T, 0],
        ]
      : [[0, 1]],
  );
  c.sc(
    f.firstElementChild,
    [[0, 1, 1], [0.25, 0.92, 1.1], [0.5, 1.05, 0.95], [0.8, 0.95, 1.06], [1, 1, 1]],
    { T: 1 },
  );
  c.sc(
    g,
    [[0, 1], [0.7, 1.08], [1.4, 0.97], [2, 1]],
    { T: 2 },
  );
  if (moves) {
    c.mv(f, moves);
    c.mv(g, moves);
  }
}
