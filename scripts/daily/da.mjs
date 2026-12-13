/**
 * Danish — Dansk Bahá’í Forlag, the publishing house of the Bahá’í
 * community of Denmark (Bahá’í Samfundet i Danmark, bahai.dk: "Dansk
 * Bahá'í Forlag stiller de autoriserede danske oversættelser af en række
 * bahá'í skrifter til rådighed i elektronisk form"), whose library
 * bahai.dk/litteratur gives each book as a PDF:
 *  - De Skjulte Ord (The Hidden Words, 2025),
 *  - Glimt fra Bahá’u’lláhs Skrifter: 59 sections of Gleanings under
 *    Gleanings' numbers, some of them shortened (as the book prints them),
 *    then extracts from the later Tablets — left out: Bahá’u’lláhs Tavler
 *    gives those tablets whole, in a newer translation,
 *  - Uddrag af ‘Abdu’l-Bahás skrifter: 29 sections of the Selections under
 *    the Selections' numbers (then extracts from Some Answered Questions
 *    and The Secret of Divine Civilization, not needed for the year),
 *  - Uddrag fra Bábs skrifter: two passages (its prayers: the prayer book
 *    gives the Báb's prayers),
 *  - Bahá’í bønner (the prayer book, 2025),
 *  - to fill the year: paragraphs of Bahá’u’lláhs Tavler (Tablets of
 *    Bahá’u’lláh, 2023).
 * The site states no terms of use; the books print "© 2025 Dansk Bahá'í
 * Forlag" and the like, and the site's footer "© Bahai.dk".
 */
import { cached, pdfLines, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

const UP = 'https://www.bahai.dk/litteratur/wp-content/uploads/';
/** The library's file names, as its links give them. */
const PDFS = {
  hiddenWords: ['da/De-Skjulte-Ord-online2.pdf', `${UP}2025/08/De-Skjulte-Ord-online2.pdf`],
  glimt: ['da/Glimt-fra-Baha-u-llahs-Skrifter.pdf', `${UP}2016/10/Glimt-fra-Bah%C3%A1ull%C3%A1hs-Skrifter.pdf`],
  abdulBaha: ['da/Uddrag-af-Abdul-Bahas-skrifter.pdf', `${UP}2016/10/Uddrag-af-Abdul-Bah%C3%A1s-skrifter.pdf`],
  bab: ['da/Uddrag-af-Babs-skrifter.pdf', `${UP}2016/10/Uddrag-af-B%C3%A1bs-skrifter.doc.pdf`],
  prayers: ['da/Bahai-Boenner-online.pdf', `${UP}2025/08/Bahai-Boenner-online.pdf`],
  tablets: ['da/Bahaullahs-Tavler-online2.pdf', `${UP}2023/12/Bahaullahs-Tavler-online2.pdf`],
};
const PUBLISHER = 'Dansk Bahá’í Forlag';
const LABEL = 'bahai.dk/litteratur';

export const language = {
  code: 'da',
  name: 'Dansk',
  dir: 'ltr',
  credit: 'bahai-boenner',
  // each book, with its own copyright line; the two without one carry the
  // footer of bahai.dk, the community's site that presents the library
  credits: {
    'de-skjulte-ord': { name: 'De Skjulte Ord', publisher: PUBLISHER, url: PDFS.hiddenWords[1], label: LABEL, notice: "© 2025 Dansk Bahá'í Forlag" },
    glimt: { name: 'Glimt fra Bahá’u’lláhs Skrifter', publisher: PUBLISHER, url: PDFS.glimt[1], label: LABEL, notice: '© Bahai.dk' },
    'abdul-bahas-skrifter': { name: 'Uddrag af ‘Abdu’l-Bahás skrifter', publisher: PUBLISHER, url: PDFS.abdulBaha[1], label: LABEL, notice: "Copyright © Dansk Bahá'í Forlag" },
    'babs-skrifter': { name: 'Uddrag fra Bábs skrifter', publisher: PUBLISHER, url: PDFS.bab[1], label: LABEL, notice: '© Bahai.dk' },
    'bahai-boenner': { name: 'Bahá’í bønner', publisher: PUBLISHER, url: PDFS.prayers[1], label: LABEL, notice: "© 2025 Dansk Bahá'í Forlag" },
    'bahaullahs-tavler': { name: 'Bahá’u’lláhs Tavler', publisher: PUBLISHER, url: PDFS.tablets[1], label: LABEL, notice: '© 2023 Dansk Bahá’í Forlag' },
  },
};

const AUTHORS = { bahaullah: 'Bahá’u’lláh', abdulBaha: '‘Abdu’l-Bahá', bab: 'Báb' };

/* ----------------------------------------------------------------- PDF */

const fontOf = (l) => l.font.replace(/^[A-Z]{6}\+/, '');
const isItalic = (l) => /Italic/.test(fontOf(l));
const isBold = (l) => /Bold/.test(fontOf(l));
/** Justification spaces. */
const tidy = (s) => s.replace(/\s+/g, ' ').trim();
const isCaps = (s) => s === s.toUpperCase() && /\p{Lu}{3}/u.test(s);

/**
 * The pieces of one line (pdfLines splits a line where justification left
 * wide spaces), joined left to right — only pieces of one size, so a
 * paragraph number in the margin stays apart.
 */
function joinPieces(lines) {
  const out = [];
  for (const l of [...lines].sort((a, b) => a.top - b.top || a.x0 - b.x0)) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 1 && last.size === l.size && l.x0 >= last.x1 - 1) {
      last.text = `${last.text.replace(/\s+$/, '')} ${l.text.replace(/^\s+/, '')}`;
      last.x1 = l.x1;
    } else out.push({ ...l });
  }
  return out;
}

const read = {};
/** A book's pages, its lines in reading order. */
async function pages(key) {
  if (!read[key]) {
    await cached(...PDFS[key]);
    read[key] = pdfLines(PDFS[key][0]).map((p) => ({ ...p, lines: joinPieces(p.lines) }));
  }
  return read[key];
}

/* ------------------------------------------------- words broken at a line's end */

/** Every word the books print whole on a line: to tell the layout's hyphen from the word's own. */
const lexicon = new Set();
const bare = (w) => w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
function learn(book) {
  for (const p of book) {
    let broken = false;
    for (const l of p.lines) {
      const ws = tidy(l.text).split(' ');
      ws.forEach((w, i) => {
        if ((i === 0 && broken) || (i === ws.length - 1 && /\p{L}-$/u.test(w))) return;
        if (bare(w)) lexicon.add(bare(w));
      });
      broken = /\p{L}-$/u.test(tidy(l.text));
    }
  }
}

/** A transliterated name ("Bahá’í-", "Iráq-"): its hyphens are its own. */
const TRANSLIT = /[áíúÁÍÚḥḤṭṬṣṢẓẒḍḌ’‘']/;
const hyphens = { joined: 0, kept: 0, guessed: [] };
/**
 * Two lines of a paragraph, one after the other. A word the layout broke
 * at the line's end ("Retfærdig-" / "hed") is joined; a hyphen that belongs
 * to the word ("Bahá’í-" / "samfundet", "Iráq-" / "i-‘Arab", "ikke-" /
 * "eksisterende") stays. The books decide: the word as they print it
 * elsewhere, whole or with its hyphen; else the layout's hyphen is taken
 * (and counted, to be looked at).
 */
function glue(a, b) {
  if (!a) return b;
  if (!b) return a;
  const m = a.match(/(\S*\p{L})-$/u);
  const n = b.match(/^(\S+)/u);
  if (!m || !/^\p{L}/u.test(b)) return `${a} ${b}`;
  const x = m[1].replace(/^[^\p{L}]+/u, '');
  const y = n[1].replace(/[^\p{L}]+$/u, '');
  const keep = () => (hyphens.kept++, a + b);
  const whole = lexicon.has(bare(x + y));
  if (!whole && (lexicon.has(bare(`${x}-${y}`)) || /^\p{Lu}/u.test(y) || TRANSLIT.test(x) || /^\p{L}{1,2}-/u.test(n[1]))) return keep();
  hyphens.joined++;
  if (!whole) hyphens.guessed.push(`${x}-${y}`);
  return a.slice(0, -1) + b;
}
const joinLines = (lines) => lines.reduce((s, l) => glue(s, tidy(l)), '');

/* -------------------------------------------------------- the Hidden Words */

/**
 * De Skjulte Ord: "Første del – fra arabisk", "Anden del – fra persisk";
 * each Hidden Word a number and its invocation in italics ("1  Oh Åndens
 * Søn!", sometimes on two lines), then its text. Left out: the italic
 * lines that lead into some of the Persian ones ("I den ottende af de mest
 * hellige linjer…"), the opening lines in capitals and the closing words —
 * as English leaves them out.
 */
async function hiddenWords() {
  const book = await pages('hiddenWords');
  const all = [];
  let part = null;
  let cur = null;
  for (const p of book) {
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (!t || (l.size <= 10 && /^\d+$/.test(t))) continue; // page number
      if (/^Første del – fra arabisk$/.test(t)) part = 'ar';
      else if (/^Anden del – fra persisk$/.test(t)) part = 'fa';
      if (!part || /^(Første|Anden) del/.test(t)) continue;
      const m = isItalic(l) && t.match(/^(\d+) (\S.*)$/);
      if (m) {
        all.push((cur = { part, no: Number(m[1]), inv: [t.slice(m[1].length + 1)], body: [] }));
        continue;
      }
      if (isItalic(l)) {
        if (cur && !cur.body.length && l.x0 > 40) cur.inv.push(t);
        else cur = null; // a line leading into the next one, or the closing words
        continue;
      }
      if (!cur || isCaps(t)) {
        cur = null;
        continue;
      }
      if (l.x0 < 40 || !cur.body.length) cur.body.push([t]);
      else cur.body.at(-1).push(t);
    }
  }
  const ar = all.filter((h) => h.part === 'ar');
  const fa = all.filter((h) => h.part === 'fa');
  if (ar.length !== 71 || fa.length !== 82 || !all.every((h, i) => h.no === (h.part === 'ar' ? i + 1 : i - 70))) throw new Error(`da: Hidden Words: ${ar.length} + ${fa.length}`);
  return all.map((h) => ({
    paras: [joinLines(h.inv), ...h.body.map(joinLines)],
    author: AUTHORS.bahaullah,
    source: `De Skjulte Ord, ${h.part === 'ar' ? 'fra arabisk' : 'fra persisk'}, nr. ${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
    kind: 'quote',
    credit: 'de-skjulte-ord',
  }));
}

/* ------------------------------------------------------------- Gleanings */

const romanValue = (r) => {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let n = 0;
  for (let i = 0; i < r.length; i++) n += v[r[i]] < (v[r[i + 1]] ?? 0) ? -v[r[i]] : v[r[i]];
  return n;
};

/**
 * Glimt fra Bahá’u’lláhs Skrifter: sections that open with Gleanings'
 * number ("XIII. Tænk på fortiden…"), paragraphs set apart by space; a
 * paragraph runs on over a page when the page's last line is full. The
 * extracts from the Tablets after the last section (under headings) are
 * not read. Each section was read against English under its number: all
 * agree but the last, which the book prints as CLXV and which is Gleanings
 * CLXVI ("Den der gør krav på en åbenbaring direkte fra Gud før udgangen
 * af fulde tusind år" — "Whoso layeth claim to a Revelation direct from
 * God, ere the expiration of a full thousand years"): it is named as
 * CLXVI, its label keeps the book's number.
 */
const PRINTED_AS = { CLXV: { opens: /^Den der gør krav på en åbenbaring direkte fra Gud før udgangen af fulde tusind år/, no: 166 } };
async function gleanings() {
  const book = await pages('glimt');
  const paras = [];
  let prev = null;
  stop: for (const p of book) {
    p.lines.forEach((l, i) => (l.first = i === 0));
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (!t || (l.top > 760 && /^\d+$/.test(t)) || /^GLIMT FRA/.test(t)) continue;
      if (l.x0 > 100) {
        if (paras.length) break stop; // the first heading: the extracts begin
        continue;
      }
      // once (CIV) a section's number follows the line before it without the space
      const numbered = /^[IVXLC]+\. /.test(t) && /[.!?'’"”]$/.test(tidy(prev?.text ?? ''));
      const fresh = !prev || numbered || (l.first ? prev.x1 < 480 : l.top - prev.top > 20);
      if (fresh) paras.push([t]);
      else paras.at(-1).push(t);
      prev = l;
    }
  }
  const sections = [];
  for (const lines of paras) {
    const t = joinLines(lines);
    const m = t.match(/^([IVXLC]+)\. (.*)$/);
    if (m) {
      const fix = PRINTED_AS[m[1]];
      if (fix && !fix.opens.test(m[2])) throw new Error(`da: Glimt ${m[1]} no longer opens as it did: read its number against English again`);
      sections.push({ no: fix ? fix.no : romanValue(m[1]), roman: m[1], paras: [m[2]] });
    } else if (sections.length) sections.at(-1).paras.push(t);
    else throw new Error(`da: Glimt opens without a section: ${t.slice(0, 40)}`);
  }
  if (sections.length !== 59 || !sections.every((s, i) => i === 0 || s.no > sections[i - 1].no)) throw new Error(`da: Glimt: ${sections.length} sections`);
  return sections.map((s) => ({
    paras: s.paras,
    author: AUTHORS.bahaullah,
    source: `Glimt fra Bahá’u’lláhs Skrifter, ${s.roman}`,
    ref: { w: 'gleanings', s: String(s.no) },
    kind: 'quote',
    credit: 'glimt',
  }));
}

/* ------------------------------------------------- ‘Abdu’l-Bahá's Selections */

/**
 * Uddrag af ‘Abdu’l-Bahás skrifter, its first part ("Udvalg af ‘Abdu’l-
 * Bahás skrifter", pages 4–32): sections that open with the Selections'
 * number ("1. Oh verdens folk!…"; once "2o." for 20, as printed). A
 * paragraph begins on an indented line (where indented lines follow one
 * another, after one that ends a sentence). Footnotes (smaller type) are
 * left out. The italic line after section 235 introduces the Tablet of
 * Visitation that follows it — left out, as English leaves it out. The
 * book's typing slips ("menneske1ige", "0h Guds tjenerinde") stay.
 */
async function selections() {
  const book = await pages('abdulBaha');
  const sections = [];
  let cur = null;
  let prev = null;
  for (const p of book.slice(3, 32)) {
    for (const l of p.lines) {
      const raw = l.text;
      const t = tidy(raw);
      if (!t || l.size < 11.5 || /^Courier/.test(fontOf(l)) || /^UDVALG AF/.test(t)) continue;
      const m = t.match(/^(\d[\do]*)\. (.*)$/);
      if (m && l.x0 < 75) {
        sections.push((cur = { no: Number(m[1].replace(/o/g, '0')), paras: [[m[2]]] }));
        prev = { indented: false, t };
        continue;
      }
      if (isItalic(l)) cur = null; // the Tablet of Visitation's preface: the rest is that tablet
      if (!cur) continue;
      const indented = l.x0 > 80 || /^\s{2,}/.test(raw);
      if (indented && (!prev.indented || /[.!?:;]['’”"]?$/.test(prev.t))) cur.paras.push([t]);
      else cur.paras.at(-1).push(t);
      prev = { indented, t };
    }
  }
  if (sections.length !== 29 || !sections.every((s, i) => i === 0 || s.no > sections[i - 1].no)) throw new Error(`da: Selections: ${sections.length} sections`);
  return sections.map((s) => ({
    paras: s.paras.map(joinLines),
    author: AUTHORS.abdulBaha,
    source: `Uddrag af ‘Abdu’l-Bahás skrifter, ${s.no}`,
    ref: { w: 'selections-abdul-baha', s: String(s.no) },
    kind: s.no === 235 ? 'prayer' : 'quote',
    credit: 'abdul-bahas-skrifter',
  }));
}

/* ----------------------------------------------------------------- the Báb */

/**
 * Uddrag fra Bábs skrifter: two passages on its first page, each signed
 * "Báb" at the right; paragraphs begin indented or after a space. The
 * prayers on its second page are left out (the prayer book gives the
 * Báb's prayers; load() checks that it has these).
 */
async function bab() {
  const [first, second] = await pages('bab');
  const read = (lines) => {
    const out = [];
    let cur = null;
    let prev = null;
    for (const l of lines) {
      const t = tidy(l.text);
      if (!t || isCaps(t)) continue;
      if (l.x0 > 400) {
        if (cur) out.push(cur.map(joinLines));
        cur = null;
        prev = null;
        continue;
      }
      if (!cur) cur = [[t]];
      else if (/^\s{2,}/.test(l.text) || l.top - prev.top > 20) cur.push([t]);
      else cur.at(-1).push(t);
      prev = l;
    }
    return out;
  };
  const passages = read(first.lines);
  if (passages.length !== 2) throw new Error(`da: Báb: ${passages.length} passages`);
  return {
    quotes: passages.map((paras, i) => ({ paras, author: AUTHORS.bab, source: 'Uddrag fra Bábs skrifter', ref: { w: 'uddrag-fra-babs-skrifter', s: String(i + 1) }, kind: 'quote', credit: 'babs-skrifter' })),
    prayers: read(second.lines),
  };
}

/* ------------------------------------------------------------ prayer book */

const PARTS = {
  'OBLIGATORISKE BØNNER': 'obligatory',
  'ALMENE BØNNER': 'general',
  'BØNNER TIL SÆRLIGE LEJLIGHEDER': 'occasional',
  'SÆRLIGE TAVLER': 'special',
  'SUPPLERENDE BØNNER AF ‘ABDU’L-BAHÁ': 'additional',
};
/** Left out, as English leaves them out: the departed, marriage, the Long Healing Prayer, the Tablets of the Divine Plan's prayers (each printed under whom it was revealed for, most with a direction). */
const SKIP_TOPICS = new Set(['DE AFDØDE', 'ÆGTESKAB']);
const SKIP_SUBTOPICS = new Set(['DEN LANGE BØN FOR HELBREDELSE', 'BØNNER FOR UNDERVISNING FRA DEN GUDDOMMELIGE PLANS TAVLER']);
const OCCASIONS = { FASTEN: 'fast', INDSKUDSDAGE: 'intercalary', 'NAW-RÚZ': 'naw-ruz' };
/** Italic lines before a prayer that tell how or when to say it. */
const DIRECTION = /:\s*\)?$|\b(fremsig|fremsige|denne bøn|læse?s? denne)\b/i;
const authorOf = (t) => (/Bahá.u.lláh/.test(t) ? AUTHORS.bahaullah : /Abdu.l-Bahá/.test(t) ? AUTHORS.abdulBaha : /^Báb\b/.test(t) ? AUTHORS.bab : null);

/**
 * Bahá’í bønner: parts (14 pt capitals), topics (12 pt) and sub-topics
 * (11 pt capitals); each prayer ends with its author, in italics at the
 * right. A paragraph begins on an indented line. The running heads, page
 * numbers and footnotes (8 pt) are left out. Italic lines before a prayer
 * that tell how or when to say it ("…og sige:", "fremsig da denne bøn"),
 * or between two prayers, or within one, are a direction: that prayer is
 * left out, as English leaves such prayers out. The italic words that open
 * a topic (a quotation on the Fund, the Fast, Ḥuqúqu’lláh; a line on the
 * Intercalary Days) are an introduction, not a direction. A prayer set in
 * verse (one in the supplement: "Åh Herre, så rig på gaver…") keeps its
 * lines, each a paragraph, as English gives the same prayer. Prayers are
 * numbered in the book's order (all of them, also those left out).
 */
async function prayerBook() {
  const book = await pages('prayers');
  const items = [];
  let part = null;
  let topic = null;
  let sub = null;
  let head = null; // the heading being read: { size, lines }
  let cur = null;
  let pending = [];
  let afterHeading = false;
  let count = 0;
  let footnotes = 0;
  const close = (author) => {
    if (cur?.paras.length) items.push({ ...cur, author });
    cur = null;
  };
  const heading = () => {
    if (!head) return;
    const t = head.lines.join(' ');
    if (head.size >= 14) {
      part = PARTS[t] ?? (/^ALFABETISK INDEKS/.test(t) ? 'end' : part);
      topic = null;
      sub = null;
    } else if (head.size >= 12) {
      topic = t;
      sub = null;
    } else sub = t;
    head = null;
    afterHeading = true;
    pending = [];
  };
  for (const p of book.slice(9)) {
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (!t) continue;
      if (l.size <= 10 && (l.top < 30 || (l.top > 415 && /^\d+$/.test(t)))) continue; // running head, page number
      if (l.size <= 9) {
        footnotes++;
        continue;
      }
      const capsHeading = !isItalic(l) && isCaps(t) && (l.size >= 12 || l.x0 < 60 || l.x0 > 70 || !cur);
      if (capsHeading || l.size >= 12) {
        if (cur) close(null); // a prayer without an author
        if (head && head.size !== l.size) heading();
        head ??= { size: l.size, lines: [] };
        head.lines.push(t);
        continue;
      }
      heading();
      if (part === 'end') break;
      if (isItalic(l) && l.x0 > 180) {
        close(authorOf(t) ?? t);
        pending = [];
        afterHeading = false;
        continue;
      }
      if (isItalic(l)) {
        if (cur) cur.noted = true; // a direction within the prayer
        else pending.push(t);
        continue;
      }
      if (!cur) {
        const intro = pending.join(' ');
        cur = { no: ++count, part, topic, sub, paras: [], ends: [], noted: pending.length > 0 && (!afterHeading || DIRECTION.test(intro)) };
        pending = [];
        afterHeading = false;
      }
      const indented = l.x0 >= 58 && l.x0 <= 75;
      if (!cur.paras.length || indented) {
        cur.paras.push([t]);
        cur.ends.push([]);
      } else cur.paras.at(-1).push(t);
      cur.ends.at(-1).push(l.x1);
    }
    if (part === 'end') break;
  }
  const left = { obligatory: 0, special: 0, topics: 0, noted: [], noAuthor: [] };
  const verse = [];
  const prayers = [];
  for (const it of items) {
    if (it.part === 'obligatory' || it.part === 'special') left[it.part]++;
    else if (SKIP_TOPICS.has(it.topic) || SKIP_SUBTOPICS.has(it.sub)) left.topics++;
    else if (it.noted) left.noted.push(it.no);
    else if (!AUTHORS_SET.has(it.author)) left.noAuthor.push(`${it.no} (${it.author ?? 'none'})`);
    else
      prayers.push({
        paras: inVerse(it.ends) ? (verse.push(it.no), verseLines(it.paras, it.ends)) : it.paras.map(joinLines),
        author: it.author,
        source: 'Bahá’í bønner',
        ref: { w: 'bahai-boenner', s: String(it.no) },
        kind: 'prayer',
        ...(OCCASIONS[it.topic] ? { occasion: OCCASIONS[it.topic] } : {}),
        topic: it.topic,
      });
  }
  return { prayers, count, left, verse, footnotes };
}
const AUTHORS_SET = new Set(Object.values(AUTHORS));
/**
 * Where each line ends (by paragraph): prose fills its lines to the right
 * margin save at a paragraph's end; verse lines stop short — here more
 * than three in ten of the lines within paragraphs.
 */
function inVerse(ends) {
  const right = Math.max(...ends.flat());
  const inner = ends.flatMap((e) => e.slice(0, -1));
  return inner.length >= 5 && inner.filter((x) => x < right - 25).length > inner.length * 0.3;
}
/**
 * The lines of a verse: a printed line that reaches the margin (or breaks
 * a word) runs on into the next; one that stops short ends a line of verse.
 */
function verseLines(paras, ends) {
  const right = Math.max(...ends.flat());
  const out = [];
  paras.forEach((lines, k) => {
    let cur = [];
    lines.forEach((t, i) => {
      cur.push(t);
      if (i === lines.length - 1 || (ends[k][i] < right - 2 && !/-$/.test(t))) {
        out.push(joinLines(cur));
        cur = [];
      }
    });
  });
  return out;
}

/* --------------------------------------------------------------- the fill */

/** Letters alone, in runs of four words: to find a passage given twice. */
const shingles = (s) => {
  const w = s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};
/** Addressed to God (a prayer, not a quote): "Du", "Dig", "Din" in capitals within a sentence. */
const ADDRESSED = /^(Oh (Gud|Herre|min Gud|min Herre|Du)\b|(Æret|Lovpriset|Forherliget|Herliggjort|Helliget|Priset|Lovet) (være|er) Du|Jeg (bønfalder|beder|anråber|påkalder) Dig)|[\p{L},;–] (Du|Dig|Din|Dit|Dine)\b/u;
/**
 * A paragraph that points back to what went before it ("den omtalte
 * person"), leads into a quotation, or only says what the tablet is
 * ("DETTE er en Tavle, som … har nedsendt … til ære for ham, der…").
 */
const POINTS_BACK =
  /^(Og |Men |Dog |Thi |For |Så |Derfor|Følgelig|Desuden|Ligeledes|Endvidere|Ydermere|Således|Altså|Også |Hvad angår|Med hensyn til|Angående|Vedrørende|Efter |For det (første|andet|tredje|fjerde|femte|sjette)|Som svar|Du (spurgte|har spurgt)|Dette er (de|det) |Disse |Den (første|anden|tredje|fjerde|femte|sjette|syvende|ottende|niende|tiende)\b|[“"‘’”„»«])|^[^.!?]*\b(desuden|dette emne|denne sag|dette spørgsmål)\b|\b(førnævnte|ovennævnte|ovenstående|følgende (passage|ord|vers)|(den|det|de) omtalte)\b|^(DETTE|Dette) er en (Tavle|Epistel)\b[^.!?]*[.!?]$/;
/**
 * Letters and greetings to the one the tablet was sent to ("dit brev",
 * "Overbring Mine hilsener"), a vocative to one named person ("Oh
 * Maqṣúd!", "OH ḤUSAYN!"; not "Oh Bayánens folk!" or "Oh I Mine Aghsán…"),
 * blessings that close a tablet ("Må Hans herlighed hvile på dig…"), and the
 * words of Bahá’u’lláh's secretary in whose name some tablets were written
 * ("denne ydmyge tjener"; Holy Writ too, as the book's note says, but not a
 * day's quote without the tablet).
 */
const PERSONAL =
  /\b([Dd]it|[Dd]ine|[Jj]eres) (andet )?brev(e)?\b|\bbreve fra dig\b|\b([Oo]verbring|[Ss]end)\b[^.!?]*\bhils(en|ener|ner)\b|\b(dit|din) (navn|mor|moder|bror|broder|søster|fader|søn|datter|hustru|familie|slægt\w*|digt\w*|forehavende)\b|^O[Hh] (?!I )(?![^!]*\b(folk|tilhængere)\b)[^!]*[áíúḥṭṣẓḍÁÍÚḤṬṢẒḌ][^!]*!|^(Må (Hans|Min|Guds) (herlighed|ære|velsignelse)|(Hans|Min|Guds) herlighed (hvile|være)|Herligheden (hvile|være) (over|med) dig|Fred være med)|^[^.!?]*\b(hvile|være) (over|på|med) (dig|jer)\b[^.!?]*[.!]$|\b[Dd]enne (ringe|ydmyge|tjener)\b|\bTjeneren\b/u;
/** A paragraph that ends a sentence: not a lead-in to what follows it. */
const ENDS = /[.!?][”’"»]?$/;

/**
 * Bahá’u’lláhs Tavler, to fill the year: the tablets (a number "- 1 -" and
 * the name in bold), their paragraphs numbered in the margin; some tablets
 * in parts under their own headings ("Den første glade Tidende", "første
 * blad"…). A part is a text of its own; a tablet without parts gives its
 * paragraphs. Left out: the italic lines above a tablet and notes,
 * footnotes, a part that opens in its heading's sentence (a small letter),
 * a paragraph that leads into what follows or points back, one addressed to
 * God, the personal lines above — and every paragraph the book's list of
 * Shoghi Effendi's translations gives as from Gleanings (GWB) or the Hidden
 * Words (DSO): those are given above under their numbered names (Lawḥ-i-
 * Dunyá's are Gleanings XLIII; Lawḥ-i-Maqṣúd's CX, CXII, CXVII), in Glimt's
 * older translation. The list itself, and the index, are not text.
 */
async function tablets(given) {
  const book = await pages('tablets');
  // the list of Shoghi Effendi's translations: "7:4-5 … (GWB kap. 43, …)"
  const inNumbered = new Set();
  const start = book.findIndex((p) => p.lines.some((l) => /^PASSAGER/.test(tidy(l.text))));
  let entry = null;
  const flush = () => {
    if (entry && /\b(GWB|DSO)\b/.test(entry.text)) for (let n = entry.from; n <= entry.to; n++) inNumbered.add(`${entry.tablet}.${n}`);
    entry = null;
  };
  list: for (const p of book.slice(start)) {
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (/^Indeks$/i.test(t)) break list;
      const m = t.match(/^(\d+)[:-](\d+)(?:-(\d+))?(?: (.*))?$/);
      if (m && l.x0 < 60) {
        flush();
        entry = { tablet: Number(m[1]), from: Number(m[2]), to: Number(m[3] ?? m[2]), text: m[4] ?? '' };
      } else if (entry) entry.text += ` ${t}`;
    }
  }
  flush();
  const toc = new Map();
  for (const l of book[5].lines) {
    const m = tidy(l.text).match(/^(\d+)\. (.+?)(?: \d+)?$/);
    if (m) toc.set(Number(m[1]), m[2]);
  }
  // the table of contents cuts one name short ("Lawḥ-i-Siyyid-i-Mihdíy-i-D"): its heading gives the rest
  toc.set(13, 'Lawḥ-i-Siyyid-i-Mihdíy-i-Dahají (Tavle til Siyyid Mihdíy-i-Dahají)');
  const units = [];
  let tablet = null;
  let label = '';
  let unit = null;
  let para = null;
  let numbers = [];
  let started = false;
  read: for (const p of book) {
    numbers = p.lines.filter((l) => l.size <= 8 && /^\d+$/.test(tidy(l.text)));
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (!t) continue;
      if (/^PASSAGER/.test(t)) break read;
      const m = isBold(l) && t.match(/^- (\d+) -$/);
      if (m) {
        tablet = Number(m[1]);
        started = true;
        label = '';
        unit = null;
        para = null;
        continue;
      }
      if (!started || l.size <= 10 || (l.top > 540 && /^\d+$/.test(t))) continue; // running head, footnotes, margin numbers, page number
      if (isBold(l)) {
        if (/^[\p{Lu}(]/u.test(t) && (isCaps(t) || /^\(/.test(t))) continue; // the tablet's name
        label = t;
        units.push((unit = { tablet, label, paras: [], numbers: [], whole: true }));
        para = null;
        continue;
      }
      if (isItalic(l)) {
        para = { skip: true };
        continue;
      }
      const no = numbers.find((n) => Math.abs(n.top - l.top) < 1.5);
      if (no || /^\s{2,}/.test(l.text) || !para || para.skip) {
        const target = unit?.whole ? unit : units[units.push({ tablet, label: '', paras: [], numbers: [], whole: false }) - 1];
        para = { lines: [t] };
        target.paras.push(para);
        target.numbers.push(no ? Number(tidy(no.text)) : null);
      } else para.lines.push(t);
    }
  }
  const out = [];
  const left = { numbered: 0, overlap: 0 };
  for (const u of units) {
    const paras = u.paras.map((q) => joinLines(q.lines));
    if (!paras.length) continue;
    const no = u.numbers.find((n) => n != null);
    if (u.numbers.some((n) => inNumbered.has(`${u.tablet}.${n}`))) {
      left.numbered++;
      continue;
    }
    const all = paras.join(' ');
    if (/^\p{Ll}/u.test(all) || ADDRESSED.test(all) || POINTS_BACK.test(all) || PERSONAL.test(all) || !paras.every((q) => ENDS.test(q))) continue;
    const sh = shingles(all);
    if (sh.filter((s) => given.has(s)).length > sh.length * 0.2) {
      left.overlap++;
      continue;
    }
    out.push({
      paras,
      author: AUTHORS.bahaullah,
      source: `Bahá’u’lláhs Tavler, ${toc.get(u.tablet)}${u.label ? `, ${u.label}` : ''}`,
      ref: { w: 'bahaullahs-tavler', s: `${u.tablet}.${no}` },
      kind: 'quote',
      fill: true,
      credit: 'bahaullahs-tavler',
    });
  }
  return { fill: out, units: units.length, left, listed: inNumbered.size };
}

/* ---------------------------------------------------------------- load */

/** Words of four letters or more: to tell two translations of one passage. */
const content = (paras) => new Set(paras.join(' ').toLowerCase().match(/\p{L}{4,}/gu) ?? []);
const shared = (a, b) => {
  let n = 0;
  for (const w of a) if (b.has(w)) n++;
  return n / Math.max(1, a.size);
};

export async function load() {
  for (const key of Object.keys(PDFS)) learn(await pages(key));
  const hw = await hiddenWords();
  const gl = await gleanings();
  const sel = await selections();
  const babs = await bab();
  const book = await prayerBook();
  const texts = [...hw, ...gl, ...sel, ...babs.quotes, ...book.prayers];
  const notes = [];
  notes.push(`Hidden Words ${hw.length}, Glimt (Gleanings) ${gl.length}, Selections ${sel.length}, the Báb's passages ${babs.quotes.length}`);
  notes.push(
    `prayer book: ${book.count} prayers, ${book.prayers.length} kept; left out ${book.left.obligatory} obligatory, ${book.left.special} special tablets, ${book.left.topics} for the departed, marriage, the Long Healing Prayer or the Divine Plan; ` +
      `with a direction ${book.left.noted.join(', ') || 'none'}; set in verse (its lines kept) ${book.verse.join(', ') || 'none'}; without an author ${book.left.noAuthor.join(', ') || 'none'}; ${book.footnotes} footnote lines left out`,
  );
  // the Báb's prayers in the small selection: the prayer book's are the same prayers (two translations)
  const bookSets = book.prayers.filter((t) => t.author === AUTHORS.bab).map((t) => [t, content(t.paras)]);
  const found = babs.prayers.map((paras) => {
    const c = content(paras);
    const best = bookSets.map(([t, s]) => [t, shared(c, s)]).sort((a, b) => b[1] - a[1])[0];
    return `${paras[0].split(' ').slice(0, 4).join(' ')}… → ${best ? `bønner ${best[0].ref.s} (${Math.round(best[1] * 100)}%)` : 'none'}`;
  });
  notes.push(`the Báb's prayers in Uddrag fra Bábs skrifter, left out, and the prayer book's closest: ${found.join('; ')}`);
  const inBook = (t) => t.ref.w === 'bahai-boenner';
  const twins = sameAsNumbered(texts, inBook);
  notes.push(`prayers printed word for word in a numbered work: ${twins}`);
  // the fill: passages not given above
  const fill = await tablets(new Set(texts.flatMap((t) => shingles(t.paras.join(' ')))));
  // two translations of one passage do not share runs of words: compare their words too
  const quoteSets = texts.filter((t) => t.kind === 'quote').map((t) => [t, content(t.paras)]);
  const close = [];
  for (const f of fill.fill) {
    const c = content(f.paras);
    if (c.size < 12) continue;
    for (const [t, s] of quoteSets) if (shared(c, s) > 0.6) close.push(`${f.ref.s} ~ ${t.source} (${Math.round(shared(c, s) * 100)}%)`);
  }
  texts.push(...fill.fill);
  notes.push(
    `fill: ${fill.fill.length} passages of Bahá’u’lláhs Tavler (of ${fill.units}; ${fill.left.numbered} left out as Gleanings or Hidden Words in Shoghi Effendi's translation, ${fill.left.overlap} as given above)` +
      `${close.length ? `; close in words to a text above: ${close.join(', ')}` : ''}`,
  );
  notes.push(`line-end hyphens: ${hyphens.joined} joined, ${hyphens.kept} kept; joined though the books never print the word whole: ${hyphens.guessed.length} (${hyphens.guessed.slice(0, 40).join(', ')})`);
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  for (const t of texts) delete t.topic;
  sourced(texts, {
    'hidden-words': PDFS.hiddenWords[0],
    gleanings: PDFS.glimt[0],
    'selections-abdul-baha': PDFS.abdulBaha[0],
    'uddrag-fra-babs-skrifter': PDFS.bab[0],
    'bahai-boenner': PDFS.prayers[0],
    'bahaullahs-tavler': PDFS.tablets[0],
  });
  return { texts, notes };
}
