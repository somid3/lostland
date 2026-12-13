/**
 * Slovak — bahai.sk, the site of the Bahájske spoločenstvo v SR (Bahá'í
 * community of Slovakia; "Bahájske spoločenstvo v SR", its publisher),
 * page "Literatúra", as PDF and HTML:
 *  - Potešenie pre dušu (a prayer booklet; the only prayers),
 *  - Ruže lásky (a booklet of short quotations), the "Tematické kompilácie"
 *    (seven HTML pages of quotations),
 *  - Výber z Bábových spisov,
 *  - to fill the year only: Bahá'u'lláhove tabuľky zjavené po Kitáb-i-aqdas.
 * The site has no Hidden Words, Gleanings, Prayers and Meditations or
 * ‘Abdu'l-Bahá's Selections; so nearly two thirds of the year's quotes are
 * passages of the Tablets.
 * Not used: Kitáb-i-íqán, Epištola Synovi Vlka, Kitáb-i-aqdas (not needed:
 * the Tablets fill the year), Spomienkové dni (tablets for holy days, not
 * prayers or quotations), Úvahy na 2 minúty (essays), the Universal House
 * of Justice's compilations.
 * Terms (bahai.sk/podmienky-pouzivania/): "Všetky články a fotografie z
 * tejto stránky môžu byť voľne kopírované, preposielané emailom,
 * zverejňované inde na internete a inak šírené jednotlivcami alebo
 * organizáciami, za splnenia nasledujúcich podmienok: Bahájske spoločenstvo
 * musí byť vždy uvedené ako pôvodný vydavateľ …" (the publisher named, a
 * clear link to www.bahai.sk: shown under the texts, `siteLink`).
 *
 * Daily shows Writings only: the compilations' passages from talks (Paris
 * Talks, Promulgation, Some Answered Questions) are left out, and so are
 * Ruže lásky's words of ‘Abdu’l-Bahá, which the booklet prints without a
 * source.
 */
import { cached, cachedText, htmlText, pdfLines, sourced } from './lib.mjs';

export const language = {
  code: 'sk',
  name: 'Slovenčina',
  dir: 'ltr',
  credit: 'bahai-sk',
  // 34 prayers, one of them long: spread them as far apart as the year allows
  spreadPrayers: true,
  // the terms ask for a clear ("zreteľným") link to www.bahai.sk with every
  // copy, so the page shows it under the texts, not only behind the (i)
  siteLink: { name: 'Bahájske spoločenstvo v SR', url: 'https://www.bahai.sk/', label: 'bahai.sk' },
  credits: {
    'bahai-sk': { name: 'Literatúra', publisher: 'Bahájske spoločenstvo v SR', url: 'https://www.bahai.sk/literatura/', label: 'bahai.sk/literatura', notice: '© Bahájske spoločenstvo v SR' },
  },
};

const LIT = 'https://www.bahai.sk/literatura';
const PDFS = {
  prayers: ['sk/Potesenie_pre_dusu.pdf', `${LIT}/knihy/Potesenie_pre_dusu.pdf`],
  roses: ['sk/Ruze_lasky.pdf', `${LIT}/knihy/Ruze_lasky.pdf`],
  bab: ['sk/Vyber_z_Babovych_spisov.pdf', `${LIT}/knihy/Vyber_z_Babovych_spisov.pdf`],
  tablets: ['sk/Tabulky_po_Kitab-i-aqdas.pdf', `${LIT}/knihy/Tabulky_po_Kitab-i-aqdas.pdf`],
};
const COMPILATIONS = [
  ['citaty-dusa.html', 'dusa', 'Duša a život po smrti'],
  ['citaty-modlitba.html', 'modlitba-meditacia', 'Modlitba a meditácia'],
  ['citaty-priroda.html', 'priroda', 'Príroda'],
  ['citaty-povaha.html', 'povaha-spravanie', 'Povaha a správanie'],
  ['citaty-stedrost.html', 'stedrost', 'Štedrosť'],
  ['citaty-veda.html', 'veda-nabozenstvo', 'Veda a náboženstvo'],
  ['citaty-zjavenie.html', 'zjavenie', 'Zjavenie, podstata Boha a úloha Prejavov Božích'],
].map(([file, slug, title]) => ({ file: `sk/${file}`, url: `${LIT}/citaty/${slug === 'dusa' ? 'dusa' : slug + '/'}`, slug, title }));
const A = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l-Bahá' };

/* ----------------------------------------------------------------- PDF */

/** Letters of a token only (for comparing words). */
const lettersOf = (w) => w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '');
/** Words of the booklets set in body type, as the books themselves print them. */
let VOCAB = null;
function vocab() {
  if (VOCAB) return VOCAB;
  VOCAB = new Map();
  for (const [file] of Object.values(PDFS)) {
    for (const page of pdfLines(file)) {
      for (const l of page.lines) {
        if (l.size < 9.5 || l.size > 12.1) continue;
        for (const w of l.text.replace(/­/g, '').split(/\s+/)) {
          const k = lettersOf(w);
          if (k) VOCAB.set(k, (VOCAB.get(k) || 0) + 1);
        }
      }
    }
  }
  return VOCAB;
}

/**
 * Where a word is broken by a hyphen at the end of a line, the books use
 * ordinary hyphenation ("stvo-" / "rené"): the word is put together
 * again, unless the word with its hyphen (a name such as "Kitáb‑i‑aqdas")
 * is printed unbroken elsewhere and the joined word is not. A soft hyphen
 * is dropped.
 */
function joinLine(text, line) {
  const a = text.replace(/\s+$/, '').replace(/(\p{L})\s+([-‑])$/u, '$1$2');
  const b = line.replace(/^\s+/, '');
  if (!a) return b;
  if (a.endsWith('\u00ad')) return a.slice(0, -1) + b;
  const m = a.match(/(\p{L}+)([-‑])$/u);
  if (m && /^\p{L}/u.test(b)) {
    const right = b.match(/^[\p{L}\p{M}’'‑-]+/u)[0];
    const v = vocab();
    if (v.has(lettersOf(m[1] + right))) return a.slice(0, -1) + b; // printed whole elsewhere
    if (v.has(lettersOf(`${m[1]}${m[2]}${right}`)) || /^\p{Lu}/u.test(b)) return a + b; // a compound or a name
    return a.slice(0, -1) + b;
  }
  return `${a} ${b}`;
}
/**
 * Spaces the PDF puts inside a word ("pok lady", "bez mocnosť": a gap
 * between letters that pdfminer reads as a space) are closed again; only
 * these, each found by its word being printed whole elsewhere in the books.
 */
const SPLIT = [
  'bez mocnosť', 'pok lady', 'naj drahším', 'po rovnateľného', 'zák lad', 'milo srdenstvo', 'pred stavám', 'roz bresku', 'pomo cou', 'oblas tiach', 'nedba jú', 'zna menie', 'múd rych', 'prekla dy',
  'moc ného', 'Moc ného', 'pos tave', 'Bahá’ u’l láh',
].map((s) => [new RegExp(`(?<![\\p{L}])${s.replace(/ /g, ' ')}(?![\\p{L}])`, 'gu'), s.replace(/ /g, '').replace(/-/g, '')]);
/**
 * The books print Muḥammad, Ḥusayn, Ṭarázát, Riḍván with a dot under the
 * letter; the PDFs' text gives the letter, a full stop and a space
 * ("Muh. ammad", "H. usayn", "Is.fáhánu"). Put together again: h, t, s, d
 * or z, a full stop, and a small letter straight on (not "t. j.").
 */
const DOT_BELOW = { h: 'ḥ', H: 'Ḥ', t: 'ṭ', T: 'Ṭ', s: 'ṣ', S: 'Ṣ', d: 'ḍ', D: 'Ḍ', z: 'ẓ', Z: 'Ẓ' };
const dots = (t) => t.replace(/([hHtTsSdDzZ])\. ?(?=\p{Ll})/gu, (m, c) => DOT_BELOW[c]);
/** Justification spaces, dots under letters, and the gaps above. */
/** Footnote numbers stuck to a word or a closing mark, and a space before a comma or full stop. */
const marks = (t) => t.replace(/(?<=[\p{L}”’)\.,;:!?])\d{1,2}(?=[\s,.;:!?)”]|$)/gu, '').replace(/ ([,.;:!?])/g, '$1');
const tidy = (s) => marks(dots(SPLIT.reduce((t, [re, to]) => t.replace(re, to), s.replace(/­/g, '').replace(/\s+/g, ' ').trim())));
/** A page's lines, one per row. */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && l.size === last.size && l.x0 - last.x1 < 40) {
      Object.assign(last, { text: `${last.text.trimEnd()} ${l.text.trimStart()}`, x1: Math.max(last.x1, l.x1) });
    } else out.push({ ...l });
  }
  return out;
}
const italic = (l) => /Italic/.test(l.font);
const bold = (l) => /Bold|Smbd/.test(l.font);

/* -------------------------------------------------------------- prayers */

/** Which topics of the booklet are left out, as in English: the obligatory prayer, the departed, marriage. */
const SKIP_TOPIC = /^(Každodenná modlitba|Za zosnulých|Za manželstvo)$/;

/**
 * Potešenie pre dušu: from "Výber modlitieb z bahájskych spisov" (printed
 * page 11) to "O bahájskej viere". Every page carries the topic in italics
 * at its top (the headings "slúžia len na lepšiu orientáciu, nie sú súčasťou
 * modlitby"); a prayer is a number of paragraphs (indented) and ends with
 * the author's name in italics, on the right.
 */
function prayers() {
  const out = [];
  const left = [];
  let topic = '';
  let cur = null;
  let n = 0;
  for (const page of pdfLines(PDFS.prayers[0])) {
    if (page.page < 14 || page.page > 47) continue;
    const head = page.lines.find((l) => italic(l) && l.top < 45);
    if (head) topic = head.text.trim();
    const lines = rows(page.lines.filter((l) => l.top > 50 && l.top < 360));
    const body = lines.filter((l) => !(italic(l) && l.x0 > 140));
    const margin = Math.min(...body.map((l) => l.x0));
    for (const l of lines) {
      if (italic(l) && l.x0 > 140) {
        n++;
        const author = /Báb/.test(l.text) ? A.bab : /Bahá’u’lláh/.test(l.text) ? A.bahaullah : /Abdu/.test(l.text) ? A.abdulBaha : null;
        if (!author) throw new Error(`Potešenie: author "${l.text}" on page ${page.page}`);
        if (cur) {
          if (SKIP_TOPIC.test(cur.topic)) left.push(`${n} (${cur.topic.toLowerCase()})`);
          else out.push({ paras: cur.paras.map((p) => tidy(p)), author, source: `Potešenie pre dušu, ${cur.topic}`, ref: { w: 'potesenie-pre-dusu', s: String(n) }, kind: 'prayer' });
        }
        cur = null;
        continue;
      }
      if (!cur) cur = { topic, paras: [] };
      if (l.x0 > margin + 5 || !cur.paras.length) cur.paras.push('');
      cur.paras[cur.paras.length - 1] = joinLine(cur.paras.at(-1), l.text);
    }
  }
  return { prayers: out, left };
}

/* ------------------------------------------------------ Ruže lásky */

/**
 * Ruže lásky: a quotation is a number of paragraphs (the first indented)
 * and ends with the author's name in italics (printed pages 8–29; the
 * epigraph on page 3 is the first).
 */
function roses() {
  const out = [];
  let cur = [];
  for (const page of pdfLines(PDFS.roses[0])) {
    if (!(page.page === 3 || (page.page >= 8 && page.page <= 29))) continue;
    const lines = rows(page.lines.filter((l) => l.top < 360));
    const body = lines.filter((l) => !(italic(l) && l.x0 > 140));
    const margin = Math.min(...body.map((l) => l.x0));
    for (const l of lines) {
      if (italic(l)) {
        const author = /Báb/.test(l.text) ? A.bab : /Bahá’u’lláh/.test(l.text) ? A.bahaullah : /Abdu/.test(l.text) ? A.abdulBaha : null;
        if (!author) throw new Error(`Ruže lásky: author "${l.text}" on page ${page.page}`);
        out.push({ paras: cur.map(tidy), author, source: 'Ruže lásky', ref: { w: 'ruze-lasky', s: String(out.length + 1) }, kind: 'quote' });
        cur = [];
        continue;
      }
      if (l.x0 > margin + 5 || !cur.length) cur.push('');
      cur[cur.length - 1] = joinLine(cur.at(-1), l.text);
    }
  }
  if (cur.length) throw new Error('Ruže lásky: a quotation without an author');
  return out;
}

/* ------------------------------------------------------- compilations */

const WHO = [
  [/^\(?Bahá['’]u['’]lláh/i, A.bahaullah],
  [/^\(?Bahá['’]u['’]lláhov/i, A.bahaullah],
  [/^\(?‘Abdu['’]l[-‑]Bah[áa]/i, A.abdulBaha],
  [/^\(?(Selections? from the Writings of ‘Abdu|Selection from the Writings of ‘Abdu)/, A.abdulBaha],
  [/^\(?Báb/, A.bab],
];

const TALKS = /Promulgation|Paris Talks|Pa[řr][ií][žz]sk[eé] (promluvy|prejavy)|Answered Questions|Odpov[eě]d/i;

/**
 * Tematické kompilácie: each quotation a <blockquotesimple> with its
 * source in <cite>. Passages by Shoghi Effendi, letters written on his
 * behalf and other authors are left out.
 */
async function compilations() {
  const out = [];
  const left = [];
  for (const c of COMPILATIONS) {
    const html = await cachedText(c.file, c.url);
    let i = 0;
    for (const m of html.matchAll(/<blockquotesimple>([\s\S]*?)<\/blockquotesimple>/g)) {
      i++;
      const cite = htmlText((m[1].match(/<cite>([\s\S]*?)<\/cite>/) || [, ''])[1]);
      const paras = [...m[1].replace(/<cite>[\s\S]*?<\/cite>/, '').matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((p) => tidy(htmlText(p[1]))).filter(Boolean);
      const author = WHO.find(([re]) => re.test(cite))?.[1];
      // Daily shows Writings, not talks (Paris Talks, Promulgation, Some Answered Questions)
      if (!author || !paras.length || TALKS.test(cite)) {
        left.push(`${c.slug}/${i}`);
        continue;
      }
      const inner = cite.replace(/^\(|\)$/g, '');
      const source = inner.replace(/^(Bahá['’]u['’]lláh|‘Abdu['’]l[-‑]Bah[áa]|Báb),\s*/, '');
      out.push({ paras, author, source, ref: { w: `kompilacia-${c.slug}`, s: String(i) }, kind: 'quote' });
    }
  }
  return { quotes: out, left };
}

/* -------------------------------------------------------- the Báb */

/**
 * Výber z Bábových spisov: tablets in two columns, each under a heading in
 * capitals ("TABUĽKA URČENÁ …", "DRUHÁ TABUĽKA …"); the Báb's introduction
 * line in italics and the notes (small type) are left out.
 */
function bab() {
  const tablets = [];
  let cur = null;
  let para = null;
  for (const page of pdfLines(PDFS.bab[0])) {
    if (page.page < 2) continue;
    const mid = page.width / 2;
    const cols = [page.lines.filter((l) => l.x0 < mid - 10), page.lines.filter((l) => l.x0 >= mid - 10)];
    // headings span both columns; read them first, in order
    for (const [ci, col] of cols.entries()) {
      const margin = Math.min(...col.filter((l) => l.size >= 9.5 && l.size < 12 && !italic(l)).map((l) => l.x0));
      for (const l of rows(col)) {
        const t = l.text.trim();
        if (l.size >= 17 || (l.size >= 12 && /^[A-ZÁÉÍÓÚÝČĎĽĹŇŔŠŤŽÄÔ„“\s.,]+$/.test(t))) {
          if (cur && para === null) cur.title += ` ${t}`;
          else tablets.push((cur = { title: t, paras: [] }));
          para = null;
          continue;
        }
        if (!cur || l.size < 9.5 || l.size >= 12 || italic(l) || /^\d+$/.test(t)) continue;
        if (l.top > 590) continue;
        if (para === null || l.x0 > margin + 6) cur.paras.push((para = ''));
        cur.paras[cur.paras.length - 1] = joinLine(cur.paras.at(-1), l.text);
        void ci;
      }
    }
  }
  return tablets;
}

/* ------------------------------------------------------------ the fill */

/** Letters alone, in runs of four words: to find a passage given twice. */
const shingles = (s) => {
  const w = s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};
/** Addressed to God, not a quotation: "Ó môj Bože", Ty, Tvoj… with a capital early on. */
const addressed = (p) =>
  /^Ó (môj |Ty |Pane|Bože)/.test(p) ||
  /(^|[^\p{L}])(Ty|Teba|Tebe|Tebou|Tvoj\p{L}*|Ťa)(?![\p{L}])/u.test(p.split(/(?<=[.!?])\s/).slice(0, 2).join(' '));

/**
 * Bahá'u'lláhove tabuľky zjavené po Kitáb-i-aqdas, to fill the year only:
 * the tablets are numbered ("1." with the name below). A paragraph starts
 * indented; its first letter is not set apart. Each paragraph is a unit of
 * its own, named by the tablet and its place. Left out: the introduction
 * and notes, paragraphs addressed to God, those starting with a small
 * letter, and any passage given in the texts above (a fifth of its words
 * found there).
 */
/**
 * The PDF gives a letter with a dot under it (ḥ, ṣ, ṭ, ḍ, ẓ) as the letter
 * and a full stop after it ("Lawh. -i-h. ikmat", "Maqs.úd"): the dot goes
 * back under its letter. For titles only.
 */
const DOTTED = { h: 'ḥ', s: 'ṣ', t: 'ṭ', d: 'ḍ', z: 'ẓ', H: 'Ḥ', S: 'Ṣ', T: 'Ṭ', D: 'Ḍ', Z: 'Ẓ' };
const undot = (s) => s.replace(/([hstdzHSTDZ])\.\s?(?=[\p{L}-])/gu, (_, c) => DOTTED[c]).replace(/\s+/g, ' ').trim();

/**
 * The titles as the contents page prints them (page 7, in ordinary case;
 * the headings above the tablets are in capitals): "N. Title", a title
 * running on to the next line, then its page number; the excerpts from
 * other tablets come last, unnumbered.
 */
function tabletTitles() {
  const page = pdfLines(PDFS.tablets[0]).find((p) => p.lines.some((l) => l.text.trim() === 'OBSAH'));
  const titles = {};
  let cur = null;
  for (const l of page.lines) {
    const t = l.text.replace(/\u00a0/g, ' ').trim();
    const m = t.match(/^(\d+)\.\s+(.+)$/);
    if (m) titles[(cur = m[1])] = m[2];
    else if (/^\d+$/.test(t)) cur = null;
    else if (/^Úryvky z iných tabuliek$/.test(t)) titles.uryvky = t;
    else if (cur) titles[cur] += ` ${t}`;
  }
  return Object.fromEntries(Object.entries(titles).map(([k, v]) => [k, undot(v)]));
}

async function tablets(given) {
  const titles = tabletTitles();
  const units = [];
  let tablet = null;
  let para = null;
  let stop = false;
  for (const page of pdfLines(PDFS.tablets[0])) {
    if (stop) break;
    if (page.page < 19) continue; // the title, contents, introduction
    if (page.lines.some((l) => /^(POZNÁMKY|Poznámky|VYSVETLIVKY)$/.test(l.text.trim()))) break;
    const lines = rows(page.lines.filter((l) => l.top > 40 && l.top < 540));
    const body = lines.filter((l) => l.size >= 11.5 && l.size <= 12.5 && !italic(l) && !bold(l));
    // the left margin: where most lines start (a footnote number can pull a line's start further left)
    const starts = new Map();
    for (const l of body) starts.set(l.x0, (starts.get(l.x0) || 0) + 1);
    const margin = [...starts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? 0;
    for (const l of lines) {
      const t = l.text.trim();
      if (l.size >= 17 && /^\d+\.$/.test(t)) {
        tablet = { no: Number(t.replace('.', '')), name: [], paras: [], header: true };
        units.push(tablet);
        para = null;
        continue;
      }
      if (!tablet) continue;
      // the excerpts from other tablets follow the last tablet, under a heading of their own
      if (l.size >= 17 && !tablet.header && /^ÚRYVKY Z INÝCH TABULIEK$/.test(t.replace(/\s+/g, ' '))) {
        tablet = { no: 'uryvky', name: [], paras: [], header: true };
        units.push(tablet);
        para = null;
        continue;
      }
      if (l.size >= 17 || (tablet.header && bold(l) && l.size >= 12)) {
        tablet.name.push(tidy(t));
        para = null;
        continue;
      }
      tablet.header = false;
      if (l.size < 11.5 || l.size > 12.5 || italic(l) || bold(l)) {
        if (bold(l) && l.size >= 11 && /^\d+$/.test(t)) continue; // page number
        if (bold(l)) para = null; // a part's heading
        continue;
      }
      if (/^\d+$/.test(t) && l.size < 12) continue;
      // a paragraph starts a first-line indent (about 24 pt) in; a line set further in (beside the first line's initial) goes on
      if ((l.x0 - margin >= 16 && l.x0 - margin <= 32) || !para) tablet.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
    }
  }
  const out = [];
  let overlap = 0;
  let toGod = 0;
  for (const tb of units) {
    const title = titles[tb.no];
    if (!title) throw new Error(`Tabuľky: no title on the contents page for ${tb.no} (${tb.name.join(' ')})`);
    tb.paras.forEach((p, i) => {
      const t = tidy(p.t);
      if (!t || /^\p{Ll}/u.test(t)) return;
      if (addressed(t)) return void toGod++;
      const sh = shingles(t);
      if (sh.filter((x) => given.has(x)).length > sh.length * 0.2) return void overlap++;
      out.push({
        paras: [t],
        author: A.bahaullah,
        source: `Bahá’u’lláhove tabuľky zjavené po Kitáb-i-aqdas, ${title}`,
        ref: { w: 'tabulky-po-aqdas', s: `${tb.no}.${i + 1}` },
        kind: 'quote',
        fill: true,
      });
    });
  }
  return { fill: out, overlap, toGod, tablets: units.length };
}

/* ---------------------------------------------------------------- load */

const letters = (t) => t.paras.join(' ').toLowerCase().replace(/[^\p{L}]+/gu, '');

export async function load() {
  for (const pdf of Object.values(PDFS)) await cached(...pdf);
  const pr = prayers();
  const rose = roses();
  const comp = await compilations();
  const tab = bab().map((tb, i) => ({
    paras: tb.paras.map(tidy).filter(Boolean),
    author: A.bab,
    // the book prints these titles only in capitals: kept so (lowering them would have to guess at names)
    source: `Výber z Bábových spisov, ${undot(tidy(tb.title))}`,
    ref: { w: 'vyber-z-babovych-spisov', s: String(i + 1) },
    kind: 'quote',
  }));
  // the booklet names only the author: ‘Abdu’l-Bahá's words there may be from a
  // talk, and Daily shows Writings only, so only Bahá’u’lláh's and the Báb's are kept
  const roseKept = rose.filter((t) => t.author !== A.abdulBaha);
  const own = [...roseKept, ...comp.quotes, ...tab];
  // a quotation given twice (in the booklet and a compilation) is kept once
  const seen = new Set();
  const dup = [];
  const texts = [];
  for (const t of [...own, ...pr.prayers]) {
    const k = letters(t);
    if (seen.has(k)) dup.push(`${t.ref.w}/${t.ref.s}`);
    else (seen.add(k), texts.push(t));
  }
  const given = new Set(texts.flatMap((t) => shingles(t.paras.join(' '))));
  const fill = await tablets(given);
  texts.push(...fill.fill);
  const notes = [
    `prayers (Potešenie pre dušu): ${pr.prayers.length} kept; left out ${pr.left.join(', ')}`,
    `quotes: ${roseKept.length} in Ruže lásky (${rose.length - roseKept.length} of ‘Abdu’l-Bahá's left out: source not given), ${comp.quotes.length} in the compilations (left out ${comp.left.length}: Shoghi Effendi, letters on his behalf, talks, others), ${tab.length} tablets of the Báb; given twice (kept once): ${dup.join(', ') || 'none'}`,
    `fill: ${fill.fill.length} paragraphs of ${fill.tablets} tablets (${fill.overlap} left out as given above, ${fill.toGod} as addressed to God)`,
  ];
  // every passage keeps the file it was read from
  const FILE_OF = {
    'potesenie-pre-dusu': PDFS.prayers[0],
    'ruze-lasky': PDFS.roses[0],
    'vyber-z-babovych-spisov': PDFS.bab[0],
    'tabulky-po-aqdas': PDFS.tablets[0],
    ...Object.fromEntries(COMPILATIONS.map((c) => [`kompilacia-${c.slug}`, c.file])),
  };
  sourced(texts, (t) => FILE_OF[t.ref.w]);
  return { texts, notes };
}
