/**
 * Meditation: the scene behind the counting dial.
 *
 *   node scripts/build-meditation-scene.mjs      (or: npm run scene:meditation)
 *
 * Writes public/images/scenes/meditation.svg (light mode) and
 * public/images/scenes/night/meditation.svg (dark mode). It is painted with
 * the kit that paints Daily's month scenes (scripts/feast-between.mjs), so the
 * two sections are one family: soft light, layered land, still water, slow
 * loops. The moving layer over it is in src/lib/scene-motion.ts.
 *
 * The dial stands where the sun (by night, the moon) would be: the light
 * comes from behind it. Dawn over still water, and rings that widen from under
 * the dial as each count would.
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
 * the strip under the dial, where the instruction and the buttons stand: that
 * strip stays pale and calm.
 */
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { makeKit } from './feast-between.mjs';

const OUT = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'scenes');
const f = (n) => Math.round(n * 100) / 100;

/** The middle of the dial in the picture. */
const DIAL = [150, 216];

const SKY = {
  day: [[0, '#d9e9fb'], [0.26, '#e9e4fa'], [0.46, '#fbe5e6'], [0.6, '#ffdcc6']],
  night: [[0, '#131943'], [0.26, '#1d235c'], [0.46, '#302e76'], [0.6, '#50448c']],
};

function paint(N) {
  const k = makeKit(N, 41);
  const { of, radial, linear, loop, at } = k;
  const [cx, cy] = DIAL;
  const light = of('#fff1b4', '#dcdcff');

  /* the light behind the dial: a wide glow that breathes, and rays turning slowly */
  const corona = `<circle class="${loop('50%{transform:scale(1.05);opacity:.74}', 11)}" ${at(cx, cy)} cx="${cx}" cy="${cy}" r="214" fill="${radial([[0, light, of(0.95, 0.5)], [0.46, light, of(0.9, 0.46)], [0.62, light, of(0.5, 0.24)], [0.8, light, of(0.18, 0.08)], [1, light, 0]])}"/>`;
  const count = 22, step = (Math.PI * 2) / count, reach = 250;
  let wedges = '';
  for (let i = 0; i < count; i++) {
    const a0 = (i + 0.5) * step - step * 0.2, a1 = a0 + step * 0.4;
    wedges += `M${cx} ${cy} L${f(cx + Math.cos(a0) * reach)} ${f(cy + Math.sin(a0) * reach)} L${f(cx + Math.cos(a1) * reach)} ${f(cy + Math.sin(a1) * reach)}Z`;
  }
  const rayCol = of('#fff6c8', '#f0e9ff');
  const rays = `<path class="${loop('from{transform:rotate(-5deg);opacity:.6}to{transform:rotate(5deg);opacity:1}', 28, 'ease-in-out', true)}" ${at(cx, cy)} d="${wedges}" fill="${radial([[0, rayCol, of(0.62, 0.17)], [0.5, rayCol, of(0.5, 0.13)], [0.78, rayCol, of(0.16, 0.04)], [1, rayCol, 0]])}"/>`;
  /* a fine ring of light round the dial and its flowers */
  const ringCol = of('#ffffff', '#f3ecff');
  const halo = `<g class="${loop('50%{transform:scale(1.03);opacity:.55}', 14)}" ${at(cx, cy)}>
      <circle cx="${cx}" cy="${cy}" r="139" fill="none" stroke="${ringCol}" stroke-width="6" opacity="${of(0.32, 0.1)}"/>
      <circle cx="${cx}" cy="${cy}" r="139" fill="none" stroke="${ringCol}" stroke-width="1.2" opacity="${of(0.9, 0.34)}"/></g>`;

  /* the far shore: three ridges, each a little nearer and clearer, with mist lying between them */
  const far = k.ridge(262, 10, 0.7, 74), mid = k.ridge(276, 7, 2.6, 56), near = k.ridge(288, 5, 4.4, 44);
  const line = of(0.85, 0.34);
  const shore = [
    k.land(far.d, [[0, of('#e6dcf4', '#5f67b4')], [0.12, of('#f3e6f0', '#6d70ba')]], { line: line * 0.6 }),
    k.mist(64, 276, 96, 9, of('#ffffff', '#b9bdf0'), of(0.7, 0.22), 18, 38),
    k.land(mid.d, [[0, of('#dcd2f0', '#4f58a8')], [0.12, of('#ecdff0', '#5d62b0')]], { line: line * 0.8 }),
    k.mist(238, 288, 88, 8, of('#ffffff', '#b9bdf0'), of(0.6, 0.2), -16, 44, 9),
    k.land(near.d, [[0, of('#cfc8ec', '#414a9a')], [0.1, of('#e2d9f0', '#5158a6')]], { line }),
  ].join('');

  /* still water from the shore down to the viewer */
  const lake = 'M-10 301 C60 298 110 300 150 299 C200 298 250 299 310 302 V490 H-10Z';
  const water = `<path d="${lake}" fill="${linear([[0, of('#ffe6d6', '#5a5298')], [0.16, of('#f9e3ea', '#3f3f88')], [0.5, of('#ece6f8', '#292d6e')], [1, of('#e0e8fb', '#1b2156')]])}"/>
    <path d="${lake.split(' V')[0]}" fill="none" stroke="${of('#ffffff', '#e3e7ff')}" stroke-width="1.6" stroke-linecap="round" opacity="${of(0.8, 0.3)}"/>`;
  /* the light lying on the water under the dial */
  const path = `<ellipse class="${loop('50%{opacity:.6}', 9)}" cx="${cx}" cy="372" rx="54" ry="96" fill="${radial([[0, light, of(0.62, 0.2)], [0.4, light, of(0.3, 0.09)], [1, light, 0]])}"/>`;
  /* rings widening from under the dial, laid flat on the water */
  const tint = of('#f0a8a0', '#f4dca4');
  const rings = Array.from({ length: 4 }, (_, i) => k.ring(cx, 356, 26, 196, 32, (i + 0.35) / 4, k.band(tint), of(0.9, 0.6), 0.27)).join('');
  /* glints: short strokes of light that come and go */
  const glint = loop('50%{opacity:.15}', 8);
  const glints = [[34, 322, 22], [236, 318, 26], [70, 352, 30], [214, 366, 24], [26, 392, 28], [252, 400, 30], [116, 408, 20]]
    .map(([x, y, w], i) => `<path class="${glint}" style="animation-delay:-${f(i * 1.3)}s;animation-duration:${f(7 + (i % 3) * 2.5)}s" d="M${x} ${y} q${w / 2} 2.2 ${w} 0" fill="none" stroke="${of('#ffffff', '#e8eaff')}" stroke-width="1.5" stroke-linecap="round" opacity="${of(0.85, 0.4)}"/>`).join('');
  const specks = k.specks(18, of('#ffffff', '#fff3c4'), (a, b) => [8 + a * 284, 308 + b * 110], 0.5, 1.2);

  const body = [
    k.stars(44, 250),
    corona, rays, halo,
    k.cloud(44, 98, 0.6, { d: 6, a: of(0.9, 0.4) }), k.cloud(262, 116, 0.5, { d: 19, a: of(0.85, 0.36) }),
    shore, water, path, rings, glints, specks,
    k.motes(10, (a, b) => [a * 300, 96 + b * 190]),
  ].join('\n');
  return k.svg('meditation', 'the light behind the dial, dawn over still water', N ? SKY.night : SKY.day, body, 'scripts/build-meditation-scene.mjs');
}

mkdirSync(join(OUT, 'night'), { recursive: true });
for (const N of [false, true]) {
  const svg = paint(N);
  writeFileSync(join(OUT, N ? 'night' : '', 'meditation.svg'), svg);
  console.log(`wrote ${N ? 'night/' : ''}meditation.svg (${(svg.length / 1024).toFixed(1)} kB)`);
}
