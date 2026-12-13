/**
 * Portuguese — bahai.org.br, the site of the Comunidade Bahá'í do Brasil
 * (Assembleia Espiritual Nacional dos Bahá'ís do Brasil):
 *  - its Biblioteca Virtual Bahá'í, as PDF (Editora Bahá'í do Brasil):
 *    As Palavras Ocultas, Seleção dos Escritos de Bahá'u'lláh (= Gleanings),
 *    Orações e Meditações de Bahá'u'lláh, Seleção dos Escritos do Báb;
 *  - its prayer pages (bahai.org.br/oracoes/…), one prayer a page.
 * The site states "© TODOS OS DIREITOS RESERVADOS" and no terms of use.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CACHE, cached, cachedText, htmlText, pdfLines, roman, sourceOf, sourced } from './lib.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

export const language = {
  code: 'pt',
  name: 'Português',
  dir: 'ltr',
  credit: 'bahai-org-br',
  credits: {
    // its Biblioteca Virtual and prayer pages; the site gives no other notice
    'bahai-org-br': { name: 'Biblioteca Virtual Bahá’í', publisher: 'Assembleia Espiritual Nacional dos Bahá’ís do Brasil', url: 'https://bahai.org.br/biblioteca-virtual/', label: 'bahai.org.br', notice: '© TODOS OS DIREITOS RESERVADOS' },
  },
};

const SITE = 'https://bahai.org.br';
const UP = `${SITE}/wp-content/uploads`;
const PDFS = {
  hiddenWords: ['pt/As-Palavras-Ocultas_simples.pdf', `${UP}/2023/03/As-Palavras-Ocultas_simples.pdf`],
  gleanings: ['pt/Selecao-dos-Escritos-de-Baha_u_llah.pdf', `${UP}/2023/01/Selecao-dos-Escritos-de-Baha_u_llah.pdf`],
  meditations: ['pt/Oracoes-e-Meditacoes-de-Baha_u_llah.pdf', `${UP}/2023/03/Oracoes-e-Meditacoes-de-Baha_u_llah.pdf`],
  bab: ['pt/Selecao-dos-Escritos-do-Bab.pdf', `${UP}/2023/03/Selecao-dos-Escritos-do-Bab.pdf`],
};
const BAHAULLAH = 'Bahá’u’lláh';

/* ----------------------------------------------------------------- PDF */

/**
 * One line after another. The books set a hyphen that falls at a line's
 * end on both lines ("fazê-" / "-lo"); any other hyphen there breaks a
 * word in two ("conhe-" / "cimento").
 */
function joinLine(text, line) {
  const a = text.replace(/\s+$/, '');
  const b = line.replace(/^\s+/, '');
  if (!a) return b;
  if (/\p{L}-$/u.test(a) && /^-\p{L}/u.test(b)) return a + b.slice(1);
  if (/\p{L}-$/u.test(a) && /^\p{L}/u.test(b)) return a.slice(0, -1) + b;
  return `${a} ${b}`;
}
/** Footnote marks after a word (*, †, ‡, §), and justification spaces. */
const tidy = (s) => s.replace(/(?<=[\p{L}\p{P}])[*†‡§]+/gu, '').replace(/\s+/g, ' ').trim();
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
const bold = (l) => /Bold/.test(l.font);
const italic = (l) => /Italic/.test(l.font);
/** Body type is 11 pt; footnotes are 9 pt. */
const body = (l) => l.size >= 10.5 && l.size < 12;
const finish = (paras) => paras.map((p) => tidy(p.t)).filter(Boolean);

/**
 * Sections under a heading line (`heading` gives its number, or null).
 * Paragraphs start indented; a section's first one is not. A section with
 * lines in italics (directions for reciting it) is marked.
 */
function sections(file, heading) {
  const out = [];
  let cur = null;
  let para = null;
  for (const page of pdfLines(file)) {
    for (const l of rows(page.lines)) {
      const no = heading(l);
      if (no) {
        out.push((cur = { no, paras: [], rubric: false }));
        para = null;
        continue;
      }
      if (!cur || bold(l) || !body(l)) continue;
      if (italic(l)) {
        cur.rubric = true;
        para = null;
        continue;
      }
      if (!para || l.x0 > 70) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
    }
  }
  return out.map((s) => ({ ...s, paras: finish(s.paras) }));
}

/**
 * As Palavras Ocultas: "Parte I" (do árabe) and "Parte II" (do persa);
 * each Hidden Word is its number ("1."), its invocation on a line of its
 * own and its text — kept as [invocation, text] like the other editions.
 * The parts' opening and closing words and the lines between some Hidden
 * Words are set in italics and left out, as is the introduction.
 */
async function hiddenWords() {
  await cached(...PDFS.hiddenWords);
  const found = [];
  let part = null;
  let cur = null;
  for (const page of pdfLines(PDFS.hiddenWords[0])) {
    for (const l of rows(page.lines)) {
      const t = l.text.trim();
      if (bold(l)) {
        if (t === 'Parte I') part = 'ar';
        if (t === 'Parte II') part = 'fa';
        cur = null;
        continue;
      }
      if (!part || !body(l)) continue;
      if (italic(l)) {
        cur = null;
        continue;
      }
      const no = t.match(/^(\d+)\.$/)?.[1];
      if (no) found.push((cur = { part, no, lines: [] }));
      else if (cur) cur.lines.push(l.text);
    }
  }
  return found.map(({ part, no, lines }) => {
    // the invocation: up to the first line that ends with "!"
    const end = lines.slice(0, 3).findIndex((x) => /!\s*$/.test(x));
    const invocation = end < 0 ? '' : tidy(lines.slice(0, end + 1).reduce(joinLine, ''));
    const text = tidy(lines.slice(end + 1).reduce(joinLine, ''));
    return {
      paras: invocation ? [invocation, text] : [text],
      author: BAHAULLAH,
      source: `As Palavras Ocultas, ${part === 'ar' ? 'do árabe' : 'do persa'}, n.º ${no}`,
      ref: { w: 'hidden-words', s: `${part}-${no}` },
      kind: 'quote',
    };
  });
}

/** Seleção dos Escritos de Bahá'u'lláh (= Gleanings): sections I–CLXVI. */
async function gleanings() {
  await cached(...PDFS.gleanings);
  const heading = (l) => (bold(l) && /^[IVXLC]+$/.test(l.text.trim()) ? l.text.trim() : null);
  return sections(PDFS.gleanings[0], heading).map((s) => ({
    paras: s.paras,
    author: BAHAULLAH,
    source: `Seleção dos Escritos de Bahá’u’lláh, ${s.no}`,
    ref: { w: 'gleanings', s: String(roman(s.no)) },
  }));
}

/**
 * Orações e Meditações de Bahá'u'lláh: sections 1–184. The PDF has no
 * heading for 74, 101 and 131: each runs on in the section before it
 * (73, 100, 130), from the paragraph that opens it in English
 * ("Magnificado seja Teu nome, ó Senhor meu Deus, porque inclinaste meus
 * ouvidos…" = "Magnified be Thy name, O Lord my God, inasmuch as Thou
 * hast inclined mine ear…"; "Louvores a Ti, ó Senhor, meu Deus! Tu vês o
 * que língua alguma…" = "Praise be to Thee, O Lord my God! Thou beholdest
 * what the tongue of no one…"; "Louvado sejas, ó meu Deus! Tu vês como
 * Aquele que é Tua Luz…" = "Praise be unto Thee, O my God! Thou seest how
 * He Who is Thy Light…"), and 132 is headed "131". The three are parted
 * again and 132 named as it should be; the paragraphs of all seven are
 * checked against English below. As in English, the sections with
 * directions for reciting them (167, 182, 183: set in italics here) are
 * left out.
 */
const PARTED = { 73: [3, '74'], 100: [5, '101'], 130: [3, '131'] };
const MISNUMBERED = { 131: '132' };
/**
 * The book prints section 136 ("Louvado seja o Teu Nome, ó Senhor meu Deus!
 * Sou Teu servo…" = "Lauded be Thy Name, O Lord my God! I am Thy servant…")
 * a second time as 49; the real 49 ("…I entreat Thee by Thy Name through
 * which the Hour hath…") is not in it. That copy is left out.
 */
const PRINTED_TWICE = { 49: '136' };
async function meditations(english) {
  await cached(...PDFS.meditations);
  const heading = (l) => (bold(l) && l.size >= 15 && /^\d+$/.test(l.text.trim()) ? l.text.trim() : null);
  const out = [];
  for (const s of sections(PDFS.meditations[0], heading)) {
    const no = MISNUMBERED[s.no] ?? s.no;
    const [at, next] = PARTED[no] ?? [];
    if (next) out.push({ ...s, no, paras: s.paras.slice(0, at) }, { ...s, no: next, paras: s.paras.slice(at) });
    else out.push({ ...s, no });
  }
  const en = new Map(english.corpus.filter((t) => t.ref.w === 'prayers-meditations').map((t) => [t.ref.s, t.paras.length]));
  for (const no of ['73', '74', '100', '101', '130', '131', '132']) {
    const s = out.find((x) => x.no === no);
    if (s?.paras.length !== en.get(no)) throw new Error(`Orações e Meditações: section ${no} does not match English (${s?.paras.length} paragraphs, English ${en.get(no)})`);
  }
  for (const [copy, of] of Object.entries(PRINTED_TWICE)) {
    const a = out.find((x) => x.no === copy);
    const b = out.find((x) => x.no === of);
    if (!a || !b || a.paras.join(' ') !== b.paras.join(' ')) throw new Error(`Orações e Meditações: ${copy} is no longer a copy of ${of}; check the book again`);
    out.splice(out.indexOf(a), 1);
  }
  return out
    .filter((s) => !s.rubric)
    .map((s) => ({
      paras: s.paras,
      author: BAHAULLAH,
      source: `Orações e Meditações de Bahá’u’lláh, ${s.no}`,
      ref: { w: 'prayers-meditations', s: s.no },
      kind: 'prayer',
    }));
}

/**
 * Seleção dos Escritos do Báb: chapters 1–7 (a large number above the
 * title); in a chapter, excerpts parted by a wide space; paragraphs start
 * indented. A line in italics above a text ("Em Nome de Deus…") is its
 * first paragraph, as in English. In chapters 3 and 5 an excerpt ends with
 * its place in the Bayán or the Book of Names ("VII, 19."). An excerpt
 * that opens a page is set lower on it (the space before it carried over),
 * or follows a page that ended early, at the end of a sentence. Chapters
 * 1–2 are not used (as in English); the notes at the end are left out.
 */
async function bab() {
  await cached(...PDFS.bab);
  const out = [];
  const seen = {};
  let ch = 0;
  let cur = null;
  let para = null;
  let done = false;
  let end = null; // the page before: its last line, and the room left under it
  for (const page of pdfLines(PDFS.bab[0])) {
    let prev = null;
    const lines = rows(page.lines);
    for (const l of lines) {
      const t = l.text.trim();
      if (l.size >= 12) {
        if (bold(l) && /^\d$/.test(t)) ch = Number(t); // a chapter's number
        if (t === 'Notas') done = true;
        cur = null; // a chapter's, work's or tablet's title
        prev = l;
        continue;
      }
      if (done || ch < 3 || !body(l)) continue;
      if (!prev && end && (l.top > 70 || (end.room > 45 && /[.!?”’]$/.test(end.text)))) cur = null;
      const gap = prev ? l.top - prev.top : 0;
      prev = l;
      if (!cur || gap > 35) {
        seen[ch] = (seen[ch] || 0) + 1;
        out.push((cur = { paras: [], author: 'O Báb', source: 'Seleção dos Escritos do Báb', ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` } }));
        para = null;
      }
      const it = italic(l);
      if (!para || it !== para.it || (!it && l.x0 > 70)) cur.paras.push((para = { t: '', it }));
      para.t = joinLine(para.t, l.text);
      if ((ch === 3 || ch === 5) && /\b[IVXLC]+,? \d+\.$/.test(t)) cur = null;
    }
    const last = lines.filter(body).at(-1);
    const foot = lines.find((l) => l.size < 10.5); // footnotes
    end = last && { text: last.text.trim(), room: (foot?.top ?? 790) - last.top };
  }
  for (const t of out) t.paras = finish(t.paras);
  return out;
}

/* ------------------------------------------------------- prayer pages */

const AUTHORS = [
  [/^bah[aá]\W?u\W?ll[aá]h$/i, BAHAULLAH],
  [/^\W?abdu\W?l\W?bah[aá]$/i, '‘Abdu’l-Bahá'],
  [/^(o )?b[aá]b$/i, 'O Báb'],
];
const authorOf = (s) => AUTHORS.find(([re]) => re.test(s))?.[1];
/** Topics left out, as in English: Casamento (marriage), Pelos Mortos (the departed). */
const SKIP_TOPICS = new Set(['casamento', 'pelos-mortos']);
/** Letters alone, to find a prayer the site gives on two pages. */
const letters = (paras) => paras.join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, '');

/** The inside of the page's "texto-oracao" block (which may hold another). */
function prayerBlock(html) {
  const at = html.indexOf('id="texto-oracao"');
  if (at < 0) return '';
  const open = html.lastIndexOf('<div', at);
  const re = /<\/?div\b[^>]*>/g;
  re.lastIndex = open;
  let depth = 0;
  for (let m; (m = re.exec(html)); ) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(html.indexOf('>', open) + 1, m.index);
  }
  return '';
}

/** A line break inside a sentence: the text was pasted with its lines. */
const midSentence = (a, b) => /[\p{L}\d,;:–-]$/u.test(a) || /^\p{Ll}/u.test(b);
/** A heading above the prayer ("AO ESPOSO"): not part of it. */
const isHeading = (p) => p.split(' ').length <= 5 && p === p.toUpperCase() && !/[.!?]$/.test(p);
/** A note or a quotation set before or among the prayers of a page. */
const isNote = (p) => /^[(“"]/.test(p) && /[)”"][.]?$/.test(p);
/** A book's line-end hyphen the page kept ("des- tinadas"). */
const unbreak = (p) => p.replace(/(\p{Ll})- (\p{Ll}{2,})/gu, '$1$2');

/**
 * The prayer pages (Orações): one prayer a page, its text in paragraphs,
 * its author's name last. Some pages keep the lines of the book they were
 * copied from (a line break inside a sentence): there the paragraphs are
 * the page's paragraphs; elsewhere a line break parts two paragraphs. A
 * page is named by its address. A heading above the prayer is not part of
 * it. As in English, the topics Casamento and Pelos Mortos are left out,
 * and so is a page with a note or quotation beside its prayers (English
 * leaves out a prayer with directions or a note); so is a page that names
 * no author.
 */
async function prayerPages() {
  const xml = await cachedText('pt/oracoes-sitemap.xml', `${SITE}/oracoes-sitemap.xml`);
  const urls = [...xml.matchAll(/<loc>([^<]*\/oracoes\/[^/<]+\/)<\/loc>/g)].map((m) => m[1]);
  const out = [];
  const left = { topic: 0, note: [], noAuthor: [], twice: [] };
  const seen = new Set();
  for (const url of urls) {
    const slug = url.split('/').at(-2);
    const file = `pt/oracoes/${slug}.html`;
    if (!fs.existsSync(path.join(CACHE, file))) await new Promise((r) => setTimeout(r, 300)); // one page at a time
    const html = await cachedText(file, url);
    const topic = html.match(/categoria-oracoes-(?!todas-oracoes)([a-z-]+)/)?.[1];
    if (SKIP_TOPICS.has(topic)) {
      left.topic++;
      continue;
    }
    const title = tidy(htmlText(html.match(/<h1[^>]*>([\s\S]*?)<\/h1>/)?.[1] ?? slug));
    const blocks = prayerBlock(html)
      .replace(/<\/?div\b[^>]*>/g, '')
      .split(/<p\b[^>]*>/)
      .slice(1)
      .map((p) => p.split(/<br\s*\/?>/).map(htmlText).filter(Boolean))
      .filter((lines) => lines.length);
    const by = blocks.findLastIndex((lines) => lines.length === 1 && authorOf(lines[0]));
    if (by < 0) {
      left.noAuthor.push(slug);
      continue;
    }
    const text = blocks.slice(0, by);
    const pasted = text.some((lines) => lines.some((x, i) => i > 0 && midSentence(lines[i - 1], x)));
    const paras = (pasted ? text.map((lines) => lines.reduce(joinLine, '')) : text.flat()).map((p) => unbreak(tidy(p))).filter(Boolean);
    if (paras.length > 1 && isHeading(paras[0])) paras.shift();
    if (paras.some(isNote)) {
      left.note.push(slug);
      continue;
    }
    if (seen.has(letters(paras))) {
      left.twice.push(slug);
      continue;
    }
    seen.add(letters(paras));
    out.push({ paras, author: authorOf(blocks[by][0]), source: `Orações, ${title}`, ref: { w: 'oracoes', s: slug }, kind: 'prayer', src: sourceOf(file) });
  }
  return { prayers: out, left };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const { prayers, left } = await prayerPages();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await meditations(english)), ...(await bab()), ...prayers];
  sourced(texts, {
    'hidden-words': PDFS.hiddenWords[0],
    gleanings: PDFS.gleanings[0],
    'prayers-meditations': PDFS.meditations[0],
    'selections-bab': PDFS.bab[0],
  });
  const notes = shareBabChapters(texts, english, 'pt');
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'oracoes');
  notes.push(
    `prayer pages: ${prayers.length - twins} kept, ${twins} more printed word for word in a numbered work; left out: ${left.topic} on Casamento / Pelos Mortos, ` +
      `${left.note.length} with a note beside the prayer (${left.note.join(', ')}), ${left.noAuthor.length} naming no author (${left.noAuthor.join(', ')}), ${left.twice.length} given twice (${left.twice.join(', ')})`,
  );
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  // paragraphs that do not match English one to one
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const counts = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(counts)}`);
  return { texts: texts.map((t) => ({ ...t, credit: 'bahai-org-br' })), notes };
}
