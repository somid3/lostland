/**
 * Czech — Bahá’í příruční knihovna České republiky (bahai.cz/knihovna),
 * the library of the Bahá’í společenství ČR ("oficiální online zdroj
 * Bahá’í písem"), as PDF:
 *  - Skrytá slova (The Hidden Words; revised translation, © Národní
 *    duchovní rada Bahá’í České republiky 2021),
 *  - Bahá’u’lláhovy vybrané spisy (= Gleanings; Nakladatelství Bahá’í,
 *    updated translation 2020),
 *  - Z Bábových spisů (a short selection of the Báb's words, © NDR 2019),
 *  - Bahá’í modlitby (the prayer book), Modlitby zjevené Bábem, Modlitby
 *    pro období půstu (one prayer more than the book's), Modlitba k
 *    Naw-Rúzu (the book's Naw-Rúz prayer: dropped as printed twice),
 *  - to fill the year only: Bahá’u’lláhovy Desky zjevené po Kitáb-i-Aqdas
 *    (= Tablets of Bahá’u’lláh; Nakladatelství Bahá’í, 2000).
 * Without ‘Abdu’l-Bahá's Selections the year has about 300 quotes of its
 * own (Hidden Words, Gleanings whole or opening, the Báb); the Tablets
 * make up the rest.
 * The library states that its texts are authorized translations unless
 * marked otherwise ("níže uvedené texty představují autorizované překlady
 * do češtiny, není-li uvedeno jinak"). Left out as marked: Výběr z
 * ‘Abdu’l-Baháových spisů ("Neautorizovaný překlad") and Dny vzpomínání
 * ("Neautorizovaný/prozatímní překlad"); also Výňatky z perského Bayánu,
 * which its own title page calls a personal initiative of its translator
 * ("Translation © Simona Sherwood, 2019").
 * The site's terms (bahai.cz/legal.html) let everything be reprinted with
 * the publisher named and a link to www.bahai.cz.
 */
import { cached, pdfLines, roman, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'cs',
  name: 'Čeština',
  dir: 'ltr',
  credit: 'bahai-cz',
  // the terms ask for a clear ("zřetelným") link to www.bahai.cz with every
  // reprint, so the page shows it under the texts, not only behind the (i)
  siteLink: { name: 'Bahá’í příruční knihovna', url: 'https://www.bahai.cz/', label: 'bahai.cz' },
  credits: {
    // as the library names itself, and the copyright lines of its books: the
    // Hidden Words and the Báb's booklets (the prayer book gives none) …
    'bahai-cz': { name: 'Bahá’í příruční knihovna', publisher: 'Národní duchovní rada Bahá’í České republiky', url: 'https://bahai.cz/knihovna/', label: 'bahai.cz/knihovna', notice: '© Národní duchovní rada Bahá’í České republiky' },
    // … and the Vybrané spisy and the Desky ("Vydalo ©Nakladatelství Bahá’í, spol. s r. o., Mladá Boleslav")
    'nakladatelstvi-bahai': { name: 'Bahá’í příruční knihovna', publisher: 'Nakladatelství Bahá’í', url: 'https://bahai.cz/knihovna/', label: 'bahai.cz/knihovna', notice: '© Nakladatelství Bahá’í, spol. s r. o.' },
  },
};

const LIB = 'https://bahai.cz/knihovna/';
const file = (name, url) => [`cs/${name}.pdf`, LIB + encodeURIComponent(url)];
const PDFS = {
  hiddenWords: file('skryta-slova', 'Skryta slova_revidovano.pdf'),
  gleanings: file('vybrane-spisy', 'Bahá\'u\'lláhovy vybrané spisy_aktualizováno.pdf'),
  bab: file('z-babovych-spisu', 'Z-Bábových-spisu.pdf'),
  prayers: file('bahai-modlitby', 'Bahai_modlitby.pdf'),
  babPrayers: file('modlitby-babem', 'Modlitby-zjevené-Bábem.pdf'),
  fast: file('modlitby-pust', 'Modlitby_pust.pdf'),
  nawRuz: file('modlitba-naw-ruz', 'Modlitba k Naw-Ruzu.pdf'),
  tablets: file('desky-po-aqdas', 'Bahá\'u\'lláhovy Desky zjevené po Kitáb-i-Aqdas_aktualizováno.pdf'),
};
const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l-Bahá' };

/* ----------------------------------------------------------------- PDF */

/**
 * One line after another. These books do not break words at a line's
 * end: a hyphen there belongs to the word ("Je-" / "li", "Sadratu’l-" /
 * "Muntahá") and is kept, without a space.
 */
function joinLine(text, line) {
  const a = text.replace(/\s+$/, '');
  const b = line.replace(/^\s+/, '');
  if (!a) return b;
  if (/\p{L}-$/u.test(a) && /^\p{L}/u.test(b)) return a + b;
  return `${a} ${b}`;
}
/** Justification spaces. */
const tidy = (s) => s.replace(/\s+/g, ' ').trim();
/** A page's lines, one per row (a justified line can come out in pieces). */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && l.size === last.size) {
      Object.assign(last, { text: `${last.text.trimEnd()} ${l.text.trimStart()}`, x1: Math.max(last.x1, l.x1) });
    } else out.push({ ...l });
  }
  return out;
}
/**
 * Whether a line opens a new paragraph: after a wider space than the
 * lines' own (`gap`), or — at the top of a page — when the page before
 * ended with a short line closing a sentence.
 */
function opens(l, last, gap) {
  if (!last) return true;
  if (last.page === l.page) return l.top - last.top > gap;
  return last.x1 < last.right - 30 && /[.!?…“”"’)]$/.test(last.text.trim());
}
/** The lines of a PDF, page by page, each knowing its page and the page's right margin. */
function* bodyLines(pdf, keep = () => true) {
  for (const page of pdfLines(pdf)) {
    const lines = rows(page.lines.filter(keep));
    const right = Math.max(0, ...lines.filter((l) => l.size >= 9.5 && l.size <= 12).map((l) => l.x1));
    for (const l of lines) yield { ...l, page: page.page, right };
  }
}
const italic = (l) => /Italic|-It$/.test(l.font);
const bold = (l) => /Bold/.test(l.font);

/* -------------------------------------------------------- Hidden Words */

/**
 * Skrytá slova: "Část I." (z arabštiny) and "Část II." (z perštiny); each
 * Hidden Word is a line with its number and invocation ("12. Ó SYNU
 * BYTÍ!") set out to the left, then its text — kept as [invocation, text]
 * like the other editions; a wider space parts two paragraphs of a text.
 * The parts' opening and closing words (in italics), and the colophon
 * after the closing words, are left out.
 */
async function hiddenWords() {
  await cached(...PDFS.hiddenWords);
  const out = [];
  let part = null;
  let cur = null;
  let last = null;
  for (const l of bodyLines(PDFS.hiddenWords[0])) {
    const t = l.text.trim();
    if (/^Část I\.$/.test(t)) part = 'ar';
    if (/^Část II\.$/.test(t)) part = 'fa';
    if (/TimesNewRoman/.test(l.font) || /^_{10,}$/.test(t)) part = null; // the colophon
    if (!part || l.size > 12 || italic(l)) {
      if (italic(l)) cur = null; // opening or closing words
      continue;
    }
    const head = l.x0 < 66 && t.match(/^(\d+)\.?\s+(.+)$/);
    if (head) {
      out.push((cur = { part, no: head[1], invocation: tidy(head[2]), paras: [] }));
      last = null;
      continue;
    }
    if (!cur) continue;
    if (opens(l, last, 20)) cur.paras.push('');
    cur.paras[cur.paras.length - 1] = joinLine(cur.paras.at(-1), l.text);
    last = l;
  }
  const count = { ar: 0, fa: 0 };
  for (const h of out) {
    if (Number(h.no) !== ++count[h.part]) throw new Error(`Skrytá slova: ${h.part} ${h.no} after ${count[h.part] - 1}`);
    if (!h.paras.length || !/!$/.test(h.invocation)) throw new Error(`Skrytá slova: ${h.part} ${h.no} has no text or invocation`);
  }
  if (count.ar !== 71 || count.fa !== 82) throw new Error(`Skrytá slova: ${count.ar} + ${count.fa} Hidden Words`);
  return out.map((h) => ({
    paras: [h.invocation, ...h.paras.map(tidy)],
    author: AUTHORS.bahaullah,
    source: `Skrytá slova, z ${h.part === 'ar' ? 'arabštiny' : 'perštiny'}, č. ${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
    kind: 'quote',
  }));
}

/* ----------------------------------------------------------- Gleanings */

/**
 * Bahá’u’lláhovy vybrané spisy (= Gleanings): sections I–CLXVI, each under
 * its Roman number; a paragraph starts indented, with its number in the
 * margin (left out). The book prints CXLVIII as a second "CXLVII.", so
 * the sections are numbered in order, and every other heading must agree.
 * The colophon after "****" is left out.
 */
async function gleanings() {
  await cached(...PDFS.gleanings);
  const out = [];
  const odd = [];
  let cur = null;
  let para = null;
  let done = false;
  for (const page of pdfLines(PDFS.gleanings[0])) {
    // margin numbers, and the page number at the top
    const lines = page.lines.filter((l) => !(l.x0 < 80 && /^\d+$/.test(l.text.trim())) && l.size >= 11);
    for (const l of rows(lines)) {
      const t = l.text.trim();
      if (done || l.size > 20) continue; // the title page
      if (l.size >= 13) {
        if (!out.length && t !== 'I.') continue; // the title page ("Připravil Shoghi Effendi")
        const no = out.length + 1;
        const said = t.replace(/\s+/g, '').replace(/\.$/, '');
        if (!/^[IVXLC]+$/.test(said) || roman(said) !== no) odd.push(`${no} headed "${t}"`);
        out.push((cur = { no, paras: [] }));
        para = null;
        continue;
      }
      if (!cur) continue;
      if (l.x0 > 95 || !para) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
    }
    if (page.lines.some((l) => l.text.trim() === '****')) done = true;
  }
  if (out.length !== 166 || odd.join() !== '148 headed "CXLVII."') throw new Error(`Vybrané spisy: ${out.length} sections; odd headings ${odd.join(', ')}`);
  return out.map((s) => ({
    paras: s.paras.map((p) => tidy(p.t)),
    author: AUTHORS.bahaullah,
    source: `Bahá’u’lláhovy vybrané spisy, ${romanOf(s.no)}`,
    ref: { w: 'gleanings', s: String(s.no) },
    credit: 'nakladatelstvi-bahai',
  }));
}
function romanOf(n) {
  const table = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, r] of table) while (n >= v) (s += r), (n -= v);
  return s;
}

/* --------------------------------------------------- Z Bábových spisů */

/**
 * Z Bábových spisů: short passages of the Báb, parted by ". . ."; inside
 * one, a wider space parts its paragraphs. A bracketed note (smaller
 * type), the page numbers and the copyright line are left out. Each
 * passage is a unit of its own, named by its place in the booklet.
 */
async function babBooklet() {
  await cached(...PDFS.bab);
  return dotted(PDFS.bab[0]).map((paras, i) => ({
    paras,
    author: AUTHORS.bab,
    source: 'Z Bábových spisů',
    ref: { w: 'z-babovych-spisu', s: String(i + 1) },
    kind: 'quote',
  }));
}

/**
 * The texts of a booklet set in one column and parted by ". . .": each a
 * list of paragraphs. A paragraph ends where a wider space follows, or
 * where its last line stops well short of the right margin.
 */
function dotted(pdf) {
  const units = [];
  let cur = null;
  let last = null;
  const dots = (t) => /^\.\s\.\s\.$/.test(t.trim());
  for (const l of bodyLines(pdf, (x) => (x.size >= 10.5 && x.size < 12 && !/©/.test(x.text)) || dots(x.text))) {
    if (dots(l.text)) {
      cur = null;
      last = null;
      continue;
    }
    if (!cur) units.push((cur = []));
    const short = last && last.page === l.page && last.x1 < last.right - 40 && /[.!?“”"…]$/.test(last.text.trim());
    if (opens(l, last, 20) || short) cur.push('');
    cur[cur.length - 1] = joinLine(cur.at(-1), l.text);
    last = l;
  }
  return units.filter((u) => u.length).map((u) => u.map(tidy).filter(Boolean));
}

/* ------------------------------------------------------------- prayers */

/** The authors' names as the prayer books sign the prayers (some misspelt). */
const AUTHOR_LINE = [
  [/^‘?Bahá’u’lláh$/, AUTHORS.bahaullah],
  [/^Báb$/, AUTHORS.bab],
  [/^‘Abdu’lk?-Bahá$/, AUTHORS.abdulBaha],
];
const authorOf = (t) => AUTHOR_LINE.find(([re]) => re.test(t.replace(/^—\s*/, '').trim()))?.[1];
/** Topics left out, as in English: marriage, the departed, the obligatory prayer, the Tablet of Visitation. */
const SKIP_TOPICS = /^(MANŽELSTVÍ A SŇATEK|ZESNULÍ|KRÁTKÁ POVINNÁ MODLITBA|DESKA NAVŠTÍVENÍ)/;
const OCCASIONS = { PŮST: 'fast', 'MODLITBY PRO OBDOBÍ PŮSTU': 'fast', 'NAW-RÚZ': 'naw-ruz' };

/**
 * Bahá’í modlitby, and Modlitby pro období půstu (set alike): prayers
 * under topic headings (bold), each signed "—Author" on the right and
 * parted by "•"; a wider space parts two paragraphs; footnotes (smaller
 * type) are left out. As in English, a prayer with an introduction or
 * directions (in italics) is left out, and so are the topics on marriage
 * and the departed, the obligatory prayer and the Tablet of Visitation.
 * Every prayer is counted, so `<n>` names the book's n-th prayer.
 */
function prayerBook(pdf, work, source, topic0 = '') {
  const out = [];
  const left = [];
  let topic = topic0;
  let cur = null;
  let last = null;
  let n = 0;
  for (const l of bodyLines(pdf)) {
    const t = l.text.trim();
    if (l.size > 10.5 || l.size < 9.5) continue; // titles, footnotes
    if (bold(l)) {
      topic = topic0 || t;
      cur = null;
      continue;
    }
    if (t === '•') {
      cur = null;
      continue;
    }
    if (l.x0 > 300 && /^—/.test(t)) {
      if (cur) {
        n++;
        const author = authorOf(t);
        if (!author) throw new Error(`${source}: unknown author "${t}"`);
        const why = SKIP_TOPICS.test(topic) ? 'topic' : cur.rubric ? 'rubric' : null;
        if (why) left.push(`${n} (${why === 'topic' ? topic.toLowerCase() : 'with directions'})`);
        else {
          out.push({
            paras: cur.paras.map(tidy).map((q, i) => (i ? q : dropCap(q))),
            author,
            source,
            ref: { w: work, s: String(n) },
            kind: 'prayer',
            ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}),
          });
        }
      }
      cur = null;
      continue;
    }
    if (!cur) {
      cur = { paras: [], rubric: false };
      last = null;
    }
    if (italic(l)) {
      cur.rubric = true;
      last = null;
      continue;
    }
    if (opens(l, last, 14.5)) cur.paras.push('');
    cur.paras[cur.paras.length - 1] = joinLine(cur.paras.at(-1), l.text);
    last = l;
  }
  return { prayers: out, left };
}
/**
 * A prayer's first letter is set large, and the PDF puts it apart from
 * the rest of its word ("P robudil", "R ci:", "O n je Bůh!") or glues it
 * to the next word ("ÓPane!"); put back as printed. (One prayer opens,
 * as printed, "O je Obdarovatel" — kept so.)
 */
const DROP_CAP = [
  [/^Ó(?=\p{L})/u, 'Ó '],
  [/^O n /, 'On '],
  [/^P robudil /, 'Probudil '],
  [/^R ci: /, 'Rci: '],
];
const dropCap = (p) => DROP_CAP.reduce((q, [re, to]) => q.replace(re, to), p);

/** Modlitba k Naw-Rúzu: one prayer of five numbered paragraphs (numbers left out). */
async function nawRuz() {
  await cached(...PDFS.nawRuz);
  const paras = [];
  for (const page of pdfLines(PDFS.nawRuz[0])) {
    for (const l of rows(page.lines)) {
      if (l.size !== 12 || italic(l)) continue; // titles; "On jest Všemocný." above it
      const m = l.text.match(/^\s*(\d+)\.\s+(.*)$/);
      if (m && l.x0 < 50) paras.push(m[2]);
      else paras[paras.length - 1] = joinLine(paras.at(-1), l.text);
    }
  }
  if (paras.length !== 5) throw new Error(`Modlitba k Naw-Rúzu: ${paras.length} paragraphs`);
  return { paras: paras.map(tidy), author: AUTHORS.bahaullah, source: 'Modlitba k Naw-Rúzu', ref: { w: 'modlitba-k-naw-ruzu', s: '1' }, kind: 'prayer', occasion: 'naw-ruz' };
}

/* ------------------------------------------------------------ the fill */

/** Letters alone, in runs of four words: to find a passage given twice. */
const shingles = (s) => {
  const w = s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};
/** Addressed to God ("Ó můj Bože!", or Ty, Tobě, Tvůj… with a capital, early on): a prayer, not a quote. */
const addressed = (p) =>
  /^Ó (můj |Ty, |Ty )?(Bože|Pane)\b/.test(p) ||
  /(^|[^\p{L}])(Ty|Tys|Tebe|Tobě|Tebou|Tě|Tvůj|Tvá|Tvé|Tvou|Tvého|Tvému|Tvém|Tvým|Tvých|Tvými|Tvoje|Tvoji|Tvojí)(?![\p{L}])/u.test(p.split(/(?<=[.!?])\s/).slice(0, 2).join(' '));

/**
 * Bahá’u’lláhovy Desky zjevené po Kitáb-i-Aqdas, to fill the year only:
 * tablets 1–17, each under its number and name; five in parts under
 * headings of their own (bold italic: "První Radostná zvěst", "První
 * Taráz", "první list"…). A part is a text of its own; elsewhere each
 * paragraph is one. A paragraph starts indented, or after a large first
 * letter (set apart from its word: put back). Left out: the lines in
 * italics (who a tablet was revealed for; a note in Ishráqát), a tablet's
 * opening line in capitals ("VE JMÉNU PÁNA, PÁNA VELKÉ SLÁVY."), a
 * paragraph addressed to God, one that opens with a small letter, and any
 * passage given in the texts above (a fifth of its words, in runs of four,
 * found there). The notes and references after the tablets are not text.
 */
async function tablets(given) {
  await cached(...PDFS.tablets);
  const units = [];
  let tablet = null;
  let unit = null;
  let para = null;
  let header = false;
  for (const page of pdfLines(PDFS.tablets[0])) {
    if (page.page < 3) continue; // the title and contents
    if (page.lines.some((l) => /^Vysvětlivky k Bahá’u’lláhovým deskám/.test(l.text.trim()))) break;
    // a large first letter, and the line it begins (beside it, a little higher or lower)
    const lines = page.lines.map((l) => ({ ...l }));
    for (const cap of lines.filter((l) => l.size >= 20 && /^\p{Lu}{1,2}$/u.test(l.text.trim()) && l.x0 < 60)) {
      const to = lines.filter((l) => l.size < 12 && l.x0 > cap.x0 + 5 && Math.abs(l.top - cap.top) < 8).sort((a, b) => a.top - b.top)[0];
      if (!to) throw new Error(`Desky: no line for the letter "${cap.text.trim()}" on page ${page.page}`);
      to.text = cap.text.trim() + to.text; // "V" + "ŠECHNA sláva…", "I" + " KDYŽ Říše…", "Ó" + " HUSAYNE!"
      to.cap = true;
      cap.gone = true;
    }
    for (const l of rows(lines.filter((x) => !x.gone).sort((a, b) => a.top - b.top))) {
      const t = l.text.trim();
      if (l.size >= 13.5) {
        if (/^\d+$/.test(t)) {
          tablet = { no: Number(t), name: [], units: [] };
          header = true;
        } else if (header) tablet.name.push(tidy(t));
        unit = null;
        para = null;
        continue;
      }
      if (!tablet) continue;
      header = false;
      if (bold(l) && italic(l)) {
        tablet.units.push((unit = { label: t.replace(/,$/, ''), paras: [] }));
        para = null;
        continue;
      }
      if (italic(l) || l.size < 10.5) continue; // notes
      if (!/\p{Ll}/u.test(t)) continue; // an opening line in capitals
      if (l.cap || /^\s{3,}/.test(l.text) || !para) {
        para = { t: '' };
        if (unit) unit.paras.push(para);
        else tablet.units.push({ label: '', paras: [para], single: true });
      }
      para.t = joinLine(para.t, l.text);
      if (!units.includes(tablet)) units.push(tablet);
    }
  }
  if (units.length !== 17) throw new Error(`Desky: ${units.length} tablets`);
  const out = [];
  let overlap = 0;
  let toGod = 0;
  for (const tb of units) {
    tb.units.forEach((u, i) => {
      const paras = u.paras.map((q) => tidy(q.t)).filter(Boolean);
      if (!paras.length || /^\p{Ll}/u.test(paras[0])) return;
      if (addressed(paras[0])) return void toGod++;
      const sh = shingles(paras.join(' '));
      if (sh.filter((x) => given.has(x)).length > sh.length * 0.2) return void overlap++;
      out.push({
        paras,
        author: AUTHORS.bahaullah,
        source: `Bahá’u’lláhovy Desky zjevené po Kitáb-i-Aqdas, ${tb.name.join(' ')}${u.label ? `, ${u.label}` : ''}`,
        ref: { w: 'desky-po-aqdas', s: `${tb.no}.${i + 1}` },
        kind: 'quote',
        fill: true,
        credit: 'nakladatelstvi-bahai',
      });
    });
  }
  return { fill: out, overlap, toGod };
}

/* ---------------------------------------------------------------- load */

const letters = (t) => t.paras.join(' ').toLowerCase().replace(/[^\p{L}]+/gu, '');

export async function load({ english }) {
  for (const pdf of Object.values(PDFS)) await cached(...pdf);
  const book = prayerBook(PDFS.prayers[0], 'bahai-modlitby', 'Bahá’í modlitby');
  const fast = prayerBook(PDFS.fast[0], 'modlitby-pro-obdobi-pustu', 'Modlitby pro období půstu', 'MODLITBY PRO OBDOBÍ PŮSTU');
  // the booklet opens with words on praying for one's parents: a quote, not a prayer
  const babPrayers = dotted(PDFS.babPrayers[0]).map((paras, i) => ({
    paras,
    author: AUTHORS.bab,
    source: 'Modlitby zjevené Bábem',
    ref: { w: 'modlitby-zjevene-babem', s: String(i + 1) },
    kind: /^Patří se, aby služebník po každé modlitbě/.test(paras[0]) ? 'quote' : 'prayer',
  }));
  if (babPrayers.length !== 7 || babPrayers[0].kind !== 'quote') throw new Error(`Modlitby zjevené Bábem: ${babPrayers.length} texts`);
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await babBooklet()), ...book.prayers, ...fast.prayers, ...babPrayers, await nawRuz()];

  // a prayer printed twice (in the prayer book, or in it and a leaflet) is
  // kept once, the first copy; so is one printed once without its opening
  // line (the Naw-Rúz leaflet sets "On jest Všemocný." apart, in italics)
  const kept = [];
  const twice = [];
  for (let i = 0; i < texts.length; i++) {
    if (texts[i].kind !== 'prayer') continue;
    const k = letters(texts[i]);
    const first = kept.find((t) => t.k === k || t.k.endsWith(k) || k.endsWith(t.k))?.t;
    if (first) {
      first.occasion ??= texts[i].occasion;
      twice.push(`${texts[i].ref.w}/${texts[i].ref.s} = ${first.ref.w}/${first.ref.s}`);
      texts.splice(i--, 1);
    } else kept.push({ k, t: texts[i] });
  }
  // for now a language may mark at most 5 prayers as fast prayers: the sixth (the booklet's own) stays an ordinary prayer
  texts.filter((t) => t.occasion === 'fast').slice(5).forEach((t) => delete t.occasion);
  const books = new Set(['bahai-modlitby', 'modlitby-pro-obdobi-pustu', 'modlitby-zjevene-babem', 'modlitba-k-naw-ruzu']);
  const twins = sameAsNumbered(texts, (t) => books.has(t.ref.w));
  // the fill: passages of the Tablets not given above
  const fill = await tablets(new Set(texts.flatMap((t) => shingles(t.paras.join(' ')))));
  texts.push(...fill.fill);
  sourced(texts, {
    'hidden-words': PDFS.hiddenWords[0],
    gleanings: PDFS.gleanings[0],
    'z-babovych-spisu': PDFS.bab[0],
    'bahai-modlitby': PDFS.prayers[0],
    'modlitby-pro-obdobi-pustu': PDFS.fast[0],
    'modlitby-zjevene-babem': PDFS.babPrayers[0],
    'modlitba-k-naw-ruzu': PDFS.nawRuz[0],
    'desky-po-aqdas': PDFS.tablets[0],
  });

  const notes = [
    `prayer book: ${book.prayers.length} kept; left out ${book.left.join(', ')}`,
    `fast: ${fast.prayers.length} kept${fast.left.length ? `; left out ${fast.left.join(', ')}` : ''}; printed twice (kept once): ${twice.join('; ') || 'none'}; ${twins} printed word for word in a numbered work`,
  ];
  notes.push(`fill: ${fill.fill.length} passages of the Desky zjevené po Kitáb-i-Aqdas (${fill.overlap} left out as given above, ${fill.toGod} as addressed to God)`);
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const counts = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(counts)} (${differ.map((t) => `${t.ref.w}/${t.ref.s}`).join(', ')}) — as the book sets them`);
  return { texts, notes };
}
