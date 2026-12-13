/**
 * Norwegian (Bokmål) — Bahá’í-biblioteket (bibliotek.bahai.no) of the
 * Nasjonalt Åndelig Råd for Bahá’íer i Norge ("Copyright © 2023 Nasjonalt
 * Åndelig Råd for Bahá'íer i Norge"); the books are Bahá’í Forlag's. The
 * library is a Squarespace site that links each book as a PDF (real text);
 * the prayer book also as an EPUB:
 *  - De skjulte ord (The Hidden Words, © 2025, 3rd revised printing),
 *  - Glimt fra Bahá’u’lláhs skrifter (Gleanings, © 2026),
 *  - Et utvalg av ‘Abdu’l-Bahás skrifter (Selections, © 2022),
 *  - Bahá’í bønner (the prayer book, EPUB, © 2011), whose copyright page
 *    grants "Bruksrett": free copying and distribution on three conditions
 *    (the copyright notice and a reference to the book kept, no change to
 *    the content, non-commercial use only).
 * The other books carry only their © lines and ISBNs: no ban. The library
 * has no Prayers and Meditations; the Báb's Selections (a PDF) are not
 * used, the other works give a whole year (see the report).
 */
import { cached, epubDocuments, pdfLines, sourceOf, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

const SITE = 'https://bibliotek.bahai.no';
const credit = (page, notice) => ({ name: 'Bahá’í-biblioteket', publisher: 'Nasjonalt Åndelig Råd for Bahá’íer i Norge', url: `${SITE}/${page}`, label: 'bibliotek.bahai.no', notice });
export const language = {
  code: 'nb',
  name: 'Norsk bokmål',
  dir: 'ltr',
  credit: 'bibliotek-boenner',
  credits: {
    'bibliotek-boenner': credit('bonner', '© Nasjonalt Åndelig Råd for Baháʼíer i Norge, 2011'),
    'bibliotek-skjulte-ord': credit('bahaullah', '© 2025 Bahá’í Forlag'),
    'bibliotek-glimt': credit('bahaullah', '© 2026 Bahá’í Forlag'),
    'bibliotek-abdul-baha': credit('abdul-baha', '© 2022 Bahá’í Forlag'),
  },
};
const CREDIT_OF = { 'hidden-words': 'bibliotek-skjulte-ord', gleanings: 'bibliotek-glimt', 'selections-abdul-baha': 'bibliotek-abdul-baha' };
const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l-Bahá' };
const FILES = {
  hiddenWords: ['nb/De-skjulte-ord-nett.pdf', `${SITE}/s/De-skjulte-ord-nett.pdf`],
  gleanings: ['nb/Glimt-nett.pdf', `${SITE}/s/Glimt-nett.pdf`],
  abdulBaha: ['nb/Et-utvalg-av-Abdul-Bahas-skrifter-nett.pdf', `${SITE}/s/Et-utvalg-av-Abdul-Bahas-skrifter-nett.pdf`],
  prayers: ['nb/Bnnebok.epub', `${SITE}/s/Bnnebok.epub`],
};

/* ----------------------------------------------------------------- PDF */

/** A page's lines, one per row (a justified line can come out in pieces). */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && l.size === last.size && l.x0 >= last.x0) {
      Object.assign(last, { text: `${last.text.trimEnd()} ${l.text.trimStart()}` });
    } else out.push({ ...l });
  }
  return out;
}
const HYPHEN = /[\p{L}]['’]?[-‑]$/u;

/**
 * The words of the books as the layout sets them mid-line: a word whose
 * hyphen falls at a line's end is joined to its second half — unless the
 * word is a compound the books set with its hyphen elsewhere ("alt‑tilgivende").
 */
function vocabulary(lineLists) {
  const words = new Set();
  for (const lines of lineLists) {
    for (const t of lines) {
      const toks = t.split(/\s+/);
      toks.forEach((w, i) => {
        if (i === 0 || i === toks.length - 1) return;
        words.add(w.replace(/^[^\p{L}]+|[^\p{L}]+$/gu, '').toLowerCase());
      });
    }
  }
  return words;
}
function joinLine(vocab, text, line) {
  const a = text.replace(/\s+$/, '');
  const b = line.replace(/^\s+/, '');
  if (!a) return b;
  if (HYPHEN.test(a) && /^\p{Ll}/u.test(b)) {
    const head = a.match(/[\p{L}'’‑-]+$/u)[0];
    const tail = b.match(/^[\p{L}'’‑-]+/u)[0];
    const kept = `${head}${tail}`.toLowerCase();
    const joined = `${head.slice(0, -1)}${tail}`.toLowerCase();
    if (vocab.has(kept) && !vocab.has(joined)) return a + b;
    return a.slice(0, -1) + b;
  }
  return `${a} ${b}`;
}
const tidy = (s) => s.replace(/(?<=[\p{L}\p{P}])[*†‡]+/gu, '').replace(/\s+/g, ' ').trim();

/**
 * A book whose paragraphs are numbered in the margin ("12.3": the section,
 * the paragraph; set in 7 pt or in 10 pt bold) — the Gleanings and the
 * Selections of ‘Abdu’l-Bahá. The body is set in 12 pt; footnotes, headings
 * and page numbers are not. The text of a paragraph runs from the line its
 * number stands by to the next number (across a page); the book's end
 * (glossary, index) is the first heading in a bigger type after the
 * last section.
 */
function numbered(file, { sections, endsAt }) {
  const pages = pdfLines(file).map((p) => ({ lines: rows(p.lines) }));
  const isNo = (l) => /^\d+\.\d+$/.test(l.text.trim()) && (l.size === 7 || (l.size === 10 && /Bold/.test(l.font)));
  const isBody = (l) => l.size === 12 && !/Bold/.test(l.font) && l.text.trim();
  const vocab = vocabulary(pages.map((p) => p.lines.filter(isBody).map((l) => l.text)));
  const out = [];
  let cur = null;
  let started = false;
  outer: for (const page of pages) {
    const body = [];
    for (const l of page.lines) {
      if (isNo(l)) continue;
      if (isBody(l)) body.push({ top: l.top, line: l.text });
      else if (started && endsAt(l)) break outer;
    }
    // a number stands by its paragraph's first line: the line nearest above it (or beside it)
    for (const l of page.lines.filter(isNo)) {
      const above = body.filter((b) => b.top <= l.top + 0.5);
      const first = above.length ? above.reduce((m, b) => (b.top > m.top ? b : m)) : body[0];
      if (first) first.no = l.text.trim();
    }
    for (const b of body) {
      if (b.no) {
        const [s, p] = b.no.split('.').map(Number);
        if (!started && !(s === 1 && p === 1)) continue;
        started = true;
        out.push((cur = { sec: s, par: p, t: '' }));
      }
      if (cur) cur.t = joinLine(vocab, cur.t, b.line);
    }
  }
  const secs = [];
  for (const p of out) {
    if (!secs.length || secs.at(-1).no !== p.sec) secs.push({ no: p.sec, paras: [] });
    secs.at(-1).paras.push(tidy(p.t));
  }
  if (secs.length !== sections || secs.some((s, i) => s.no !== i + 1 || s.paras.some((t) => !t))) throw new Error(`${file}: ${secs.length} sections`);
  return secs;
}

/* -------------------------------------------------------- Hidden Words */

/**
 * De skjulte ord: "del en" (Arabic, 1–71) and "del to" (Persian, 1–82);
 * each Hidden Word is its number (14 pt), its invocation in capitals
 * (15 pt, a line or more) and its text (12 pt). The parts' opening words
 * and the closing words are in italics: left out.
 */
async function hiddenWords() {
  await cached(...FILES.hiddenWords);
  const pages = pdfLines(FILES.hiddenWords[0]).map((p) => ({ lines: rows(p.lines) }));
  const isText = (l) => l.size === 12 && /Junicode$/.test(l.font) && l.text.trim();
  const vocab = vocabulary(pages.map((p) => p.lines.filter(isText).map((l) => l.text)));
  const out = [];
  let part = null;
  let cur = null;
  for (const page of pages) {
    for (const l of page.lines) {
      const t = l.text.trim();
      if (l.size === 17 && /^del en/i.test(t)) part = 'ar';
      else if (l.size === 17 && /^del to/i.test(t)) part = 'fa';
      else if (part && l.size === 14 && /SanvitoPro/.test(l.font) && /^\d+$/.test(t)) {
        out.push((cur = { part, no: Number(t), inv: '', text: '' }));
      } else if (cur && l.size === 15 && /SanvitoPro/.test(l.font)) cur.inv = cur.inv ? `${cur.inv} ${t}` : t;
      else if (cur && isText(l)) cur.text = joinLine(vocab, cur.text, l.text);
    }
  }
  const texts = out.map((h) => ({
    paras: [tidy(h.inv), tidy(h.text)],
    author: AUTHORS.bahaullah,
    source: `De skjulte ord, ${h.part === 'ar' ? 'fra arabisk' : 'fra persisk'}, ${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
    kind: 'quote',
  }));
  const count = (p) => texts.filter((t) => t.ref.s.startsWith(p)).length;
  const ok = out.every((h, i) => h.no === (out[i - 1]?.part === h.part ? out[i - 1].no + 1 : 1));
  if (!ok || count('ar-') !== 71 || count('fa-') !== 82 || texts.some((t) => !t.paras[0] || !t.paras[1])) throw new Error(`De skjulte ord: ${count('ar-')} + ${count('fa-')} Hidden Words`);
  return texts;
}

/* ----------------------------------------------- Gleanings, Selections */

async function gleanings() {
  await cached(...FILES.gleanings);
  const secs = numbered(FILES.gleanings[0], { sections: 166, endsAt: (l) => l.size >= 11 && /^GLOSSAR/.test(l.text.trim()) });
  return secs.map((s) => ({ paras: s.paras, author: AUTHORS.bahaullah, source: `Glimt fra Bahá’u’lláhs skrifter, ${s.no}`, ref: { w: 'gleanings', s: String(s.no) } }));
}

async function abdulBaha() {
  await cached(...FILES.abdulBaha);
  const secs = numbered(FILES.abdulBaha[0], { sections: 237, endsAt: (l) => l.size >= 13 && /^ORDLISTE/.test(l.text.trim()) });
  return secs.map((s) => ({ paras: s.paras, author: AUTHORS.abdulBaha, source: `Et utvalg av ‘Abdu’l-Bahás skrifter, ${s.no}`, ref: { w: 'selections-abdul-baha', s: String(s.no) } }));
}

/* -------------------------------------------------------- prayer book */

const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: "'" };
/** Text of a fragment (entities read, spaces collapsed); `\u0001` marks a paragraph break typed as a line break and an indent. */
const text = (html) =>
  html
    .replace(/<br\s*\/?>\s*(?:&nbsp;\s*){2,}/g, '\u0001')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([A-Za-z]+);/g, (m, n) => {
      if (!(n in ENT)) throw new Error(`nb: unknown entity ${m}`);
      return ENT[n];
    })
    .replace(/[^\S\u0001]+/g, ' ')
    .replace(/ ?\u0001 ?/g, '\u0001')
    .trim();

/**
 * Topics left out, as in English: the obligatory prayers, marriage, the
 * dead and the funeral, and the special tablets (Aḥmad, Fire, Holy
 * Mariner, Visitation); the Long Healing Prayer is skipped by its words.
 */
const SKIP_TOPIC = /^(Obligatoriske bønner|Spesiell del|Ahmads tavle|Begravelse|Besøkelsens tavle|Besøkelsesbønn|Den hellige sjøfarers tavle|Ildtavlen|Ekteskap|For de døde)/;
const OCCASION = { Faste: 'fast', 'Innskutte dager': 'intercalary', 'Naw-rúz': 'naw-ruz' };
const authorOf = (t) => (/Bahá’u’lláh$/.test(t) ? AUTHORS.bahaullah : /^[‘’']?Abdu.l-Bah/.test(t) ? AUTHORS.abdulBaha : /^Báb$/.test(t) ? AUTHORS.bab : null);
/** The classes a file's own style sheet sets in italics or to the right. */
function classesOf(html, rule) {
  const out = new Set();
  for (const m of html.matchAll(/\b[a-z0-9]*\.(sgc-\d+)\s*\{([^}]*)\}/g)) if (rule.test(m[2])) out.add(m[1]);
  return out;
}

/**
 * Bahá’í bønner (EPUB): one XHTML file a prayer, or a topic (an h1) with its
 * prayers after it. A prayer is its paragraphs and an author set right
 * ("—‘Abdu’l-Bahá"); its first words are set as an h2, which is part of
 * the first paragraph (or its repeated title: then left out). A paragraph
 * typed as a line break and an indent starts a new one. A paragraph in
 * italics is a direction or note and leaves the prayer out, as English
 * does — except where it opens the topic of a day English also prays on
 * (the Fast, Ayyám-i-Há, Naw-Rúz): there the note is left out and the
 * prayer kept. Text after the author (notes with asterisks) is not part
 * of it.
 */
async function prayerBook() {
  const buf = await cached(...FILES.prayers);
  const out = [];
  const left = { topic: 0, note: [], unsigned: 0, healing: 0 };
  let topic = '';
  let n = 0;
  for (const { html, path: doc } of epubDocuments(buf)) {
    const body = html.slice(html.indexOf('<body'));
    const h1 = body.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/);
    if (h1) topic = text(h1[1]);
    const italic = classesOf(html, /font-style:\s*italic/);
    const right = classesOf(html, /text-align:\s*right/);
    const cls = (a) => (a.match(/class="([^"]*)"/)?.[1] ?? '').split(/\s+/);
    const ps = [...body.matchAll(/<p\b([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({ attrs: m[1], t: text(m[2]), raw: m[2] }));
    const at = ps.findIndex((p) => p.t.startsWith('—') && authorOf(p.t.replace(/^—\s*/, '')) && cls(p.attrs).some((c) => right.has(c)));
    if (at < 0) {
      if (body.includes('<h2')) left.unsigned++; // a quotation or a note signed otherwise
      continue;
    }
    const author = authorOf(ps[at].t.replace(/^—\s*/, ''));
    n++;
    const h2 = body.match(/<h2\b[^>]*>([\s\S]*?)<\/h2>/);
    const head = h2 ? text(h2[1]) : '';
    if (SKIP_TOPIC.test(topic)) {
      left.topic++;
      continue;
    }
    if (/^Han er helbrederen/.test(head)) {
      left.healing++;
      continue;
    }
    const paras = [];
    let note = false;
    for (const p of ps.slice(0, at)) {
      if (!p.t) continue;
      const rest = p.raw
        .replace(/<i>[\s\S]*?<\/i>/g, '')
        .replace(/<span class="([^"]*)">([\s\S]*?)<\/span>/g, (m, c) => (c.split(/\s+/).some((x) => italic.has(x)) ? '' : m));
      const isItalic = cls(p.attrs).some((c) => italic.has(c)) || !text(rest);
      if (isItalic) note = true;
      else paras.push(p.t);
    }
    if (!paras.length) continue;
    // the h2: the first words of the prayer, or its title repeated
    if (head) {
      const first = paras[0].replace(/^[^\p{L}]+/u, '').toLowerCase();
      const title = head.replace(/[,.!:;\s]+$/, '').toLowerCase();
      if (first.startsWith(title)) void 0;
      else if (/^Han er /.test(head) && /!$/.test(head) && head.split(' ').length <= 6) paras.unshift(head);
      else paras[0] = `${head} ${paras[0]}`;
    }
    const occasion = OCCASION[topic];
    if (note && !occasion) {
      left.note.push(n);
      continue;
    }
    out.push({
      paras: paras.flatMap((t) => t.split('\u0001')).map(tidy).filter(Boolean),
      author,
      source: 'Bahá’í bønner',
      ref: { w: 'boenner', s: String(n) },
      kind: 'prayer',
      ...(occasion ? { occasion } : {}),
      src: sourceOf(FILES.prayers[0], doc),
    });
  }
  return { prayers: out, left, counted: n };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await abdulBaha()), ...book.prayers];
  sourced(texts, { 'hidden-words': FILES.hiddenWords[0], gleanings: FILES.gleanings[0], 'selections-abdul-baha': FILES.abdulBaha[0] });
  const notes = [];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'boenner');
  notes.push(
    `prayer book: ${book.counted} signed prayers, ${book.prayers.length} kept; left out ${book.left.topic} in topics English leaves out, ${book.left.healing} Long Healing Prayer, ` +
      `${book.left.note.length} printed with directions or a note (${book.left.note.join(', ')}), ${book.left.unsigned} notes or quotations signed otherwise; ${twins} the same as a numbered passage`,
  );
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {}))}`);
  return { texts: texts.map((t) => ({ ...t, credit: CREDIT_OF[t.ref.w] ?? 'bibliotek-boenner' })), notes };
}
