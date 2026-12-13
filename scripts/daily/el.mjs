/**
 * Greek — bahai.gr, the site of the Bahá’í Community of Greece (its footer:
 * "© Bahá’í Community Greece"; it links to "Ο Επίσημος Ιστότοπος της
 * Παγκόσμιας Κοινότητας των Μπαχάι"). Its library offers the community's
 * Greek editions as PDF:
 *  - Τα Απόκρυφα Λόγια του Μπαχαολλά (The Hidden Words),
 *  - Ανθολογία από τις Γραφές του Μπαχάολλα (Gleanings, 166 sections),
 *  - Επιλογή από τις Γραφές του Μπαμπ (Selections from the Báb, 2012),
 *  - Μπαχάι Προσευχές (the prayer book),
 *  - Προσευχές από τον Αμπντολ-Μπαχά (the twenty-six prayers, 2021),
 *  - Μπαχάι προσευχές για ειδικές περιστάσεις (two of its prayers are used).
 * The site's "Όροι Χρήσης" page has no text, so no terms forbid reuse;
 * its robots.txt bars nothing but /wp-admin/. Each text is credited to its
 * book and the site.
 *
 * The books were typeset in Word: el-pdf-lines.py reads their lines and
 * repairs three things the PDF writer leaves in the text (see there).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CACHE, ROOT, cached, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

const UP = 'https://www.bahai.gr/wp-content/uploads/2026/';
const PDFS = {
  hiddenWords: ['el/apokrufa-logia.pdf', `${UP}03/apokrufa-logia.pdf`],
  gleanings: ['el/anthologia.pdf', `${UP}03/anthologia-apo-tis-grafes-tou-bahaullah.pdf`],
  bab: ['el/epilogi-bab.pdf', `${UP}03/epilogi-apo-tis-grafes-tou-bab.pdf`],
  prayers: ['el/bahai-proseuxes.pdf', `${UP}07/bahai-proseuxes.pdf`],
  abdulBaha: ['el/26-proseuxes.pdf', `${UP}07/26-proseuxes-apo-tin-pena-tou-abdul-baha.pdf`],
  special: ['el/proseuxes-eidikes.pdf', `${UP}07/bahai-proseuxes-gia-eidikes-peristaseis.pdf`],
  divinePlan: ['el/divine-plan.pdf', `${UP}07/oi-pinakides-tou-theikou-sxediou.pdf`],
};
const NOTICE = '© Bahá’í Community Greece';
const PUBLISHER = 'Μπαχάι Κοινότητα Ελλάδας';

const credit = (name, pdf) => ({ name, publisher: PUBLISHER, url: pdf[1], label: 'bahai.gr', notice: NOTICE });
export const language = {
  code: 'el',
  name: 'Ελληνικά',
  dir: 'ltr',
  credit: 'bahai-proseuxes',
  credits: {
    'apokrufa-logia': credit('Τα Απόκρυφα Λόγια του Μπαχαολλά', PDFS.hiddenWords),
    anthologia: credit('Ανθολογία από τις Γραφές του Μπαχάολλα', PDFS.gleanings),
    'epilogi-bab': credit('Επιλογή από τις Γραφές του Μπαμπ', PDFS.bab),
    'bahai-proseuxes': credit('Μπαχάι Προσευχές', PDFS.prayers),
    '26-proseuxes': credit('Προσευχές από τον Αμπντολ-Μπαχά', PDFS.abdulBaha),
    'proseuxes-eidikes': credit('Μπαχάι προσευχές για ειδικές περιστάσεις', PDFS.special),
    'pinakides-theikou-sxediou': credit('Πινακίδες του Θεϊκού Σχεδίου', PDFS.divinePlan),
  },
};

const BAHAULLAH = 'Μπαχαολλά';
const BAB = 'Μπαμπ';
const ABDUL_BAHA = 'Αμπντολ-Μπαχά';

/* ----------------------------------------------------------------- PDF */

/** A PDF's lines, read by el-pdf-lines.py (cached beside it). */
async function pagesOf([file, url]) {
  await cached(file, url);
  const src = path.join(CACHE, file);
  const json = `${src}.el.json`;
  if (!fs.existsSync(json)) {
    const py = process.env.DAILY_PYTHON || path.join(ROOT, '.cache/venv/bin/python');
    execFileSync(py, ['-I', path.join(ROOT, 'scripts/daily/el-pdf-lines.py'), src, json], { stdio: 'inherit' });
  }
  return JSON.parse(fs.readFileSync(json, 'utf8'));
}

const fontOf = (l) => l.font.replace(/^[A-Z]{6}\+/, '');
const italic = (l) => /Italic|-It$/.test(fontOf(l));
const bold = (l) => /Bold/.test(fontOf(l));
const tidy = (s) => s.replace(/[\s ]+/g, ' ').trim();
const hasLower = (s) => /\p{Ll}/u.test(s);

/** A page's lines, one per row (a justified line can come out in pieces). */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && last.size === l.size && fontOf(last) === fontOf(l)) {
      Object.assign(last, { text: `${last.text.trimEnd()} ${l.text.trimStart()}`, x0: Math.min(last.x0, l.x0), x1: Math.max(last.x1, l.x1) });
    } else out.push({ ...l });
  }
  return out;
}

/**
 * Where a page's body lines start and end. The books' margins change from
 * page to page (not always odd and even), so the left edge is the page's
 * own (its leftmost body line), and the right edge lies one text width
 * further (the commonest width of a page's lines in the book).
 */
function measure(pages, isBody) {
  const per = new Map();
  const widths = {};
  const sparse = new Map();
  for (const p of pages) {
    const ls = rows(p.lines).filter(isBody);
    if (!ls.length) continue;
    const lo = Math.min(...ls.map((l) => l.x0));
    if (ls.length < 3) {
      sparse.set(p.page, lo);
      continue;
    }
    const hi = Math.max(...ls.map((l) => l.x1));
    per.set(p.page, lo);
    const w = Math.round(hi - lo);
    widths[w] = (widths[w] || 0) + 1;
  }
  const width = Number(Object.entries(widths).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0);
  // a page of one or two lines (the end of a prayer) takes the nearest left edge the book's full pages have
  const bases = [...new Set([...per.values()].map((x) => Math.round(x)))].sort((a, b) => a - b);
  for (const [page, lo] of sparse) per.set(page, bases.filter((b) => b <= lo + 1).at(-1) ?? lo);
  return (page) => {
    let n = page;
    while (n > 0 && !per.has(n)) n--;
    const base = per.get(n) ?? [...per.values()][0];
    return { base, right: base + width };
  };
}

/* ------------------------------------------------------------ hyphens */

const wordKey = (w) => w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
/**
 * Joining one line to the next. The books set a hyphen at a line's end
 * where a word is broken ("ενότη-" / "τας") and where it is the word's own
 * ("Αμπντολ-" / "Μπαχά"). A hyphen before a capital stays; before a small
 * letter the word was broken and is joined — unless the book itself sets
 * that compound inside a line.
 */
function joiner(allLines) {
  const vocab = new Set();
  for (const t of allLines) for (const m of t.matchAll(/(\p{L}+)-(\p{L}+)/gu)) vocab.add(`${wordKey(m[1])}-${wordKey(m[2])}`);
  const stats = { joined: 0, kept: 0 };
  const join = (text, line) => {
    const a = text.replace(/\s+$/, '');
    const b = line.replace(/^\s+/, '');
    if (!a) return b;
    const m = a.match(/(\S*\p{L})-$/u);
    if (!m || !/^\p{L}/u.test(b)) return `${a} ${b}`;
    const after = b.match(/^\p{L}+/u)[0];
    const keep = /^\p{Lu}/u.test(b) || vocab.has(`${wordKey(m[1].split('-').pop())}-${wordKey(after)}`);
    stats[keep ? 'kept' : 'joined']++;
    return keep ? a + b : a.slice(0, -1) + b;
  };
  return { join, stats };
}

/**
 * Paragraphs of a run of body lines ({ line, page }): a paragraph ends with
 * a line that stops short of the right edge, and starts with a line set in
 * by the first-line indent (`indent`: from, to in points).
 */
function paragraphsOf(run, edges, join, { indent = [8, 40], shortBy = 4, softBy = 0, needEnd = false, spaces = false, italicRuns = false } = {}) {
  const paras = [];
  const END = /[.!;·?:…»”’)]\s*$/u;
  run.forEach((r, i) => {
    const prev = run[i - 1];
    const gap = prev ? edges(prev.page).right - prev.line.x1 : 0;
    // (the Ανθολογία's PDF leaves two spaces after a paragraph's last line, one after a sentence inside it)
    // a line short of the edge ends its paragraph; so does one a little short (softBy) that ends a sentence
    // and is followed by a capital, which a justified line of one paragraph does not
    const short = prev && ((spaces && /\S[.!?:;·…»”)]\s\s+$/u.test(prev.line.text)) || (gap > shortBy && (!needEnd || END.test(prev.line.text))) || (softBy && gap > softBy && END.test(prev.line.text) && /^[\p{Lu}«“"‘‘]/u.test(r.line.text.trimStart())));
    const set = r.line.x0 - edges(r.page).base;
    // a word the layout broke at a line's end goes on, whatever the next letter and however short the line
    const broken = prev && /\p{L}-\s*$/u.test(prev.line.text);
    // lines in italics (verse, an invocation) are set in a block of their own: one paragraph
    const ital = (r) => italicRuns && italic(r.line);
    // a paragraph the layout breaks inside a sentence (the line before ends in no stop) goes on
    const midSentence = prev && !END.test(prev.line.text);
    const opens = !prev || (ital(r) !== ital(prev) ? true : ital(r) ? false : !broken && !midSentence && (short || (set >= indent[0] && set <= indent[1])));
    if (opens) paras.push(r.line.text);
    else paras[paras.length - 1] = join(paras.at(-1), r.line.text);
  });
  return paras.map(tidy).filter(Boolean);
}

/* -------------------------------------------------------- Hidden Words */

/**
 * Τα Απόκρυφα Λόγια: "Μέρος Α – Από τα Αραβικά" (71) and "ΜΕΡΟΣ Β’ – ΑΠΟ ΤΑ
 * ΠΕΡΣΙΚΑ" (82). Each is its number, its invocation in capitals (sometimes
 * over two lines), then its text; kept as [invocation, text], the number
 * left out. The words in italics (the book's opening lines, the parts'
 * opening words) are left out, and so are the running heads. In the Persian
 * part the numbers stand on a line of their own, in another font.
 */
async function hiddenWords() {
  const pages = await pagesOf(PDFS.hiddenWords);
  const flat = pages.flatMap((p) => rows(p.lines).map((line) => ({ line, page: p.page })));
  const { join, stats } = joiner(flat.map((r) => r.line.text));
  const found = [];
  let part = null;
  let pending = null;
  let cur = null;
  let lastTop = 0;
  const flush = () => {
    if (cur) found.push(cur);
    cur = null;
  };
  for (const { line: l, page } of flat) {
    const t = tidy(l.text);
    if (!t || /TimesNewRoman/.test(fontOf(l))) continue; // page numbers
    if (italic(l)) continue; // notes and the parts' opening words; the layout can set one between a heading and its text
    if (/^ΤΑ ΑΠΟΚΡΥΦΑ ΛΟΓΙΑ ΤΟΥ ΜΠΑΧΑΟΛΛΑ/.test(t)) continue; // running head
    if (/^Μέρος Α/i.test(t)) {
      part = 'ar';
      flush();
      continue;
    }
    if (/^ΜΕΡΟΣ Β/i.test(t)) {
      part = 'fa';
      flush();
      continue;
    }
    if (!part) continue;
    const num = t.match(/^(\d+)\.\s*(.*)$/);
    if (num && /BookAntiqua/.test(fontOf(l))) {
      // the number is set above the last line(s) of the entry before it: the entry goes on until the invocation
      pending = Number(num[1]);
      continue;
    }
    const inline = num && !hasLower(num[2]) && num[2] ? num : null;
    if (inline || (!hasLower(t) && pending !== null && !(cur && !cur.lines.length && l.top - lastTop < 26))) {
      flush();
      const no = inline ? Number(inline[1]) : pending;
      pending = null;
      cur = { part, no, head: [inline ? inline[2] : t], lines: [], top: l.top, page };
      lastTop = l.top;
      continue;
    }
    if (cur && !hasLower(t) && !cur.lines.length && l.top - lastTop < 26) {
      cur.head.push(t); // a second line of the invocation
      lastTop = l.top;
      continue;
    }
    if (cur) cur.lines.push(t);
  }
  flush();
  const out = [];
  const expect = { ar: 1, fa: 1 };
  for (const h of found) {
    if (h.no !== expect[h.part]) throw new Error(`Απόκρυφα Λόγια: ${h.part}-${h.no} after ${expect[h.part] - 1}`);
    expect[h.part]++;
    let text = '';
    for (const x of h.lines) text = join(text, x);
    out.push({
      paras: [tidy(h.head.join(' ')), tidy(text)].filter(Boolean),
      author: BAHAULLAH,
      source: `Απόκρυφα Λόγια, ${h.part === 'ar' ? 'από τα Αραβικά' : 'από τα Περσικά'}, ${h.no}`,
      ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
      kind: 'quote',
      credit: 'apokrufa-logia',
    });
  }
  if (expect.ar !== 72 || expect.fa !== 83) throw new Error(`Απόκρυφα Λόγια: ${expect.ar - 1} Arabic, ${expect.fa - 1} Persian`);
  hiddenWords.stats = stats;
  return out;
}

/* ------------------------------------------------------------ Gleanings */

const ROMAN = { I: 1, V: 5, X: 10, L: 50, C: 100 };
/** "ΧΙΙ" in either alphabet's look-alike capitals → 12. */
function romanValue(s) {
  const t = s.replace(/Ι/g, 'I').replace(/Χ/g, 'X');
  let n = 0;
  for (let i = 0; i < t.length; i++) {
    const v = ROMAN[t[i]];
    n += v < (ROMAN[t[i + 1]] || 0) ? -v : v;
  }
  return n;
}

function toRoman(n) {
  let out = '';
  for (const [r, v] of [['C', 100], ['XC', 90], ['L', 50], ['XL', 40], ['X', 10], ['IX', 9], ['V', 5], ['IV', 4], ['I', 1]]) while (n >= v) ((out += r), (n -= v));
  return out;
}
/** Whether two numerals of one length differ in one letter (look-alike capitals read as Latin). */
const oneLetterOff = (a, b) => {
  const x = a.replace(/Ι/g, 'I').replace(/Χ/g, 'X');
  return x.length === b.length && [...x].filter((c, i) => c !== b[i]).length === 1;
};

/**
 * Ανθολογία: 166 sections, each opening with its Roman number ("Ι.", "XII.")
 * on the section's first line, then its paragraphs; a paragraph ends with a
 * line short of the right edge. The running heads, the page numbers, the
 * footnotes (9 points) and the glossary are left out.
 */
async function gleanings() {
  const pages = await pagesOf(PDFS.gleanings);
  const body = (l) => /TimesNewRomanPSMT/.test(fontOf(l)) && l.size === 11;
  const edges = measure(pages, body);
  const flat = pages.flatMap((p) => rows(p.lines.filter(body)).map((line) => ({ line, page: p.page })));
  const { join, stats } = joiner(flat.map((r) => r.line.text));
  const sections = [];
  const misprints = [];
  for (const r of flat) {
    const m = r.line.text.match(/^\s*([IΙVXΧLC]+)\.\s+(.*)$/) || r.line.text.match(/^\s*([IΙVXΧLC]+)\.\s*$/);
    const want = sections.length + 1;
    // the book prints section 152 as "XLII.", an X for the C: read as 152, noted
    const typo = m && romanValue(m[1]) !== want && oneLetterOff(m[1], toRoman(want));
    if (m && (romanValue(m[1]) === want || typo) && (sections.length || r.page >= 4)) {
      if (typo) misprints.push(`${want} printed "${m[1]}."`);
      sections.push({ no: want, run: [] });
      if (m[2]) r.line = { ...r.line, text: m[2] };
      else continue;
    }
    if (sections.length) sections.at(-1).run.push(r);
  }
  if (sections.length !== 166) throw new Error(`Ανθολογία: ${sections.length} sections`);
  gleanings.stats = stats;
  gleanings.misprints = misprints;
  return sections.map((s) => ({
    paras: paragraphsOf(s.run, edges, join, { indent: [100, 100], softBy: 1.5, needEnd: true, spaces: true }),
    author: BAHAULLAH,
    source: `Ανθολογία από τις Γραφές του Μπαχάολλα, ${s.no}`,
    ref: { w: 'gleanings', s: String(s.no) },
    credit: 'anthologia',
  }));
}

/* ----------------------------------------------------------------- Báb */

/**
 * Επιλογή από τις Γραφές του Μπαμπ: 75 excerpts, each opening with its
 * number between two ornaments (in Wingdings), under headings for the
 * works they come from. The first 42 are quotes; those under "ΠΡΟΣΕΥΧΕΣ
 * ΚΑΙ ΔΙΑΛΟΓΙΣΜΟΙ" (43–75) are prayers. The edition (2012) is not the one
 * English's chapters follow, so the excerpts have their own numbers.
 */
async function bab() {
  const pages = await pagesOf(PDFS.bab);
  const body = (l) => /MinionPro/.test(fontOf(l)) && l.size === 10.8;
  const edges = measure(pages, (l) => body(l) && !italic(l));
  const { join, stats } = joiner(pages.flatMap((p) => p.lines.map((l) => l.text)));
  const excerpts = [];
  let prayersFrom = null;
  for (const p of pages) {
    for (const l of rows(p.lines)) {
      const t = tidy(l.text);
      if (/Wingdings/.test(fontOf(l))) {
        const n = Number(t.replace(/[^\d]/g, ''));
        if (n !== excerpts.length + 1) throw new Error(`Επιλογή Μπαμπ: ornament ${n} at place ${excerpts.length + 1}`);
        excerpts.push({ no: n, run: [] });
        continue;
      }
      if (l.size === 12 && /ΠΡΟΣΕΥΧΕΣ ΚΑΙ ΔΙΑΛΟΓΙΣΜΟΙ/.test(t)) prayersFrom = excerpts.length + 1;
      if (body(l) && excerpts.length) excerpts.at(-1).run.push({ line: l, page: p.page });
    }
  }
  if (excerpts.length !== 75 || prayersFrom !== 43) throw new Error(`Επιλογή Μπαμπ: ${excerpts.length} excerpts, prayers from ${prayersFrom}`);
  bab.stats = stats;
  // three footnote numbers stand in the text as ordinary digits right after a comma ("περιφρόνησαν,1 και"): left out
  const marks = [];
  const unmark = (p) => p.replace(/(?<=[,.;:!?»”’])\d{1,2}(?=\s|$)/gu, (m) => (marks.push(m), ''));
  bab.marks = marks;
  return excerpts.map((e) => ({
    paras: paragraphsOf(e.run, edges, join, { italicRuns: true }).map(unmark),
    author: BAB,
    source: `Επιλογή από τις Γραφές του Μπαμπ, ${e.no}`,
    ref: { w: 'epilogi-bab', s: String(e.no) },
    kind: e.no >= prayersFrom ? 'prayer' : 'quote',
    credit: 'epilogi-bab',
  }));
}

/* ------------------------------------------------------------- Prayers */

const authorOf = (s) => {
  const t = s.replace(/\s+/g, '').replace(/A/g, 'Α');
  if (/^Μπαχ[αά]ολλ[αά]$/.test(t)) return BAHAULLAH;
  if (/^Μπαμπ$/.test(t)) return BAB;
  if (/^Αμπντολ-?Μπαχά$/.test(t)) return ABDUL_BAHA;
  return null;
};
/** Topics left out: prayers for the departed; the obligatory prayer (it says when it is said). */
const SKIP_TOPIC = /^(ΓΙΑ ΝΕΚΡΟΥΣ|ΜΙΚΡΗ ΥΠΟΧΡΕΩΤΙΚΗ ΠΡΟΣΕΥΧΗ)$/;
const OCCASIONS = { 'ΠΡΟΣΕΥΧΗ ΝΗΣΤΕΙΑΣ': 'fast' };

/**
 * Μπαχάι Προσευχές: 58 numbered prayers under topic headings (bold), each
 * ending with its author in italics. A prayer with directions above it
 * (an italic line before the text) is left out, as are those of
 * other authors and the topics above. The numbers are left out.
 */
async function prayerBook() {
  const pages = await pagesOf(PDFS.prayers);
  const body = (l) => /MinionPro-Regular/.test(fontOf(l)) && l.size === 12;
  const edges = measure(pages, body);
  const { join, stats } = joiner(pages.flatMap((p) => p.lines.map((l) => l.text)));
  const out = [];
  const left = [];
  let topic = '';
  let lastHeading = null;
  let cur = null;
  let n = 0;
  for (const p of pages) {
    for (const l of rows(p.lines)) {
      const t = tidy(l.text);
      if (bold(l) && l.size === 12) {
        topic = lastHeading && lastHeading.page === p.page && l.top - lastHeading.top < 18 ? `${topic} ${t}` : t;
        lastHeading = { page: p.page, top: l.top };
        continue;
      }
      if (italic(l) && l.size === 9) {
        if (!cur) continue;
        n++;
        const author = authorOf(t);
        const lines = cur.lines;
        const direction = cur.direction;
        cur = null;
        if (SKIP_TOPIC.test(topic)) continue;
        if (!author) {
          left.push(`${n} (signed "${t}")`);
          continue;
        }
        if (direction) {
          left.push(`${n} (directions above it)`);
          continue;
        }
        const run = lines.map((line) => ({ line, page: line.page }));
        const paras = paragraphsOf(run, edges, join);
        paras[0] = paras[0].replace(/^\d+\.\s+/, '');
        out.push({
          paras,
          author,
          source: 'Μπαχάι Προσευχές',
          ref: { w: 'bahai-proseuxes', s: String(n) },
          kind: 'prayer',
          ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}),
          credit: 'bahai-proseuxes',
        });
        continue;
      }
      if (italic(l) && l.size === 10) {
        if (cur) cur.direction = true;
        continue;
      }
      if (!body(l)) continue;
      if (/^\d+\.\s/.test(t) && l.x0 - edges(p.page).base < 3) {
        cur = { lines: [], direction: false };
      }
      if (cur) cur.lines.push({ ...l, page: p.page });
    }
  }
  if (n !== 58) throw new Error(`Μπαχάι Προσευχές: ${n} prayers`);
  prayerBook.stats = stats;
  return { prayers: out, left, signed: n };
}

/**
 * Προσευχές από τον Αμπντολ-Μπαχά: 26 prayers, each closed by its number in
 * brackets, in bold ("[1]"); a first line "Αυτός είναι ο Θεός." belongs to
 * the first. The cover, the page footers and the footnote are left out.
 */
async function abdulBaha26() {
  const pages = await pagesOf(PDFS.abdulBaha);
  const body = (l) => /^Cambria$/.test(fontOf(l)) && l.size === 12;
  const edges = measure(pages.slice(1), body);
  const { join, stats } = joiner(pages.flatMap((p) => p.lines.map((l) => l.text.replace(/\t/g, ' '))));
  const out = [];
  const verses = [];
  let run = [];
  for (const p of pages.slice(1)) {
    for (const l of rows(p.lines)) {
      const t = tidy(l.text);
      if (bold(l) && /^\[\d+\]$/.test(t)) {
        if (Number(t.slice(1, -1)) !== out.length + 1) throw new Error(`26 προσευχές: ${t} at place ${out.length + 1}`);
        // paragraphs by the first-line indent only (some are set ragged); a verse prayer (lines far short of the edge)
        // keeps its lines as the source sets them
        const gaps = run.map((r) => edges(r.page).right - r.line.x1).sort((a, b) => a - b);
        const verse = run.length >= 8 && gaps[gaps.length >> 1] > 60;
        if (verse) verses.push(out.length + 1);
        out.push({
          paras: verse ? run.map((r) => tidy(r.line.text)) : paragraphsOf(run, edges, join, { indent: [20, 50], shortBy: Infinity }),
          author: ABDUL_BAHA,
          source: `Προσευχές από τον Αμπντολ-Μπαχά, ${out.length + 1}`,
          ref: { w: '26-proseuxes', s: String(out.length + 1) },
          kind: 'prayer',
          credit: '26-proseuxes',
        });
        run = [];
      } else if (body(l)) run.push({ line: { ...l, text: l.text.replace(/\t/g, ' ') }, page: p.page });
    }
  }
  if (out.length !== 26 || run.length) throw new Error(`26 προσευχές: ${out.length} prayers, ${run.length} lines over`);
  abdulBaha26.stats = stats;
  abdulBaha26.verses = verses;
  return out;
}

/**
 * Two prayers of the booklet for special circumstances: the "Προσευχή
 * Θεραπείας" (pages 13–15) and the "Προσευχή για Γονείς" (page 29), each
 * set in verse-like lines, closed by its author. The Great Prayer of
 * Healing and the Fire Tablet in the same booklet are left out (the first
 * is far longer than a Daily prayer, and both are set in verse lines).
 */
async function special() {
  const pages = await pagesOf(PDFS.special);
  const body = (l) => /TimesNewRomanPSMT$/.test(fontOf(l)) && l.size === 12;
  const edges = measure(pages, body);
  const { join, stats } = joiner(pages.flatMap((p) => p.lines.map((l) => l.text)));
  const want = { 'Προσευχή Θεραπείας': 'a', 'Προσευχή για Γονείς': 'b' };
  const out = [];
  let title = null;
  let run = [];
  for (const p of pages) {
    for (const l of rows(p.lines)) {
      const t = tidy(l.text);
      if (l.size === 14) {
        title = want[t] ? t : null;
        run = [];
        continue;
      }
      if (!title) continue;
      if (body(l)) run.push({ line: l, page: p.page });
      else if (l.size === 10 && authorOf(t)) {
        out.push({
          paras: paragraphsOf(run, edges, join),
          author: authorOf(t),
          source: title,
          ref: { w: 'proseuxes-eidikes', s: want[title] },
          kind: 'prayer',
          credit: 'proseuxes-eidikes',
        });
        title = null;
      }
    }
  }
  if (out.length !== 2) throw new Error(`Προσευχές για ειδικές περιστάσεις: ${out.length} prayers`);
  special.stats = stats;
  return out;
}

/* ---------------------------------------------------------------- fill */

/** Letters of a text in runs of five words, for finding a passage given twice. */
const shingles = (text) => {
  const w = text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  const out = new Set();
  for (let i = 0; i + 5 <= w.length; i++) out.add(w.slice(i, i + 5).join(' '));
  return [...out];
};
/** A paragraph that can stand alone: it starts a sentence and ends one. */
const standsAlone = (p) => /^[«“"‘(]?\p{Lu}/u.test(p) && /[.!;;?»”"…)]$/u.test(p);
/** A prayer-like paragraph (addressed to God). */
const addressed = (p) => /^(Ω|Ο)\s+(Θεέ|Κύριε|Συ|Σύ)\b|^Δόξα σ[εέ]\s+Σ[εέ]να|^Δοξασμένος είσαι|^Εξυμνημένος είσαι/u.test(p) || (p.match(/\bΣου\b|\bΣε\b|\bΣένα\b/gu) ?? []).length >= 3;

/**
 * The fill: paragraphs of Πινακίδες του Θεϊκού Σχεδίου, the fourteen tablets
 * of ‘Abdu’l-Bahá; the prologue, the notes in small type, the footnotes and
 * the supplications ("Ικεσία", which are prayers) are left out; so is a
 * paragraph that does not start and end a sentence, one addressed to God,
 * one under eight words and any passage given in the texts above.
 */
async function tabletFill(given) {
  const pages = await pagesOf(PDFS.divinePlan);
  const body = (l) => /TimesNewRomanPSMT$/.test(fontOf(l)) && l.size === 11;
  const edges = measure(pages, body);
  const { join, stats } = joiner(pages.flatMap((p) => p.lines.map((l) => l.text)));
  const tablets = [];
  let supplication = false;
  let lastHeading = null;
  let active = null;
  for (const p of pages) {
    for (const l of rows(p.lines)) {
      const t = tidy(l.text);
      if (bold(l) && l.size === 12) {
        if (!(lastHeading && lastHeading.page === p.page && l.top - lastHeading.top < 20)) {
          // "Πινακίδα προς τους Μπαχάι …" opens a tablet; the title and the "Πρόλογος" (a prologue by another hand) do not
          active = /^Πινακίδα/.test(t) ? { no: tablets.length + 1, run: [] } : null;
          if (active) tablets.push(active);
          supplication = false;
        }
        lastHeading = { page: p.page, top: l.top };
        continue;
      }
      if (bold(l) && l.size === 11) {
        supplication = true;
        continue;
      }
      if (active && !supplication && body(l)) active.run.push({ line: l, page: p.page });
    }
  }
  const out = [];
  const left = { notAlone: 0, toGod: 0, short: 0, overlap: 0 };
  for (const tb of tablets) {
    let n = 0;
    for (const p of paragraphsOf(tb.run, edges, join)) {
      n++;
      if (!standsAlone(p)) left.notAlone++;
      else if (addressed(p)) left.toGod++;
      else if (p.split(' ').length < 8) left.short++;
      else if (shingles(p).filter((x) => given.has(x)).length > shingles(p).length * 0.2) left.overlap++;
      else
        out.push({
          paras: [p],
          author: ABDUL_BAHA,
          source: `Πινακίδες του Θεϊκού Σχεδίου, ${tb.no}`,
          ref: { w: 'pinakides-theikou-sxediou', s: `${tb.no}.${n}` },
          kind: 'quote',
          fill: true,
          credit: 'pinakides-theikou-sxediou',
        });
    }
  }
  tabletFill.stats = stats;
  return { fill: out, left, tablets: tablets.map((t) => t.run.length) };
}

/* ---------------------------------------------------------------- load */

const letters = (t) => t.paras.join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ').trim();

export async function load({ english }) {
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await bab())];
  const notes = [];
  const book = await prayerBook();
  texts.push(...book.prayers, ...(await abdulBaha26()));
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahai-proseuxes');
  // the booklet's prayers that the prayer book prints as well
  const seen = new Set(texts.map(letters));
  const fill = await tabletFill(new Set(texts.flatMap((t) => shingles(t.paras.join(' ')))));
  const extra = (await special()).filter((t) => !seen.has(letters(t)));
  texts.push(...extra, ...fill.fill);
  sourced(texts, {
    'hidden-words': PDFS.hiddenWords[0],
    gleanings: PDFS.gleanings[0],
    'epilogi-bab': PDFS.bab[0],
    'bahai-proseuxes': PDFS.prayers[0],
    '26-proseuxes': PDFS.abdulBaha[0],
    'proseuxes-eidikes': PDFS.special[0],
    'pinakides-theikou-sxediou': PDFS.divinePlan[0],
  });
  notes.push(`prayer book: ${book.signed} prayers, ${book.prayers.length} kept, ${twins} printed word for word in a numbered work; left out by rule: ${book.left.join(', ') || 'none'}`);
  notes.push(`26 prayers: verse prayers kept line by line: ${abdulBaha26.verses.join(', ') || 'none'}`);
  notes.push(`special circumstances: ${extra.length} of 2 prayers not in the prayer book`);
  notes.push(`fill: ${fill.fill.length} paragraphs of Πινακίδες του Θεϊκού Σχεδίου (tablets: ${fill.tablets.length}, lines per tablet ${fill.tablets.join('/')}; left out: ${fill.left.notAlone} not standing alone, ${fill.left.toGod} addressed to God, ${fill.left.short} short, ${fill.left.overlap} given above)`);
  notes.push(`Επιλογή Μπαμπ: footnote numbers left out of the text: ${bab.marks.length}`);
  const st = [hiddenWords, gleanings, bab, prayerBook, abdulBaha26, special, tabletFill].map((f) => f.stats);
  notes.push(`Ανθολογία: section numbers misprinted in the book: ${gleanings.misprints.join(', ') || 'none'}`);
  notes.push(`line-end hyphens: ${st.reduce((a, s) => a + s.kept, 0)} kept, ${st.reduce((a, s) => a + s.joined, 0)} joined`);
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  // paragraph counts against English's, for the passages both number alike
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t.paras.length]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`) !== t.paras.length).map((t) => `${t.ref.w}/${t.ref.s}:${t.paras.length}vs${en.get(`${t.ref.w}/${t.ref.s}`)}`);
  notes.push(`paragraph counts differing from English: ${differ.length}${differ.length ? ` (${differ.slice(0, 30).join(' ')})` : ''}`);
  return { texts, notes };
}
