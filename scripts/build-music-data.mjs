/**
 * Music — builds src/data/music/catalog.json (and copies vocabulary.json)
 * from the song catalog, trimmed to what the Music page shows.
 *
 * The catalog lives in src/data/song-catalog/ (built by
 * scripts/song-catalog/build.py). Until it is merged it sits on its own
 * branch, so this script reads it with `git show <ref>:<path>`; once it is
 * merged, pass `--ref HEAD` (or `--dir src/data/song-catalog`).
 *
 * The catalog has no song lengths. A length comes from the recording's own
 * page as the catalog's harvest read it (YouTube `lengthSeconds`,
 * SoundCloud `duration`), from the page cache `.cache/song-catalog/pages`
 * of the checkout that ran the harvest. That page is already one of the
 * record's `sources` (its recording page), so nothing new is relied on.
 * A recording whose page has no length keeps `seconds: null`.
 *
 *   node scripts/build-music-data.mjs \
 *     --ref refs/heads/claude/affectionate-sinoussi-ae1ae4 \
 *     --cache ../affectionate-sinoussi-ae1ae4/.cache/song-catalog/pages
 *
 * Nothing is fetched from the network.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const OUT = path.join(ROOT, 'src', 'data', 'music');
const CAT = 'src/data/song-catalog';

const args = process.argv.slice(2);
const opt = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const ref = opt('ref', 'refs/heads/claude/affectionate-sinoussi-ae1ae4');
const dir = opt('dir', null);
const cacheDir = opt('cache', path.join(ROOT, '.cache', 'song-catalog', 'pages'));
/* Daily's texts as the catalog's corpus.py gathered them: only used to name a
   passage that a song in another language is compared with ("via") when
   texts.json does not hold it */
const corpusFile = opt('corpus', path.join(path.dirname(cacheDir), 'corpus.json'));

/** One file of the catalog, from a folder or from a git ref. */
function read(rel) {
  if (dir) return readFileSync(path.join(dir, rel), 'utf8');
  return execFileSync('git', ['show', `${ref}:${CAT}/${rel}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
}
function list(relDir) {
  if (dir) return readdirSync(path.join(dir, relDir)).map((f) => `${relDir}/${f}`);
  return execFileSync('git', ['ls-tree', '--name-only', `${ref}:${CAT}/${relDir}`], { cwd: ROOT, encoding: 'utf8' })
    .split('\n')
    .filter(Boolean)
    .map((f) => `${relDir}/${f}`);
}

const recordings = list('recordings')
  .filter((f) => f.endsWith('.json'))
  .flatMap((f) => JSON.parse(read(f)));
const texts = JSON.parse(read('texts.json'));
const vocabulary = JSON.parse(read('vocabulary.json'));
const corpus = existsSync(corpusFile) ? JSON.parse(readFileSync(corpusFile, 'utf8')) : {};

/* the page cache: url -> length in seconds, and the day the page was read */
const lengths = new Map();
if (existsSync(cacheDir)) {
  for (const f of readdirSync(cacheDir)) {
    if (!f.endsWith('.json')) continue;
    const p = JSON.parse(readFileSync(path.join(cacheDir, f), 'utf8'));
    let s = null;
    if (p.lengthSeconds) s = Number(p.lengthSeconds);
    else if (p.durationMs) s = Math.round(p.durationMs / 1000);
    if (s && Number.isFinite(s) && s > 0) lengths.set(p.url, { s, read: p.fetched });
  }
} else {
  console.warn(`no page cache at ${cacheDir}: every length will be null`);
}

/* a passage named once, whatever language holds it: the English text it is
   the same as, else itself. The filter "Text sung" groups by this. */
const textKey = (t) => `${t.lang}:${t.work}/${t.section}`;
function canonical(key) {
  const t = texts[key];
  if (!t) return key;
  if (t.lang === 'en') return key;
  const en = (t.sameAs ?? []).find((k) => k.startsWith('en:'));
  if (en) return en;
  const sameEn = `en:${t.passage}`;
  return texts[sameEn] || corpus[sameEn] ? sameEn : key;
}

const sound = (f) =>
  f ? { values: f.values ?? [], basis: f.basis, ...(f.url ? { url: f.url } : {}), ...(f.shows ? { shows: f.shows } : {}) } : { values: [], basis: 'unknown' };

const songs = recordings.map((r) => {
  let seconds = null;
  let secondsFrom;
  for (const l of r.links) {
    const hit = lengths.get(l.url);
    if (hit) {
      seconds = hit.s;
      secondsFrom = { url: l.url, read: hit.read };
      break;
    }
  }
  const sung = r.texts.map((t) => {
    const held = t.via ?? textKey(t);
    const key = canonical(held);
    return {
      key,
      /* the text in the language sung, when it is held and is not the one
         the filter groups it under: the song shows this one */
      ...(!t.via && held !== key ? { own: held } : {}),
      ...(t.via ? { via: t.via } : {}),
      url: t.url,
    };
  });
  const tempo = r.tempo ?? { basis: 'unknown' };
  return {
    id: r.id,
    title: r.title,
    artist: r.artist,
    ...(r.year ? { year: r.year } : {}),
    lang: r.lang,
    links: r.links.map((l) => ({
      platform: l.platform,
      url: l.url,
      ...(l.by ? { by: l.by } : {}),
      ...(l.count ? { count: l.count } : {}),
    })),
    popularity: r.popularity,
    seconds,
    ...(secondsFrom ? { secondsFrom } : {}),
    texts: sung,
    genres: sound(r.genres),
    voices: sound(r.voices),
    instruments: sound(r.instruments),
    tempo: {
      values: tempo.value ? [tempo.value] : [],
      basis: tempo.basis,
      ...(tempo.bpm ? { bpm: tempo.bpm } : {}),
      ...(tempo.url ? { url: tempo.url } : {}),
      ...(tempo.shows ? { shows: tempo.shows } : {}),
    },
    mood: sound(r.mood),
    ...(r.inDaily ? { inDaily: true } : {}),
    ...(r.flags?.length ? { flags: r.flags } : {}),
    sources: r.sources,
  };
});

/* only the texts the songs point at, with what the page shows of them */
const opening = (paras) => {
  const first = (paras ?? []).find((p) => p && p.trim()) ?? '';
  const cut = first.match(/^.{24,70}?[.!?:;،؛](?=\s|$)/u)?.[0] ?? first;
  return cut.length > 72 ? `${cut.slice(0, 68).replace(/\s+\S*$/u, '')}…` : cut;
};
const usedTexts = {};
for (const s of songs) {
  for (const key of s.texts.flatMap((t) => (t.own ? [t.key, t.own] : [t.key]))) {
    if (usedTexts[key]) continue;
    const x = texts[key];
    const c = corpus[key];
    if (!x && !c) throw new Error(`${s.id}: text ${key} is in neither texts.json nor the corpus`);
    const [lang, passage] = key.split(':');
    usedTexts[key] = {
      lang,
      passage,
      ...((x?.author ?? c?.author) ? { author: x?.author ?? c.author } : {}),
      ...((x?.source ?? c?.source) ? { source: x?.source ?? c.source } : {}),
      opening: opening(x?.paras ?? c.paras),
      url: x?.url ?? c?.src?.url,
      ...(x ? {} : { from: 'corpus' }),
    };
  }
}
/* the name the page gives a text: its source when that names it alone (a
   Hidden Word, a numbered selection), else its opening words */
const sourceCount = {};
for (const t of Object.values(usedTexts)) sourceCount[t.source] = (sourceCount[t.source] ?? 0) + 1;
for (const t of Object.values(usedTexts)) t.label = t.source && sourceCount[t.source] === 1 ? t.source : t.opening;

const built = {
  about:
    'Generated by scripts/build-music-data.mjs from the song catalog (src/data/song-catalog). Do not edit by hand; see README.md.',
  from: dir ? `folder ${dir}` : `git ${ref} (${execFileSync('git', ['rev-parse', '--short', ref], { cwd: ROOT, encoding: 'utf8' }).trim()})`,
  songs,
  texts: usedTexts,
};

mkdirSync(OUT, { recursive: true });
writeFileSync(path.join(OUT, 'catalog.json'), JSON.stringify(built, null, 1) + '\n');
writeFileSync(path.join(OUT, 'vocabulary.json'), JSON.stringify(vocabulary, null, 2) + '\n');

const missing = songs.filter((s) => s.seconds == null).map((s) => s.id);
console.log(`${songs.length} songs, ${Object.keys(usedTexts).length} texts; ${songs.length - missing.length} with a length`);
if (missing.length) console.log(`no length: ${missing.join(', ')}`);
