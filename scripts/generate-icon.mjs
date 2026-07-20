/**
 * Feast Cards — app icon generator (FR-19.2, tester B-1 / customer FR-C8).
 *
 * Renders src/app/icon.png: a 256×256 GRAYSCALE "card back" that Next.js
 * serves as the favicon/app icon, killing v0's only console error (a 404 on
 * the default /favicon.ico). Grayscale only — the UI's color rule (FR-6) holds
 * everywhere except deck imagery. One-off:  npm run icon
 *
 * Uses sharp (already a devDependency) to rasterize a tiny inline SVG of the
 * printed card-back motif (rounded card + inner keyline + serif "FF"), so the
 * icon matches the deck-back look without shipping a binary blob unreviewed.
 */
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'src', 'app', 'icon.png');

// Grayscale card-back: paper card on a light field, ink keyline + wordmark.
// No sacred symbols (content rule 10) — just the printed-card-back trimmings.
const SVG = `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="0 0 256 256">
  <rect width="256" height="256" rx="44" fill="#f1f1f1"/>
  <rect x="66" y="34" width="124" height="188" rx="18" fill="#ffffff" stroke="#d4d4d4" stroke-width="3"/>
  <rect x="80" y="48" width="96" height="160" rx="10" fill="none" stroke="#b3b3b3" stroke-width="2"/>
  <text x="128" y="146" text-anchor="middle" font-family="Georgia, 'Times New Roman', serif"
        font-size="72" fill="#111111" letter-spacing="2">FF</text>
</svg>`;

async function main() {
  await mkdir(path.dirname(OUT), { recursive: true });
  const png = await sharp(Buffer.from(SVG))
    .resize(256, 256)
    .grayscale() // enforce the grayscale rule at the pixel level
    .png({ compressionLevel: 9 })
    .toBuffer();
  await writeFile(OUT, png);
  console.log(`+ icon.png (${Math.round(png.length / 1024)}KB) → src/app/icon.png`);
}

main();
