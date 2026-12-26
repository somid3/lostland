/**
 * Meditation: the scene behind the counting dial.
 *
 *   node scripts/build-meditation-scene.mjs      (or: npm run scene:meditation)
 *
 * Writes public/images/scenes/meditation.svg (light mode) and
 * public/images/scenes/night/meditation.svg (dark mode). It is painted with
 * the kit that paints Daily's month scenes (scripts/feast-between.mjs), so the
 * two sections are one family: soft light and slow loops. The moving layer over it is in src/lib/scene-motion.ts.
 *
 * The scene is abstract ("Aura", the owner's pick of five, December 2026):
 * no land, water or sky. Six soft fields of colour turn very slowly round the
 * dial, each swelling and settling in its own time, and the light behind the
 * dial breathes.
 *
 * Rules, shared with the month scenes:
 * - No people or figures, no animals, no religious symbols, no text.
 * - No SVG filters. Softness comes from gradients and overlapping shapes.
 * - Animations move only transform and opacity, and every moving part is drawn
 *   where it rests, so the still frame under prefers-reduced-motion is whole.
 * - Every colour is given twice, `of(day, night)`.
 *
 * What shows: the picture is 300 x 480 and the panel slices its middle, about
 * y 58 to 422. The dial's face hides a disc of radius 100 round DIAL and its
 * ring of flowers reaches 128, so the scene is seen in the four corners and in
 * the strip under the dial, where the instruction and the buttons stand: the
 * fields stay pale enough for that text to read as they pass under it.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeKit } from './feast-between.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'scenes');
const f = (n) => Math.round(n * 100) / 100;

/** The middle of the dial in the picture. */
const DIAL = [150, 216];

const TAU = Math.PI * 2;

/** The ground under the fields; the panel's own background repeats it until the picture loads. */
const GROUND = {
  day: [[0, '#e6e9fb'], [0.5, '#f8eaf0'], [1, '#eeeafa']],
  night: [[0, '#10143c'], [0.5, '#1b1f56'], [1, '#141846']],
};

function paint(N) {
  const k = makeKit(N, 17);
  const { of, radial, loop, at } = k;
  const [cx, cy] = DIAL;

  /* six fields of colour on a circle round the dial: [colour, radius, seconds for one swell] */
  const fields = [
    [of('#f7a9c0', '#8a4a96'), 118, 16], [of('#fbd58c', '#6a58b0'), 104, 21], [of('#b7b0f0', '#3a48a6'), 126, 18],
    [of('#a9d3f5', '#2a6a96'), 110, 24], [of('#b4e6d2', '#2f7c86'), 100, 19], [of('#f9bfa0', '#7b4c9c'), 114, 22],
  ];
  const swelling = fields.map(([col, r, seconds], i) => {
    const a = (i / fields.length) * TAU - 0.4, x = f(cx + Math.cos(a) * 150), y = f(cy + Math.sin(a) * 150);
    return `<circle class="${loop('50%{transform:scale(1.14);opacity:.7}', seconds)}" ${at(x, y, i * 3.1)} cx="${x}" cy="${y}" r="${r}" fill="${radial([[0, col, of(0.72, 0.66)], [0.45, col, of(0.5, 0.44)], [0.78, col, of(0.16, 0.14)], [1, col, 0]])}"/>`;
  }).join('');
  /* all six turn together round the dial, once in five minutes */
  const turning = `<g class="${loop('to{transform:rotate(360deg)}', 300, 'linear')}" ${at(cx, cy)}>${swelling}</g>`;

  /* the light behind the dial, breathing */
  const light = of('#fff3c0', '#dcdcff');
  const glow = `<circle class="${loop('50%{transform:scale(1.06);opacity:.78}', 12)}" ${at(cx, cy)} cx="${cx}" cy="${cy}" r="190" fill="${radial([[0, light, of(0.95, 0.5) * 0.9], [0.5, light, of(0.85, 0.42) * 0.9], [0.68, light, of(0.4, 0.2) * 0.9], [0.85, light, of(0.12, 0.06) * 0.9], [1, light, 0]])}"/>`;

  const body = [
    turning,
    glow,
    k.specks(8, of('#ffffff', '#fff3cf'), (a, b) => [8 + a * 284, 40 + b * 400]),
  ].join('\n');
  return k.svg('meditation', 'fields of colour turning slowly round the dial', N ? GROUND.night : GROUND.day, body, 'scripts/build-meditation-scene.mjs');
}

mkdirSync(join(OUT, 'night'), { recursive: true });
for (const N of [false, true]) {
  const svg = paint(N);
  writeFileSync(join(OUT, N ? 'night' : '', 'meditation.svg'), svg);
  console.log(`wrote ${N ? 'night/' : ''}meditation.svg (${(svg.length / 1024).toFixed(1)} kB)`);
}
