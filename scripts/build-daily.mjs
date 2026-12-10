#!/usr/bin/env node
/**
 * build-daily.mjs — generates the Daily tool's content (npm run daily).
 *
 * Every text is taken VERBATIM from the Bahá'í Reference Library
 * (https://www.bahai.org/library) — nothing is typed, paraphrased or
 * translated by hand. The library's terms of use (bahai.org/legal) allow
 * non-commercial use with the notice "Copyright © Bahá'í International
 * Community" and attribution, which the Daily page renders.
 *
 * Output: public/data/daily/month-01.json … month-19.json (19 days each) and
 * public/data/daily/ayyam-i-ha.json (5 days): one UNIQUE quote per day of the Bahá'í year
 * (366), each with a short, a medium and a long prayer (prayers repeat
 * through the year, each length on its own cycle). Source files are cached in
 * .cache/daily-src/ (git-ignored); delete the cache to re-download.
 *
 *   node scripts/build-daily.mjs            build
 *   node scripts/build-daily.mjs --report   build + print selection stats
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const CACHE = path.join(ROOT, '.cache/daily-src');
const OUT = path.join(ROOT, 'public/data/daily');
const LIB = 'https://www.bahai.org/library/authoritative-texts/';
const REPORT = process.argv.includes('--report');

const SOURCES = {
  hiddenWords: 'bahaullah/hidden-words/hidden-words.xhtml',
  prayers: 'prayers/bahai-prayers/bahai-prayers.xhtml',
  meditations: 'bahaullah/prayers-meditations/prayers-meditations.xhtml',
  gleanings: 'bahaullah/gleanings-writings-bahaullah/gleanings-writings-bahaullah.xhtml',
  abdulBaha: 'abdul-baha/selections-writings-abdul-baha/selections-writings-abdul-baha.xhtml',
  bab: 'the-bab/selections-writings-bab/selections-writings-bab.xhtml',
  morePrayersBaha: 'bahaullah/additional-prayers-revealed-bahaullah/additional-prayers-revealed-bahaullah.xhtml',
  morePrayersAbdulBaha: 'abdul-baha/additional-prayers-revealed-abdul-baha/additional-prayers-revealed-abdul-baha.xhtml',
};

/** Longest texts shown on the page (words). */
const MAX_PRAYER_WORDS = Number(process.env.MAXP || 520);
/** A day's three prayers: short up to SHORT_MAX words, medium up to MEDIUM_MAX, long beyond. */
const SHORT_MAX = 100;
const MEDIUM_MAX = 220;
const MAX_QUOTE_WORDS = Number(process.env.MAXQ || 200);
const MIN_QUOTE_WORDS = 18;
/** Prayer topics for particular occasions — not suited to a daily page. */
const SKIP_TOPICS = new Set(['The Departed', 'Marriage']);

async function load(key) {
  const file = path.join(CACHE, path.basename(SOURCES[key]));
  if (!fs.existsSync(file)) {
    fs.mkdirSync(CACHE, { recursive: true });
    const res = await fetch(LIB + SOURCES[key], { headers: { 'user-agent': 'Mozilla/5.0 (content build)' } });
    if (!res.ok) throw new Error(`${key}: HTTP ${res.status}`);
    fs.writeFileSync(file, await res.text());
  }
  const html = fs.readFileSync(file, 'utf8');
  return html.slice(html.indexOf('<body'));
}

const ENT = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"' };
/** Tag-free text of an HTML fragment; footnote markers removed. */
function text(html) {
  return html
    .replace(/<sup[\s\S]*?<\/sup>/g, '')
    .replace(/<a\b[^>]*href[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot);/g, (m) => ENT[m])
    .replace(/\s+/g, ' ')
    .trim();
}
/** All <p> elements of a fragment: class + plain text. */
function paragraphs(html) {
  return [...html.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({
    cls: (m[1].match(/class="([^"]*)"/) || [, ''])[1],
    t: text(m[2]),
  }));
}
const words = (paras) => paras.join(' ').split(' ').length;
const SECTION_MARK = /^– ([IVXLC]+|\d+) –$/;

/** Works laid out as "– I –" numbered sections (whole sections only). */
function numberedSections(html) {
  const out = [];
  let cur = null;
  for (const p of paragraphs(html)) {
    if (SECTION_MARK.test(p.t)) {
      cur = { no: p.t.replace(/[– ]/g, ''), paras: [], plain: true };
      out.push(cur);
    } else if (cur) {
      // body paragraphs carry no class, or the "first paragraph" class
      if (p.cls !== '' && p.cls !== cur.first && cur.paras.length) cur.plain = false;
      if (!cur.paras.length) cur.first = p.cls;
      cur.paras.push(p.t);
    }
  }
  return out;
}

async function hiddenWords() {
  const html = await load('hiddenWords');
  const out = [];
  let part = 'Arabic';
  let last = 0;
  for (const m of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const t = text(m[1]);
    const n = m[1].match(/^\s*<a[^>]*>\s*(\d+)\.\s*<\/a>/);
    if (!n) continue;
    const no = Number(n[1]);
    if (no < last) part = 'Persian';
    last = no;
    const inv = (m[1].match(/<span[^>]*>([\s\S]*?)<\/span>/) || [])[1];
    const invocation = inv ? text(inv) : '';
    let body = t.replace(/^\d+\.\s*/, '');
    const paras = [];
    if (invocation && body.startsWith(invocation)) {
      paras.push(invocation);
      body = body.slice(invocation.length).trim();
    }
    paras.push(body);
    out.push({ paras, author: 'Bahá’u’lláh', source: `The Hidden Words, ${part} no. ${no}` });
  }
  return out;
}

async function bookPrayers(fromHeading, toHeading) {
  const html = await load('prayers');
  const a = html.search(new RegExp(`<h2[^>]*>[\\s\\S]{0,80}${fromHeading}`));
  const b = html.search(new RegExp(`<h2[^>]*>[\\s\\S]{0,80}${toHeading}`));
  const ps = paragraphs(html.slice(a, b));
  // body paragraphs use the two commonest classes; "—Author" closes a prayer;
  // anything else is a topic heading or a rubric (rubric ⇒ skip that prayer)
  const freq = {};
  for (const p of ps) if (!/^—/.test(p.t)) freq[p.cls] = (freq[p.cls] || 0) + 1;
  const body = new Set(Object.entries(freq).sort((x, y) => y[1] - x[1]).slice(0, 2).map((e) => e[0]));
  const out = [];
  let topic = '';
  let cur = [];
  let rubric = false;
  for (const p of ps) {
    if (/^—/.test(p.t)) {
      if (cur.length && !rubric && !SKIP_TOPICS.has(topic)) {
        out.push({ paras: cur, author: p.t.slice(1), source: 'Bahá’í Prayers', topic });
      }
      cur = [];
      rubric = false;
    } else if (body.has(p.cls)) {
      // a wholly parenthesised line is an editorial note, not the prayer
      if (!/^\(.*\)$/.test(p.t)) cur.push(p.t);
    } else if (!cur.length && p.t.split(' ').length <= 6 && !/[.!?”)]$/.test(p.t)) {
      topic = p.t; // a heading between prayers
      rubric = false;
    } else {
      rubric = true; // instruction or note attached to this prayer
    }
  }
  return out;
}

/** Collections laid out as prayer … "—Author" … "* * *". */
async function attributedPrayers(src, source) {
  const out = [];
  let cur = [];
  for (const p of paragraphs(await load(src))) {
    if (/^—/.test(p.t)) {
      if (cur.length) out.push({ paras: cur, author: p.t.slice(1), source });
      cur = [];
    } else if (/^[*\s]+$/.test(p.t)) cur = [];
    else cur.push(p.t);
  }
  return out;
}

/** Selections from the Writings of the Báb: prayers + headed excerpts. */
async function babSelections() {
  const html = await load('bab');
  const source = 'Selections from the Writings of the Báb';
  const cut = (from, to) => html.slice(html.search(from), html.search(to));
  // every prayer / excerpt begins at a "first paragraph"-class <p>
  const units = (region) => {
    const ps = paragraphs(region);
    const freq = {};
    for (const p of ps) if (p.cls) freq[p.cls] = (freq[p.cls] || 0) + 1;
    const first = Object.entries(freq).sort((x, y) => y[1] - x[1])[0][0];
    const out = [];
    let lead = [];
    for (const p of ps) {
      if (p.cls === first) {
        out.push({ paras: [...lead, p.t], author: 'The Báb', source });
        lead = [];
      } else if (p.cls === '') out.at(-1)?.paras.push(p.t);
      else lead = /^\d+$/.test(p.t) ? [] : [p.t]; // an invocation line above the text (not a section number)
    }
    return out;
  };
  const prayers = units(cut(/<h2[^>]*>[\s\S]{0,80}Prayers and Meditations/, /<h2[^>]*>[\s\S]{0,80}Key to Passages/));
  const quotes = units(cut(/<h2[^>]*>[\s\S]{0,80}Excerpts from the Persian Bay/, /<h2[^>]*>[\s\S]{0,80}Prayers and Meditations/));
  return { prayers, quotes };
}

/** Deterministic PRNG so every build yields the same year. */
function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
function shuffle(list, seed) {
  const rnd = mulberry32(seed);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
const key = (e) => e.paras.join(' ').replace(/[^a-z]/gi, '').toLowerCase().slice(0, 70);
function dedupe(list) {
  const seen = new Set();
  return list.filter((e) => !seen.has(key(e)) && seen.add(key(e)));
}
const strip = ({ paras, author, source }) => ({ paras, author, source });

const DAYS = 19 * 19 + 5;

const hw = await hiddenWords();
const bp = await bookPrayers('General Prayers', 'Occasional Prayers');
const occ = await bookPrayers('Occasional Prayers', 'Special Tablets');
const pm = numberedSections(await load('meditations'))
  .filter((s) => s.plain)
  .map((s) => ({ paras: s.paras, author: 'Bahá’u’lláh', source: `Prayers and Meditations, ${s.no}` }));
const gl = numberedSections(await load('gleanings'))
  .filter((s) => s.plain)
  .map((s) => ({ paras: s.paras, author: 'Bahá’u’lláh', source: `Gleanings from the Writings of Bahá’u’lláh, ${s.no}` }));

const ab = numberedSections(await load('abdulBaha'))
  .filter((s) => s.plain)
  .map((s) => ({ paras: s.paras, author: '‘Abdu’l‑Bahá', source: `Selections from the Writings of ‘Abdu’l‑Bahá, no. ${s.no}` }));
const bab = await babSelections();
const moreB = await attributedPrayers('morePrayersBaha', 'Additional Prayers Revealed by Bahá’u’lláh');
const moreA = await attributedPrayers('morePrayersAbdulBaha', 'Additional Prayers Revealed by ‘Abdu’l‑Bahá');
/** Texts addressed to God belong with the prayers, not the quotes. */
const isPrayer = (q) => /^(O (my |Thou |our )?(God|Lord)|O Thou|Glor(y|ified)|Praise|Lauded|Magnified|He is God)/.test(q.paras.join(' '));

/** Replies to a correspondent's letter read poorly out of context. */
const isReply = (q) => /\b(thy|your) letters?\b|Thou hast (asked|written)|^As to /i.test(q.paras.join(' '));
const fitsPrayer = (p) => words(p.paras) <= MAX_PRAYER_WORDS;
const fits = (q) => words(q.paras) >= MIN_QUOTE_WORDS && words(q.paras) <= MAX_QUOTE_WORDS;

// prayers: the prayer books first, then whole prayer-sections of other works
const prayerPool = dedupe([
  ...occ, ...bp, ...moreB, ...moreA, ...bab.prayers, ...pm,
  ...[...gl, ...ab].filter(isPrayer),
]).filter(fitsPrayer);
const prayerKeys = new Set(prayerPool.map(key));

// quotes: whole short texts first; then, only as far as needed, the opening
// paragraph of longer Gleanings sections (still cited to its section)
const whole = dedupe([...hw, ...gl, ...ab, ...bab.quotes]).filter(
  (q) => fits(q) && !isPrayer(q) && !isReply(q) && !prayerKeys.has(key(q)),
);
const openings = gl
  .filter((q) => !fits(q) && !isPrayer(q) && !isReply({ paras: [q.paras[0]] }))
  .map((q) => ({ ...q, paras: [q.paras[0]], excerpt: true }))
  .filter((q) => fits(q) && /[.!”’]$/.test(q.paras[0]));
const quotePool = [...whole, ...shuffle(openings, 7).slice(0, Math.max(0, DAYS - whole.length))];

if (REPORT) {
  console.log({ hiddenWords: hw.length, bahaiPrayers: bp.length, meditations: pm.length, gleanings: gl.length, abdulBaha: ab.length, babPrayers: bab.prayers.length, babQuotes: bab.quotes.length, moreB: moreB.length, moreA: moreA.length });
  const by = (pool) => pool.reduce((o, e) => ((o[e.source.split(',')[0]] = (o[e.source.split(',')[0]] || 0) + 1), o), {});
  console.log('prayers', by(prayerPool), 'quotes', by(quotePool));
  console.log('occasional', occ.map((o) => `${o.topic}:${words(o.paras)}`).join(' | '));
  console.log({ whole: whole.length, openings: openings.length, prayerPool: prayerPool.length, quotePool: quotePool.length, need: DAYS });
}
if (prayerPool.length < DAYS || quotePool.length < DAYS) {
  console.error(`Not enough texts: ${prayerPool.length} prayers, ${quotePool.length} quotes, need ${DAYS}.`);
  process.exit(1);
}

// ── assign one unique pair to every day of the Bahá'í year ──────────────
// Slots 0…360 = month 1 day 1 … month 19 day 19; slots 361…365 = Ayyám-i-Há.
const slot = (month, day) => (month - 1) * 19 + (day - 1);
const HA = 361;
const pinned = new Map(); // slot → prayer (prayers revealed for an occasion)
const take = (topic) => prayerPool.filter((p) => p.topic === topic);
take('Naw-Rúz').forEach((p) => pinned.set(slot(1, 1), p));
take('Intercalary Days').forEach((p, i) => pinned.set(HA + i, p));
take('The Fast').forEach((p, i) => pinned.set(slot(19, 1 + i * 4), p)); // spread through the Fast

const pinnedSet = new Set(pinned.values());
const quotes = shuffle(quotePool, 95).slice(0, DAYS);

// Every day offers a SHORT, a MEDIUM and a LONG prayer (the page opens on
// the medium one). There are not 3 × 366 prayers, so each length cycles
// through its own shuffled list: a prayer returns only after every other
// prayer of its length has had its day.
const LENGTHS = ['short', 'medium', 'long'];
const lengthOf = (p) => (words(p.paras) <= SHORT_MAX ? 'short' : words(p.paras) <= MEDIUM_MAX ? 'medium' : 'long');
const cycles = Object.fromEntries(
  LENGTHS.map((len, n) => [len, shuffle(prayerPool.filter((p) => !pinnedSet.has(p) && lengthOf(p) === len), 19 + n)]),
);
const used = { short: 0, medium: 0, long: 0 };

const year = [];
for (let i = 0; i < DAYS; i++) {
  const q = quotes[i];
  const pin = pinned.get(i); // a prayer revealed for this very day
  const prayers = {};
  for (const len of LENGTHS) {
    prayers[len] = strip(pin && lengthOf(pin) === len ? pin : cycles[len][used[len]++ % cycles[len].length]);
  }
  year.push({
    quote: { ...strip(q), ...(q.excerpt ? { excerpt: true } : {}) },
    prayers,
    // on its occasion the pinned prayer is the one shown first
    ...(pin && lengthOf(pin) !== 'medium' ? { first: lengthOf(pin) } : {}),
  });
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });
for (let m = 1; m <= 19; m++) {
  const days = year.slice(slot(m, 1), slot(m, 1) + 19);
  fs.writeFileSync(path.join(OUT, `month-${String(m).padStart(2, '0')}.json`), JSON.stringify({ days }));
}
fs.writeFileSync(path.join(OUT, 'ayyam-i-ha.json'), JSON.stringify({ days: year.slice(HA) }));

const uq = new Set(year.map((d) => key(d.quote))).size;
console.log(`daily: ${year.length} days written to public/data/daily (${uq} unique quotes)`);
console.log('prayers per length:', Object.fromEntries(LENGTHS.map((len) => [len, cycles[len].length])), `+ ${pinned.size} pinned to occasions`);
if (REPORT) {
  const wq = year.map((d) => words(d.quote.paras));
  const avg = (a) => Math.round(a.reduce((x, y) => x + y, 0) / a.length);
  console.log({ quoteWords: { avg: avg(wq), max: Math.max(...wq) } });
  console.log(Object.fromEntries(LENGTHS.map((len) => [len, avg(year.map((d) => words(d.prayers[len].paras)))])));
  console.log({ excerpts: year.filter((d) => d.quote.excerpt).length, pinned: pinned.size });
}
