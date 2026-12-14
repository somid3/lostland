#!/usr/bin/env node
/**
 * build-daily.mjs — generates the Daily texts (npm run daily).
 *
 * Every text is taken VERBATIM from an official Bahá'í source — the
 * Bahá'í World Centre's Reference Library and its language editions, a
 * National Spiritual Assembly or its publishing trust — nothing is typed,
 * paraphrased or translated by hand. Each language is one reader,
 * scripts/daily/<code>.mjs: its sources, how they are read, its menu name
 * and credit lines (scripts/daily/README.md).
 *
 * Output, per reading language (public/data/daily/<lang>/):
 *   month-01.json … month-19.json (19 days each) and ayyam-i-ha.json (5):
 *   one quote a day, unique within the year, and a short, a medium and a
 *   long prayer. English keeps the year it has always had; every other
 *   language shows the same passage on the same day wherever it has it
 *   (scripts/daily/follow.mjs) and fills its other days from its own texts.
 * Also src/data/daily-languages.json — the languages, in menu order, with
 * their credits (the page's list); src/data/daily-alignment.json — which
 * passages' paragraphs do not match English one to one (`differ`, per
 * language), which English texts are the same passage as, or whole
 * paragraphs of, a passage in a numbered work (`same`, `parts`), and which
 * of another language's prayers are whole paragraphs of one (`partsIn`,
 * per language) — for songs across languages; and
 * scripts/daily/index/<lang>.json (every passage of the language and its
 * paragraph count — for scripts/validate-daily.mjs).
 *
 * Sources are cached in .cache/daily-src/ (git-ignored); delete the cache
 * to download again. PDFs need pdfminer.six (see scripts/daily/lib.mjs).
 *
 *   node scripts/build-daily.mjs                 build every language
 *   node scripts/build-daily.mjs es fa           only these languages' years and
 *                                                indexes (nothing shared is written:
 *                                                run a full build before committing)
 *   node scripts/build-daily.mjs --report        print selection stats
 */
import fs from 'node:fs';
import path from 'node:path';
import { buildEnglish, HA, LENGTHS, slot } from './daily/en.mjs';
import { followEnglish, refId } from './daily/follow.mjs';
import { LIST, listEntry, readers } from './daily/languages.mjs';
import { excludedSource, ROOT } from './daily/lib.mjs';
import { partsOfNumbered } from './daily/shared.mjs';

const OUT = path.join(ROOT, 'public/data/daily');
const INDEX = path.join(ROOT, 'scripts/daily/index');
const SOURCES = path.join(ROOT, 'scripts/daily/sources');
const ALIGN = path.join(ROOT, 'src/data/daily-alignment.json');
const REPORT = process.argv.includes('--report');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));

/**
 * The address a reader can open to see a text where it was taken from: a web
 * page or a PDF. Word files, EPUBs, zips, Markdown, Drive downloads and API
 * answers are files for the build, not pages for people: their texts link
 * their library's site instead (the credit's address).
 */
function pageOf(src) {
  const url = src?.url;
  if (!url || !/^https?:\/\//.test(url)) return null;
  const { hostname, pathname, search } = new URL(url);
  if (hostname === 'drive.google.com' || pathname.includes('/api/') || /[?&](json|export)=|[?&]format=(epub|mobi)\b/.test(search)) return null;
  const ext = pathname.match(/\.([a-z0-9]+)$/i)?.[1]?.toLowerCase();
  return !ext || ['html', 'htm', 'xhtml', 'php', 'pdf'].includes(ext) ? url : null;
}

/** A text as stored for the page: words, citation, place in its source. */
function stored(t, lang, credit) {
  const page = pageOf(t.src);
  return {
    paras: t.paras,
    author: t.author,
    source: t.source,
    ...(t.excerpt ? { excerpt: true } : {}),
    ref: { w: t.ref.w, s: t.ref.s, ...(t.ref.p ? { p: t.ref.p } : {}) },
    ...(t.lang && t.lang !== lang ? { lang: t.lang } : {}),
    ...(t.credit && t.credit !== credit ? { cr: t.credit } : {}),
    ...(page ? { u: page } : {}),
  };
}

function writeYear(lang, credit, year) {
  const dir = path.join(OUT, lang);
  fs.rmSync(dir, { recursive: true, force: true });
  fs.mkdirSync(dir, { recursive: true });
  const day = (d) => ({
    quote: stored(d.quote, lang, credit),
    prayers: Object.fromEntries(LENGTHS.map((len) => [len, stored(d.prayers[len], lang, credit)])),
    ...(d.first ? { first: d.first } : {}),
  });
  let bytes = 0;
  const write = (name, days) => {
    const json = JSON.stringify({ lang, days: days.map(day) });
    bytes += json.length;
    fs.writeFileSync(path.join(dir, name), json);
  };
  for (let m = 1; m <= 19; m++) write(`month-${String(m).padStart(2, '0')}.json`, year.slice(slot(m, 1), slot(m, 1) + 19));
  write('ayyam-i-ha.json', year.slice(HA));
  return bytes;
}

function writeIndex(lang, texts) {
  fs.mkdirSync(INDEX, { recursive: true });
  const sections = {};
  for (const t of texts) sections[refId(t.ref)] ??= t.paras.length;
  fs.writeFileSync(path.join(INDEX, `${lang}.json`), `${JSON.stringify(sections, null, 0).replace(/,"/g, ',\n"')}\n`);
}

/**
 * Where each passage came from (kept out of the page's files): every file's
 * URL and download date, and for each passage its file and, where the reader
 * knows it, a place inside it. A passage of the year without one fails the
 * check (validate-daily.mjs); scripts/daily-sources.mjs (npm run daily:sources) lists and strikes off sources.
 */
function writeSources(lang, texts, year) {
  fs.mkdirSync(SOURCES, { recursive: true });
  const shown = new Set(year.flatMap((d) => [d.quote, ...Object.values(d.prayers)]).map((t) => refId(t.ref)));
  const files = {};
  const passages = {};
  for (const t of texts) {
    const id = refId(t.ref);
    if (passages[id]) continue;
    const src = t.src ?? null;
    if (src && src.url !== 'unknown') files[src.url] ??= { fetched: src.fetched };
    passages[id] = src ? { url: src.url, ...(src.at ? { at: src.at } : {}), ...(shown.has(id) ? {} : { unused: true }) } : null;
  }
  const json = JSON.stringify({ lang, files, passages }, null, 1);
  fs.writeFileSync(path.join(SOURCES, `${lang}.json`), `${json}\n`);
}

const all = await readers({ only });
const full = !only.length;
const english = await buildEnglish({ report: REPORT });
const alignment = { differ: {}, partsIn: {} };

if (full || only.includes('en')) {
  const enBytes = writeYear('en', all[0].credit, english.year);
  writeIndex('en', english.corpus);
  writeSources('en', english.corpus, english.year);
  console.log(`en: 366 days, ${(enBytes / 1024).toFixed(0)} KB · prayers per length`, english.stats.prayersPerLength, `+ ${english.stats.pinned} pinned`);
}

for (const language of all.filter((l) => l.code !== 'en')) {
  const loaded = await language.load({ english });
  const notes = loaded.notes ?? [];
  // sources the owner has struck off are left out (scripts/daily/excluded-sources.json)
  const texts = loaded.texts.filter((t) => !excludedSource(t.src?.url));
  if (texts.length < loaded.texts.length) notes.push(`${loaded.texts.length - texts.length} passages from struck-off sources left out`);
  const { year, stats, aligned } = followEnglish(english, texts, { seed: language.seed ?? 1, spread: !!language.spreadPrayers });
  if (stats.missing.length) {
    console.error(`${language.code}: ${stats.missing.length} gaps`, stats.missing.slice(0, 8));
    process.exitCode = 1;
    continue;
  }
  const bytes = writeYear(language.code, language.credit, year);
  writeIndex(language.code, texts);
  writeSources(language.code, texts, year);
  // passages shared with English whose paragraphs do not match one to one
  const en = new Set(english.corpus.map((t) => refId(t.ref)));
  alignment.differ[language.code] = [...new Set(texts.filter((t) => en.has(refId(t.ref)) && !aligned(t)).map((t) => refId(t.ref)))].sort();
  // its prayers that are paragraphs of a numbered passage (for that passage's songs), as shown in its year
  const shown = new Set(year.flatMap((d) => [d.quote, ...Object.values(d.prayers)]).map((t) => refId(t.ref)));
  const parts = Object.entries(partsOfNumbered(texts)).filter(([copy]) => shown.has(copy));
  if (parts.length) alignment.partsIn[language.code] = Object.fromEntries(parts.sort(([a], [b]) => a.localeCompare(b)));
  console.log(
    `${language.code}: ${stats.quotes} quotes, ${stats.prayers} prayers, ${(bytes / 1024).toFixed(0)} KB · shares ${stats.sharedQuoteDays} quote days, ${stats.sharedPrayerSlots}/1098 prayer slots, ${stats.sharedWholeDays} whole days with English · length ×${stats.scale}`,
  );
  for (const note of notes) console.log(`  ${note}`);
}

if (full && !process.exitCode) {
  // passages English prints twice: songs and saved texts are known by one name
  alignment.same = english.same;
  alignment.parts = english.parts;
  fs.writeFileSync(ALIGN, `${JSON.stringify(alignment, null, 1)}\n`);
  fs.writeFileSync(LIST, `${JSON.stringify(all.map(listEntry), null, 1)}\n`);
  // a language whose reader is gone leaves no year behind
  for (const entry of fs.readdirSync(OUT)) if (!all.some((l) => l.code === entry)) fs.rmSync(path.join(OUT, entry), { recursive: true, force: true });
  for (const dir of [INDEX, SOURCES]) for (const entry of fs.readdirSync(dir)) if (!all.some((l) => `${l.code}.json` === entry)) fs.rmSync(path.join(dir, entry));
} else if (!full) console.log('(only some languages: the language list and alignment are left as they are — run a full build before committing)');
if (REPORT) for (const [copy, name, n] of english.near) console.log(`  same passage, ${n} letter(s) apart: ${copy} = ${name}`);
