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
 * Feast Cards keep the originals. Re-run after changing any scene.
 */
import { mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const SLOWER = 4; // 4 = quarter speed
const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'public', 'images', 'decks');
const out = join(dir, 'slow');
mkdirSync(out, { recursive: true });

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
    writeFileSync(join(to, file), slow);
    count++;
  }
}
console.log(`wrote ${count} slowed scenes to public/images/decks/slow/ and slow/night/`);
