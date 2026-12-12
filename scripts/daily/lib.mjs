/**
 * Shared helpers for the Daily build (scripts/build-daily.mjs): downloads
 * kept in .cache/daily-src (git-ignored), HTML and Word text, PDF lines,
 * and a few small utilities every language's source reader uses.
 *
 * Nothing here changes a text's words: helpers only remove markup,
 * collapse whitespace and split paragraphs as the source lays them out.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import zlib from 'node:zlib';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
export const CACHE = path.join(ROOT, '.cache/daily-src');
const UA = { 'user-agent': 'Mozilla/5.0 (content build)' };

/** The notice the Bahá'í International Community asks for (bahai.org/legal). */
export const BIC = 'Copyright © Bahá’í International Community';

/**
 * A source file, downloaded once into .cache/daily-src/<file> (delete the
 * cache to download again). Returns the raw bytes.
 */
export async function cached(file, url) {
  const dest = path.join(CACHE, file);
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(path.dirname(dest), { recursive: true });
    const res = await fetch(url, { headers: UA, redirect: 'follow' });
    if (!res.ok) throw new Error(`${url}: HTTP ${res.status}`);
    fs.writeFileSync(dest, Buffer.from(await res.arrayBuffer()));
  }
  return fs.readFileSync(dest);
}

/** The same, as UTF-8 text. */
export const cachedText = async (file, url) => (await cached(file, url)).toString('utf8');

const ENT = { '&nbsp;': ' ', '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': '’', '&apos;': '’' };
/** Tag-free text of an HTML fragment; footnote markers removed. */
export function htmlText(html) {
  return html
    .replace(/<sup[\s\S]*?<\/sup>/g, '')
    .replace(/<a\b[^>]*href[^>]*>[\s\S]*?<\/a>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot);/g, (m) => ENT[m])
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/\s+/g, ' ')
    .trim();
}

/** All <p> elements of a fragment: class, plain text and offset. */
export function paragraphs(html) {
  return [...html.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({
    cls: (m[1].match(/class="([^"]*)"/) || [, ''])[1],
    t: htmlText(m[2]),
    at: m.index,
  }));
}

export const words = (paras) => paras.join(' ').split(' ').length;

/** Roman numeral → number ("CLXVI" → 166). */
export function roman(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100, D: 500, M: 1000 };
  let n = 0;
  for (let i = 0; i < s.length; i++) {
    const a = v[s[i]];
    const b = v[s[i + 1]] ?? 0;
    n += a < b ? -a : a;
  }
  return n;
}

/** Persian, Arabic or Devanagari digits → ASCII digits. */
export function digits(s) {
  return s
    .replace(/[۰-۹]/g, (d) => String(d.charCodeAt(0) - 0x06f0))
    .replace(/[٠-٩]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[०-९]/g, (d) => String(d.charCodeAt(0) - 0x0966));
}

/* ---------------------------------------------------------------- Word */

/** The files inside a ZIP archive (a .docx), by name. */
export function unzip(buf) {
  const out = {};
  let eocd = buf.length - 22;
  while (eocd >= 0 && buf.readUInt32LE(eocd) !== 0x06054b50) eocd--;
  if (eocd < 0) throw new Error('not a zip file');
  const count = buf.readUInt16LE(eocd + 10);
  let p = buf.readUInt32LE(eocd + 16);
  for (let i = 0; i < count; i++) {
    const method = buf.readUInt16LE(p + 10);
    const size = buf.readUInt32LE(p + 20);
    const nameLen = buf.readUInt16LE(p + 28);
    const extraLen = buf.readUInt16LE(p + 30);
    const commentLen = buf.readUInt16LE(p + 32);
    const local = buf.readUInt32LE(p + 42);
    const name = buf.toString('utf8', p + 46, p + 46 + nameLen);
    const start = local + 30 + buf.readUInt16LE(local + 26) + buf.readUInt16LE(local + 28);
    const data = buf.subarray(start, start + size);
    out[name] = method === 8 ? zlib.inflateRawSync(data) : data;
    p += 46 + nameLen + extraLen + commentLen;
  }
  return out;
}

const XML_ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const xmlText = (s) => s.replace(/&(amp|lt|gt|quot|apos);/g, (m) => XML_ENT[m]);

/**
 * The paragraphs of a Word document, in order: style id, text (runs
 * joined; tabs and line breaks become spaces) and whether it is bold.
 */
export function docxParagraphs(buf) {
  const xml = unzip(buf)['word/document.xml'].toString('utf8');
  const out = [];
  for (const m of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    const p = m[0];
    const style = (p.match(/<w:pStyle w:val="([^"]+)"/) || [, ''])[1];
    let t = '';
    for (const r of p.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br[^>]*\/>|<w:noBreakHyphen\/>|<w:softHyphen\/>/g)) {
      if (r[1] !== undefined) t += xmlText(r[1]);
      else if (r[0].startsWith('<w:noBreakHyphen')) t += '‑';
      else if (r[0].startsWith('<w:softHyphen')) t += '';
      else t += ' ';
    }
    const bold = /<w:b\/>|<w:b w:val="(1|true)"\/>/.test(p);
    const center = /<w:jc w:val="center"\/>/.test(p);
    out.push({ style, t: t.replace(/\s+/g, ' ').trim(), bold, center });
  }
  return out;
}

/**
 * The paragraphs of an old Word document (.doc), read with macOS's
 * textutil (converted once and cached as HTML beside it): text, and
 * whether the paragraph is centred.
 */
export function docParagraphs(file) {
  const src = path.join(CACHE, file);
  const html = `${src}.html`;
  if (!fs.existsSync(html)) execFileSync('textutil', ['-convert', 'html', '-output', html, src]);
  const doc = fs.readFileSync(html, 'utf8');
  const centred = new Set([...doc.matchAll(/p\.(p\d+) \{[^}]*text-align: center/g)].map((m) => m[1]));
  return [...doc.matchAll(/<p[^>]*class="(p\d+)"[^>]*>([\s\S]*?)<\/p>/g)].map((m) => ({
    t: htmlText(m[2]),
    center: centred.has(m[1]),
  }));
}

/* ---------------------------------------------------------------- EPUB */

/** The documents of an EPUB in reading order (its spine): path and XHTML. */
export function epubDocuments(buf) {
  const files = unzip(buf);
  const opfPath = files['META-INF/container.xml'].toString('utf8').match(/full-path="([^"]+)"/)[1];
  const opf = files[opfPath].toString('utf8');
  const base = opfPath.includes('/') ? opfPath.slice(0, opfPath.lastIndexOf('/') + 1) : '';
  const items = {};
  for (const [tag] of opf.matchAll(/<item\b[^>]*>/g)) {
    const id = tag.match(/\bid="([^"]+)"/)?.[1];
    const href = tag.match(/\bhref="([^"]+)"/)?.[1];
    if (id && href) items[id] = path.posix.normalize(base + decodeURIComponent(href));
  }
  return [...opf.matchAll(/<itemref\b[^>]*\bidref="([^"]+)"/g)]
    .map((m) => items[m[1]])
    .filter(Boolean)
    .map((file) => ({ path: file, html: files[file]?.toString('utf8') ?? '' }));
}

/* ----------------------------------------------------------------- PDF */

/**
 * The text lines of a PDF, page by page, with their position and size —
 * read by scripts/daily/pdf-lines.py (pdfminer.six). The result is cached
 * beside the PDF as JSON. Python: $DAILY_PYTHON, else .cache/venv/bin/python
 * (python3 -m venv .cache/venv && .cache/venv/bin/pip install pdfminer.six).
 */
export function pdfLines(file) {
  const src = path.join(CACHE, file);
  const json = `${src}.lines.json`;
  if (!fs.existsSync(json)) {
    const py = process.env.DAILY_PYTHON || path.join(ROOT, '.cache/venv/bin/python');
    execFileSync(py, [path.join(ROOT, 'scripts/daily/pdf-lines.py'), src, json], { stdio: 'inherit' });
  }
  return JSON.parse(fs.readFileSync(json, 'utf8'));
}

/* ------------------------------------------------------------ language */

const PERSIAN_WORDS = /(^|\s)(است|را|که|این|آن|از|با|بر|تا|اگر|چون|هر|می|نمود|نماید|شود|شده|گردد|باشد|کرد|ای|بود|نیست|خود|هستی)(?=\s|$|[.،؛!؟])/g;
const ARABIC_WORDS = /(^|\s)(فی|علی|الّذی|الذی|الّتی|انّ|إنّ|قد|لا|ما|من|عن|الی|إلی|هو|انت|انّه|انّک|کان|یا|لم|لن|ثمّ|اذا|إذا|الّا|و|ذلک|هذا)(?=\s|$|[.،؛!؟])/g;
/**
 * Whether a text in Arabic script is in Persian or Arabic: Persian-only
 * letters (پ چ ژ گ) and common Persian words against common Arabic ones.
 */
export function arabicOrPersian(text) {
  const fa = (text.match(PERSIAN_WORDS) || []).length + 2 * (text.match(/[پچژگ]/g) || []).length;
  const ar = (text.match(ARABIC_WORDS) || []).length;
  return fa * 2.2 >= ar ? 'fa' : 'ar';
}

/* ------------------------------------------------------------ shuffles */

/** Deterministic PRNG so every build yields the same year. */
export function mulberry32(seed) {
  let a = seed;
  return () => {
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
export function shuffle(list, seed) {
  const rnd = mulberry32(seed);
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}
