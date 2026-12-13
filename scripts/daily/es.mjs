/**
 * Spanish — the texts of the International Spanish Translation Panel (an
 * agency of the Universal House of Justice), as published by:
 *  - the Biblioteca Bahá'í of the National Spiritual Assembly of Spain
 *    (bibliotecabahai.es), as Markdown with the sources' own numbering:
 *    Las Palabras Ocultas, Pasajes de los Escritos de Bahá'u'lláh
 *    (= Gleanings), Selecciones de los Escritos de ‘Abdu’l‑Bahá;
 *  - the Panel itself (bahaipanel.org; "se permite utilizar su contenido
 *    con sujeción a las condiciones de uso de www.bahai.org/legal"), as
 *    PDF: Selección de los Escritos del Báb, Oraciones Bahá'ís.
 */
import { BIC, cachedText, cached, pdfLines, roman, sourced } from './lib.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

export const language = {
  code: 'es',
  name: 'Español',
  dir: 'ltr',
  credit: 'bibliotecabahai-es',
  credits: {
    'bibliotecabahai-es': { name: 'Biblioteca Bahá’í', publisher: 'Asamblea Espiritual Nacional de los Bahá’ís de España', url: 'https://www.bibliotecabahai.es/', label: 'bibliotecabahai.es', notice: '© Biblioteca Bahá’í' },
    'panel-es': { name: 'Panel Internacional de Traducción al Español', publisher: 'Bahá’í International Community', url: 'https://www.bahaipanel.org/', label: 'bahaipanel.org', notice: BIC },
  },
};

const LIB = 'https://www.bibliotecabahai.es/leer/';
const DRIVE = 'https://drive.google.com/uc?export=download&id=';
const PDFS = {
  bab: ['es/escritos-bab.pdf', `${DRIVE}1RMI9FYIOgmJvxB-OjhRk3yu7QMAYY8_P`],
  prayers: ['es/oraciones-bahais.pdf', `${DRIVE}1XMcVz73huSdwKq62nwvQ3SS6K0eNAd5W`],
};
const AUTHORS = { bahaullah: 'Bahá’u’lláh', abdulBaha: '‘Abdu’l‑Bahá', bab: 'El Báb' };

/* ------------------------------------------------------------ Markdown */

/** A Markdown work's "## " sections, each a list of paragraphs (text blocks). */
async function markdown(doc) {
  const md = await cachedText(`es/${doc}.md`, `${LIB}${doc}.md`);
  const sections = [];
  for (const part of md.split(/^## /m).slice(1)) {
    const [heading, ...rest] = part.split('\n');
    const blocks = rest
      .join('\n')
      .split(/\n\s*\n/)
      .map((b) => b.trim())
      // the section's web link, footnotes ("[^3.1]: Corán 60:13.") and quotes about the work
      .filter((b) => b && !/^<https?:/.test(b) && !/^\[\^/.test(b) && !/^>/.test(b));
    sections.push({ heading: heading.trim(), blocks });
  }
  return sections;
}
/** A paragraph's text: footnote references and its "¶ n" mark taken away. */
const clean = (s) => s.replace(/\[\^[^\]]+\]/g, '').replace(/\s+/g, ' ').trim();
const mark = /^\*\*¶ (\d+)\*\*\s*/;

/** The Hidden Words: "¶ n" with the invocation on its line, the text below. */
async function hiddenWords() {
  const out = [];
  for (const { heading, blocks } of await markdown('palabras-ocultas')) {
    const part = /Árabe/i.test(heading) ? 'ar' : 'fa';
    for (const b of blocks) {
      const no = b.match(mark)?.[1];
      if (!no) continue; // the part's opening words and the closing words are not numbered
      const [first, ...body] = b.replace(mark, '').split('\n');
      out.push({
        paras: body.length ? [clean(first), clean(body.join(' '))] : [clean(first)],
        author: AUTHORS.bahaullah,
        source: `Las Palabras Ocultas, ${part === 'ar' ? 'del árabe' : 'del persa'}, n.º ${no}`,
        ref: { w: 'hidden-words', s: `${part}-${no}` },
        kind: 'quote',
      });
    }
  }
  return out;
}

/** Pasajes (Gleanings): sections I–CLXVI, paragraphs marked "¶ n". */
async function gleanings() {
  return (await markdown('pasajes-escritos-bahaullah')).map(({ heading, blocks }) => ({
    paras: blocks.map((b) => clean(b.replace(mark, ''))),
    author: AUTHORS.bahaullah,
    source: `Pasajes de los Escritos de Bahá’u’lláh, ${heading}`,
    ref: { w: 'gleanings', s: String(roman(heading)) },
  }));
}

/** Selecciones de ‘Abdu’l‑Bahá: sections 1–237 (the preface aside). */
async function abdulBaha() {
  return (await markdown('selecciones-escritos-abdulbaha'))
    .filter(({ heading }) => /^\d+$/.test(heading))
    .map(({ heading, blocks }) => ({
      paras: blocks.map(clean),
      author: AUTHORS.abdulBaha,
      source: `Selecciones de los Escritos de ‘Abdu’l‑Bahá, n.º ${heading}`,
      ref: { w: 'selections-abdul-baha', s: heading },
    }));
}

/* ----------------------------------------------------------------- PDF */

/** One line after another: a word broken at the line's end is joined again. */
function joinLine(text, line) {
  const a = text.replace(/\s+$/, '');
  const b = line.replace(/^\s+/, '');
  if (!a) return b;
  if (/\p{L}-$/u.test(a) && /^\p{L}/u.test(b)) {
    // "Ayyám-" + "i-Há": a hyphenated name keeps its hyphen
    return /^\p{Ll}[^\s]*$/u.test(b.split(' ')[0]) && !b.split(' ')[0].includes('-') ? a.slice(0, -1) + b : a + b;
  }
  return `${a} ${b}`;
}
/**
 * A page's lines, one per row: a justified line set with wide spaces can
 * come out of the PDF in pieces at the same height.
 */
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
/** Footnote marks after a word (*, †, ‡, §), and justification spaces. */
const tidy = (s) => s.replace(/(?<=[\p{L}\p{P}])[*†‡§]+/gu, '').replace(/\s+/g, ' ').trim();
const isAuthor = (l) => /Italic/.test(l.font) && l.x0 > 400;

/**
 * Selección de los Escritos del Báb: chapters 1–7 (a large number above
 * the title); in a chapter, excerpts parted by a wide space (chapters 1–6)
 * or a "*" (the prayers of chapter 7); paragraphs start indented.
 * Footnotes (smaller type) are left out.
 */
async function bab() {
  await cached(...PDFS.bab);
  const pages = pdfLines(PDFS.bab[0]);
  const out = [];
  const seen = {};
  let ch = 0;
  let cur = null;
  let para = null;
  let done = false;
  for (const page of pages) {
    let prev = null;
    for (const l of rows(page.lines)) {
      const t = l.text.trim();
      if (l.size >= 15 && /^\d$/.test(t)) {
        ch = Number(t); // a chapter's number
        cur = null;
        continue;
      }
      if (l.size >= 13) {
        if (/^(Pasajes traducidos por Shoghi Effendi|Notas)$/.test(t)) done = true;
        cur = null; // a title or a tablet's name
        prev = l;
        continue;
      }
      if (done || !ch || l.size < 11.5) continue; // before chapter 1, notes, footnotes
      const gap = prev ? l.top - prev.top : 0;
      prev = l;
      if (t === '*') {
        cur = null;
        continue;
      }
      // (a centred line above a prayer — "En el Nombre de Dios…" — is set off by a narrower space)
      if (!cur || gap > 35) {
        seen[ch] = (seen[ch] || 0) + 1;
        cur = { paras: [], author: AUTHORS.bab, source: 'Selección de los Escritos del Báb', ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` }, credit: 'panel-es' };
        out.push(cur);
        para = null;
      }
      if (!para || l.x0 > 100) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
      // in chapters 3 and 5 each excerpt ends with its place in the Bayán or the
      // Book of Names ("XVI, 17."), which also parts two excerpts across a page
      if ((ch === 3 || ch === 5) && /(\b[IVXL]+|\d+), \d+\.$/.test(t)) cur = null;
    }
  }
  for (const t of out) t.paras = t.paras.map((p) => tidy(p.t)).filter(Boolean);
  return out;
}

const SKIP_TOPICS = /^(DIFUNTOS|MATRIMONIO)$/;
const OCCASIONS = { AYUNO: 'fast', 'DÍAS INTERCALARES': 'intercalary', 'NAW-RÚZ': 'naw-ruz' };
/** The author's name under a prayer (apostrophes are set either way). */
const AUTHOR_LINE = { Baháulláh: AUTHORS.bahaullah, 'Abdul-Bahá': AUTHORS.abdulBaha, 'El Báb': AUTHORS.bab };
const authorOf = (line) => AUTHOR_LINE[line.replace(/['’‘`—]/g, '').replace(/\s+/g, ' ').trim()];

/**
 * Oraciones Bahá'ís: the general prayers and the prayers for particular
 * occasions — each ends with its author's name, set in italics on the
 * right; paragraphs start indented. As in English, the obligatory prayers,
 * the special tablets and the prayers for the departed and for marriage
 * are left out; introductions (in italics, or set apart) are not prayers.
 * Every prayer is counted, so `<n>` names the book's n-th prayer.
 */
async function prayerBook() {
  await cached(...PDFS.prayers);
  const pages = pdfLines(PDFS.prayers[0]);
  const out = [];
  let part = '';
  let topic = '';
  let n = 0;
  let cur = null;
  let para = null;
  for (const page of pages) {
    for (const l of rows(page.lines)) {
      const t = l.text.trim();
      if (/Bold/.test(l.font)) {
        if (/^ORACIONES (OBLIGATORIAS|GENERALES|ESPECIALES)$|^TABLAS ESPECIALES$/.test(t)) part = t;
        else topic = t.replace(/\*$/, '');
        cur = null;
        continue;
      }
      if (l.size < 11.5) continue; // footnotes, sub-headings, the contents
      if (isAuthor(l)) {
        if (cur?.paras.length) {
          n++;
          const author = authorOf(t);
          if (!author) throw new Error(`Oraciones Bahá'ís: unknown author "${t}"`);
          const keep = /GENERALES|ESPECIALES/.test(part) && !/^TABLAS/.test(part) && !SKIP_TOPICS.test(topic);
          if (keep) {
            out.push({
              paras: cur.paras.map((p) => tidy(p.t)),
              author,
              source: 'Oraciones Bahá’ís',
              ref: { w: 'oraciones-bahais', s: String(n) },
              kind: 'prayer',
              ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}),
              credit: 'panel-es',
            });
          }
        }
        cur = null;
        continue;
      }
      // an introduction: in italics, or set further in than any prayer
      if (/Italic/.test(l.font) || l.x0 >= 150) {
        cur = null;
        continue;
      }
      if (!cur) {
        cur = { paras: [] };
        para = null;
      }
      if (!para || l.x0 > 100 || /^\s/.test(l.text)) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
    }
  }
  return out;
}

export async function load({ english }) {
  const texts = [
    ...(await hiddenWords()),
    ...(await gleanings()),
    ...(await abdulBaha()),
    ...(await bab()),
    ...(await prayerBook()),
  ];
  sourced(texts, {
    'hidden-words': 'es/palabras-ocultas.md',
    gleanings: 'es/pasajes-escritos-bahaullah.md',
    'selections-abdul-baha': 'es/selecciones-escritos-abdulbaha.md',
    'selections-bab': PDFS.bab[0],
    'oraciones-bahais': PDFS.prayers[0],
  });
  const notes = shareBabChapters(texts, english, 'es');
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'oraciones-bahais');
  notes.push(`prayer book: ${texts.filter((t) => t.ref.w === 'oraciones-bahais').length} prayers kept, ${twins} more printed word for word in a numbered work`);
  // paragraphs that do not match English one to one
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const by = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(by)}`);
  return { texts: texts.map((t) => ({ credit: 'bibliotecabahai-es', ...t })), notes };
}
