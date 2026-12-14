#!/usr/bin/env node
/**
 * Check the song catalog (src/data/song-catalog) and write the owner's review sheet.
 *
 *   node tasks/song-catalog/check-song-catalog.mjs            check; exit 1 when something is wrong
 *   node tasks/song-catalog/check-song-catalog.mjs --review   also write src/data/song-catalog/REVIEW.md
 *   node tasks/song-catalog/check-song-catalog.mjs --site DIR also compare texts.json with the Daily texts in DIR/public/data/daily
 *   node tasks/song-catalog/check-song-catalog.mjs --dir DIR  check another copy of the catalog folder (for trying changes)
 *
 * The main check: every quoted span (`q`) of every recording is found, word for word, in the paragraph of the
 * official text it names (texts.json). Other checks keep the records well formed: every record keeps the pages it was learned
 * from (`sources`) and the official page of each text; the sound fields use only the words of vocabulary.json; nothing struck
 * off in tasks/song-catalog/excluded-sources.json is left. See src/data/song-catalog/README.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const argv = process.argv.slice(2);
const DIR = argv.includes('--dir') ? path.resolve(argv[argv.indexOf('--dir') + 1]) : path.join(ROOT, 'src/data/song-catalog');
const args = process.argv.slice(2);
const WANT_REVIEW = args.includes('--review');
const SITE = args.includes('--site') ? args[args.indexOf('--site') + 1] : null;

const PLATFORMS = ['youtube', 'spotify', 'soundcloud', 'bahaiblog', 'applemusic', 'bandcamp', 'other'];
const VERIFICATION = ['verified', 'text-only', 'not-verified'];
const CONFIDENCE = ['high', 'medium', 'low'];
const EXTRA_KINDS = ['refrain', 'addition', 'vocalise', 'spoken', 'translation'];
const EVIDENCE_KINDS = ['chart', 'lyrics', 'quoted-text', 'artist-site', 'listened', 'no-lyrics'];
const REVIEW_STATUS = ['pending', 'approved', 'fix', 'rejected'];
const FORMS = ['song', 'chant'];
const FLAGS = ['repeat-marks', 'match-from-title', 'link-unread', 'text-not-held', 'ai-suspected', 'match-less-certain', 'lyrics-unlabelled'];
const SOURCE_USES = ['found-in', 'recording', 'lyrics', 'sound'];
const BASES = ['stated', 'inferred', 'measured', 'unknown'];
const SOUND_FIELDS = ['genres', 'voices', 'instruments', 'tempo', 'mood'];
const REQUIRED_SOUND = ['genres', 'voices', 'instruments', 'tempo']; // mood is optional

// ---------- words: the same folding the building tools use ----------
const ARA = { 'ي': 'ی', 'ك': 'ک', 'ى': 'ی', 'أ': 'ا', 'إ': 'ا', 'آ': 'ا', 'ٱ': 'ا', 'ة': 'ه', 'ۀ': 'ه', 'ؤ': 'و', 'ئ': 'ی' };
const CJK = /[㐀-鿿豈-﫿぀-ヿ가-힯]/;
const foldWord = (w) =>
  [...w.normalize('NFKD').replace(/\p{M}/gu, '').toLowerCase()]
    .map((c) => ARA[c] ?? c)
    .join('')
    .replace(/[’‘ʼʻ`]/g, "'")
    .replace(/[‌‍ـ]/g, '')
    .replace(/[^\p{L}\p{N}']+/gu, '')
    .replace(/^'+|'+$/g, '');

/** [{f, start, end}] — words with their place in the string. Arabic-script "و" (and) joins the next word. */
function tokens(s) {
  const out = [];
  for (const m of s.matchAll(/[^\s—–]+/g)) {
    if (CJK.test(m[0])) {
      [...m[0]].forEach((ch, k) => {
        const f = foldWord(ch);
        if (f) out.push({ f, start: m.index + k, end: m.index + k + 1 });
      });
    } else {
      const f = foldWord(m[0]);
      if (f) out.push({ f, start: m.index, end: m.index + m[0].length });
    }
  }
  const merged = [];
  for (let k = 0; k < out.length; k++) {
    if (out[k].f === 'و' && k + 1 < out.length && !CJK.test(out[k + 1].f)) {
      merged.push({ f: 'و' + out[k + 1].f, start: out[k].start, end: out[k + 1].end });
      k++;
    } else merged.push(out[k]);
  }
  return merged;
}

/** How many times `q` occurs in `para`: exactly as written, and by words only. */
function occurrences(q, para) {
  let exact = 0;
  for (let i = para.indexOf(q); i >= 0; i = para.indexOf(q, i + 1)) exact++;
  const qt = tokens(q).map((t) => t.f);
  const pt = tokens(para);
  const at = [];
  if (qt.length) {
    for (let i = 0; i + qt.length <= pt.length; i++) {
      let ok = true;
      for (let k = 0; k < qt.length; k++) if (pt[i + k].f !== qt[k]) { ok = false; break; }
      if (ok) at.push(i);
    }
  }
  return { exact, words: at.length, at, qt };
}

// ---------- how often a recording was heard ----------
const METRICS = ['views', 'plays', 'index'];
const COUNTED = ['views', 'plays']; // counts that add up; an "index" (a 0-100 score) is kept on the link but never added
const METRIC_OF = { youtube: 'views', soundcloud: 'plays' }; // what each platform's page shows
const STALE_DAYS = 180;
const TODAY = new Date().toISOString().slice(0, 10);
const LATEST_READ = new Date(Date.now() + 24 * 3600 * 1000).toISOString().slice(0, 10); // dates are written in local time: a day of slack
const isDate = (s) => typeof s === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(s) && !Number.isNaN(Date.parse(s));
const fmt = (n) => n.toLocaleString('en-US');

/** The number a recording is sorted by: the views and plays of its links added together; null when no link has a count. */
function popularityOf(links) {
  const ns = (links ?? []).filter((l) => COUNTED.includes(l?.count?.metric) && Number.isInteger(l.count.n)).map((l) => l.count.n);
  return ns.length ? ns.reduce((a, b) => a + b, 0) : null;
}

// ---------- load ----------
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const warn = (where, msg) => warnings.push(`${where}: ${msg}`);
const readJson = (f) => {
  try {
    return JSON.parse(fs.readFileSync(f, 'utf8'));
  } catch (e) {
    err(path.relative(ROOT, f), `cannot read: ${e.message}`);
    return null;
  }
};

const texts = readJson(path.join(DIR, 'texts.json')) ?? {};
const VOCAB = readJson(path.join(DIR, 'vocabulary.json')) ?? { genres: [], voices: { ensemble: [], voice: [] }, instruments: [], tempo: [], mood: [] };
const RULES = readJson(path.join(DIR, 'measurement-rules.json')) ?? { minConfidence: {}, labelMap: {}, tempoClasses: {} };
const excludedFile = path.join(ROOT, 'tasks/song-catalog/excluded-sources.json');
const EXCLUDED = fs.existsSync(excludedFile) ? readJson(excludedFile) ?? [] : [];
const hostOf = (u) => (/^https?:\/\//.test(u ?? '') ? new URL(u).hostname.replace(/^www\./, '').toLowerCase() : null);
/** The address is inside `match`: a URL prefix when match starts with http, otherwise a domain and its subdomains. */
const inside = (u, match) => {
  const h = hostOf(u);
  if (!h || !match) return false;
  if (/^https?:\/\//.test(match)) return u === match || (u.startsWith(match) && ('/?&#'.includes(match.at(-1)) || '/?&#'.includes(u[match.length])));
  const m = match.toLowerCase().replace(/^www\./, '');
  return h === m || h.endsWith(`.${m}`);
};
const recDir = path.join(DIR, 'recordings');
const files = fs.existsSync(recDir) ? fs.readdirSync(recDir).filter((f) => f.endsWith('.json')).sort() : [];
const records = [];
for (const f of files) {
  const arr = readJson(path.join(recDir, f));
  if (!Array.isArray(arr)) { if (arr) err(`recordings/${f}`, 'must be an array of records'); continue; }
  arr.forEach((r, i) => records.push({ r, file: f, i }));
}

// ---------- texts ----------
for (const [key, t] of Object.entries(texts)) {
  const w = `texts.json ${key}`;
  const m = /^([a-z]{2,3}(?:-[A-Za-z0-9]+)?):(.+)$/.exec(key);
  if (!m) { err(w, 'key must be "lang:work/section"'); continue; }
  if (t.lang !== m[1]) err(w, `lang "${t.lang}" does not match the key`);
  if (t.passage !== m[2]) err(w, `passage "${t.passage}" does not match the key`);
  if (!Array.isArray(t.paras) || t.paras.length === 0) err(w, 'paras must be a non-empty list');
  else if (t.paras.every((p) => p === null)) err(w, 'no paragraph held');
  else t.paras.forEach((p, i) => { if (p !== null && (typeof p !== 'string' || !p.trim())) err(w, `paragraph ${i} must be text or null`); });
  if (!t.source) warn(w, 'no source line');
  if (!/^https:\/\//.test(t.url ?? '')) err(w, 'needs "url": the exact page of the official text (from Daily\'s scripts/daily/sources)');
  if (!isDate(t.fetched)) err(w, 'needs "fetched": the date that page was downloaded (YYYY-MM-DD)');
  for (const o of t.sameAs ?? []) if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]+)?:[^/]+\/.+$/.test(o)) err(w, `sameAs "${o}" must look like lang:work/section`);
  // where the words come from: Daily's data, or (for a passage Daily does not show) the official library's page
  if (t.libraryFrom === undefined) {
    if (!(t.daily ?? []).length) err(w, 'needs "daily" (the names Daily gives it) or "libraryFrom" (read from the official library): where do these words come from?');
  } else if (!Number.isInteger(t.libraryFrom) || t.libraryFrom < 0 || t.libraryFrom >= (t.paras ?? []).length) {
    err(w, `libraryFrom must be a whole number from 0 to ${(t.paras ?? []).length - 1}: the first paragraph read from the library`);
  } else {
    if (t.libraryFrom === 0 && (t.daily ?? []).length) err(w, 'libraryFrom 0 says Daily does not hold this text, yet it has "daily" names');
    if (t.libraryFrom > 0 && !(t.daily ?? []).length) err(w, 'libraryFrom above 0 completes a text Daily holds in part, so it needs "daily"');
    if (!/^https:\/\/www\.bahai\.org\/(?:[a-z]{2}\/)?library\/authoritative-texts\//.test(t.url ?? '')) err(w, 'a text read from the library must come from a page of https://www.bahai.org/library/authoritative-texts/ (or the same under a language: https://www.bahai.org/fa/library/authoritative-texts/)');
    if (!/^\d+$/.test(t.at ?? '')) err(w, 'a text read from the library needs "at": the library\'s id of its first paragraph (https://www.bahai.org/r/<at> opens it)');
    if ((t.paras ?? []).slice(t.libraryFrom).some((p) => p === null)) err(w, 'every paragraph read from the library must be held');
  }
}

// ---------- recordings ----------
function checkCount(where, l) {
  const c = l.count;
  const w = `link ${l.url}`;
  if (l.read === false) err(where, `${w} has a count but its page was not read`);
  if (c === null || typeof c !== 'object' || Array.isArray(c)) { err(where, `${w}: count must be {metric, n, read}`); return; }
  if (!METRICS.includes(c.metric)) err(where, `${w}: count metric must be one of ${METRICS}`);
  else if (METRIC_OF[l.platform] && c.metric !== METRIC_OF[l.platform]) err(where, `${w}: ${l.platform} shows ${METRIC_OF[l.platform]}, not ${c.metric}`);
  if (!Number.isInteger(c.n) || c.n < 0) err(where, `${w}: count n must be a whole number, 0 or more`);
  else if (c.metric === 'index' && c.n > 100) err(where, `${w}: an index is 0 to 100`);
  if (!isDate(c.read)) err(where, `${w}: count needs "read", the date it was read (YYYY-MM-DD)`);
  else if (c.read > LATEST_READ) err(where, `${w}: count read ${c.read} is in the future`);
  else {
    if ((Date.parse(TODAY) - Date.parse(c.read)) / 86400000 > STALE_DAYS) heardStats.stale++;
    if (c.read < heardStats.oldest) heardStats.oldest = c.read;
  }
}

// ---------- where each record was learned from ----------
function checkSources(where, r) {
  const srcs = r.sources;
  if (!Array.isArray(srcs) || srcs.length === 0) { err(where, '"sources" is missing or empty: a record must keep the pages it was learned from (or mark the source unknown)'); return; }
  const byUrl = new Map();
  let unknownHere = false;
  srcs.forEach((s, i) => {
    const sw = `sources[${i}]`;
    if (!Array.isArray(s.for) || !s.for.length || s.for.some((u) => !SOURCE_USES.includes(u))) err(where, `${sw}.for must list uses from ${SOURCE_USES}`);
    if (s.url !== undefined) {
      if (!/^https:\/\//.test(s.url)) err(where, `${sw}.url must be an https address`);
      else if (byUrl.has(s.url)) err(where, `${sw}: ${s.url} is listed twice (list a page once, with all its uses)`);
      else { byUrl.set(s.url, s); sourceStats.pages.add(s.url); }
      if (s.unread === true) {
        if (s.read !== undefined) err(where, `${sw} is unread: it has no "read" date`);
      } else if (!isDate(s.read)) err(where, `${sw} needs "read", the date the page was read (YYYY-MM-DD), or unread: true for a link never opened`);
      else if (s.read > LATEST_READ) err(where, `${sw}.read ${s.read} is in the future`);
    } else if (s.unknown === true) {
      unknownHere = true;
      if (typeof s.ref !== 'string' || !s.ref) err(where, `${sw} is unknown: say in "ref" what is known about where it came from`);
    } else if (typeof s.ref === 'string' && s.ref) {
      sourceStats.owner++;
      if (s.read !== undefined && !isDate(s.read)) err(where, `${sw}.read must be a date`);
    } else err(where, `${sw} needs a "url", or a "ref" (something the owner supplied), or unknown: true`);
  });
  if (unknownHere) { sourceStats.unknown += srcs.filter((s) => s.unknown === true).length; sourceStats.unknownRecords++; }
  const need = (u, use, what) => {
    const s = byUrl.get(u);
    if (!s) err(where, `${what} ${u} is not in "sources"`);
    else if (!s.for?.includes(use)) err(where, `${what} ${u} is in "sources" but not for "${use}"`);
  };
  for (const l of r.links ?? []) need(l.url, 'recording', 'link');
  for (const e of r.evidence ?? []) need(e.url, e.kind === 'no-lyrics' ? 'recording' : 'lyrics', `evidence (${e.kind})`);
  for (const f of SOUND_FIELDS) if (r[f]?.url) need(r[f].url, 'sound', `${f} page`);
  for (const f of SOUND_FIELDS) for (const kind of ['measured', 'suggested']) for (const e of Array.isArray(r[f]?.[kind]) ? r[f][kind] : []) if (typeof e?.url === 'string') need(e.url, 'sound', `${f} ${kind} measurement page`);
  if (!srcs.some((s) => s.for?.includes('found-in'))) err(where, 'no source says where the recording was found ("found-in"): list the page, or mark it unknown');
}

// ---------- genres, voices, instruments, tempo, mood ----------
function checkSound(where, r) {
  for (const f of REQUIRED_SOUND) if (r[f] === undefined) err(where, `"${f}" is missing (write {"basis": "unknown"} when nothing written says it)`);
  const allowed = { genres: VOCAB.genres, instruments: VOCAB.instruments, tempo: VOCAB.tempo, mood: VOCAB.mood, voices: [...VOCAB.voices.ensemble, ...VOCAB.voices.voice] };
  for (const f of SOUND_FIELDS) {
    const d = r[f];
    if (d === undefined) { if (f === 'mood') soundStats.mood.unknown++; continue; }
    if (d === null || typeof d !== 'object' || Array.isArray(d)) { err(where, `${f} must be an object {values, basis, url, shows}`); continue; }
    if (!BASES.includes(d.basis)) { err(where, `${f}.basis must be one of ${BASES}`); continue; }
    soundStats[f][d.basis]++;
    const vals = f === 'tempo' ? (d.value === undefined ? [] : [d.value]) : d.values;
    if (f !== 'tempo' && !Array.isArray(vals)) { err(where, `${f}.values must be a list`); continue; }
    for (const v of vals) if (!allowed[f].includes(v)) err(where, `${f} "${v}" is not in vocabulary.json`);
    if (d.basis === 'unknown') {
      if (vals.length || d.bpm !== undefined) err(where, `${f} is unknown but has a value`);
      continue;
    }
    if (!vals.length && !(f === 'tempo' && d.bpm !== undefined)) err(where, `${f} is ${d.basis} but names nothing`);
    if (!/^https:\/\//.test(d.url ?? '')) err(where, `${f} is ${d.basis}: needs "url", the page it was read from`);
    if (!d.shows) err(where, `${f} is ${d.basis}: needs "shows", the words it rests on`);
  }
  const vs = r.voices?.values ?? [];
  if (vs.filter((v) => VOCAB.voices.ensemble.includes(v)).length > 1) err(where, `voices has more than one of ${VOCAB.voices.ensemble}`);
  if (vs.filter((v) => ['male', 'female', 'mixed'].includes(v)).length > 1) err(where, 'voices has more than one of male, female, mixed');
  if (vs.includes('instrumental') && vs.some((v) => VOCAB.voices.voice.includes(v))) err(where, 'an instrumental recording has no voices');
  const ins = r.instruments?.values ?? [];
  if (ins.includes('none') && ins.length > 1) err(where, 'instruments: "none" (a cappella) cannot be listed with an instrument');
  checkMeasured(where, r);
  if (r.tempo?.bpm !== undefined) {
    if (!Number.isInteger(r.tempo.bpm) || r.tempo.bpm < 20 || r.tempo.bpm > 300) err(where, 'tempo.bpm must be a whole number of beats per minute');
    if (r.tempo.basis !== 'stated' && r.tempo.basis !== 'measured') err(where, 'tempo.bpm only when a source states it (basis "stated") or it was measured from the audio (basis "measured")');
  }
}

// ---------- measured from audio (tasks/music-analyzer) ----------
const measuredShas = new Map(); // recording id -> the SHA-256 of the audio file its measurements name
const measureStats = { records: new Set(), suggestedFields: 0 };
const WORDS = (f) => (f === 'voices' ? [...VOCAB.voices.ensemble, ...VOCAB.voices.voice] : VOCAB[f]);
const tempoClassOf = (bpm) => (bpm < RULES.tempoClasses.slowBelow ? 'slow' : bpm >= RULES.tempoClasses.fastFrom ? 'fast' : 'medium');
const inUnit = (x) => typeof x === 'number' && x >= 0 && x <= 1;

/**
 * A field a measurement touched: `measured` lists what the audio said and rests on (every word at or above the minimum confidence
 * of its field), `suggested` what was measured and not adopted (with why), `was` the field as it was before. A stated field is never
 * touched. Each entry names the tool, its version, the model, the date, the SHA-256 of the audio file and the recording's own page.
 */
function checkMeasured(where, r) {
  for (const f of SOUND_FIELDS) {
    const d = r[f];
    if (d === undefined || d === null || typeof d !== 'object' || Array.isArray(d)) continue;
    const min = RULES.minConfidence?.[f] ?? 0;
    for (const kind of ['measured', 'suggested']) {
      if (d[kind] === undefined) continue;
      if (!Array.isArray(d[kind]) || !d[kind].length) { err(where, `${f}.${kind} must be a non-empty list`); continue; }
      if (kind === 'measured') measureStats.records.add(r.id); else measureStats.suggestedFields++;
      d[kind].forEach((e, k) => {
        const w = `${f}.${kind}[${k}]`;
        if (e === null || typeof e !== 'object' || Array.isArray(e)) { err(where, `${w} must be an object`); return; }
        if (typeof e.tool !== 'string' || !e.tool) err(where, `${w} needs "tool" (what measured it)`);
        if (typeof e.version !== 'string' || !e.version) err(where, `${w} needs "version" (of the tool)`);
        if (e.model !== undefined && (typeof e.model !== 'string' || !e.model)) err(where, `${w}.model must be a name`);
        if (!isDate(e.date)) err(where, `${w} needs "date" (YYYY-MM-DD)`);
        else if (e.date > LATEST_READ) err(where, `${w}.date ${e.date} is in the future`);
        if (!/^[0-9a-f]{64}$/.test(e.sha256 ?? '')) err(where, `${w} needs "sha256": the SHA-256 of the audio file, 64 hex digits`);
        else {
          if (!measuredShas.has(r.id)) measuredShas.set(r.id, new Set());
          measuredShas.get(r.id).add(e.sha256);
        }
        if (!/^https:\/\//.test(e.url ?? '')) err(where, `${w} needs "url", the https address of the recording's own page`);
        else if (!(r.links ?? []).some((l) => l.url === e.url)) err(where, `${w}.url is not one of the recording's links`);
        if (kind === 'suggested' && (typeof e.why !== 'string' || !e.why)) err(where, `${w} needs "why": the reason it was not adopted`);
        if (kind === 'measured' && e.why !== undefined) err(where, `${w} is adopted: it has no "why"`);
        if (f === 'tempo') {
          if (typeof e.bpm !== 'number' || !(e.bpm >= 20 && e.bpm <= 300)) err(where, `${w}.bpm must be a number from 20 to 300`);
          if (!inUnit(e.confidence)) err(where, `${w}.confidence must be a number from 0 to 1`);
          else if (kind === 'measured' && e.confidence < min) err(where, `${w}: confidence ${e.confidence} is below ${min}, the minimum for tempo (measurement-rules.json): below it a value is only a suggestion`);
          if (!VOCAB.tempo.includes(e.value)) err(where, `${w}.value "${e.value}" is not in vocabulary.json`);
          else if (typeof e.bpm === 'number' && RULES.tempoClasses?.slowBelow && e.value !== tempoClassOf(e.bpm)) err(where, `${w}: ${e.bpm} bpm is ${tempoClassOf(e.bpm)} by the thresholds of measurement-rules.json, not ${e.value}`);
        } else {
          const cs = e.confidences;
          if (cs === null || typeof cs !== 'object' || Array.isArray(cs) || !Object.keys(cs).length) { err(where, `${w}.confidences must give a confidence for each word`); return; }
          for (const [word, c] of Object.entries(cs)) {
            if (!WORDS(f).includes(word)) err(where, `${w} "${word}" is not in vocabulary.json`);
            if (!inUnit(c)) err(where, `${w} "${word}": confidence must be a number from 0 to 1`);
            else if (kind === 'measured' && c < min) err(where, `${w} "${word}": confidence ${c} is below ${min}, the minimum for ${f} (measurement-rules.json): below it a value is only a suggestion`);
          }
        }
      });
    }
    if (d.basis === 'stated' && (d.measured !== undefined || d.was !== undefined)) err(where, `${f} is stated: a measurement never overwrites a stated value (a different measurement belongs in "suggested")`);
    if (d.measured !== undefined) {
      if (d.was === null || typeof d.was !== 'object' || !['inferred', 'unknown'].includes(d.was.basis)) err(where, `${f} has measured values and needs "was": the inferred or unknown field they replaced or extended`);
      else if (d.was.measured !== undefined || d.was.suggested !== undefined || d.was.was !== undefined) err(where, `${f}.was must be the field as it was, without measurements`);
    } else if (d.was !== undefined) err(where, `${f} has "was" but no "measured"`);
    if (f === 'tempo' && d.measured !== undefined && d.basis !== 'measured') err(where, 'tempo with a measurement has basis "measured"');
    const vals = f === 'tempo' ? (d.value === undefined ? [] : [d.value]) : (Array.isArray(d.values) ? d.values : []);
    const said = new Set(Array.isArray(d.measured) ? d.measured.flatMap((e) => Object.keys(e?.confidences ?? {})) : []);
    if (d.basis === 'measured') {
      if (!Array.isArray(d.measured) || !d.measured.length) err(where, `${f} is measured but lists no measurement`);
      else if (f === 'tempo') {
        const e = d.measured[0];
        if (d.value !== e.value) err(where, `tempo.value "${d.value}" is not the measured "${e.value}"`);
        if (d.bpm !== Math.round(e.bpm)) err(where, `tempo.bpm ${d.bpm} is not the measured ${e.bpm} rounded`);
      } else for (const v of vals) if (!said.has(v)) err(where, `${f} "${v}" is measured but no measurement names it`);
    }
    if (f !== 'tempo') for (const v of said) if (!vals.includes(v)) err(where, `${f}: measured "${v}" is not among the values`);
  }
}

function checkRules() {
  const w = 'measurement-rules.json';
  if (typeof RULES.suggestFrom !== 'number' || !(RULES.suggestFrom > 0 && RULES.suggestFrom < 1)) err(w, 'suggestFrom must be a number between 0 and 1');
  for (const f of SOUND_FIELDS) {
    const m = RULES.minConfidence?.[f];
    if (typeof m !== 'number' || !(m > 0 && m <= 1)) err(w, `minConfidence.${f} must be a number above 0 and up to 1`);
    else if (RULES.suggestFrom > m) err(w, `suggestFrom ${RULES.suggestFrom} is above minConfidence.${f}`);
  }
  const c = RULES.tempoClasses ?? {};
  if (!(c.slowBelow > 0 && c.slowBelow < c.fastFrom)) err(w, 'tempoClasses: slowBelow must be above 0 and below fastFrom');
  const share = (where, v) => { if (typeof v !== 'number' || !(v > 0 && v <= 1)) err(w, `${where} must be a number above 0 and up to 1`); };
  const langCode = /^[a-z]{2,3}$/;
  const g = RULES.language;
  if (g !== undefined) {
    if (g === null || typeof g !== 'object') err(w, 'language must be an object');
    else {
      for (const k of ['minConfidence', 'minAgreement', 'ignoreWhenInstrumentalFrom', 'minCandidateShare']) share(`language.${k}`, g[k]);
      if (typeof g.restrictToCatalog !== 'boolean') err(w, 'language.restrictToCatalog must be true or false');
      for (const [i, e] of (Array.isArray(g.engines) ? g.engines : []).entries()) {
        if (typeof e?.match !== 'string' || !e.match.trim()) err(w, `language.engines[${i}].match must name the engine (a part of its tool or model name)`);
        if (!Array.isArray(e?.languages) || !e.languages.length || e.languages.some((x) => !langCode.test(x))) err(w, `language.engines[${i}].languages must be a list of language codes`);
      }
      if (g.engines !== undefined && !Array.isArray(g.engines)) err(w, 'language.engines must be a list');
      for (const [i, grp] of (Array.isArray(g.closeLanguages) ? g.closeLanguages : []).entries()) {
        if (!Array.isArray(grp) || grp.length < 2 || grp.some((x) => !langCode.test(x))) err(w, `language.closeLanguages[${i}] must be a list of at least two language codes`);
      }
      if (g.closeLanguages !== undefined && !Array.isArray(g.closeLanguages)) err(w, 'language.closeLanguages must be a list');
    }
  }
  const y = RULES.lyrics;
  if (y !== undefined) {
    if (y === null || typeof y !== 'object') err(w, 'lyrics must be an object');
    else {
      for (const k of ['resemblesFrom', 'beatsBy']) share(`lyrics.${k}`, y[k]);
      if (!Number.isInteger(y.minGrams) || y.minGrams < 1) err(w, 'lyrics.minGrams must be a whole number from 1');
      if (!Number.isInteger(y.keep) || y.keep < 1 || y.keep > 5) err(w, 'lyrics.keep must be a whole number from 1 to 5 (a lyrics block holds at most 5 closest texts)');
    }
  }
  const sc = RULES.scores;
  if (sc !== undefined) {
    if (sc === null || typeof sc !== 'object') err(w, 'scores must be an object');
    else for (const [name, spec] of Object.entries(sc)) {
      if (name === 'about') { if (typeof spec !== 'string' || !spec.trim()) err(w, 'scores.about must say what the scores are'); continue; }
      if (spec === null || typeof spec !== 'object') { err(w, `scores.${name} must be an object`); continue; }
      for (const k of ['head', 'label', 'about']) if (typeof spec[k] !== 'string' || !spec[k].trim()) err(w, `scores.${name}.${k} must be a text`);
      if (!Array.isArray(spec.scale) || spec.scale.length !== 2 || spec.scale.some((x) => typeof x !== 'number') || !(spec.scale[0] < spec.scale[1])) err(w, `scores.${name}.scale must be [lowest, highest]`);
    }
  }
  for (const f of ['genres', 'instruments', 'mood', 'voices']) {
    const map = RULES.labelMap?.[f];
    if (map === null || typeof map !== 'object') { err(w, `labelMap.${f} is missing`); continue; }
    for (const [label, word] of Object.entries(map)) if (word !== null && !WORDS(f).includes(word)) err(w, `labelMap.${f} "${label}" maps to "${word}", which is not in vocabulary.json`);
  }
}

const ids = new Map();
const urls = new Map();
const stats = { verified: 0, 'text-only': 0, 'not-verified': 0 };
const spanStats = { text: 0, extra: 0, repeats: 0, loose: 0 };
const heardStats = { counted: 0, none: 0, total: 0, stale: 0, oldest: TODAY };
const sourceStats = { pages: new Set(), unknown: 0, unknownRecords: 0, owner: 0 };
const soundStats = Object.fromEntries(SOUND_FIELDS.map((f) => [f, { stated: 0, inferred: 0, measured: 0, unknown: 0 }]));

for (const { r, file, i } of records) {
  const where = `${file}[${i}] ${r.id ?? '?'}`;
  const need = (k, type) => { if (typeof r[k] !== type) err(where, `"${k}" must be a ${type}`); };
  need('id', 'string'); need('title', 'string'); need('artist', 'string'); need('lang', 'string');
  if (typeof r.id === 'string') {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(r.id)) err(where, 'id must be lowercase words joined by hyphens');
    if (ids.has(r.id)) err(where, `id also used in ${ids.get(r.id)}`);
    ids.set(r.id, where);
  }
  if (typeof r.lang === 'string' && !/^[a-z]{2,3}(-[A-Za-z0-9]+)?$/.test(r.lang)) err(where, `lang "${r.lang}" is not a language code`);
  if (r.year !== undefined && !(Number.isInteger(r.year) && r.year >= 1900 && r.year <= 2100)) err(where, 'year must be a year');
  if (r.year !== undefined && !r.yearBasis) warn(where, 'year without yearBasis');
  if (r.form !== undefined && !FORMS.includes(r.form)) err(where, `form must be one of ${FORMS}`);
  for (const f of r.flags ?? []) if (!FLAGS.includes(f)) err(where, `unknown flag "${f}"`);
  if (!VERIFICATION.includes(r.verification)) err(where, `verification must be one of ${VERIFICATION}`);
  if (!CONFIDENCE.includes(r.confidence)) err(where, `confidence must be one of ${CONFIDENCE}`);
  if (!r.review || !REVIEW_STATUS.includes(r.review.status)) err(where, `review.status must be one of ${REVIEW_STATUS}`);
  if (VERIFICATION.includes(r.verification)) stats[r.verification]++;

  // links
  if (!Array.isArray(r.links) || r.links.length === 0) err(where, 'needs at least one link');
  for (const l of r.links ?? []) {
    if (!PLATFORMS.includes(l.platform)) err(where, `link platform "${l.platform}" not one of ${PLATFORMS}`);
    if (!/^https:\/\//.test(l.url ?? '')) err(where, `link url must be https: ${l.url}`);
    else if (urls.has(l.url)) err(where, `link ${l.url} also in ${urls.get(l.url)}`);
    else urls.set(l.url, where);
    if (l.count !== undefined) checkCount(where, l);
  }

  // popularity: stored for sorting, and always the sum of the counts on the links
  if (!('popularity' in r)) err(where, '"popularity" is missing: the views and plays of its links added up, or null when no link has a count');
  else if (r.popularity !== popularityOf(r.links)) err(where, `popularity is ${JSON.stringify(r.popularity)}, but the counts on its links add up to ${JSON.stringify(popularityOf(r.links))}`);
  if (typeof popularityOf(r.links) === 'number') { heardStats.counted++; heardStats.total += popularityOf(r.links); } else heardStats.none++;

  // evidence
  for (const e of r.evidence ?? []) {
    if (!EVIDENCE_KINDS.includes(e.kind)) err(where, `evidence kind "${e.kind}" not one of ${EVIDENCE_KINDS}`);
    if (!e.shows) err(where, 'evidence needs "shows"');
    if (!e.retrieved) err(where, 'evidence needs "retrieved" (the date the page was read)');
  }

  checkSources(where, r);
  checkSound(where, r);

  // texts the recording sings
  const held = [];
  if (!Array.isArray(r.texts) || r.texts.length === 0) err(where, 'needs at least one text');
  (r.texts ?? []).forEach((t, ti) => {
    const key = `${t.lang}:${t.work}/${t.section}`;
    const entry = texts[key];
    if (!/^https:\/\//.test(t.url ?? '')) err(where, `texts[${ti}] needs "url": the official page of the passage the words were compared with`);
    if (!isDate(t.fetched)) err(where, `texts[${ti}] needs "fetched": the date that page was downloaded (YYYY-MM-DD)`);
    if (entry) {
      if (t.url !== entry.url) err(where, `texts[${ti}].url differs from texts.json ${key}`);
      if (t.fetched !== entry.fetched) err(where, `texts[${ti}].fetched differs from texts.json ${key}`);
      if (t.via !== undefined) err(where, `texts[${ti}] has "via" but its text is held`);
    } else if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]+)?:[^/]+\/.+$/.test(t.via ?? '')) err(where, `texts[${ti}] ${key} is not held: needs "via", the held text of the same passage (lang:work/section) the words were compared with`);
    if (!entry) {
      if (!(r.flags ?? []).includes('text-not-held')) err(where, `texts[${ti}] ${key} is not in texts.json (flag "text-not-held" if the official text is not held yet)`);
      const via = t.via ? texts[t.via] : undefined;
      if (t.via && !via) err(where, `texts[${ti}].via ${t.via} is not in texts.json`);
      else if (via) {
        if (t.url !== via.url) err(where, `texts[${ti}].url differs from texts.json ${t.via}`);
        if (t.fetched !== via.fetched) err(where, `texts[${ti}].fetched differs from texts.json ${t.via}`);
        for (const p of t.paras ?? []) {
          if (!Number.isInteger(p) || p < 0 || p >= via.paras.length || via.paras[p] === null) err(where, `texts[${ti}].paras has ${p}, outside ${t.via} or a paragraph of it that is not held`);
        }
      }
      held.push(null);
      return;
    }
    held.push(entry);
    for (const p of t.paras ?? []) {
      if (!Number.isInteger(p) || p < 0 || p >= entry.paras.length) err(where, `texts[${ti}].paras has ${p}, outside ${key}`);
      else if (entry.paras[p] === null) err(where, `texts[${ti}].paras has ${p}, a paragraph of ${key} that is not held`);
    }
  });
  if (r.lang && r.texts?.[0] && r.texts[0].lang !== r.lang) warn(where, `lang "${r.lang}" differs from the language of the first text "${r.texts[0].lang}"`);

  // spans
  const spans = r.spans ?? [];
  if (!Array.isArray(spans)) { err(where, 'spans must be a list'); continue; }
  if (r.verification === 'not-verified' && spans.length) err(where, 'not-verified records have no spans');
  if (r.verification === 'verified') {
    if (!spans.some((s) => 'q' in s)) err(where, 'verified needs spans');
    if (!(r.evidence ?? []).some((e) => ['chart', 'lyrics', 'artist-site', 'listened'].includes(e.kind))) err(where, 'verified needs evidence of the sung words (chart, lyrics, artist-site or listened)');
  }
  if (r.verification === 'text-only') {
    if (!spans.some((s) => 'q' in s)) err(where, 'text-only needs spans');
    if (!(r.evidence ?? []).some((e) => e.kind === 'quoted-text')) err(where, 'text-only needs evidence of kind quoted-text');
  }
  const seen = new Set();
  spans.forEach((s, si) => {
    const sw = `${where} spans[${si}]`;
    if ('extra' in s) {
      spanStats.extra++;
      if (r.verification !== 'verified') err(sw, 'extra (sung words not in the text) only in verified records');
      if (typeof s.extra !== 'string' || !s.extra.trim()) err(sw, 'extra must be the words sung');
      if (!EXTRA_KINDS.includes(s.kind)) err(sw, `kind must be one of ${EXTRA_KINDS}`);
      return;
    }
    const ti = s.t ?? 0;
    const t = r.texts?.[ti];
    const entry = held[ti];
    if (!t) { err(sw, `t=${ti} but the record has ${r.texts?.length ?? 0} texts`); return; }
    if (!entry) return; // text not held: already reported
    if (!Number.isInteger(s.para) || s.para < 0 || s.para >= entry.paras.length) { err(sw, `para ${s.para} outside the text`); return; }
    if (t.paras && !t.paras.includes(s.para)) err(sw, `para ${s.para} is not among the paragraphs this recording sings (${t.paras})`);
    const para = entry.paras[s.para];
    if (para === null) { err(sw, `para ${s.para} of ${t.lang}:${t.work}/${t.section} is not held`); return; }
    if (typeof s.q !== 'string' || !s.q.trim()) { err(sw, 'q must be the quoted words'); return; }
    spanStats.text++;
    const occ = occurrences(s.q, para);
    const nth = s.nth ?? 1;
    if (occ.exact >= nth) { /* verbatim */ }
    else if (occ.words >= nth) { spanStats.loose++; warn(sw, `found by words only, not letter for letter (punctuation or spelling differs): "${s.q.slice(0, 60)}"`); }
    else err(sw, `not found in ${t.lang}:${t.work}/${t.section} para ${s.para}${nth > 1 ? ` (occurrence ${nth})` : ''}: "${s.q.slice(0, 80)}"`);
    if (s.nth === undefined && Math.max(occ.exact, occ.words) > 1) warn(sw, `"${s.q.slice(0, 40)}" occurs ${Math.max(occ.exact, occ.words)} times in the paragraph; add "nth"`);
    if (s.sung !== undefined && typeof s.sung !== 'string') err(sw, 'sung must be text');
    const sig = `${ti}|${s.para}|${s.q}|${nth}`;
    if (seen.has(sig)) spanStats.repeats++;
    seen.add(sig);
  });
}

// ---------- nothing struck off may remain ----------
for (const e of EXCLUDED) {
  if (!e?.match) { err('excluded-sources.json', 'every entry needs "match" (a domain or an address)'); continue; }
  for (const { r, file, i } of records) {
    const where = `${file}[${i}] ${r.id ?? '?'}`;
    const pages = (r.sources ?? []).filter((x) => x.url);
    if (pages.length && !(r.sources ?? []).some((x) => x.unknown === true) && pages.every((x) => inside(x.url, e.match))) err(where, `came only from ${e.match}, which is struck off: python3 tasks/song-catalog/by-source.py ${e.match} --remove`);
    for (const t of r.texts ?? []) if (inside(t.url, e.match)) err(where, `sings a text from ${e.match}, which is struck off`);
  }
  for (const [key, t] of Object.entries(texts)) if (inside(t.url, e.match)) err(`texts.json ${key}`, `comes from ${e.match}, which is struck off`);
}

// ---------- compare the snapshot with the site's Daily texts (optional) ----------
if (SITE) {
  const base = path.join(SITE, 'public/data/daily');
  const site = new Map();
  if (!fs.existsSync(base)) err('--site', `${base} not found`);
  else {
    for (const lang of fs.readdirSync(base)) {
      const d = path.join(base, lang);
      if (!fs.statSync(d).isDirectory()) continue;
      for (const f of fs.readdirSync(d).filter((x) => x.endsWith('.json'))) {
        const j = JSON.parse(fs.readFileSync(path.join(d, f), 'utf8'));
        for (const day of j.days ?? []) {
          const list = [day.quote, ...Object.values(day.prayers ?? {})].filter(Boolean);
          for (const t of list) if (t.ref) site.set(`${t.lang ?? lang}:${t.ref.w}/${t.ref.s}`, t.paras);
        }
      }
    }
    for (const [key, t] of Object.entries(texts)) {
      for (const ref of t.daily ?? []) {
        const theirs = site.get(`${t.lang}:${ref}`);
        if (!theirs) { warn(`texts.json ${key}`, `Daily ref ${ref} not found in ${base}`); continue; }
        const mine = t.paras.filter((p) => p !== null);
        const a = mine.flatMap((p) => tokens(p).map((x) => x.f)).join(' ');
        const b = theirs.flatMap((p) => tokens(p).map((x) => x.f)).join(' ');
        if (!a.includes(b) && !b.includes(a)) err(`texts.json ${key}`, `differs from Daily ${ref} in words`);
      }
      const sf = path.join(SITE, 'scripts/daily/sources', `${t.lang}.json`);
      if (fs.existsSync(sf)) {
        // a passage can have several names in Daily (a prayer-book number and a Selections number); the url is one Daily records for any of them
        const passages = JSON.parse(fs.readFileSync(sf, 'utf8')).passages ?? {};
        const urls = (t.daily ?? []).map((d) => passages[d]?.url).filter(Boolean);
        if (urls.length && !urls.includes(t.url)) err(`texts.json ${key}`, `url differs from the one Daily records for ${t.daily.join(' / ')}`);
      }
    }
  }
}

// ---------- measurements.json: what the analyzer measured, per recording ----------
checkRules();
const storeStats = { n: 0 };
{
  const storeFile = path.join(DIR, 'measurements.json');
  const byId = new Map(records.map(({ r }) => [r.id, r]));
  const recs = fs.existsSync(storeFile) ? readJson(storeFile)?.records : undefined;
  if (recs !== undefined && (recs === null || typeof recs !== 'object' || Array.isArray(recs))) err('measurements.json', '"records" must be an object keyed by recording id');
  else if (recs) {
    storeStats.n = Object.keys(recs).length;
    for (const [id, e] of Object.entries(recs)) {
      const w = `measurements.json ${id}`;
      const rec = byId.get(id);
      if (!rec) { err(w, 'no recording has this id'); continue; }
      if (e === null || typeof e !== 'object') { err(w, 'must be an object'); continue; }
      if (!/^[0-9a-f]{64}$/.test(e.sha256 ?? '')) err(w, 'sha256 must be the SHA-256 of the audio file measured (64 hex digits); the audio itself is never kept');
      if (!isDate(e.measuredOn)) err(w, 'measuredOn must be a date (YYYY-MM-DD)');
      if (!(rec.links ?? []).some((l) => l.url === e.url)) err(w, 'url must be one of the recording\'s own links');
      if (e.fetched !== undefined) { // set when `analyzer.py fetch` saved the audio: the address it was fetched from, the day and the tool
        const f = e.fetched;
        if (f === null || typeof f !== 'object' || Array.isArray(f)) err(w, 'fetched must be an object: where the audio was fetched from, when, and by which tool');
        else {
          if (!/^https:\/\/www\.youtube\.com\/watch\?v=[A-Za-z0-9_-]{11}$/.test(f.url ?? '')) err(w, 'fetched.url must be the address the audio was fetched from: https://www.youtube.com/watch?v=<video id>');
          if (!isDate(f.on)) err(w, 'fetched.on must be a date (YYYY-MM-DD)');
          if (typeof f.by !== 'string' || !f.by.trim()) err(w, 'fetched.by must name the tool that fetched the audio');
          const extra = Object.keys(f).filter((k) => !['url', 'on', 'by'].includes(k));
          if (extra.length) err(w, `fetched has unknown key(s): ${extra.join(', ')}`);
        }
      }
      if (e.audio !== undefined && !(typeof e.audio?.seconds === 'number' && e.audio.seconds > 0)) err(w, 'audio.seconds must be a positive number');
      if (e.tempo !== undefined) {
        const t = e.tempo;
        if (typeof t?.tool !== 'string' || typeof t?.version !== 'string' || !isDate(t?.date)) err(w, 'tempo needs tool, version and date');
        if (!(typeof t?.bpm === 'number' && t.bpm >= 20 && t.bpm <= 300)) err(w, 'tempo.bpm must be a number from 20 to 300');
        if (!inUnit(t?.confidence)) err(w, 'tempo.confidence must be a number from 0 to 1');
      }
      if (e.essentia !== undefined) {
        const x = e.essentia;
        if (typeof x?.version !== 'string' || !isDate(x?.date) || x.models === null || typeof x.models !== 'object') err(w, 'essentia needs version, date and models');
        else for (const [key, m] of Object.entries(x.models)) {
          if (typeof m?.model !== 'string' || m.labels === null || typeof m.labels !== 'object') { err(w, `essentia.models.${key} needs a model name and labels`); continue; }
          for (const [label, v] of Object.entries(m.labels)) if (!inUnit(v)) err(w, `essentia.models.${key} label "${label}": activation must be from 0 to 1`);
        }
      }
      // the blocks of the listeners that come with a tool, a version, a model or method and a day, and hold numbers and words of a fixed kind: nothing else
      const header = (name, b) => {
        if (b === null || typeof b !== 'object' || Array.isArray(b)) { err(w, `${name} must be an object`); return false; }
        for (const k of ['tool', 'version', 'model']) if (typeof b[k] !== 'string' || !b[k].trim()) err(w, `${name}.${k} must say ${k === 'tool' ? 'which tool measured it' : k === 'version' ? 'which version of the tool' : 'which model or method'}`);
        if (!isDate(b.date)) err(w, `${name}.date must be a date (YYYY-MM-DD)`);
        return true;
      };
      const only = (name, b, keys) => { const extra = Object.keys(b).filter((k) => !keys.includes(k)); if (extra.length) err(w, `${name} has unknown key(s): ${extra.join(', ')}`); };
      const code = /^[a-z]{2,3}$/;
      if (e.essentia !== undefined && e.essentia !== null && typeof e.essentia === 'object') {
        const x = e.essentia;
        only('essentia', x, ['version', 'date', 'models', 'scores']);
        if (x.scores !== undefined) { // numbers that are no word of the vocabulary: acoustic, danceability, arousal, valence; the rules say which exist and their scale
          if (x.scores === null || typeof x.scores !== 'object' || Array.isArray(x.scores)) err(w, 'essentia.scores must be an object: score name -> {model, value}');
          else for (const [name, sc] of Object.entries(x.scores)) {
            const spec = RULES.scores?.[name];
            if (name === 'about' || spec === undefined || spec === null || typeof spec !== 'object') { err(w, `essentia.scores.${name} is not a score of measurement-rules.json`); continue; }
            if (typeof sc?.model !== 'string' || !sc.model.trim()) err(w, `essentia.scores.${name} must name the model that made it`);
            if (!(typeof sc?.value === 'number' && sc.value >= spec.scale[0] && sc.value <= spec.scale[1])) err(w, `essentia.scores.${name}.value must be a number from ${spec.scale[0]} to ${spec.scale[1]}`);
            if (sc !== null && typeof sc === 'object') only(`essentia.scores.${name}`, sc, ['model', 'value']);
          }
        }
      }
      if (e.loudness !== undefined && header('loudness', e.loudness)) { // EBU R128, from ffmpeg's ebur128 filter
        const l = e.loudness;
        if (!(typeof l.lufs === 'number' && l.lufs > -70 && l.lufs <= 5)) err(w, 'loudness.lufs must be a number above -70 and at most 5 (integrated loudness, LUFS)');
        if (l.lra !== null && !(typeof l.lra === 'number' && l.lra >= 0 && l.lra <= 70)) err(w, 'loudness.lra must be a number from 0 to 70 (loudness range, LU) or null');
        if (l.truePeak !== null && !(typeof l.truePeak === 'number' && l.truePeak >= -150 && l.truePeak <= 12)) err(w, 'loudness.truePeak must be a number in dBFS, or null');
        only('loudness', l, ['tool', 'version', 'model', 'date', 'lufs', 'lra', 'truePeak']);
      }
      const note = /^[A-G][#b]?$/;
      if (e.key !== undefined && header('key', e.key)) { // the key of the music: a tonic and a mode only where the key profiles agree
        const k = e.key;
        if (k.tonic !== null && !note.test(k.tonic ?? '')) err(w, 'key.tonic must be a note name (C, C#, Db, ...), or null when the profiles do not agree on one');
        if (k.mode !== null && !['major', 'minor'].includes(k.mode)) err(w, 'key.mode must be major, minor, or null when the profiles do not agree on the mode');
        if (k.tonic === null && k.mode !== null) err(w, 'key.mode is given but key.tonic is null');
        // how the profiles agreed: exact (tonic and mode), tonic (the mode differs), relative (a major key and its relative minor), none
        if (!['exact', 'tonic', 'relative', 'none'].includes(k.agreement)) err(w, 'key.agreement must be exact, tonic, relative or none');
        else if ((k.agreement === 'exact') !== (k.tonic !== null && k.mode !== null) || (k.agreement === 'tonic') !== (k.tonic !== null && k.mode === null)) err(w, `key.agreement ${k.agreement} does not fit key.tonic and key.mode (exact: both given; tonic: the tonic only; relative and none: neither)`);
        if (!inUnit(k.confidence)) err(w, 'key.confidence must be a number from 0 to 1');
        if (k.profiles === null || typeof k.profiles !== 'object' || Array.isArray(k.profiles) || !Object.keys(k.profiles ?? {}).length) err(w, 'key.profiles must be an object: key profile -> {tonic, mode, strength}');
        else for (const [name, p] of Object.entries(k.profiles)) {
          if (!note.test(p?.tonic ?? '')) err(w, `key.profiles.${name}.tonic must be a note name`);
          if (!['major', 'minor'].includes(p?.mode)) err(w, `key.profiles.${name}.mode must be major or minor`);
          if (!inUnit(p?.strength)) err(w, `key.profiles.${name}.strength must be a number from 0 to 1`);
          if (p !== null && typeof p === 'object') only(`key.profiles.${name}`, p, ['tonic', 'mode', 'strength']);
        }
        only('key', k, ['tool', 'version', 'model', 'date', 'tonic', 'mode', 'confidence', 'agreement', 'profiles']);
      }
      if (e.language !== undefined && header('language', e.language)) { // the language heard in the singing; compared with `lang`, never written over it
        const g = e.language;
        if (!Number.isInteger(g.windows) || g.windows < 1) err(w, 'language.windows must be a whole number from 1 (the stretches of the recording listened to)');
        if (!Number.isInteger(g.voiced) || g.voiced < 0 || g.voiced > (g.windows ?? 0)) err(w, 'language.voiced must be a whole number from 0 to windows (the stretches in which a voice was heard)');
        if (g.languages === null || typeof g.languages !== 'object' || Array.isArray(g.languages)) err(w, 'language.languages must be an object: language code -> average probability');
        else for (const [c, p] of Object.entries(g.languages)) {
          if (!code.test(c)) err(w, `language.languages: "${c}" is not a language code`);
          if (!inUnit(p)) err(w, `language.languages "${c}": probability must be from 0 to 1`);
        }
        if (g.detected !== null && !code.test(g.detected ?? '')) err(w, 'language.detected must be a language code, or null when no singing was heard');
        if (g.detected === null && g.voiced > 0 && g.restrictedTo === undefined) err(w, 'language.detected is null but a voice was heard in some stretches');
        for (const k of ['confidence', 'agreement']) if (!inUnit(g[k])) err(w, `language.${k} must be a number from 0 to 1`);
        if (g.restrictedTo !== undefined) { // the vote was restricted to these languages (those the catalog uses); `open` is the vote without the restriction
          if (!Array.isArray(g.restrictedTo) || !g.restrictedTo.length || g.restrictedTo.some((c) => !code.test(c))) err(w, 'language.restrictedTo must be a list of language codes');
          else if (g.detected !== null && !g.restrictedTo.includes(g.detected)) err(w, 'language.detected is not one of the languages the vote was restricted to');
          if (!Number.isInteger(g.voted) || g.voted < 0 || g.voted > (g.voiced ?? 0)) err(w, 'language.voted must be a whole number from 0 to voiced (the stretches that voted)');
          if (g.open !== undefined && (g.open === null || typeof g.open !== 'object' || (g.open.detected !== null && !code.test(g.open.detected ?? '')) || !inUnit(g.open.confidence))) err(w, 'language.open must be {detected: language code, confidence: 0 to 1}');
          if (g.voiced > 0 && g.open === undefined) err(w, 'language.open is missing: a restricted vote keeps the answer without the restriction');
          if (g.open !== undefined && g.open !== null && typeof g.open === 'object') only('language.open', g.open, ['detected', 'confidence']);
        } else for (const k of ['voted', 'open']) if (g[k] !== undefined) err(w, `language.${k} belongs to a restricted vote (restrictedTo)`);
        only('language', g, ['tool', 'version', 'model', 'date', 'windows', 'voiced', 'voted', 'languages', 'detected', 'confidence', 'agreement', 'open', 'restrictedTo']);
      }
      if (e.lyrics !== undefined && header('lyrics', e.lyrics)) { // how much the sung words look like the held texts: scores and keys only, never a word that was heard
        const y = e.lyrics;
        if (!code.test(y.language ?? '')) err(w, 'lyrics.language must be the language code of the words that were heard');
        for (const k of ['windows', 'grams']) if (!Number.isInteger(y[k]) || y[k] < 0) err(w, `lyrics.${k} must be a whole number from 0`);
        if (!['resembles', 'differs', 'none', 'unclear'].includes(y.verdict)) err(w, 'lyrics.verdict must be resembles, differs, none or unclear');
        const held = (k, where) => { if (!Object.hasOwn(texts, k)) err(w, `lyrics.${where}: "${k}" is not a text of texts.json`); };
        if (y.stated === null || typeof y.stated !== 'object' || Array.isArray(y.stated)) err(w, 'lyrics.stated must be an object: text key -> score');
        else for (const [k, v] of Object.entries(y.stated)) { held(k, 'stated'); if (!inUnit(v)) err(w, `lyrics.stated "${k}": the score must be from 0 to 1`); }
        if (!Array.isArray(y.closest) || y.closest.length > 5) err(w, 'lyrics.closest must be a list of at most 5 {text, score}');
        else for (const c of y.closest) {
          if (c === null || typeof c !== 'object') { err(w, 'lyrics.closest: each must be {text, score}'); continue; }
          held(c.text, 'closest');
          if (!inUnit(c.score)) err(w, `lyrics.closest "${c.text}": the score must be from 0 to 1`);
          only('lyrics.closest', c, ['text', 'score']);
        }
        only('lyrics', y, ['tool', 'version', 'model', 'date', 'language', 'windows', 'grams', 'verdict', 'stated', 'closest']);
      }
      for (const sha of measuredShas.get(id) ?? []) if (sha !== e.sha256) err(w, `the recording's measurements name another audio file (${sha.slice(0, 12)}…): run python3 tasks/music-analyzer/analyzer.py apply`);
    }
  }
  for (const id of measuredShas.keys()) if (!recs?.[id]) err(id, 'has measurements but measurements.json has none for it');
}

// ---------- report ----------
const total = records.length;
console.log(`song catalog: ${total} recordings in ${files.length} file(s), ${Object.keys(texts).length} texts`);
console.log(`  verified ${stats.verified}, text-only ${stats['text-only']}, not-verified ${stats['not-verified']}`);
console.log(`  spans: ${spanStats.text} quoted (${spanStats.repeats} of them repeats), ${spanStats.extra} sung words outside the text; ${spanStats.loose} found by words only`);
const pct = (f) => `${f} ${soundStats[f].stated}/${soundStats[f].inferred}/${soundStats[f].measured}/${soundStats[f].unknown}`;
console.log(`  sources: ${sourceStats.pages.size} page addresses; ${sourceStats.unknown} source(s) in ${sourceStats.unknownRecords} record(s) marked unknown; ${sourceStats.owner} from the owner's own lists`);
console.log(`  sound (stated/inferred/measured/unknown): ${SOUND_FIELDS.map(pct).join(', ')}`);
console.log(`  measured from audio: ${measureStats.records.size} recording(s) have measured values, ${measureStats.suggestedFields} field(s) hold suggestions; ${storeStats.n} recording(s) in measurements.json`);
console.log(`  heard: ${heardStats.counted} of ${heardStats.counted + heardStats.none} recordings have a public count (${fmt(heardStats.total)} in all); ${heardStats.none} ${heardStats.none === 1 ? 'has' : 'have'} none`);
if (heardStats.stale) warnings.push(`counts: ${heardStats.stale} count(s) were read more than ${STALE_DAYS} days ago (oldest ${heardStats.oldest}); refresh them with python3 tasks/song-catalog/refresh_counts.py`);
for (const w of warnings) console.log(`warning: ${w}`);
for (const e of errors) console.log(`ERROR: ${e}`);
console.log(errors.length ? `${errors.length} error(s)` : 'ok: every quoted span is found in its text');

if (WANT_REVIEW) writeReview();
process.exit(errors.length ? 1 : 0);

// ---------- the owner's review sheet ----------
function writeReview() {
  const LANG = { en: 'English', fa: 'Persian', ar: 'Arabic', es: 'Spanish', pt: 'Portuguese', hi: 'Hindi', zh: 'Chinese', fr: 'French', sw: 'Swahili', ru: 'Russian', de: 'German' };
  const PLAT = { youtube: 'YouTube', spotify: 'Spotify', soundcloud: 'SoundCloud', bahaiblog: 'Bahá’í Blog', applemusic: 'Apple Music', bandcamp: 'Bandcamp', other: 'link' };
  const lines = [];
  const L = (s = '') => lines.push(s);
  L('# Song catalog: review sheet');
  L();
  L('Generated by `node tasks/song-catalog/check-song-catalog.mjs --review`. Do not edit this file; to record a decision, set `review.status` (`approved`, `fix`, `rejected`) and an optional `review.note` on the recording in `recordings/*.json`.');
  L();
  L(`**${total} recordings.** Verified (the sung lines are published, and each is found in the official text): ${stats.verified}. Text only (the page prints the words but not the order or repeats): ${stats['text-only']}. Not verified (no usable lyrics found): ${stats['not-verified']}.`);
  L();
  const byLang = {};
  for (const { r } of records) byLang[r.lang] = (byLang[r.lang] ?? 0) + 1;
  L(`By language sung: ${Object.entries(byLang).map(([k, v]) => `${LANG[k] ?? k} ${v}`).join(', ')}.`);
  L();
  L('**Listens** is how often the recording has been heard: the YouTube views and SoundCloud plays of its links added together, as the platforms show them on the date given with each recording. The site lists songs by this number, highest first; a recording with no public count comes last (—). A * marks a number that leaves out a link which shows no count.');
  L();
  L('| # | Recording | Language | Status | Confidence | Listens | Review |');
  L('|---|---|---|---|---|---|---|');
  records.forEach(({ r }, n) => {
    const partial = r.popularity !== null && r.links.some((l) => !l.count);
    L(`| ${n + 1} | [${r.title.replace(/\|/g, '/')}](#r${n + 1}) — ${r.artist.replace(/\|/g, '/')} | ${LANG[r.lang] ?? r.lang} | ${r.verification} | ${r.confidence}${(r.flags ?? []).length ? ` (${r.flags.join(', ')})` : ''} | ${r.popularity === null ? '—' : fmt(r.popularity) + (partial ? '*' : '')} | ${r.review.status} |`);
  });
  L();
  records.forEach(({ r }, n) => {
    L(`<a id="r${n + 1}"></a>`);
    L(`## ${n + 1}. ${r.title} — ${r.artist}`);
    L();
    L(`${LANG[r.lang] ?? r.lang}${r.form === 'chant' ? ' (chanted)' : ''}${r.year ? `, ${r.year} — ${r.yearBasis}` : ''} · **${r.verification}** · confidence ${r.confidence} · review: ${r.review.status}${r.review.note ? ` — ${r.review.note}` : ''}${r.inDaily ? ' · live in Daily' : ''}${r.news?.length ? ` · News ${r.news.join(', ')}` : ''}`);
    L();
    L(`Listen: ${r.links.map((l) => `[${PLAT[l.platform] ?? l.platform}](${l.url})${l.by ? ` (${l.by})` : ''}`).join(' · ')}`);
    L();
    const counted = r.links.filter((l) => l.count);
    const missing = r.links.filter((l) => !l.count).map((l) => `${PLAT[l.platform] ?? l.platform}${l.read === false ? ' (page not read)' : ''}`);
    const dates = [...new Set(counted.map((l) => l.count.read))].sort();
    L(`Heard: ${counted.length ? `${counted.map((l) => `${PLAT[l.platform] ?? l.platform} ${fmt(l.count.n)} ${l.count.metric === 'index' ? 'popularity index (not added)' : l.count.metric}`).join(' + ')}${counted.filter((l) => COUNTED.includes(l.count.metric)).length > 1 ? ` = ${fmt(r.popularity)}` : ''} (read ${dates.join(', ')})` : 'no public count'}${missing.length && counted.length ? `; no count from ${missing.join(', ')}` : ''}${missing.length && !counted.length ? ` — ${missing.join(', ')}` : ''}`);
    L();
    L(`Text: ${r.texts.map((t) => {
      const e = texts[t.via ?? `${t.lang}:${t.work}/${t.section}`];
      return `${e?.source ?? `${t.work}/${t.section}`}${e?.author ? `, ${e.author}` : ''} (\`${t.lang}:${t.work}/${t.section}\`${t.paras ? `, paragraphs ${t.paras.join(', ')}` : ''}${t.via ? `; no official ${t.lang} text is held, the words were compared with \`${t.via}\`` : ''})`;
    }).join('; ')}`);
    L();
    for (const e of r.evidence ?? []) L(`Evidence — ${e.kind}: ${e.shows} ([page](${e.url}), read ${e.retrieved})`);
    L();
    const sound = SOUND_FIELDS.map((f) => {
      const d = r[f];
      const v = f === 'tempo' ? [d?.value, d?.bpm !== undefined ? `${d.bpm} bpm` : null].filter(Boolean).join(' ') : (d?.values ?? []).join(', ');
      const sug = (d?.suggested ?? []).flatMap((e) => (f === 'tempo' ? [`${e.value} ${e.bpm} bpm`] : Object.keys(e.confidences ?? {}))).join(', ');
      return `${f} ${v ? `${v} (${d.basis})` : '—'}${sug ? ` [suggested: ${sug}]` : ''}`;
    });
    const heard = SOUND_FIELDS.some((f) => r[f]?.measured || r[f]?.suggested);
    L(`Sound (${heard ? '— = unknown; measured = heard in the audio, not read from a page' : 'written sources only; — = unknown'}): ${sound.join(' · ')}`);
    L();
    L(`Sources: ${(r.sources ?? []).map((x) => `${x.url ? `[${hostOf(x.url) ?? x.url}](${x.url})` : `${x.unknown ? 'unknown — ' : ''}${x.ref}`} ${x.for.join('/')}${x.at ? ` (${x.at})` : ''}${x.unread ? ' (not opened)' : ''}${x.read ? ` read ${x.read}` : ''}`).join('; ')}`);
    if (r.notes) L(`\nNote: ${r.notes}`);
    L();
    const spans = r.spans ?? [];
    if (r.verification === 'not-verified') {
      L('_No sung words recorded: nothing to show._');
    } else {
      L(r.verification === 'verified' ? '**Words sung, in order** (a repeat is listed again; ×N = the same words N times in a row):' : '**Words the page prints** (text order; the singing order and repeats are not known):');
      L();
      let part = null;
      let k = 0;
      let nlist = 0;
      while (k < spans.length) {
        const s = spans[k];
        if (s.part !== part && s.part) { L(); L(`*${s.part}*`); L(); }
        part = s.part ?? part;
        const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);
        let run = 1;
        while (k + run < spans.length && same(spans[k + run], s)) run++;
        const body = 'extra' in s ? `*[${s.kind}, not in the text]* ${s.extra}` : `${(r.texts.length > 1 ? `(${new Set(r.texts.map((x) => x.lang)).size > 1 ? r.texts[s.t ?? 0].lang : r.texts[s.t ?? 0].section}) ` : '')}${s.q}${s.sung ? `  *(sung: ${s.sung})*` : ''}`;
        L(`${++nlist}. ${body}${run > 1 ? ` ×${run}` : ''}`);
        k += run;
      }
    }
    L();
  });
  fs.writeFileSync(path.join(DIR, 'REVIEW.md'), lines.join('\n') + '\n');
  console.log(`wrote ${path.relative(ROOT, path.join(DIR, 'REVIEW.md'))}`);
}
