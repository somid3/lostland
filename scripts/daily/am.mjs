/**
 * Amharic — bahai.et, the site of the Bahá’ís of Ethiopia (© የኢትዮጵያ
 * ባሃኢዎች): its library page ቅዱሳን ጽሁፎች እና መመሪያዎች gives the books the
 * translation committee of the National Spiritual Assembly (የኢትዮጵያ
 * ባሃኢዎች ብሔራዊ መንፈሳዊ ጉባኤ) published, as PDF (Unicode Ethiopic):
 *  - የባሃኦላህ ኅቡዓተ-ቃላት (the Hidden Words), numbered as in English;
 *  - ልብን መቀስቀስ, a compilation of the Báb, Bahá’u’lláh and ‘Abdu’l‑Bahá
 *    in passages it numbers (1)–(187): a work of its own;
 *  - የአብዱል-ባሃ ፀሎቶች, prayers of ‘Abdu’l‑Bahá numbered 1–26;
 *  - የእርግጠኝነት መጽሐፍ (ኪታቢ-ኢቃን), paragraphs only to fill the year.
 * Left out: ቅዱሳን ቃላት (its prayers name no author, and its Hidden Words
 * are those above) and the book of stories of ‘Abdu’l‑Bahá (not His
 * writings). Each book and the page state "የአሳታሚው መብት በሕግ የተጠበቀ
 * ነው" (the publisher's rights are protected by law); the site gives no
 * terms of use.
 */
import { cached, pdfLines, sourceOf, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'am',
  name: 'አማርኛ',
  dir: 'ltr',
  credit: 'bahai-et',
  credits: {
    'bahai-et': {
      name: 'ቅዱሳን ጽሁፎች እና መመሪያዎች',
      publisher: 'የኢትዮጵያ ባሃኢዎች ብሔራዊ መንፈሳዊ ጉባኤ',
      url: 'https://bahai.et/amharic/index.php/bahai-library-ethiopia/baha-i-authoritative-writings',
      label: 'bahai.et',
      notice: 'የአሳታሚው መብት በሕግ የተጠበቀ ነው።',
    },
  },
};

const IMAGES = 'https://bahai.et/amharic/images';
const PDFS = {
  hiddenWords: ['am/Hiddenwords.pdf', `${IMAGES}/Hiddenwords.pdf`],
  compilation: ['am/LinbinMekeskes.pdf', `${IMAGES}/LinbinMekeskes.pdf`],
  prayers: ['am/Prayer Book-NEW_Final-AbdulBaha.pdf', `${IMAGES}/Prayer%20Book-NEW_Final-AbdulBaha%20(1).pdf`],
  iqan: ['am/BookofCertitude.pdf', `${IMAGES}/BookofCertitude.pdf`],
};
/** The authors, as the books name them. */
const AUTHORS = { bab: 'ባብ', bahaullah: 'ባሃኦላህ', abdulBaha: 'አብዱል-ባሃ' };

/* ----------------------------------------------------------------- PDF */

/**
 * A word the layout set letter-spaced ("ክ ብ ር"): the letters come out a
 * space apart, while a space of the text comes out as two or more. Two or
 * more single letters one space apart (and a stop after them) are one word.
 */
const ETH = '\\u1200-\\u135A\\u1380-\\u138F\\u2D80-\\u2DDF\\uAB00-\\uAB2F';
const SPACED = new RegExp(`(?<!\\S)[${ETH}](?: [${ETH}])+(?: [\\u1361-\\u1368?!]{1,2})?(?!\\S)`, 'gu');
const unspace = (s) => s.replace(SPACED, (run) => run.replaceAll(' ', ''));

/**
 * A page's lines, one per row: a justified line can come out in pieces
 * (at nearly the same height), which are put in order and joined with a
 * space. Only lines `keep` accepts; a row keeps the end of its last piece
 * (a space there tells where the layout broke the line).
 */
function rows(lines, keep = () => true) {
  const out = [];
  for (const l of lines.filter(keep)) {
    const row = out.find((r) => Math.abs(r.top - l.top) < 2 && Math.abs(r.size - l.size) < 1);
    if (row) row.pieces.push(l);
    else out.push({ top: l.top, size: l.size, pieces: [l] });
  }
  return out
    .sort((a, b) => a.top - b.top)
    .map((r) => {
      const ps = r.pieces.sort((a, b) => a.x0 - b.x0);
      const text = ps.map((p, i) => (i < ps.length - 1 ? p.text.trimEnd() : p.text)).map((t, i) => (i ? t.trimStart() : t)).join(' ');
      return { ...ps[0], x1: Math.max(...ps.map((p) => p.x1)), text: unspace(text), fonts: ps.map((p) => p.font) };
    });
}

/**
 * One line after another, in a book set in InDesign (the Hidden Words, the
 * prayers of ‘Abdu’l‑Bahá): a line the layout broke at a space ends in
 * that space; one that ends inside a word (no hyphen is set) or after a
 * compound's hyphen goes on without one; "፡፡" can break in two.
 */
function joinSet(text, line) {
  if (!text) return line;
  if (/\s$/.test(text)) return text + line;
  if (/[\p{L}\p{M}-]$/u.test(text) && /^\p{L}/u.test(line)) return text + line;
  if (/፡$/.test(text) && /^፡/.test(line)) return text + line;
  return `${text} ${line}`;
}

/**
 * One line after another, in a book whose lines break only at a space
 * (ልብን መቀስቀስ from Word, the Íqán from Publisher), though the space is
 * not always kept: a space, but none after a compound's hyphen.
 */
function joinWords(text, line) {
  if (!text) return line;
  if (/\p{L}-$/u.test(text) && /^\p{L}/u.test(line)) return text + line;
  return `${text.trimEnd()} ${line.trimStart()}`;
}

/**
 * Footnote marks after a word, a footnote's dotted rule, and the layout's
 * spaces. The Íqán's font maps the letter ኟ (nya, U+129F) to a small tilde,
 * so it reads "ቢያገ˜ቸው" for ቢያገኟቸው ("if they found them"); it is read
 * back as the letter the page shows.
 */
const tidy = (s) =>
  s
    .replace(/(?<=\p{Script=Ethiopic})\u02dc(?=\p{Script=Ethiopic})/gu, '\u129f')
    .replace(/(?<=[\p{L}\p{M}\p{P}])\*+/gu, '')
    .replace(/\s\.{5,}\s*$/, '')
    .replace(/\s+/g, ' ')
    .trim();

/* -------------------------------------------------------- Hidden Words */

/**
 * የባሃኦላህ ኅቡዓተ-ቃላት: each Hidden Word starts on a line "N. <invocation>!"
 * (the invocation may run to a second line, up to its "!"); its text
 * follows at the body size (10–12.3 pt). Left out: the running heads and
 * page numbers, the part headings, the opening words of each part (above
 * its first number), the lines at 9 pt that introduce some Persian ones
 * (as English leaves them out), the footnotes (below a dotted rule, 8–9
 * pt), and the closing words after Persian 82 (on a page of their own).
 */
async function hiddenWords() {
  await cached(...PDFS.hiddenWords);
  const out = [];
  let part = 'ar';
  let cur = null;
  let inv = false;
  for (const page of pdfLines(PDFS.hiddenWords[0])) {
    if (cur?.part === 'fa' && cur.no === 82) break; // the closing words
    const body = (l) => /PowerGeez/.test(l.font) && l.size >= 9.5 && l.size <= 12.5 && !/^\s*\.{4,}/.test(l.text);
    for (const l of page.lines) {
      if (/PowerGeez/.test(l.font) && l.size >= 13 && /ክፍል\s*2/.test(l.text)) {
        part = 'fa';
        cur = null; // the Persian part's opening words come before its first number
      }
    }
    for (const l of rows(page.lines, body)) {
      const m = l.text.match(/^\s*(\d+)\.\s*(.*)$/);
      if (m) {
        cur = { part, no: Number(m[1]), inv: m[2], text: '' };
        out.push(cur);
        inv = !/!\s*$/.test(m[2]);
      } else if (!cur) continue;
      else if (inv) {
        cur.inv = joinSet(cur.inv, l.text);
        inv = !/!\s*$/.test(l.text);
      } else cur.text = joinSet(cur.text, l.text);
    }
  }
  const texts = out.map((h) => ({
    paras: [tidy(h.inv), tidy(h.text)],
    author: AUTHORS.bahaullah,
    source: `ኅቡዓተ-ቃላት፣ ${h.part === 'ar' ? 'ከዓረብኛው' : 'ከፋርስኛው'}፣ ${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
    kind: 'quote',
  }));
  for (const [part, n] of [['ar', 71], ['fa', 82]]) {
    const nos = out.filter((h) => h.part === part).map((h) => h.no);
    if (nos.length !== n || nos.some((no, i) => no !== i + 1)) throw new Error(`ኅቡዓተ-ቃላት: ${part} numbered ${nos.join(',')}`);
  }
  return texts;
}

/* ----------------------------------------------------- ልብን መቀስቀስ */

/**
 * ልብን መቀስቀስ (2007 E.C.): passages numbered "(1)"…"(187)" under bold
 * headings — the author's part (ከባብ ጽሑፎች, ከባሃኦላህ ጽሑፎች ቅስማት,
 * ከአብዱል-ባሃ ጽሑፎች) and the work a passage is from. A paragraph starts
 * indented. Left out: the headings (and a tablet's own headings within a
 * passage), the footnotes (9 pt, with their marks), the page numbers.
 *
 * The number stands above its passage (the Báb's run 1, 7, 8, 9, 2, 3, 4…,
 * and the book has no (53)). Passages of the Báb under "ጸሎቶችና ሱባኤዎች" are
 * prayers, so is 'Abdu’l‑Bahá's 178; the rest are quotes. No passage is
 * shared with English: the book's order is its own. Left out in load():
 * the talks (Some Answered Questions), passages with headings inside them
 * (long tablets in parts), and two printed with directions for saying them.
 */
async function compilation() {
  await cached(...PDFS.compilation);
  const passages = [];
  let author = null;
  let pending = [];
  let work = '';
  let cur = null;
  const body = (l) => l.size >= 11 && l.size <= 13 && !/Times/.test(l.font);
  for (const page of pdfLines(PDFS.compilation[0])) {
    if (page.page < 5) continue; // the title, the publisher
    for (const l of rows(page.lines, body)) {
      const t = l.text.trim();
      if (l.fonts.every((f) => /Bold/.test(f))) {
        // a heading: the author's part, the work a passage is from (set before the passage's number
        // or just after it), or a heading inside a long tablet (after its first paragraph)
        if (/^ከባብ ጽሑፎች/.test(t)) author = 'bab';
        else if (/^ከባሃኦላህ ጽሑፎች/.test(t)) author = 'bahaullah';
        else if (/^ከአብዱል-ባሃ ጽሑፎች/.test(t)) author = 'abdulBaha';
        pending.push(t);
        continue;
      }
      const no = t.match(/^\((\d+)\)$/)?.[1];
      if (no) {
        if (pending.length) work = pending.join(' / ');
        cur = { no: Number(no), author, heading: work, paras: [], headed: false };
        passages.push(cur);
        pending = [];
        continue;
      }
      if (!cur) continue;
      if (pending.length) {
        if (cur.paras.length) cur.headed = true; // a heading inside the passage (a long tablet in parts)
        else cur.heading += ` / ${pending.join(' / ')}`;
        pending = [];
      }
      if (l.x0 > 180 || !cur.paras.length) cur.paras.push(l.text);
      else cur.paras[cur.paras.length - 1] = joinWords(cur.paras.at(-1), l.text);
    }
  }
  return passages.map((p) => ({ ...p, paras: p.paras.map(tidy).filter(Boolean) }));
}

/* ------------------------------------------- prayers of ‘Abdu’l‑Bahá */

/**
 * የአብዱል-ባሃ ፀሎቶች (March 2021): prayers under their numbers (bold, set
 * centred); paragraphs parted by a wider space (or a page that ends one);
 * "እርሱ አምላክ ነው።" above a prayer is its first paragraph. Left out: the
 * footnote (8 pt), the page numbers, and prayer 26, set in verse (as
 * English leaves out what is not plain text).
 */
async function abdulBahaPrayers() {
  await cached(...PDFS.prayers);
  const out = [];
  let cur = null;
  let prev = null;
  for (const page of pdfLines(PDFS.prayers[0])) {
    for (const l of rows(page.lines, (x) => (/Nyala/.test(x.font) && x.size >= 11) || (/Bold/.test(x.font) && x.size === 16))) {
      if (/Bold/.test(l.font)) {
        cur = { no: Number(l.text.trim()), paras: [] };
        out.push(cur);
        prev = null;
        continue;
      }
      if (!cur) continue;
      const fresh = !prev || (prev.page === page.page ? l.top - prev.top > 20 : prev.x1 < 230 && /[።!?፡]\s*$/.test(prev.text));
      if (fresh) cur.paras.push(l.text);
      else cur.paras[cur.paras.length - 1] = joinSet(cur.paras.at(-1), l.text);
      prev = { ...l, page: page.page };
    }
  }
  if (out.some((p, i) => p.no !== i + 1) || out.length !== 26) throw new Error(`የአብዱል-ባሃ ፀሎቶች: numbered ${out.map((p) => p.no).join(',')}`);
  return out.filter((p) => p.no !== 26).map((p) => ({ no: p.no, paras: p.paras.map(tidy).filter(Boolean) }));
}

/* ---------------------------------------------------------------- Íqán */

/**
 * የእርግጠኝነት መጽሐፍ (ኪታቢ-ኢቃን): its paragraphs (first line indented), in
 * order; cited by page, as the book numbers none. Left out: the title
 * pages, Shoghi Effendi's foreword, the part headings, the opening
 * invocation (set centred), the footnotes (9 pt) and page numbers.
 */
async function iqan() {
  await cached(...PDFS.iqan);
  const out = [];
  let cur = null;
  for (const page of pdfLines(PDFS.iqan[0])) {
    if (page.page < 5) continue; // the titles, the foreword
    for (const l of rows(page.lines, (x) => /Nyala/.test(x.font) && x.size >= 12 && x.size <= 13)) {
      if (l.x0 > 200) continue; // set centred: the invocation
      if (l.x0 > 175) {
        cur = { page: page.page, text: l.text };
        out.push(cur);
      } else if (cur) cur.text = joinWords(cur.text, l.text);
    }
  }
  return out.map((p, i) => ({ n: i + 1, page: p.page, text: tidy(p.text) }));
}

/* ---------------------------------------------------------------- load */

export async function load() {
  const texts = [];
  const notes = [];

  const hw = await hiddenWords();
  texts.push(...hw);

  const lm = await compilation();
  const left = { headed: [], talks: [], empty: [] };
  for (const p of lm) {
    if (!p.paras.length) left.empty.push(p.no);
    else if (/ለቀረቡት አንዳንድ ጥያቄዎች|^ከሚባለው መጽሐፍ$/.test(p.heading) && !/ሥልጣኔ/.test(p.heading)) left.talks.push(p.no);
    else if (p.headed) left.headed.push(p.no);
    else if ((p.author === 'abdulBaha' && p.no === 179) || (p.author === 'bab' && p.no === 30)) (left.notes ??= []).push(p.no); // printed with directions for saying a prayer (the Báb's 30 as lines of verse, 'Abdu’l-Bahá's 179): left out, as English leaves out such texts
    else {
      texts.push({
        paras: p.paras,
        author: AUTHORS[p.author],
        source: `ልብን መቀስቀስ፣ ${p.no}`,
        ref: { w: 'libin-mekeskes', s: String(p.no) },
        kind: (p.author === 'bab' && /ጸሎቶችና ሱባኤዎች/.test(p.heading)) || p.no === 178 ? 'prayer' : 'quote',
      });
    }
  }
  notes.push(`ልብን መቀስቀስ: ${lm.length} passages; left out: Some Answered Questions ${left.talks.join(',')}; with headings inside ${left.headed.join(',')}; with directions ${(left.notes ?? []).join(',')}; empty ${left.empty.join(',')}`);

  const ab = await abdulBahaPrayers();
  for (const p of ab) {
    texts.push({
      paras: p.paras,
      author: AUTHORS.abdulBaha,
      source: `የአብዱል-ባሃ ፀሎቶች፣ ${p.no}`,
      ref: { w: 'ye-abdul-baha-tselotoch', s: String(p.no) },
      kind: 'prayer',
    });
  }

  const iq = await iqan();
  for (const p of iq) {
    texts.push({
      paras: [p.text],
      author: AUTHORS.bahaullah,
      source: `የእርግጠኝነት መጽሐፍ (ኪታቢ-ኢቃን)፣ ገጽ ${p.page}`,
      ref: { w: 'kitabi-iqan', s: String(p.n) },
      kind: 'quote',
      fill: true,
      src: sourceOf(PDFS.iqan[0], `p. ${p.page}`),
    });
  }
  sourced(texts, { 'hidden-words': PDFS.hiddenWords[0], 'libin-mekeskes': PDFS.compilation[0], 'ye-abdul-baha-tselotoch': PDFS.prayers[0] });
  notes.push(`ኪታቢ-ኢቃን: ${iq.length} paragraphs`);
  return { texts, notes };
}
