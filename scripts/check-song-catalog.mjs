#!/usr/bin/env node
/**
 * Check the song catalog (src/data/song-catalog) and write the owner's review sheet.
 *
 *   node scripts/check-song-catalog.mjs            check; exit 1 when something is wrong
 *   node scripts/check-song-catalog.mjs --review   also write src/data/song-catalog/REVIEW.md
 *   node scripts/check-song-catalog.mjs --site DIR also compare texts.json with the Daily texts in DIR/public/data/daily
 *   node scripts/check-song-catalog.mjs --dir DIR  check another copy of the catalog folder (for trying changes)
 *
 * The main check: every quoted span (`q`) of every recording is found, word for word, in the paragraph of the
 * official text it names (texts.json). Other checks keep the records well formed. See src/data/song-catalog/README.md.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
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
  for (const o of t.sameAs ?? []) if (!/^[a-z]{2,3}(?:-[A-Za-z0-9]+)?:[^/]+\/.+$/.test(o)) err(w, `sameAs "${o}" must look like lang:work/section`);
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

const ids = new Map();
const urls = new Map();
const stats = { verified: 0, 'text-only': 0, 'not-verified': 0 };
const spanStats = { text: 0, extra: 0, repeats: 0, loose: 0 };
const heardStats = { counted: 0, none: 0, total: 0, stale: 0, oldest: TODAY };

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

  // texts the recording sings
  const held = [];
  if (!Array.isArray(r.texts) || r.texts.length === 0) err(where, 'needs at least one text');
  (r.texts ?? []).forEach((t, ti) => {
    const key = `${t.lang}:${t.work}/${t.section}`;
    const entry = texts[key];
    if (!entry) {
      if (!(r.flags ?? []).includes('text-not-held')) err(where, `texts[${ti}] ${key} is not in texts.json (flag "text-not-held" if the official text is not held yet)`);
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
    }
  }
}

// ---------- report ----------
const total = records.length;
console.log(`song catalog: ${total} recordings in ${files.length} file(s), ${Object.keys(texts).length} texts`);
console.log(`  verified ${stats.verified}, text-only ${stats['text-only']}, not-verified ${stats['not-verified']}`);
console.log(`  spans: ${spanStats.text} quoted (${spanStats.repeats} of them repeats), ${spanStats.extra} sung words outside the text; ${spanStats.loose} found by words only`);
console.log(`  heard: ${heardStats.counted} of ${heardStats.counted + heardStats.none} recordings have a public count (${fmt(heardStats.total)} in all); ${heardStats.none} ${heardStats.none === 1 ? 'has' : 'have'} none`);
if (heardStats.stale) warnings.push(`counts: ${heardStats.stale} count(s) were read more than ${STALE_DAYS} days ago (oldest ${heardStats.oldest}); refresh them with python3 scripts/song-catalog/refresh_counts.py`);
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
  L('Generated by `node scripts/check-song-catalog.mjs --review`. Do not edit this file; to record a decision, set `review.status` (`approved`, `fix`, `rejected`) and an optional `review.note` on the recording in `recordings/*.json`.');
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
      const e = texts[`${t.lang}:${t.work}/${t.section}`];
      return `${e?.source ?? `${t.work}/${t.section}`}${e?.author ? `, ${e.author}` : ''} (\`${t.lang}:${t.work}/${t.section}\`${t.paras ? `, paragraphs ${t.paras.join(', ')}` : ''})`;
    }).join('; ')}`);
    L();
    for (const e of r.evidence ?? []) L(`Evidence — ${e.kind}: ${e.shows} ([page](${e.url}), read ${e.retrieved})`);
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
