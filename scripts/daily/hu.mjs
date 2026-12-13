/**
 * Hungarian — bahai.hu, the official site of the Magyarországi Bahá’í
 * Közösség (the Hungarian Bahá’í Community: "A Magyarországi Bahá’í
 * Közösség hivatalos honlapja"). Its book pages carry the whole texts of the
 * National Spiritual Assembly's editions (Kiadja a Magyarországi Bahá’í
 * Közösség Országos Szellemi Tanácsa):
 *  - Rejtett szavak (The Hidden Words, 2011–2018),
 *  - Gyöngyszemek Bahá’u’lláh írásaiból (Gleanings, 2014),
 *  - Válogatás ‘Abdu’l-Bahá írásaiból (Selections, 2023),
 *  - Válogatás a Báb írásaiból (Selections, 2019),
 *  - Bahá’í imák (the prayer book, 3rd edition 2007).
 * The site's "Felhasználási nyilatkozat" lets its content be used freely
 * (attributed to the community, with the site's address, and not against
 * the source's intent) and asks permission only for commercial use.
 */
import { cachedText, htmlText, sourced } from './lib.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

const SITE = 'https://bahai.hu';
const NSA = 'Magyarországi Bahá’í Közösség Országos Szellemi Tanácsa';
const PAGES = {
  hiddenWords: ['hu/rejtett-szavak.html', `${SITE}/bahaullah-rejtett-szavak/`],
  gleanings: ['hu/gyongyszemek.html', `${SITE}/gyongyszemek-bahaullah-irasaibol/`],
  abdulBaha: ['hu/valogatas-abdul-baha.html', `${SITE}/valogatas-abdul-baha-irasaibol/`],
  bab: ['hu/valogatas-bab.html', `${SITE}/valogatas-a-bab-irasaibol/`],
  prayers: ['hu/bahai-imak.html', `${SITE}/bahai-imak/`],
};

export const language = {
  code: 'hu',
  name: 'Magyar',
  dir: 'ltr',
  credit: 'bahai-imak',
  // the terms' English text asks for a prominent link to the site with every
  // reproduction, so the page shows it under the texts, not only behind the (i)
  siteLink: { name: 'Magyarországi Bahá’í Közösség', url: 'https://www.bahai.hu/', label: 'bahai.hu' },
  credits: {
    'rejtett-szavak': { name: 'Rejtett szavak', publisher: 'Magyarországi Bahá’í Közösség', url: PAGES.hiddenWords[1], label: 'bahai.hu', notice: `© A ${NSA}, 2011-2018` },
    gyongyszemek: { name: 'Gyöngyszemek Bahá’u’lláh írásaiból', publisher: 'Magyarországi Bahá’í Közösség', url: PAGES.gleanings[1], label: 'bahai.hu', notice: `Kiadja a ${NSA}, Budapest, 2014` },
    'abdul-baha': { name: 'Válogatás ‘Abdu’l-Bahá írásaiból', publisher: 'Magyarországi Bahá’í Közösség', url: PAGES.abdulBaha[1], label: 'bahai.hu', notice: `Kiadja a ${NSA}, Budapest, 2023` },
    bab: { name: 'Válogatás a Báb írásaiból', publisher: 'Magyarországi Bahá’í Közösség', url: PAGES.bab[1], label: 'bahai.hu', notice: `Kiadja a ${NSA}, Budapest, 2019` },
    'bahai-imak': { name: 'Bahá’í imák', publisher: 'Magyarországi Bahá’í Közösség', url: PAGES.prayers[1], label: 'bahai.hu', notice: `Kiadja a ${NSA} © 2007` },
  },
};

const BAHAULLAH = 'Bahá’u’lláh';
const AUTHORS = { 'bahá’u’lláh': BAHAULLAH, 'a báb': 'A Báb', 'báb': 'A Báb', '‘abdu’l-bahá': '‘Abdu’l‑Bahá' };
/** The author as the prayer book names him (with a backtick or a quote mark for the ‘ayn). */
const authorOf = (s) => {
  const k = s.replace(/[`'‘’ʻ]/g, '’').replace(/^’/, '‘').trim().toLowerCase();
  return AUTHORS[k] ?? null;
};

/* ---------------------------------------------------------------- HTML */

/** The page's longest "text-editor" widget: the book itself. */
function bookHtml(page) {
  const at = [...page.matchAll(/data-widget_type="text-editor\.default"/g)].map((m) => m.index);
  let best = [0, 0];
  at.forEach((a, i) => {
    const b = at[i + 1] ?? page.length;
    if (b - a > best[1] - best[0]) best = [a, b];
  });
  return page.slice(...best);
}

/** A footnote mark or a note in brackets that opens with one: "[<a href=#_ftn2>[2]</a> Bahá’í imák, 26.o.]". */
const MARK = String.raw`<a\b[^>]*>(?:\s|<\/?(?:b|sup)>)*\[\s*\d+\s*\](?:\s|<\/?(?:b|sup)>)*<\/a>`;
const NOTES = [
  new RegExp(String.raw`\[\s*${MARK}[^\]]*\]`, 'g'),
  // a note that ends in a bracket, though it opens with the mark: "…tollam.<a>[67]</a> Rejtett Szavak, perzsa 63]"
  new RegExp(String.raw`${MARK}[^\[\]]*\]`, 'g'),
  new RegExp(MARK, 'g'),
  /<a\b[^>]*>\s*\*\s*<\/a>/g,
  // the Bayán's place after a Báb excerpt, in italics: "(6:16)"
  /\s*<em>\s*\(\d+:\d+\)\s*(?:<a\b[^>]*>[\s\S]*?<\/a>\s*)?<\/em>/g,
];
/** Plain text, soft hyphens, footnote marks and asterisks removed. */
function text(html) {
  let h = html;
  for (const re of NOTES) h = h.replace(re, '');
  // a line break inside a paragraph (verse) parts its words like a space
  return htmlText(h.replace(/\u00ad/g, '').replace(/<br\s*\/?>/gi, ' '))
    .replace(/(?<=\p{L}[.,;:!?”’)]?)\*+/gu, '')
    .replace(/\s+/g, ' ')
    .trim();
}
/** A paragraph's lines (<br />-separated), each as plain text. */
const lines = (html) =>
  html
    .split(/<br\s*\/?>/i)
    .map((l) => text(l))
    .filter(Boolean);

/* ------------------------------------------------------- Hidden Words */

/**
 * Rejtett szavak: each Hidden Word is one paragraph — its invocation in
 * capitals and its text run together — and ends with its number, which is
 * left out. The words in italics (the parts' opening lines, the lines
 * between some Hidden Words, the closing words) and the headings are left
 * out. The first 71 are the Arabic ones, the next 82 the Persian.
 */
function hiddenWords(page) {
  const book = bookHtml(page);
  const from = book.indexOf('ELSŐ (ARAB)');
  const body = book
    .slice(from, book.indexOf('A nyomtatott könyv kiadási', from))
    .replace(/<em>[\s\S]*?<\/em>/g, '\n\n')
    .replace(/<h\d[^>]*>[\s\S]*?<\/h\d>/g, '\n\n');
  const out = [];
  let expect = 1;
  let part = 'ar';
  for (const chunk of body.split(/\n\s*\n/)) {
    const t = text(chunk);
    const m = t.match(/^(.*\S)\s+(\d{1,2})$/);
    if (!m) continue; // an opening line without a number
    const no = Number(m[2]);
    if (no !== expect) {
      if (no === 1 && part === 'ar') {
        part = 'fa';
        expect = 1;
      } else throw new Error(`Rejtett szavak: ${part}-${no} after ${expect - 1}`);
    }
    expect = no + 1;
    out.push({
      paras: [m[1]],
      author: BAHAULLAH,
      source: `Rejtett szavak, ${part === 'ar' ? 'arab' : 'perzsa'}, ${no}.`,
      ref: { w: 'hidden-words', s: `${part}-${no}` },
      kind: 'quote',
      credit: 'rejtett-szavak',
    });
  }
  const n = (p) => out.filter((t) => t.ref.s.startsWith(p)).length;
  if (n('ar-') !== 71 || n('fa-') !== 82) throw new Error(`Rejtett szavak: ${n('ar-')} Arabic, ${n('fa-')} Persian`);
  return out;
}

/* ------------------------------------------------------------ Gleanings */

/**
 * Gyöngyszemek: "Gyöngyszemek 166 fejezete": each chapter is its number in
 * bold, then its paragraphs; where a chapter has several, each opens with
 * its number ("1.") — left out. Source lines in square brackets under a
 * chapter ("[95 Kitáb-i-Aqdas, 37]") are notes and left out; so are the
 * footnote marks and the notes in brackets.
 */
function gleanings(page) {
  const book = bookHtml(page);
  const from = book.indexOf('Gyöngyszemek 166 fejezete');
  const region = book.slice(from, book.indexOf('Név- és', from));
  const sections = [];
  for (const m of region.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)) {
    const inner = m[2];
    const t = text(inner);
    const bold = /^<strong>[\s\S]*<\/strong>(?:<a\b[^>]*>[\s\S]*?<\/a>)?$/.test(inner.trim());
    if (bold && /^\d+$/.test(t)) {
      sections.push({ no: Number(t), paras: [] });
      continue;
    }
    if (bold) continue; // a heading under the number ("Részlet a Templom Szúrájából")
    if (!sections.length || !/\p{L}/u.test(t) || /^\[\d+\s/.test(t)) continue;
    const cur = sections.at(-1);
    const numbered = t.match(/^(\d+)\.\s+(.*)$/);
    cur.paras.push(numbered && Number(numbered[1]) === cur.paras.length + 1 ? numbered[2] : t);
  }
  sections.forEach((s, i) => {
    if (s.no !== i + 1) throw new Error(`Gyöngyszemek: chapter ${s.no} at place ${i + 1}`);
  });
  if (sections.length !== 166) throw new Error(`Gyöngyszemek: ${sections.length} chapters`);
  return sections.map((s) => ({
    paras: s.paras,
    author: BAHAULLAH,
    source: `Gyöngyszemek Bahá’u’lláh írásaiból, ${s.no}.`,
    ref: { w: 'gleanings', s: String(s.no) },
    credit: 'gyongyszemek',
  }));
}

/* ------------------------------------------------------- ‘Abdu’l-Bahá */

/**
 * Válogatás ‘Abdu’l-Bahá írásaiból: "– N –", then the section's paragraphs
 * as a numbered list. The footnotes at the end are left out.
 */
function abdulBaha(page) {
  const book = bookHtml(page);
  const from = book.lastIndexOf('<p', book.indexOf('– 1 –'));
  const region = book.slice(from, book.indexOf('A nyomtatott könyv kiadási', from));
  const out = [];
  const odd = [];
  for (const m of region.matchAll(/<li[^>]*>([\s\S]*?)<\/li>|<p([^>]*)>([\s\S]*?)<\/p>/g)) {
    const t = text(m[1] ?? m[3]);
    if (m[3] !== undefined && !/\p{L}/u.test(t) && /\d/.test(t)) {
      // a section's number: "– 44 –"; the book sets two as "45" and "- 1 -161-"
      const want = out.length + 1;
      if (!t.match(/\d+/g).map(Number).includes(want)) throw new Error(`‘Abdu’l-Bahá: marker "${t}" at place ${want}`);
      if (t !== `– ${want} –`) odd.push(`${want} ("${t}")`);
      out.push({ no: want, paras: [] });
    } else if (t && out.length) out.at(-1).paras.push(t);
  }
  abdulBaha.odd = odd;
  if (out.length !== 237) throw new Error(`‘Abdu’l-Bahá: ${out.length} sections`);
  return out.map((s) => ({
    paras: s.paras,
    author: '‘Abdu’l‑Bahá',
    source: `Válogatás ‘Abdu’l-Bahá írásaiból, ${s.no}.`,
    ref: { w: 'selections-abdul-baha', s: String(s.no) },
    credit: 'abdul-baha',
  }));
}

/* ------------------------------------------------------------------ Báb */

/**
 * Válogatás a Báb írásaiból: seven chapters ("N" over the chapter's title);
 * each excerpt has a heading "N.M" (over a title, in chapter 1) and its
 * paragraphs as a numbered list (or as plain paragraphs). Chapter 7 holds
 * the prayers.
 */
function bab(page) {
  const book = bookHtml(page);
  const region = book.slice(book.indexOf('<h2', book.indexOf('TÁBLÁK ÉS LEVELEK') - 60), book.indexOf('A nyomtatott könyv kiadási'));
  const out = [];
  let chapter = 0;
  for (const m of region.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>|<h4[^>]*>([\s\S]*?)<\/h4>|<li[^>]*>([\s\S]*?)<\/li>|<p([^>]*)>([\s\S]*?)<\/p>/g)) {
    if (m[1] !== undefined) {
      chapter = Number(text(m[1].split(/<br/i)[0]));
    } else if (m[2] !== undefined) {
      const head = text(m[2].split(/<br/i)[0]).match(/^(\d+)\.(\d+)\.?$/);
      if (!head || Number(head[1]) !== chapter) throw new Error(`Báb: heading "${text(m[2])}" in chapter ${chapter}`);
      const prev = out.filter((u) => u.chapter === chapter).length;
      if (Number(head[2]) !== prev + 1) throw new Error(`Báb: ${head[0]} after ${prev}`);
      out.push({ chapter, n: Number(head[2]), paras: [] });
    } else {
      const t = text(m[3] ?? m[5]);
      // a numbered list that opens as a paragraph ("1          Jól tudom…", then <ol start="2">): the number is left out
      if (t && /\p{L}/u.test(t) && out.length) out.at(-1).paras.push(m[5] !== undefined ? text(m[5].replace(/^\d+(?:\u00a0|&nbsp;|\s){2,}/, '')) : t);
    }
  }
  return out.map((u) => ({
    paras: u.paras,
    author: 'A Báb',
    source: `Válogatás a Báb írásaiból, ${u.chapter}.${u.n}`,
    ref: { w: 'selections-bab', s: `${u.chapter}.${u.n}` },
    credit: 'bab',
  }));
}

/* ---------------------------------------------------------- prayer book */

/**
 * Parts and topics of Bahá’í imák that are not used (as English leaves
 * them out): the obligatory prayers and the special tablets (the book's
 * "kötelező imák" and "különleges jelentőségű imák"), the prayers for the
 * departed, for marriage and the Tablet of Riḍván (an excerpt), the
 * closing texts.
 */
const SKIP_PART = /^(kötelező imák|különleges jelentőségű imák|kiegészítő szövegek|Imák az imakönyv elejéről|Az ima hatása)$/;
const SKIP_TOPIC = /^(az elhunytakért – imák|házasság – imák|holtak imája|a Ridván tábla – ima)$/;
const OCCASIONS = { 'szökőnapok – ima': 'intercalary', 'a böjt – imák': 'fast', 'Naw-Rúz – ima': 'naw-ruz' };
/** An unsigned paragraph in italics or brackets above a prayer that tells how or when to say it. */
/** The author line that ends a prayer. */
const SIGN = /^[–-]\s*(?:ima szerzője:)?\s*(.+)$/;
const DIRECTION = /mondj|mondandó|imádkoz|emígyen/i;

/**
 * Bahá’í imák: headings (h2 part, h3 topic, h4 subtopic) and the prayers
 * as <p> elements: its paragraphs, split at <br />, the last line naming
 * the author ("-ima szerzője: Bahá’u’lláh", or "–Bahá’u’lláh"). A prayer
 * of several paragraphs is several <p>, the author after the last.
 * Paragraphs in italics or square brackets (quotations opening a topic,
 * explanations) are not prayers. A prayer printed with directions (an
 * unsigned introduction naming when to say it, or a note under it) is
 * left out, as English leaves out prayers with directions — except where
 * an introduction opens the topic of an occasion English also prays on
 * (the Fast, Naw-Rúz, the Intercalary Days). `<n>` names the book's n-th
 * signed prayer.
 */
function prayerBook(page) {
  const book = bookHtml(page);
  const region = book.slice(0, book.indexOf('A nyomtatott könyv kiadási'));
  const out = [];
  const left = [];
  let part = '';
  let topic = '';
  let n = 0;
  let pending = [];
  let direction = false;
  const flushNote = () => {
    pending = [];
    direction = false;
  };
  for (const m of region.matchAll(/<(h[1-6])[^>]*>([\s\S]*?)<\/\1>|<p([^>]*)>([\s\S]*?)<\/p>/g)) {
    if (m[1]) {
      const h = text(m[2]);
      if (m[1] === 'h2') {
        part = h;
        topic = '';
      } else if (m[1] === 'h3') topic = h;
      flushNote();
      continue;
    }
    const inner = m[4];
    const ls = lines(inner);
    if (!ls.length || /kapcsolodo/.test(m[3]) || /^Vissza az imák/.test(ls[0])) {
      flushNote();
      continue;
    }
    // a paragraph that opens in italics is a quotation or a note (even where an author follows it), not a prayer
    const italicOnly = /^\s*<(em|i)>/.test(inner);
    const bracket = /^[\[(]/.test(ls[0]);
    // a <p> can hold several prayers: each ends with its author line, "-ima szerzője: <em>X</em>" or "–<em>X</em>"
    if (italicOnly || ls.length === 1 || !ls.some((l, i) => i > 0 && SIGN.test(l))) {
      if (italicOnly || bracket) {
        if (DIRECTION.test(ls.join(' ')) && !/^(\[(Ima |Részlet)|Ezen ima eredetije)/.test(ls[0])) direction = true;
        if (/^Ezen ima eredetije/.test(ls[0]) && out.length) {
          // a note under the prayer before it
          const prev = out.pop();
          left.push(`${prev.ref.s} (note under it)`);
        }
        continue;
      }
      pending.push(ls);
      continue;
    }
    let cur = [];
    for (const line of ls) {
      const sign = cur.length ? line.match(SIGN) : null;
      if (!sign) {
        cur.push(line);
        continue;
      }
      const paras = [...pending.flat(), ...cur];
      const hadDirection = direction;
      pending = [];
      direction = false;
      cur = [];
      n++;
      const author = authorOf(sign[1]);
      if (SKIP_PART.test(part) || SKIP_TOPIC.test(topic)) continue;
      if (!author) {
        left.push(`${n} (signed "${sign[1]}")`);
        continue;
      }
      if (hadDirection && !OCCASIONS[topic]) {
        left.push(`${n} (directions above it)`);
        continue;
      }
      out.push({
        paras,
        author,
        source: 'Bahá’í imák',
        ref: { w: 'bahai-imak', s: String(n) },
        kind: 'prayer',
        ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}),
        credit: 'bahai-imak',
      });
    }
    if (cur.length) pending.push(cur);
  }
  return { prayers: out, left, signed: n };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const get = async ([file, url]) => cachedText(file, url);
  const texts = [
    ...hiddenWords(await get(PAGES.hiddenWords)),
    ...gleanings(await get(PAGES.gleanings)),
    ...abdulBaha(await get(PAGES.abdulBaha)),
    ...bab(await get(PAGES.bab)),
  ];
  const notes = shareBabChapters(texts, english, 'hu');
  const book = prayerBook(await get(PAGES.prayers));
  texts.push(...book.prayers);
  sourced(texts, {
    'hidden-words': PAGES.hiddenWords[0],
    gleanings: PAGES.gleanings[0],
    'selections-abdul-baha': PAGES.abdulBaha[0],
    'selections-bab': PAGES.bab[0],
    'bahai-imak': PAGES.prayers[0],
  });
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahai-imak');
  notes.push(`prayer book: ${book.signed} signed prayers, ${book.prayers.length} kept, ${twins} printed word for word in a numbered work; left out by rule: ${book.left.join(', ')}`);
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  return { texts, notes };
}
