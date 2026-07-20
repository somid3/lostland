/**
 * Feast Cards — one-time cover generation (FR-7).
 *
 * Standalone prep script; the running app NEVER calls OpenAI (FR-7.4).
 * Usage:   OPENAI_API_KEY=sk-... npm run covers
 * The key comes ONLY from the environment — it must never be committed.
 *
 * Pipeline per deck (FR-7.1, catalog rule 11):
 *   generate 1024×1536 portrait → downscale to 300×600 PNG (≤ ~150KB)
 *   → save public/images/decks/<deckId>.png → rewrite cover-manifest.ts.
 * Decks that fail keep their FR-7.5 gradient fallback — never a blocker.
 */
import { existsSync } from 'node:fs';
import { mkdir, readdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT_DIR = path.join(ROOT, 'public', 'images', 'decks');
const MANIFEST = path.join(ROOT, 'src', 'data', 'cover-manifest.ts');
const CONCURRENCY = 4;

/* One unified style (catalog content rule 11) + per-deck art direction.
   No text in images, no sacred symbols, no depictions of holy Figures. */
const STYLE =
  'Flat modern illustration, rich saturated color, soft warm light, ' +
  'clean shapes, tall portrait composition. Absolutely no text, letters, ' +
  'numbers, logos, or religious symbols.';

const ART = {
  'welcome-circle': 'a warm circle of colorful mismatched chairs in a sunlit room',
  'what-would-you-do': 'a forked path splitting through vivid rolling hills',
  'would-you-rather': 'two bright doors side by side, one teal and one coral',
  'hot-seat': 'an ember-orange armchair glowing under a single spotlight',
  'story-harvest': 'an open book sprouting into a colorful orchard',
  'gratitude-garden': 'an overflowing flower garden at golden hour',
  'virtue-charades': 'colorful theater masks against sweeping stage curtains',
  'draw-that': 'rainbow pencils sketching a half-finished world',
  'two-truths-one-tale': 'three doors in jewel tones, one slightly ajar',
  'sing-or-say': 'songbirds perched on wires like notes on a staff, sunset sky',
  'kids-corner': 'paper kites and balloons over a candy-bright park',
  'quote-quest': 'an illuminated manuscript page radiating gilded light',
  'dawn-breakers': 'a golden sunrise breaking over rugged Persian mountains',
  'exile-trails': 'a caravan path winding from mountains to a walled seaside fortress',
  'nineteen-days': 'a nineteen-petaled sunburst mandala in indigo and gold',
  'around-the-world': 'a stylized globe ringed by colorful paper lanterns',
  'memory-lane': 'photographs on a string turning from sepia to full color',
  'consultation-corner': 'a round table with beams of light converging at its center',
  'service-sprints': 'many hands passing a bright golden thread across a city',
  'future-visions': 'a luminous garden city beneath gentle aurora skies',
};

const KEY = process.env.OPENAI_API_KEY;

/** Call the OpenAI Images API; returns base64 PNG data. */
async function generate(prompt) {
  // Preferred model first; fall back to dall-e-3 if unavailable on this key.
  const attempts = [
    {
      url: 'https://api.openai.com/v1/images/generations',
      body: { model: 'gpt-image-1', prompt, size: '1024x1536', quality: 'medium' },
    },
    {
      url: 'https://api.openai.com/v1/images/generations',
      body: { model: 'dall-e-3', prompt, size: '1024x1792', response_format: 'b64_json' },
    },
  ];
  let lastError = null;
  for (const attempt of attempts) {
    const res = await fetch(attempt.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${KEY}` },
      body: JSON.stringify(attempt.body),
    });
    const json = await res.json().catch(() => ({}));
    if (res.ok && json.data?.[0]?.b64_json) return json.data[0].b64_json;
    lastError = json.error?.message || `HTTP ${res.status}`;
  }
  throw new Error(lastError || 'image generation failed');
}

/** Generate + optimize one deck cover; skips covers that already exist. */
async function makeCover(deckId) {
  const file = path.join(OUT_DIR, `${deckId}.png`);
  if (existsSync(file)) {
    console.log(`= ${deckId} (already exists, skipped)`);
    return true;
  }
  try {
    const b64 = await generate(`Deck cover art: ${ART[deckId]}. ${STYLE}`);
    // 2x asset: 300×600, displayed at 150×300 (FR-7.1). Palette PNG keeps
    // flat illustrations comfortably under the ~150KB budget.
    const png = await sharp(Buffer.from(b64, 'base64'))
      .resize(300, 600, { fit: 'cover' })
      .png({ compressionLevel: 9, palette: true, quality: 90 })
      .toBuffer();
    await writeFile(file, png);
    console.log(`+ ${deckId} (${Math.round(png.length / 1024)}KB)`);
    return true;
  } catch (err) {
    console.warn(`! ${deckId} failed: ${err.message} — gradient fallback stays`);
    return false;
  }
}

/** Rewrite src/data/cover-manifest.ts from the PNGs actually on disk. */
async function writeManifest() {
  const files = await readdir(OUT_DIR).catch(() => []);
  const ids = files
    .filter((f) => f.endsWith('.png'))
    .map((f) => f.replace(/\.png$/, ''))
    .filter((id) => id in ART)
    .sort();
  const body = ids.map((id) => `  '${id}',`).join('\n');
  await writeFile(
    MANIFEST,
    '/**\n' +
      ' * Feast Cards — generated-cover manifest (FR-7).\n' +
      ' *\n' +
      ' * REGENERATED by `npm run covers` (scripts/generate-covers.mjs): lists the\n' +
      ' * deckIds that have a real PNG under /public/images/decks. Decks NOT listed\n' +
      ' * here render their FR-7.5 gradient fallback — so the build never depends\n' +
      ' * on the image pipeline.\n' +
      ' */\n' +
      `export const GENERATED_COVERS: string[] = [\n${body}\n];\n`,
  );
  console.log(`manifest: ${ids.length}/20 generated covers`);
}

async function main() {
  if (!KEY) {
    console.error('OPENAI_API_KEY is not set — keeping gradient fallbacks (FR-7.5).');
    process.exit(0); // never block the build (FR-7.5)
  }
  await mkdir(OUT_DIR, { recursive: true });
  const queue = Object.keys(ART);
  const workers = Array.from({ length: CONCURRENCY }, async () => {
    while (queue.length > 0) await makeCover(queue.shift());
  });
  await Promise.all(workers);
  await writeManifest();
}

main();
