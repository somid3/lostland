/**
 * Romanian — bahai.org.ro, the site of the Adunarea Spirituală Naţională a
 * Bahá’ílor din România (the National Spiritual Assembly; its home page is
 * titled "Credința Bahá'i - Adunarea Spirituală Naţională a Bahá'ílor din
 * România"), whose page "Cărți online" gives its books as PDF:
 *  - Cuvintele Tainice (The Hidden Words; Editura Bahá’í, 2000),
 *  - Rugăciuni Bahá’í (the prayer book, 4th edition, 2011),
 *  - Rugăciuni de ‘Abdu’l‑Bahá (2021: the twenty-six prayers the Universal
 *    House of Justice released for the centenary, and other prayers),
 *  - to fill the year only: paragraphs of Tabletele lui Bahá’u’lláh (2017)
 *    and Tabletele Planului Divin (2016).
 * The site has no Gleanings online (Analecte is sold, not offered free),
 * no Selections of ‘Abdu’l‑Bahá or of the Báb and no Prayers and
 * Meditations. Its footer: "© 2018 Adunarea Spirituală Naţională a
 * Bahá'ílor din România. Toate drepturile rezervate."; it has no terms of
 * use. Each text is credited to its book, with the book's own notice.
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { BIC, CACHE, ROOT, cached, pdfLines, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

const UP = 'https://bahai.org.ro/wp-content/uploads/';
/** The site's file names, as its links give them (some with decomposed accents). */
const PDFS = {
  hiddenWords: ['ro/Cuvintele-Tainice.pdf', `${UP}2020/08/Cuvintele-Tainice.pdf`],
  prayers: ['ro/Rugaciuni-Bahai.pdf', `${UP}2018/06/Rugaciuni_Bah%C3%A1%E2%80%99%C3%AD_Ebook.pdf`],
  abdulBaha: ['ro/Rugaciuni-Abdul-Baha.pdf', `${UP}2021/11/Rugaciuni-de-%E2%80%98Abdu%E2%80%99l%E2%80%91Baha%CC%81_online.pdf`],
  tablets: ['ro/Tabletele-lui-Bahaullah.pdf', `${UP}2019/01/Tabletele%E2%80%82lui%E2%80%82Baha%CC%81%E2%80%99u%E2%80%99lla%CC%81h.pdf`],
  divinePlan: ['ro/Tabletele-Planului-Divin.pdf', `${UP}2019/01/Tabletele-Planului-Divin.pdf`],
};
const ASN = 'Adunarea Spirituală Naţională a Bahá’ílor din România';

export const language = {
  code: 'ro',
  paused: '29 Dec 2026: the National Spiritual Assembly of the Bahá’ís of Romania asked that the Romanian texts not be shown, shared or kept in the public repository while it considers the request for permission',
  name: 'Română',
  dir: 'ltr',
  credit: 'rugaciuni-bahai',
  credits: {
    // each book's copyright page
    'cuvintele-tainice': { name: 'Cuvintele Tainice', publisher: 'Editura Bahá’í', url: PDFS.hiddenWords[1], label: 'bahai.org.ro', notice: '© Editura Bahá’í, 2000' },
    'rugaciuni-bahai': { name: 'Rugăciuni Bahá’í', publisher: ASN, url: PDFS.prayers[1], label: 'bahai.org.ro', notice: '© 2011 Adunarea Spirituală Naţională a Bahá\'ílor din România' },
    'rugaciuni-abdul-baha': { name: 'Rugăciuni de ‘Abdu’l‑Bahá', publisher: ASN, url: PDFS.abdulBaha[1], label: 'bahai.org.ro', notice: `${BIC}; © 2021 ${ASN}` },
    'tabletele-lui-bahaullah': { name: 'Tabletele lui Bahá’u’lláh', publisher: ASN, url: PDFS.tablets[1], label: 'bahai.org.ro', notice: 'COPYRIGHT © ADUNAREA SPIRITUALĂ NAŢIONALĂ A BAHÁ’ÍLOR DIN ROMÂNIA, 2017' },
    'tabletele-planului-divin': { name: 'Tabletele Planului Divin', publisher: ASN, url: PDFS.divinePlan[1], label: 'bahai.org.ro', notice: 'COPYRIGHT © ADUNAREA SPIRITUALĂ NAŢIONALĂ A BAHÁ’ÍLOR DIN ROMÂNIA, 2016' },
  },
};

const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l‑Bahá' };

/* ----------------------------------------------------------------- PDF */

const fontOf = (l) => l.font.replace(/^[A-Z]{6}\+/, '');
const italic = (l) => /Italic|-It$|-MediumIt$/.test(fontOf(l));
const bold = (l) => /Bold/.test(fontOf(l));
/** Justification spaces. */
const tidy = (s) => s.replace(/\s+/g, ' ').trim();

/**
 * The prayer book's lines, read by ro-pdf-lines.py: its body font maps
 * eleven capitals (and six accented ones) to small letters, and the
 * script gives them back (see there). Cached beside the PDF.
 */
function repairedLines(file, font) {
  const src = path.join(CACHE, file);
  const json = `${src}.repaired.json`;
  if (!fs.existsSync(json)) {
    const py = process.env.DAILY_PYTHON || path.join(ROOT, '.cache/venv/bin/python');
    execFileSync(py, ['-I', path.join(ROOT, 'scripts/daily/ro-pdf-lines.py'), src, json, font], { stdio: 'inherit' });
  }
  return JSON.parse(fs.readFileSync(json, 'utf8'));
}

/** A page's lines, one per row (a justified line can come out in pieces). */
function rows(lines, same = (a, b) => a.size === b.size) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && same(last, l)) {
      Object.assign(last, { text: `${last.text.trimEnd()} ${l.text.trimStart()}`, x0: Math.min(last.x0, l.x0), x1: Math.max(last.x1, l.x1) });
    } else out.push({ ...l });
  }
  return out;
}

/**
 * Where a book's body lines start and end, on odd and on even pages (the
 * commonest left and right edges): a line ending short of the right edge
 * ends its paragraph; a line set in by a first-line indent starts one.
 */
function measure(pages, isBody) {
  const seen = [{}, {}].map(() => ({ x0: {}, x1: {} }));
  for (const p of pages) {
    for (const l of p.lines) {
      if (!isBody(l)) continue;
      const s = seen[p.page % 2];
      s.x0[Math.round(l.x0)] = (s.x0[Math.round(l.x0)] || 0) + 1;
      s.x1[Math.round(l.x1)] = (s.x1[Math.round(l.x1)] || 0) + 1;
    }
  }
  const mode = (o) => Number(Object.entries(o).sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0);
  const edges = seen.map((s) => ({ base: mode(s.x0), right: mode(s.x1) }));
  return (page) => edges[page % 2];
}

/**
 * Paragraphs of a run of body lines ({ line, page }): a paragraph ends
 * with a line that stops short of the right edge, and starts with a line
 * set in by the first-line indent (8 to 30 points). A line set in further
 * sits beside a drop cap; the line after a full first line continues it
 * (the prayer book sets its drop caps in two lines).
 */
function paragraphsOf(run, edges, join) {
  const paras = [];
  const short = (r) => r.line.x1 < edges(r.page).right - 4;
  run.forEach((r, i) => {
    const prev = run[i - 1];
    const { base } = edges(r.page);
    const indent = r.line.x0 - base;
    // a word the layout broke at a line's end ("vredni‑" / "cia") goes on, even where the line is short (verse)
    const broken = prev && /\p{L}[-‑]\s*$/u.test(prev.line.text) && /^\p{Ll}/u.test(r.line.text.trimStart());
    const opens = !prev || (!broken && (short(prev) || (indent >= 8 && indent <= 30 && !(i === 1 && !short(run[0])))));
    if (opens) paras.push(r.line.text);
    else paras[paras.length - 1] = join(paras.at(-1), r.line.text);
  });
  return paras.map(tidy).filter(Boolean);
}

/* ------------------------------------------------------------ hyphens */

/** A word for comparing: small letters, ã read as ă (the Hidden Words of 2000 often set ă as ã), one hyphen. */
const wordKey = (w) =>
  w.toLowerCase().replace(/ã/g, 'ă').replace(/ş/g, 'ș').replace(/ţ/g, 'ț').replace(/‑/g, '-').replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
/** Pronouns and verb forms a hyphen joins to the word before (dă-mi, s-a, Fie-mi) … */
const AFTER = new Set(['a', 'ai', 'am', 'au', 'ar', 'aș', 'ați', 'e', 'i', 'îi', 'l', 'le', 'lor', 'mi', 'mă', 'ne', 'ni', 'o', 's', 'se', 'și', 'te', 'ți', 'un', 'una', 'vă', 'v', 'n']);
/** … and to the word after (s-a, într-un, n-a, de-ar). */
const BEFORE = new Set(['s', 'l', 'm', 'n', 'v', 'i', 'ți', 'mi', 'ni', 'vi', 'li', 'le', 'ne', 'într', 'dintr', 'printr', 'de', 'ce', 'nu', 'și', 'câte', 'până']);

/**
 * Joining one line to the next. These books set a hyphen at a line's end
 * both where a word is broken ("Dum-" / "nezeu") and where the hyphen is
 * the word's own ("s-" / "a", "Kitáb-i-" / "Aqdas"), in the same
 * character. Which it is, the books themselves say: the form found
 * within lines anywhere in them (s-a, nord-estice; lumi, primi) decides;
 * failing that, a pronoun or verb form joined by hyphens (s-, -mi, -o)
 * keeps it, and so do two words that stand on their own; otherwise the
 * word was broken and is joined.
 */
function joiner(allLines) {
  const vocab = new Set();
  for (const t of allLines) for (const w of t.trim().split(/\s+/).slice(1, -1)) vocab.add(wordKey(w));
  const decisions = [];
  const join = (text, line) => {
    const a = text.replace(/\s+$/, '');
    const b = line.replace(/^\s+/, '');
    if (!a) return b;
    const m = a.match(/(\S*\p{L})([-‑])$/u);
    if (!m || !/^\p{L}/u.test(b)) return `${a} ${b}`;
    const before = wordKey(m[1]);
    const after = wordKey(b.match(/^\S+/)[0]);
    const last = before.split('-').pop();
    const keep =
      vocab.has(`${before}-${after}`) ||
      (!vocab.has(before + after) && (AFTER.has(after.split('-')[0]) || BEFORE.has(last) || (vocab.has(last) && vocab.has(after))));
    decisions.push({ before: m[1], after: b.match(/^\S+/)[0], keep });
    return keep ? a + b : a.slice(0, -1) + b;
  };
  return { join, decisions };
}

/* -------------------------------------------------------- Hidden Words */

/**
 * Cuvintele Tainice: "Prima parte - revelată în arabă" and "Partea a doua
 * - revelată în persană"; each Hidden Word is its number and invocation in
 * bold ("1. O, FIU AL SPIRITULUI!", sometimes over two or three lines),
 * then its text — kept as [invocation, text], the number left out. The
 * words set in italics (‘Abdu’l‑Bahá's words before the book, the parts'
 * opening and closing words) are left out, and so are the running heads.
 * The book often sets ă as ã ("inimã"): that is its text, and stays.
 */
function hiddenWords(join) {
  const found = [];
  let part = null;
  let cur = null;
  for (const page of pdfLines(PDFS.hiddenWords[0])) {
    for (const l of rows(page.lines)) {
      const t = l.text.trim();
      if (/Cambria/.test(fontOf(l))) continue; // running head
      if (bold(l) && l.size === 11) {
        if (/^Prima parte/.test(t)) part = 'ar';
        if (/^Partea a\s+doua/.test(t)) part = 'fa';
        cur = null;
        continue;
      }
      if (!part) continue;
      if (italic(l) || (bold(l) && l.size !== 12)) {
        cur = null; // opening or closing words, a heading
        continue;
      }
      if (bold(l)) {
        const m = t.match(/^(\d+)\.\s*(.*)$/);
        if (m) found.push((cur = { part, no: Number(m[1]), invocation: m[2], text: '' }));
        else if (cur && !cur.text) cur.invocation = join(cur.invocation, t);
        continue;
      }
      if (cur && l.size === 11) cur.text = join(cur.text, l.text);
    }
  }
  return found.map(({ part, no, invocation, text }) => ({
    paras: [tidy(invocation), tidy(text)],
    author: AUTHORS.bahaullah,
    source: `Cuvintele Tainice, ${part === 'ar' ? 'din arabă' : 'din persană'}, nr. ${no}`,
    ref: { w: 'hidden-words', s: `${part}-${no}` },
    kind: 'quote',
    credit: 'cuvintele-tainice',
  }));
}

/* --------------------------------------------------------- prayer book */

const key = (s) => s.replace(/\s+/g, '');
/** Topics of the book left out, as English leaves them out. */
const SKIP_TOPICS = new Set([
  'CĂSĂTORIE',
  'PENTRUCEIRĂPOSAŢI',
  'CARTEALEGĂMÂNTULUI', // the Kitáb-i-‘Ahd: a tablet, not a prayer
  'RUGĂCIUNEALUNGĂDEÎNSĂNĂTOŞIRE',
  'TABLETADERIḌVÁN', // a tablet, not a prayer
  'TABLETAFOCULUI',
  'TABLETALUIAḤMAD',
  'TABLETAMARINARULUISFÂNT',
  // the Tablets of Visitation
  '‘ABDU’L‑BAHÁ',
  'BÁBŞIBAHÁ’U’LLÁH',
  'BAHÍYYIHKHÁNUM',
  'MÍRZAMIHDI',
  'NAVVÁB',
]);
const OCCASIONS = { POST: 'fast', 'TABLETADENAW‑RÚZ': 'naw-ruz', ZILELEINTERCALARE: 'intercalary' };
/** Parts of the book: the obligatory prayers and the closing "Diverse" (calendar, holy days) are not used. */
const PARTS = { RUGĂCIUNIOBLIGATORII: false, RUGĂCIUNIGENERALE: true, RUGĂCIUNIŞITABLETEPENTRUOCAZIISPECIALE: true, DIVERSE: false };
const authorOf = (t) => ({ 'bahá’u’lláh': AUTHORS.bahaullah, '‘abdu’l‑bahá': AUTHORS.abdulBaha, báb: AUTHORS.bab })[key(t)];
/** A footnote that tells how to say the prayer (Decizii: "pentru a fi repetată de 19 ori"). */
const DIRECTION = /de \d+ ori|să fie recitat|pentru a fi (repetat|recitat)/;

/**
 * Rugăciuni Bahá’í: topics (14.5 pt capitals, sometimes over two lines)
 * in parts (11 pt); each prayer is its text (12 pt), then its author on
 * the right in small capitals. Prayers set with directions or an
 * introduction in italics are left out, as English leaves them out —
 * except where an unsigned introduction opens the topic of a day English
 * also prays on (the Fast, Naw-Rúz, the Intercalary Days): there the
 * introduction is left out and the prayer kept. Italics signed on their
 * own (a quotation that opens a topic) are not a prayer. Footnotes
 * (9–10 pt) are left out, and a prayer whose footnote gives directions
 * with them. Every prayer is counted, so `<n>` names the book's n-th
 * prayer.
 */
function prayerBook(pages, join) {
  const isBody = (l) => fontOf(l) === 'TimesExtRoman' && l.size === 12;
  const edges = measure(pages, isBody);
  const out = [];
  const left = [];
  let part = null;
  let topic = '';
  let wasHeading = false;
  let wasPart = false;
  let cur = null;
  let n = 0;
  const close = (author) => {
    if (!cur?.run.length) {
      cur = null;
      return;
    }
    n++;
    const t = topic;
    const why =
      !PARTS[part] ? null : SKIP_TOPICS.has(t) ? `topic ${t}` : !author ? 'signed by another' : cur.direction ? 'directions in a footnote' : cur.italic && !(OCCASIONS[t] && cur.introOnly) ? 'directions or introduction' : null;
    if (!PARTS[part]) {
      // the obligatory prayers: not counted as left out of the topics
    } else if (why) left.push(`${n} (${why})`);
    else {
      out.push({
        paras: paragraphsOf(cur.run, edges, join),
        author,
        source: 'Rugăciuni Bahá’í',
        ref: { w: 'rugaciuni-bahai', s: String(n) },
        kind: 'prayer',
        ...(OCCASIONS[t] ? { occasion: OCCASIONS[t] } : {}),
      });
    }
    cur = null;
  };
  for (const page of pages) {
    // the author line sits a little below the prayer's last line: keep it after
    const lines = rows(page.lines).sort((a, b) => a.top + (a.size === 7 ? 3 : 0) - (b.top + (b.size === 7 ? 3 : 0)) || a.x0 - b.x0);
    for (const l of lines) {
      const f = fontOf(l);
      const t = l.text.trim();
      const heading = f === 'TimesExtRoman' && (l.size === 14.5 || l.size === 13);
      const wasPartBefore = wasPart;
      if (!(f === 'TimesExtRoman' && l.size === 11)) wasPart = false;
      if (f === 'TimesExtRoman' && l.size === 11) {
        close(null);
        // a part's title can run over two lines ("RUGĂCIUNI ŞI TABLETE PENTRU" / "OCAZII SPECIALE")
        part = wasPartBefore ? part + key(t) : key(t);
        wasPart = true;
        if (!Object.keys(PARTS).some((k) => k.startsWith(part))) throw new Error(`prayer book: unknown part "${t}"`);
        wasHeading = false;
        continue;
      }
      if (heading) {
        if (cur?.run.length) close(null);
        cur = null;
        topic = wasHeading ? topic + key(t) : key(t);
        wasHeading = true;
        continue;
      }
      wasHeading = false;
      if (!part || l.top > 430 || /18thCentury|rosette/.test(f)) continue; // page numbers, running feet, ornaments
      cur ??= { run: [], italic: false, introOnly: true, direction: false };
      if (/SC700/.test(f) && l.size === 7 && l.x0 > 100) {
        if (!cur.run.length && cur.italic) cur = null; // a quotation signed on its own
        else close(authorOf(t) ?? null);
        continue;
      }
      if (f === 'TimesExtRoman' && l.size <= 10) {
        if (DIRECTION.test(t)) cur.direction = true;
        continue; // a footnote
      }
      if (isBody(l)) cur.run.push({ line: l, page: page.page });
      else {
        cur.italic = true; // directions, an introduction
        if (cur.run.length) cur.introOnly = false;
      }
    }
  }
  return { prayers: out, left };
}

/* ------------------------------------------- the prayers of ‘Abdu’l-Bahá */

/**
 * Prayers the book's other half does not leave out: by its place in the
 * book, a prayer for the departed (as the prayer book's topic "Pentru cei
 * răposaţi" is left out).
 */
const ABDUL_BAHA_DEPARTED = new Set([]);

/**
 * Rugăciuni de ‘Abdu’l‑Bahá: "Douăzeci și șase de rugăciuni revelate de
 * ‘Abdu’l‑Bahá" and "Alte rugăciuni revelate de ‘Abdu’l‑Bahá". Each prayer
 * opens with a decorated capital (its own line in the PDF, beside the
 * prayer's first three lines), which is put back at the start of the
 * prayer. Footnotes (11 pt), the parts' titles and the contents are left
 * out. `<n>` names the book's n-th prayer.
 */
function abdulBahaPrayers(join) {
  const pages = pdfLines(PDFS.abdulBaha[0]);
  const isBody = (l) => fontOf(l) === 'AGaramondPro-Regular' && l.size === 12;
  const edges = measure(pages, isBody);
  const prayers = [];
  for (const page of pages) {
    if (page.lines.some((l) => l.text.trim() === 'CUPRINS')) break;
    const lines = rows(page.lines.filter((l) => !/Rothenburg/.test(fontOf(l))));
    for (const cap of page.lines.filter((l) => /Rothenburg/.test(fontOf(l)))) {
      const first = lines.filter((l) => isBody(l) && l.x0 >= cap.x1 - 2 && l.top >= cap.top - 25 && l.top <= cap.top + 2).sort((a, b) => a.top - b.top)[0];
      if (!first) throw new Error(`‘Abdu’l-Bahá: no line for the capital on page ${page.page}`);
      first.text = cap.text.trim() + first.text.trimStart();
      first.opens = true;
    }
    for (const l of lines) {
      if (!isBody(l)) continue;
      if (l.opens) prayers.push([]);
      prayers.at(-1)?.push({ line: l, page: page.page });
    }
  }
  const out = [];
  const left = [];
  prayers.forEach((run, i) => {
    const n = i + 1;
    if (ABDUL_BAHA_DEPARTED.has(n)) return left.push(`${n} (for the departed)`);
    out.push({
      paras: paragraphsOf(run, edges, join),
      author: AUTHORS.abdulBaha,
      source: 'Rugăciuni de ‘Abdu’l‑Bahá',
      ref: { w: 'rugaciuni-abdul-baha', s: String(n) },
      kind: 'prayer',
      credit: 'rugaciuni-abdul-baha',
    });
  });
  return { prayers: out, left };
}

/* ------------------------------------------------------------ the fill */

/** Letters alone, in runs of four words: to find a passage given twice. */
const shingles = (s) => {
  // diacritics dropped: the books spell ș/ş, ț/ţ, ă/ã differently
  const w = s.toLowerCase().normalize('NFD').replace(/\p{M}/gu, '').replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};
/** Addressed to God (the Divine pronoun in the second person, capitalised within a sentence): a prayer, not a quote. */
const ADDRESSED = /(?<![.!?„”"]\s)(?<=\s)(Tu|Tine|Ta|Tău|Tale|Tăi|Ție|Ţie|Ți|Ţi|Te)\b/gu;
const addressed = (p) => /^(O,? (Dumnezeul|Dumnezeule|DUMNEZEULE|Doamne|Domnul|Tu)\b|Lăudat fii|Preamărit fii|Slăvit fii|Laudă Ție|Laudă Ţie|Te implor)/u.test(p) || (p.match(ADDRESSED) ?? []).length >= 2;
/** A paragraph that can stand alone: it starts a sentence and ends one. */
const standsAlone = (p) => /^[„"«(]?\p{Lu}/u.test(p) && /[.!?”»"…)]$/u.test(p);

/** The tablets of Tabletele lui Bahá’u’lláh, by number (its contents). */
const TABLETS = [
  null,
  'Lawḥ-i-Karmil',
  'Lawḥ-i-Aqdas',
  'Bishárát',
  'Ṭarázát',
  'Tajallíyát',
  'Kalimát-i-Firdawsíyyih',
  'Lawḥ-i-Dunyá',
  'Ishráqát',
  'Lawḥ-i-Ḥikmat',
  'Aṣl-i-Kullu’l-Khayr',
  'Lawḥ-i-Maqṣúd',
  'Súriy-i-Vafá',
  'Lawḥ-i-Siyyid-i-Mihdíy-i-Dahají',
  'Lawḥ-i-Burhán',
  'Kitáb-i-‘Ahd',
  'Lawḥ-i-Arḍ-i-Bá',
  'Fragmente din alte Tablete',
];

/**
 * Tabletele lui Bahá’u’lláh, to fill the year: the tablets, each after a
 * title page (its number, its name); their paragraphs, numbered in the
 * margin (9 pt). Left out: the lines in italics above a tablet (an
 * introduction, an invocation), headings in bold, footnotes (10 pt) and
 * the notes after the last tablet.
 */
function tabletParagraphs(join) {
  const pages = pdfLines(PDFS.tablets[0]);
  const isBody = (l) => fontOf(l) === 'EBGaramond' && l.size === 12;
  const edges = measure(pages, isBody);
  const units = [];
  let tablet = 0;
  let run = null;
  const flush = () => {
    if (run?.lines.length) units.push({ tablet, numbers: run.numbers, paras: paragraphsOf(run.lines, edges, join), at: run.lines[0] });
    run = null;
  };
  for (const page of pages) {
    const no = page.lines.find((l) => /Himalaya/.test(fontOf(l)));
    if (no) {
      flush();
      tablet = Number(no.text.trim());
      continue;
    }
    if (!tablet) continue;
    if (page.lines.some((l) => /^Note și referințe/i.test(l.text.trim()) && l.size > 12)) {
      flush();
      break;
    }
    const numbers = page.lines.filter((l) => l.size === 9 && /^\d+$/.test(l.text.trim()));
    for (const l of rows(page.lines.filter((x) => !(x.size === 9 && /^\d+$/.test(x.text.trim()))))) {
      if (bold(l) || italic(l)) {
        flush(); // a heading, an introduction
        continue;
      }
      if (!isBody(l)) continue;
      run ??= { lines: [], numbers: [] };
      run.lines.push({ line: l, page: page.page });
      const m = numbers.find((x) => Math.abs(x.top - l.top) < 15 && !x.used);
      if (m) {
        m.used = true;
        run.numbers.push({ no: Number(m.text.trim()), top: l.top, page: page.page });
      }
    }
  }
  flush();
  // a run holds the paragraphs between two headings; each paragraph is a unit, named by its number
  const out = [];
  for (const u of units) {
    u.paras.forEach((p, i) => {
      const no = u.numbers[i]?.no;
      out.push({ tablet: u.tablet, no, p });
    });
  }
  return out;
}

/**
 * The fill: paragraphs of Tabletele lui Bahá’u’lláh (tablets 1–16; the
 * seventeenth is "Fragmente din alte Tablete", excerpts, and is left out).
 * Left out: a paragraph that does not start and end a sentence, one
 * addressed to God, and any passage given in the texts above.
 */
function tabletFill(given, join) {
  const out = [];
  const left = { notAlone: 0, toGod: 0, overlap: 0 };
  const counter = {};
  for (const u of tabletParagraphs(join)) {
    if (u.tablet >= 17) continue;
    const n = (counter[u.tablet] = (counter[u.tablet] ?? 0) + 1);
    if (!standsAlone(u.p)) {
      left.notAlone++;
      continue;
    }
    if (addressed(u.p)) {
      left.toGod++;
      continue;
    }
    const sh = shingles(u.p);
    if (sh.filter((x) => given.has(x)).length > sh.length * 0.2) {
      left.overlap++;
      continue;
    }
    out.push({
      paras: [u.p],
      author: AUTHORS.bahaullah,
      source: `Tabletele lui Bahá’u’lláh, ${TABLETS[u.tablet]}, ${n}`,
      ref: { w: 'tabletele-lui-bahaullah', s: `${u.tablet}.${n}` },
      kind: 'quote',
      fill: true,
      credit: 'tabletele-lui-bahaullah',
    });
  }
  return { fill: out, left };
}

export async function load() {
  for (const [file, url] of Object.values(PDFS)) await cached(file, url);
  const notes = [];
  const { repairs, pages: bookPages } = repairedLines(PDFS.prayers[0], 'TimesExtRoman');
  notes.push(`prayer book: capitals given back to the body font's glyphs ${JSON.stringify(repairs)}`);
  const all = [PDFS.hiddenWords, PDFS.abdulBaha, PDFS.tablets, PDFS.divinePlan].flatMap(([file]) => pdfLines(file).flatMap((p) => p.lines.map((l) => l.text)));
  all.push(...bookPages.flatMap((p) => p.lines.map((l) => l.text)));
  const { join, decisions } = joiner(all);

  const hw = hiddenWords(join);
  const book = prayerBook(bookPages, join);
  const ab = abdulBahaPrayers(join);
  const fill = tabletFill(new Set([...hw, ...book.prayers, ...ab.prayers].flatMap((t) => shingles(t.paras.join(' ')))), join);
  const texts = [...hw, ...book.prayers, ...ab.prayers, ...fill.fill];
  sourced(texts, {
    'hidden-words': PDFS.hiddenWords[0],
    'rugaciuni-bahai': PDFS.prayers[0],
    'rugaciuni-abdul-baha': PDFS.abdulBaha[0],
    'tabletele-lui-bahaullah': PDFS.tablets[0],
  });
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'rugaciuni-bahai');

  notes.push(`Hidden Words: ${hw.filter((t) => t.ref.s.startsWith('ar-')).length} Arabic, ${hw.filter((t) => t.ref.s.startsWith('fa-')).length} Persian`);
  notes.push(`prayer book: ${book.prayers.length} prayers kept, ${twins} printed word for word in a numbered work; left out ${book.left.length}: ${book.left.join(', ')}`);
  notes.push(`Rugăciuni de ‘Abdu’l-Bahá: ${ab.prayers.length} prayers kept${ab.left.length ? `; left out ${ab.left.join(', ')}` : ''}`);
  notes.push(`fill: ${fill.fill.length} paragraphs of Tabletele lui Bahá’u’lláh (left out: ${fill.left.notAlone} not standing alone, ${fill.left.toGod} addressed to God, ${fill.left.overlap} given above)`);
  notes.push(`line-end hyphens kept: ${decisions.filter((d) => d.keep).length}, joined: ${decisions.filter((d) => !d.keep).length}`);
  if (process.env.RO_DEBUG) globalThis.roDebug = { decisions, book, ab, tablets: tabletParagraphs(join) };
  return { texts, notes };
}
