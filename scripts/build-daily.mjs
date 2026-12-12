#!/usr/bin/env node
/**
 * build-daily.mjs — generates the Daily texts (npm run daily).
 *
 * Every text is taken VERBATIM from an official Bahá'í source — the
 * Bahá'í World Centre's Reference Library and its language editions, a
 * National Spiritual Assembly or its publishing trust — nothing is typed,
 * paraphrased or translated by hand. Each language's sources and credit
 * line are listed in src/data/daily-languages.ts; how each is read is in
 * scripts/daily/<lang>.mjs.
 *
 * Output, per reading language (public/data/daily/<lang>/):
 *   month-01.json … month-19.json (19 days each) and ayyam-i-ha.json (5):
 *   one quote a day, unique within the year, and a short, a medium and a
 *   long prayer. English keeps the year it has always had; every other
 *   language shows the same passage on the same day wherever it has it
 *   (scripts/daily/follow.mjs) and fills its other days from its own texts.
 * Also src/data/daily-alignment.json — which passages' paragraphs do not
 * match English one to one (`differ`, per language), and which English
 * texts are the same passage as, or whole paragraphs of, a passage in a
 * numbered work (`same`, `parts`) — for songs across languages; and
 * scripts/daily/index/<lang>.json (every passage of the language and its
 * paragraph count — for scripts/validate-daily.mjs).
 *
 * Sources are cached in .cache/daily-src/ (git-ignored); delete the cache
 * to download again. PDFs need pdfminer.six (see scripts/daily/lib.mjs).
 *
 *   node scripts/build-daily.mjs                 build every language
 *   node scripts/build-daily.mjs es fa           English + only these
 *   node scripts/build-daily.mjs --report        print selection stats
 */
import fs from 'node:fs';
import path from 'node:path';
import { DAILY_LANGUAGES } from '../src/data/daily-languages.ts';
import { buildEnglish, HA, LENGTHS, slot } from './daily/en.mjs';
import { followEnglish, refId } from './daily/follow.mjs';
import { ROOT } from './daily/lib.mjs';

const OUT = path.join(ROOT, 'public/data/daily');
const INDEX = path.join(ROOT, 'scripts/daily/index');
const ALIGN = path.join(ROOT, 'src/data/daily-alignment.json');
const REPORT = process.argv.includes('--report');
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));

/** A text as stored for the page: words, citation, place in its source. */
function stored(t, lang, credit) {
  return {
    paras: t.paras,
    author: t.author,
    source: t.source,
    ...(t.excerpt ? { excerpt: true } : {}),
    ref: { w: t.ref.w, s: t.ref.s, ...(t.ref.p ? { p: t.ref.p } : {}) },
    ...(t.lang && t.lang !== lang ? { lang: t.lang } : {}),
    ...(t.credit && t.credit !== credit ? { cr: t.credit } : {}),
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

const english = await buildEnglish({ report: REPORT });
const languages = DAILY_LANGUAGES.filter((l) => l.code !== 'en' && (!only.length || only.includes(l.code)));
// kept for the languages this run does not build
const previous = fs.existsSync(ALIGN) ? JSON.parse(fs.readFileSync(ALIGN, 'utf8')) : {};
const alignment = { differ: previous.differ ?? {} };

const enBytes = writeYear('en', DAILY_LANGUAGES[0].credit, english.year);
writeIndex('en', english.corpus);
console.log(`en: 366 days, ${(enBytes / 1024).toFixed(0)} KB · prayers per length`, english.stats.prayersPerLength, `+ ${english.stats.pinned} pinned`);

for (const language of languages) {
  const reader = await import(`./daily/${language.code}.mjs`);
  const { texts, notes = [] } = await reader.load({ english });
  const { year, stats, aligned } = followEnglish(english, texts, { seed: language.seed ?? 1 });
  if (stats.missing.length) {
    console.error(`${language.code}: ${stats.missing.length} gaps`, stats.missing.slice(0, 8));
    process.exitCode = 1;
    continue;
  }
  const bytes = writeYear(language.code, language.credit, year);
  writeIndex(language.code, texts);
  // passages shared with English whose paragraphs do not match one to one
  const en = new Set(english.corpus.map((t) => refId(t.ref)));
  alignment.differ[language.code] = [...new Set(texts.filter((t) => en.has(refId(t.ref)) && !aligned(t)).map((t) => refId(t.ref)))].sort();
  console.log(
    `${language.code}: ${stats.quotes} quotes, ${stats.prayers} prayers, ${(bytes / 1024).toFixed(0)} KB · shares ${stats.sharedQuoteDays} quote days, ${stats.sharedPrayerSlots}/1098 prayer slots, ${stats.sharedWholeDays} whole days with English · length ×${stats.scale}`,
  );
  for (const note of notes) console.log(`  ${note}`);
}

// passages English prints twice: songs and saved texts are known by one name
alignment.same = english.same;
alignment.parts = english.parts;
fs.writeFileSync(ALIGN, `${JSON.stringify(alignment, null, 1)}\n`);
if (REPORT) for (const [copy, name, n] of english.near) console.log(`  same passage, ${n} letter(s) apart: ${copy} = ${name}`);
