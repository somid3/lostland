#!/usr/bin/env node
/**
 * Daily — data check (npm run validate:daily).
 *
 * A build-time / CI check, not run by the page: fails (exit 1) when the
 * Daily texts, their languages or the song links are broken. It checks
 *  - every reading language in src/data/daily-languages.json (the list a
 *    full build writes; it must match the readers, scripts/daily/<code>.mjs):
 *    a full year in public/data/daily/<lang>/ (19 months of 19 days and
 *    Ayyám-i-Há's 5), its credits, and its writing direction;
 *  - every day: a quote and a short, a medium and a long prayer, three
 *    different prayers, a valid "first" length;
 *  - every text: paragraphs, author, source and a place in its source
 *    (ref) that exists in the language's index (scripts/daily/index), with
 *    the paragraph count the index records; no markup, footnote marks or
 *    broken characters left over from the sources;
 *  - one quote a day, never twice in a year;
 *  - the file sizes (compressed, as served), so a page view stays small;
 *  - src/data/daily-alignment.json: every passage it names exists;
 *  - src/data/daily-songs.ts: every song names a language, a passage that
 *    exists in that language and paragraphs inside it, and links only to
 *    the music services Daily lists.
 *
 *   node scripts/validate-daily.mjs            everything
 *   node scripts/validate-daily.mjs de fr      only these languages' years
 *                                              (as a reader is written)
 */
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { fileURLToPath } from 'node:url';
import { dirOf } from '../src/data/text-direction.ts';
import { DAILY_SONGS, PLAYERS } from '../src/data/daily-songs.ts';
import { LIST, listEntry, readers } from './daily/languages.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const DATA = path.join(ROOT, 'public/data/daily');
const INDEX = path.join(ROOT, 'scripts/daily/index');
const ALIGN = path.join(ROOT, 'src/data/daily-alignment.json');
const LENGTHS = ['short', 'medium', 'long'];
const FILES = [...Array.from({ length: 19 }, (_, i) => `month-${String(i + 1).padStart(2, '0')}.json`), 'ayyam-i-ha.json'];
/** A month's file is all one page view downloads: keep it small (as sent, compressed). */
const MAX_FILE_KB = 40;
const HOSTS = {
  youtube: /^https:\/\/(www\.|m\.)?(youtube\.com|youtu\.be)\//,
  spotify: /^https:\/\/open\.spotify\.com\//,
  soundcloud: /^https:\/\/(www\.)?soundcloud\.com\//,
};

const errors = [];
const warnings = [];
const fail = (where, msg) => errors.push(`${where}: ${msg}`);

/** Leftovers from a source's markup or layout that must never reach a page. */
const LEFTOVERS = [
  [/<\/?[a-z][^>]*>/i, 'HTML tag'],
  [/&(amp|lt|gt|quot|nbsp|#\d+);/, 'HTML entity'],
  [/\[\^[^\]]*\]/, 'footnote reference'],
  [/\*\*|¶/, 'Markdown mark'],
  [/\p{L}[*†‡§]/u, 'footnote mark'],
  [/�/, 'broken character'],
  [/[\u0000-\u0008\u000B-\u001F]/, 'control character'],
  [/document has been downloaded|^Last modified:|terms of use found at/i, 'page footer'],
  [/ {2,}/, 'double space'],
  [/^\s|\s$/, 'space at an end'],
];

function readJson(file, where) {
  try {
    return JSON.parse(fs.readFileSync(file, 'utf8'));
  } catch (e) {
    fail(where, `cannot read (${e.message})`);
    return null;
  }
}

/* ---- languages ---- */
const only = process.argv.slice(2).filter((a) => !a.startsWith('--'));
const full = !only.length;
const found = (await readers({ only })).filter((l) => full || only.includes(l.code));
let DAILY_LANGUAGES = found;
if (full) {
  // the page's list, as the last full build wrote it, must still match the readers
  const listed = readJson(LIST, 'src/data/daily-languages.json') ?? [];
  if (JSON.stringify(listed) !== JSON.stringify(found.map(listEntry))) fail('src/data/daily-languages.json', 'does not match the readers in scripts/daily — run a full build (npm run daily)');
  DAILY_LANGUAGES = listed;
}
const codes = new Set();
for (const language of DAILY_LANGUAGES) {
  const where = `language ${language.code}`;
  if (codes.has(language.code)) fail(where, 'listed twice');
  codes.add(language.code);
  if (!/^[a-z]{2,3}(-[A-Za-z0-9]+)*$/.test(language.code)) fail(where, 'code is not a BCP 47 tag');
  if (!language.name) fail(where, 'no name');
  if (language.dir !== dirOf(language.code)) fail(where, `dir ${language.dir}, but the language is written ${dirOf(language.code)}`);
  if (!language.credits[language.credit]) fail(where, `default credit "${language.credit}" is not among its credits`);
  for (const [id, c] of Object.entries(language.credits)) {
    if (!/^https:\/\//.test(c.url)) fail(`${where} credit ${id}`, 'url is not https');
    for (const k of ['name', 'publisher', 'label', 'notice']) if (!c[k]) fail(`${where} credit ${id}`, `no ${k}`);
  }
}
if (full && DAILY_LANGUAGES[0]?.code !== 'en') fail('languages', 'English must come first (the fallback)');
if (full) {
  for (const entry of fs.readdirSync(DATA)) {
    if (entry.endsWith('.json')) fail(`public/data/daily/${entry}`, 'a file outside the language folders');
    else if (!codes.has(entry)) fail(`public/data/daily/${entry}/`, 'a folder for a language the list does not name');
  }
}

/* ---- each language's year ---- */
const indexes = {};
for (const language of DAILY_LANGUAGES) {
  const lang = language.code;
  const index = readJson(path.join(INDEX, `${lang}.json`), `scripts/daily/index/${lang}.json`);
  if (!index) continue;
  indexes[lang] = index;
  // where each passage came from (scripts/daily/sources/<lang>.json)
  const sources = readJson(path.join(ROOT, 'scripts/daily/sources', `${lang}.json`), `scripts/daily/sources/${lang}.json`);
  const sourceOf = (id) => sources?.passages?.[id];
  const srcCount = { real: new Set(), unknown: new Set() };
  const quotes = new Map();
  let totalKb = 0;
  for (const name of FILES) {
    const file = path.join(DATA, lang, name);
    const where = `${lang}/${name}`;
    if (!fs.existsSync(file)) {
      fail(where, 'missing');
      continue;
    }
    const kb = zlib.gzipSync(fs.readFileSync(file)).length / 1024;
    totalKb += kb;
    if (kb > MAX_FILE_KB) fail(where, `${kb.toFixed(0)} KB compressed — over ${MAX_FILE_KB} KB for one page view`);
    const data = readJson(file, where);
    if (!data) continue;
    if (data.lang !== lang) fail(where, `lang is "${data.lang}"`);
    const want = name === 'ayyam-i-ha.json' ? 5 : 19;
    if (!Array.isArray(data.days) || data.days.length !== want) {
      fail(where, `${data.days?.length} days, not ${want}`);
      continue;
    }
    data.days.forEach((day, d) => {
      const at = `${where} day ${d + 1}`;
      const check = (t, what) => {
        const w = `${at} ${what}`;
        if (!t || typeof t !== 'object') return fail(w, 'missing');
        if (!Array.isArray(t.paras) || !t.paras.length || t.paras.some((p) => typeof p !== 'string' || !p)) fail(w, 'no paragraphs');
        // a paragraph read twice (a refrain is shorter than this)
        else if (t.paras.some((p, i) => i > 0 && p.length > 30 && p === t.paras[i - 1])) fail(w, 'a paragraph printed twice in a row');
        if (!t.author) fail(w, 'no author');
        if (!t.source) fail(w, 'no source');
        for (const [field, value] of [['author', t.author], ['source', t.source], ...(t.paras ?? []).map((p, i) => [`paragraph ${i + 1}`, p])]) {
          for (const [re, what2] of LEFTOVERS) if (typeof value === 'string' && re.test(value)) fail(w, `${what2} in ${field}: "${value.slice(0, 60)}"`);
        }
        if (t.lang !== undefined && (t.lang === lang || !/^[a-z]{2,3}$/.test(t.lang))) fail(w, `lang "${t.lang}" (set only when it is not the year's)`);
        if (t.cr !== undefined && !language.credits[t.cr]) fail(w, `credit "${t.cr}" is not among ${lang}'s credits`);
        if (!t.ref || typeof t.ref.w !== 'string' || typeof t.ref.s !== 'string') return fail(w, 'no place in its source (ref)');
        const id = `${t.ref.w}/${t.ref.s}`;
        const count = index[id];
        if (count === undefined) return fail(w, `${id} is not in ${lang}'s index`);
        const src = sourceOf(id);
        if (sources && (!src || !src.url)) fail(w, `${id} has no source URL (scripts/daily/sources/${lang}.json)`);
        else if (src?.url === 'unknown') srcCount.unknown.add(id);
        else if (src) {
          if (!/^https?:\/\//.test(src.url)) fail(w, `${id}: source "${src.url}" is not a URL`);
          else if (!sources.files?.[src.url]?.fetched) fail(w, `${id}: no download date for ${src.url}`);
          srcCount.real.add(id);
        }
        if (t.ref.p) {
          if (!Array.isArray(t.ref.p) || t.ref.p.some((i) => !Number.isInteger(i) || i < 0 || i >= count)) fail(w, `paragraphs ${JSON.stringify(t.ref.p)} outside ${id} (${count})`);
          else if (t.ref.p.length !== t.paras.length) fail(w, `${t.paras.length} paragraphs shown for ${t.ref.p.length} named`);
          if (!t.excerpt) fail(w, 'part of a passage, but not marked as an excerpt');
        } else if (t.paras.length !== count) fail(w, `${t.paras.length} paragraphs, but ${id} has ${count}`);
      };
      check(day.quote, 'quote');
      if (day.quote?.ref) {
        const key = `${day.quote.ref.w}/${day.quote.ref.s}#${day.quote.ref.p ?? ''}`;
        if (quotes.has(key)) fail(at, `quote ${key} is also on ${quotes.get(key)}`);
        quotes.set(key, at);
      }
      for (const len of LENGTHS) check(day.prayers?.[len], `${len} prayer`);
      const ids = LENGTHS.map((len) => day.prayers?.[len]?.ref).filter(Boolean).map((r) => `${r.w}/${r.s}#${r.p ?? ''}`);
      if (new Set(ids).size !== ids.length) fail(at, 'the same prayer twice');
      if (day.first !== undefined && !LENGTHS.includes(day.first)) fail(at, `first is "${day.first}"`);
    });
  }
  if (quotes.size && quotes.size !== 366) fail(lang, `${quotes.size} different quotes in the year, not 366`);
  if (totalKb) {
    const unknown = srcCount.unknown.size ? `, ${srcCount.unknown.size} unknown` : '';
    console.log(`${lang}: ${quotes.size} quotes · ${totalKb.toFixed(0)} KB a year, compressed · sources: ${srcCount.real.size} passages with a URL${unknown}`);
  }
}

/* ---- passages English prints twice, and paragraphs that differ ---- */
const alignment = full ? readJson(ALIGN, 'src/data/daily-alignment.json') : null;
const en = indexes.en ?? {};
if (alignment) {
  for (const [copy, name] of Object.entries(alignment.same ?? {})) {
    if (en[copy] === undefined) fail('alignment same', `${copy} is not an English passage`);
    if (en[name] === undefined) fail('alignment same', `${name} is not an English passage`);
  }
  for (const [copy, part] of Object.entries(alignment.parts ?? {})) {
    if (en[copy] === undefined) fail('alignment parts', `${copy} is not an English passage`);
    const n = en[part.id];
    if (n === undefined) fail('alignment parts', `${part.id} is not an English passage`);
    else if (!part.p?.length || part.p.some((i) => i < 0 || i >= n) || part.p.length !== en[copy]) fail('alignment parts', `${copy}: paragraphs ${JSON.stringify(part.p)} do not fit ${part.id}`);
  }
  for (const [lang, parts] of Object.entries(alignment.partsIn ?? {})) {
    const index = indexes[lang];
    if (!codes.has(lang) || lang === 'en' || !index) {
      fail('alignment partsIn', `"${lang}" is not another reading language`);
      continue;
    }
    for (const [copy, part] of Object.entries(parts)) {
      const n = index[part.id];
      if (index[copy] === undefined) fail(`alignment partsIn ${lang}`, `${copy} is not in ${lang}'s index`);
      else if (n === undefined) fail(`alignment partsIn ${lang}`, `${part.id} is not in ${lang}'s index`);
      else if (!part.p?.length || part.p.some((i, j) => i < 0 || i >= n || (j && i !== part.p[j - 1] + 1)) || part.p.length !== index[copy]) fail(`alignment partsIn ${lang}`, `${copy}: paragraphs ${JSON.stringify(part.p)} do not fit ${part.id}`);
    }
  }
  for (const [lang, ids] of Object.entries(alignment.differ ?? {})) {
    if (!codes.has(lang)) fail('alignment differ', `"${lang}" is not a reading language`);
    for (const id of ids) {
      if (en[id] === undefined) fail(`alignment differ ${lang}`, `${id} is not an English passage`);
      if (indexes[lang] && indexes[lang][id] === undefined) fail(`alignment differ ${lang}`, `${id} is not in ${lang}'s index`);
    }
  }
}

/* ---- songs ---- */
const seen = new Set();
(full ? DAILY_SONGS : []).forEach((song, n) => {
  const where = `song ${n + 1} (${song.artist} — ${song.title})`;
  if (!song.artist || !song.title) fail(where, 'no artist or title');
  const index = indexes[song.lang];
  if (!index) return fail(where, `"${song.lang}" is not a reading language with an index`);
  const id = `${song.work}/${song.section}`;
  const count = index[id];
  if (count === undefined) return fail(where, `${id} is not a ${song.lang} passage`);
  if (song.paras !== undefined) {
    if (!Array.isArray(song.paras) || !song.paras.length) fail(where, 'paras is empty');
    else if (song.paras.some((i, k) => !Number.isInteger(i) || i < 0 || i >= count || (k && i <= song.paras[k - 1])))
      fail(where, `paragraphs ${JSON.stringify(song.paras)} are not in order inside ${id} (${count})`);
    else if (song.paras.length === count) warnings.push(`${where}: names every paragraph of ${id} — leave paras out for a whole text`);
  }
  const links = PLAYERS.filter((p) => song[p]);
  if (!links.length) fail(where, 'no link');
  for (const p of links) if (!HOSTS[p].test(song[p])) fail(where, `${p} link is not a ${p} address: ${song[p]}`);
  const key = `${song.lang}|${id}|${song.artist}|${song.title}`;
  if (seen.has(key)) fail(where, 'listed twice');
  seen.add(key);
});
if (full) console.log(`songs: ${DAILY_SONGS.length} recordings of ${new Set(DAILY_SONGS.map((s) => `${s.lang}|${s.work}/${s.section}`)).size} texts`);

for (const w of warnings) console.warn(`⚠ ${w}`);
if (errors.length) {
  for (const e of errors.slice(0, 60)) console.error(`✖ ${e}`);
  if (errors.length > 60) console.error(`… and ${errors.length - 60} more`);
  console.error(`${errors.length} error(s).`);
  process.exit(1);
}
console.log(full ? '✓ Daily data is whole.' : `✓ ${only.join(', ')}: whole.`);
