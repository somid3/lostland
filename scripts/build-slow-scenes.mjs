/**
 * Daily — half-speed copies of the Bahá'í-month scenes.
 *
 *   node scripts/build-slow-scenes.mjs
 *
 * The month scenes (public/images/decks/feast-*.svg) animate themselves
 * with CSS inside the file, and a page cannot change the speed of an SVG
 * shown as an image. So Daily's header uses copies whose every animation
 * duration and delay is multiplied by SLOWER: public/images/decks/slow/feast-*.svg.
 * The night versions (night/feast-*.svg, Daily's dark mode) go to slow/night/.
 *
 * Daily shows the scene with no frame, so these copies also get an open sky:
 * the upper sky is clear and the page shows through it, and only the dawn
 * or dusk colours near the horizon stay painted. The sun, moon, clouds and
 * stars then float on the page itself, in light and in dark mode alike.
 * Feast Cards keep the originals, with their whole sky. Re-run after
 * changing any scene.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SLOWER = 4; // 4 = quarter speed
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'decks');
const out = join(dir, 'slow');
mkdirSync(out, { recursive: true });

/* The open sky. A scene's sky is one gradient of four colours down the
   picture (at 0, 0.3, 0.5 and 0.62 of its height); the last two are the
   horizon's. Daily's banner shows the middle band of the tall scene, so the
   sky is clear down to CLEAR_TO, just inside the band's top, and reaches
   its full colour a little above the land. */
const CLEAR_TO = 0.4;
const SKY = /(<linearGradient id="sky"[^>]*>)([\s\S]*?)(<\/linearGradient>)/;
function openSky(svg, file) {
  const sky = svg.match(SKY);
  const colours = sky ? [...sky[2].matchAll(/stop-color="(#[0-9a-fA-F]{6})"/g)].map((m) => m[1]) : [];
  // a scene drawn another way would keep a hard-edged sky on the page: stop, so it is seen
  if (colours.length !== 4) throw new Error(`${file}: expected a "sky" gradient of four colours, found ${colours.length}`);
  const [, , glow, horizon] = colours;
  const stops = `<stop offset="0" stop-color="${glow}" stop-opacity="0"/><stop offset="${CLEAR_TO}" stop-color="${glow}" stop-opacity="0"/><stop offset="0.52" stop-color="${glow}"/><stop offset="0.64" stop-color="${horizon}"/>`;
  return svg.replace(SKY, `$1${stops}$3`);
}

const stretch = (value) => value.replace(/(-?\d*\.?\d+)(ms|s)\b/g, (_, n, unit) => `${+(Number(n) * SLOWER).toFixed(3)}${unit}`);

let count = 0;
// the day scenes, and their night versions (Daily's dark mode) from night/ into slow/night/
for (const [from, to] of [[dir, out], [join(dir, 'night'), join(out, 'night')]]) {
  mkdirSync(to, { recursive: true });
  for (const file of readdirSync(from).filter((f) => /^feast-[a-z]+\.svg$/.test(f))) {
    const svg = readFileSync(join(from, file), 'utf8');
    // every animation / animation-duration / animation-delay declaration
    // Painted scenes (data-painted) are drawn at the banner's pace already: copy them as they are.
    const slow = svg.includes('data-painted') ? svg : svg.replace(/(animation(?:-duration|-delay)?\s*:\s*)([^;}"]+)/g, (_, prop, value) => prop + stretch(value));
    writeFileSync(join(to, file), openSky(slow, file));
    count++;
  }
}
console.log(`wrote ${count} slowed, open-sky scenes to public/images/decks/slow/ and slow/night/`);
