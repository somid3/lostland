/**
 * Feast Cards — cover-VIDEO generation + SEAMLESS LOOP post-process
 * (v1 FR-18 → v3 FR-31, owner #2 — GATED on OpenAI video access).
 *
 * Standalone build/prep script; the running app NEVER calls OpenAI (FR-7.4 /
 * FR-31.6). The key comes ONLY from the environment — never from any file,
 * never committed, never logged (FR-31.6).
 *
 *   OPENAI_API_KEY=sk-…  npm run videos              # generate + loop
 *   OPENAI_API_KEY=sk-…  npm run videos:preflight    # probe access only
 *   LOOP_MODE=boomerang  npm run videos              # palindrome fallback
 *
 * Pipeline per deck (FR-31.2/31.3):
 *   create video job (/v1/videos, async) → poll → download MP4 →
 *   ffmpeg SEAMLESS-LOOP step → ≤3 MB budget check → save
 *   public/videos/decks/<deckId>.mp4 → rewrite video-manifest.ts from disk.
 *
 * THE LOOP STEP (FR-31.3 — every clip, before acceptance):
 *   crossfade (default): the clip's FIRST `XFADE`s are alpha-faded over its
 *   TAIL and the head is trimmed off — so the last frame blends into
 *   exactly what the new first frame shows; the wrap is continuous by
 *   construction. Filter used (documented per FR-31.3):
 *     [0]split[body][pre];
 *     [pre]trim=duration=X,format=yuva420p,fade=d=X:alpha=1,setpts=PTS+((D-X)/TB)[jt];
 *     [body]trim=X,setpts=PTS-STARTPTS[main];[main][jt]overlay
 *   boomerang (LOOP_MODE=boomerang): v + reverse(v) → first==last frame
 *   mathematically; best for non-directional drift (avoid for walking
 *   caravans etc.). Every accepted clip STILL gets human loop-QA
 *   (FR-31.5); a clip that seams is deleted → the disk-derived manifest
 *   falls back to Ken Burns automatically.
 *
 * Reverence (content rule 10 / FR-31.4): prompts forbid text, sacred
 * symbols, and any depiction of the central Figures — for game AND feast
 * clips alike (feast art direction = the designer's motif sheet).
 *
 * Resilience (FR-31.6): `--preflight` probes access with ONE lightweight
 * request and exits 0 either way (never blocks the build); a missing key,
 * missing ffmpeg, or a dead endpoint all degrade to a clear message +
 * exit 0. Resumable (skips existing MP4s); per-deck fail-safe; ZERO videos
 * is an acceptable ship state — Ken Burns keeps every deck alive.
 */
import { existsSync } from 'node:fs';
import { execFile } from 'node:child_process';
import { mkdir, readdir, rename, rm, stat, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';

const execFileP = promisify(execFile);
const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT_DIR = path.join(ROOT, 'public', 'videos', 'decks');
const MANIFEST = path.join(ROOT, 'src', 'data', 'video-manifest.ts');

/* Same unified visual language as the stills (catalog rule 11) + ambient,
   loopable motion. No text, no people as central Figures, no sacred symbols. */
const STYLE =
  'Flat modern illustration style, rich saturated color, soft warm light, ' +
  'tall vertical composition. Subtle ambient motion only: a slow drift, a ' +
  'gentle sway, drifting light — calm and loopable, like a living poster. ' +
  'Absolutely no text, letters, numbers, logos, or religious symbols, and ' +
  'no depiction of any specific religious figure.';

/* Gallery sortOrder (FR-31.2): all 20 GAME decks first (the firm target —
   finishes v2's remaining 9), then the 19 FEAST decks as the sanctioned
   lower-priority tail. Feast art direction mirrors the designer's motif
   sheet (abstract attribute scenes; reverence rule identical). */
const ART = [
  ['welcome-circle', 'a warm circle of colorful mismatched chairs in a sunlit room, dust motes drifting'],
  ['what-would-you-do', 'a forked path through vivid rolling hills, grass and clouds drifting slowly'],
  ['would-you-rather', 'two bright doors side by side, teal and coral, soft light shifting'],
  ['hot-seat', 'an ember-orange armchair under a single spotlight, embers floating gently'],
  ['story-harvest', 'an open book sprouting into a colorful orchard, leaves swaying'],
  ['gratitude-garden', 'an overflowing flower garden at golden hour, petals and light drifting'],
  ['virtue-charades', 'colorful theater masks against sweeping stage curtains billowing slowly'],
  ['draw-that', 'rainbow pencils over a half-finished illustrated world, soft parallax drift'],
  ['two-truths-one-tale', 'three jewel-tone doors, one slightly ajar, light breathing through the gap'],
  ['sing-or-say', 'songbirds on wires like notes on a staff at sunset, clouds drifting'],
  ['kids-corner', 'paper kites and balloons over a candy-bright park, floating on a breeze'],
  ['quote-quest', 'an illuminated manuscript page radiating gilded light, motes drifting'],
  ['dawn-breakers', 'a golden sunrise breaking slowly over rugged mountains, mist rising'],
  ['exile-trails', 'a caravan path winding to a walled seaside fortress, waves and clouds moving'],
  ['nineteen-days', 'a nineteen-petaled sunburst mandala in indigo and gold, gently rotating'],
  ['around-the-world', 'a stylized globe ringed by colorful paper lanterns swaying softly'],
  ['memory-lane', 'photographs on a string turning sepia to color, swaying in a soft breeze'],
  ['consultation-corner', 'a round table with beams of light converging, dust and light drifting'],
  ['service-sprints', 'many hands passing a bright golden thread across a city, thread shimmering'],
  ['future-visions', 'a luminous garden city beneath gentle aurora skies, aurora rippling slowly'],
  /* --- feast tail (FR-31.2; designer feast-art-direction motifs) --- */
  ['feast-baha', 'radiant dawn light rising over a wide horizon, warm gold sky slowly brightening'],
  ['feast-jalal', 'a full radiant burst of golden light rays, softly pulsing and drifting'],
  ['feast-jamal', 'overlapping translucent flower petals in soft pink light, gently unfurling'],
  ['feast-azamat', 'still violet mountain summits under a vast sky, thin clouds drifting past'],
  ['feast-nur', 'soft beams of pale golden light streaming down through gentle haze'],
  ['feast-rahmat', 'gentle rain falling in soft green light over open meadowland, mist drifting'],
  ['feast-kalimat', 'concentric ripples spreading slowly across calm indigo water'],
  ['feast-kamal', 'a single luminous complete circle of light over deep green, slowly breathing'],
  ['feast-asma', 'a quiet scattering of small round points of light drifting in deep blue dusk'],
  ['feast-izzat', 'settled ancient stone forms in warm earthen light, sand drifting softly'],
  ['feast-mashiyyat', 'curved streams of wind flowing across a muted slate sky, grasses swaying'],
  ['feast-ilm', 'nested arcs of teal light receding into soft depth, slow calm drift'],
  ['feast-qudrat', 'restrained upward strokes of ember light rising over terracotta dusk'],
  ['feast-qawl', 'soft coral ripples of sound spreading through warm evening air'],
  ['feast-masail', 'soft lavender mist bands drifting slowly across a quiet valley'],
  ['feast-sharaf', 'an upward sweep of pale light over a steel-blue horizon, stars appearing'],
  ['feast-sultan', 'a tall violet peak touched by high light, thin clouds circling slowly'],
  ['feast-mulk', 'rolling green-gold land meeting a wide sky at dusk, fields swaying gently'],
  ['feast-ala', 'still, lofty indigo peaks above the clouds in pre-dawn quiet, air shimmering'],
];

const KEY = process.env.OPENAI_API_KEY;
const MODEL = process.env.OPENAI_VIDEO_MODEL || 'sora-2'; // overridable per account
const LOOP_MODE = process.env.LOOP_MODE === 'boomerang' ? 'boomerang' : 'crossfade';
const XFADE = 0.7; // seconds of tail→head crossfade (FR-31.3 default)
const SECONDS = 4; // short, loopable; ≤3MB budget (FR-31.7)
const SIZE = '720x1280'; // portrait target
const MAX_ATTEMPTS = 2; // cap per deck
const POLL_MS = 8000;
const POLL_TIMEOUT_MS = 6 * 60 * 1000; // 6 min per clip, then give up

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const auth = { Authorization: `Bearer ${KEY}` };

/** Is ffmpeg available? The loop step is mandatory (FR-31.3). */
async function hasFfmpeg() {
  try {
    await execFileP('ffmpeg', ['-version']);
    return true;
  } catch {
    return false;
  }
}

/** Clip duration in seconds via ffprobe (needed to place the crossfade). */
async function probeDuration(file) {
  const { stdout } = await execFileP('ffprobe', [
    '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', file,
  ]);
  return parseFloat(stdout.trim());
}

/**
 * FR-31.3 — make the clip loop seamlessly, in place. Returns the filter
 * label used (documented per clip). Crossfade output = duration − XFADE;
 * boomerang output = 2×duration.
 */
async function makeSeamlessLoop(file) {
  const tmp = `${file}.loop.mp4`;
  let filter;
  if (LOOP_MODE === 'boomerang') {
    // Palindrome: first frame == last frame by construction.
    filter = '[0:v]split[a][b];[b]reverse[r];[a][r]concat=n=2:v=1:a=0[v]';
  } else {
    const d = await probeDuration(file);
    const x = Math.min(XFADE, d / 4); // never eat more than a quarter
    // Overlay the (alpha-faded-in) HEAD over the TAIL, then trim the head:
    // the wrap lands exactly on the frame the output now starts with.
    filter =
      `[0:v]split[body][pre];` +
      `[pre]trim=duration=${x},format=yuva420p,fade=d=${x}:alpha=1,` +
      `setpts=PTS+((${(d - x).toFixed(3)})/TB)[jt];` +
      `[body]trim=${x},setpts=PTS-STARTPTS[main];[main][jt]overlay[v]`;
  }
  await execFileP('ffmpeg', [
    '-y', '-i', file,
    '-filter_complex', filter, '-map', '[v]',
    '-an', '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    '-crf', '27', '-preset', 'slow', tmp,
  ]);
  await rm(file);
  await rename(tmp, file);
  return LOOP_MODE === 'boomerang' ? 'boomerang (v+reverse)' : `crossfade ${XFADE}s tail→head`;
}

/**
 * FR-31.6 — one-time access probe. A single lightweight authenticated GET
 * against the videos endpoint: 200 → access looks available; 401/403/404 →
 * unavailable on this key. NEVER throws, NEVER blocks (“exit 0 with a clear
 * message” is the sanctioned outcome either way).
 */
async function preflight() {
  if (!KEY) {
    console.log('preflight: OPENAI_API_KEY is not set — video generation is scoped out; Ken Burns fallback ships (FR-31.1).');
    return false;
  }
  try {
    const res = await fetch('https://api.openai.com/v1/videos?limit=1', { headers: auth });
    if (res.ok) {
      console.log(`preflight: video API reachable (HTTP ${res.status}); model target "${MODEL}".`);
      return true;
    }
    console.log(`preflight: video API unavailable on this key (HTTP ${res.status}) — keeping Ken Burns (FR-31.1).`);
    return false;
  } catch (err) {
    console.log(`preflight: could not reach the video API (${err.message}) — keeping Ken Burns.`);
    return false;
  }
}

/** Create one video job, poll to completion, return the MP4 bytes. */
async function generate(prompt) {
  const createRes = await fetch('https://api.openai.com/v1/videos', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...auth },
    body: JSON.stringify({ model: MODEL, prompt, size: SIZE, seconds: String(SECONDS) }),
  });
  const created = await createRes.json().catch(() => ({}));
  if (!createRes.ok || !created.id) {
    throw new Error(created.error?.message || `create failed: HTTP ${createRes.status}`);
  }
  const jobId = created.id;
  const deadline = Date.now() + POLL_TIMEOUT_MS;
  let status = created.status;
  while (status !== 'completed') {
    if (status === 'failed') throw new Error('job reported failed');
    if (Date.now() > deadline) throw new Error('timed out waiting for render');
    await sleep(POLL_MS);
    const pollRes = await fetch(`https://api.openai.com/v1/videos/${jobId}`, { headers: auth });
    const job = await pollRes.json().catch(() => ({}));
    if (!pollRes.ok) throw new Error(job.error?.message || `poll failed: HTTP ${pollRes.status}`);
    status = job.status;
  }
  const contentRes = await fetch(`https://api.openai.com/v1/videos/${jobId}/content`, {
    headers: auth,
  });
  if (!contentRes.ok) throw new Error(`download failed: HTTP ${contentRes.status}`);
  return Buffer.from(await contentRes.arrayBuffer());
}

/** Generate + loop one deck clip; skips existing MP4s (resumable). */
async function makeVideo(deckId, art) {
  const file = path.join(OUT_DIR, `${deckId}.mp4`);
  if (existsSync(file)) {
    console.log(`= ${deckId} (already exists, skipped — delete the MP4 to re-loop/regenerate)`);
    return true;
  }
  for (let attempt = 1; attempt <= MAX_ATTEMPTS; attempt++) {
    try {
      const bytes = await generate(`Deck cover motion: ${art}. ${STYLE}`);
      await writeFile(file, bytes);
      const method = await makeSeamlessLoop(file); // FR-31.3 — before budget check
      const mb = (await stat(file)).size / (1024 * 1024);
      if (mb > 3.2) {
        console.warn(`! ${deckId} looped clip ${mb.toFixed(1)}MB > 3MB budget — dropped, Ken Burns stays`);
        await rm(file);
        return false;
      }
      console.log(`+ ${deckId} (${mb.toFixed(1)}MB, loop: ${method}) — human-QA the wrap before shipping (FR-31.5)`);
      return true;
    } catch (err) {
      await rm(file, { force: true }); // never keep a half-written clip
      console.warn(`! ${deckId} attempt ${attempt}/${MAX_ATTEMPTS} failed: ${err.message}`);
      if (attempt === MAX_ATTEMPTS) {
        console.warn(`  → ${deckId}: Ken Burns fallback stays (FR-31.1)`);
        return false;
      }
      await sleep(2000);
    }
  }
  return false;
}

/** Rewrite src/data/video-manifest.ts from the MP4s actually on disk. */
async function writeManifest() {
  const files = await readdir(OUT_DIR).catch(() => []);
  const known = new Set(ART.map(([id]) => id));
  const ids = files
    .filter((f) => f.endsWith('.mp4'))
    .map((f) => f.replace(/\.mp4$/, ''))
    .filter((id) => known.has(id))
    .sort();
  const body = ids.map((id) => `  '${id}',`).join('\n');
  await writeFile(
    MANIFEST,
    '/**\n' +
      ' * Feast Cards — generated cover-video manifest (FR-18.4/FR-31).\n' +
      ' *\n' +
      ' * REGENERATED by `npm run videos` (scripts/generate-cover-videos.mjs):\n' +
      ' * lists the deckIds that have a QA’d, SEAMLESSLY LOOPED MP4 under\n' +
      ' * /public/videos/decks (ffmpeg crossfade/boomerang step, FR-31.3).\n' +
      ' * Decks NOT listed here animate with the Ken Burns fallback instead\n' +
      ' * (FR-11.4) — the gallery NEVER depends on video generation succeeding,\n' +
      ' * and an empty list is an acceptable ship state.\n' +
      ' *\n' +
      ' * Videos are gallery-only (FR-11.5); on desktop they load/play only on\n' +
      ' * hover/keyboard focus (v3 FR-30.3), ambient in-viewport on touch.\n' +
      ' */\n' +
      `export const GENERATED_VIDEOS: string[] = [\n${body ? body + '\n' : ''}];\n\n` +
      '/** Asset convention mirroring the cover manifest (FR-18.4). */\n' +
      'export function videoSrcFor(deckId: string): string | undefined {\n' +
      '  return GENERATED_VIDEOS.includes(deckId)\n' +
      "    ? `/videos/decks/${deckId}.mp4`\n" +
      '    : undefined;\n' +
      '}\n',
  );
  console.log(`manifest: ${ids.length}/${ART.length} generated videos`);
}

async function main() {
  const probeOnly = process.argv.includes('--preflight');
  const ok = await preflight();
  if (probeOnly || !ok) {
    process.exit(0); // clean scope-out — never block the build (FR-31.1/31.6)
  }
  if (!(await hasFfmpeg())) {
    console.error('ffmpeg not found — the FR-31.3 seamless-loop step is mandatory; install ffmpeg and re-run. Keeping Ken Burns.');
    process.exit(0);
  }
  await mkdir(OUT_DIR, { recursive: true });
  // Sequential in gallery order: video jobs are heavy and rate-limited;
  // hero/game decks first means a partial run still covers the fold.
  for (const [deckId, art] of ART) {
    await makeVideo(deckId, art);
  }
  await writeManifest();
}

main();
