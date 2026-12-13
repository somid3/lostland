/**
 * Swedish — skrifter.bahai.se, the writings library of the Swedish Bahá'í
 * community (Svenska Bahá’í-samfundet; the books © Bahá’í-förlaget AB),
 * each book one HTML page:
 *  - Förborgade ord (The Hidden Words),
 *  - Axplock ur Bahá’u’lláhs skrifter (Gleanings),
 *  - ‘Abdu’l-Bahás skrifter i urval (Selections from the Writings of
 *    ‘Abdu’l‑Bahá),
 *  - Bábs skrifter i urval (Selections from the Writings of the Báb),
 *  - Bahá'í böner (the prayer book, 7th revised edition, 2019).
 * Its terms of use (anvandarvillkor.html) allow copies of the texts "med
 * förbehåll för följande": the copyright notice and source go with them,
 * the texts are not changed, and the use is non-commercial.
 */
import { cachedText, htmlText, sourced } from './lib.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

const SITE = 'https://skrifter.bahai.se/texter/';
// as the site names itself (header) and its publisher (footer)
const SITE_CREDIT = { name: 'Bahá’í-skrifter', publisher: 'Svenska Bahá’í-samfundet', url: 'https://skrifter.bahai.se/', label: 'skrifter.bahai.se' };
const CREDIT_OF = { gleanings: 'axplock', 'selections-abdul-baha': 'abdul-bahas-skrifter', 'selections-bab': 'babs-skrifter', 'bahai-boner': 'boner' };

export const language = {
  code: 'sv',
  name: 'Svenska',
  dir: 'ltr',
  credit: 'skrifter-bahai-se',
  // the site, and each book with the copyright line its page gives (the
  // terms ask that it go with the texts, with the source)
  credits: {
    'skrifter-bahai-se': { ...SITE_CREDIT, notice: '© 2017 Svenska Bahá’í-samfundet' },
    axplock: { ...SITE_CREDIT, url: `${SITE}bahaullah/axplock.html`, notice: '© 2022 Bahá’í-förlaget AB' },
    'abdul-bahas-skrifter': { ...SITE_CREDIT, url: `${SITE}abdul-bahas-skrifter/abdul-bahas-skrifter-i-urval.html`, notice: '© Bahá’í-förlaget AB 2022' },
    'babs-skrifter': { ...SITE_CREDIT, url: `${SITE}babs-skrifter/babs-skrifter-i-urval`, notice: "© Bahá'í-förlaget 2019" },
    boner: { ...SITE_CREDIT, url: `${SITE}b%C3%B6ner/`, notice: '© 2019 Bahá’í-förlaget AB' },
  },
};

const PAGES = {
  hiddenWords: ['sv/forborgade-ord.html', `${SITE}bahaullah/f%C3%B6rborgade-ord/`],
  gleanings: ['sv/axplock.html', `${SITE}bahaullah/axplock.html`],
  abdulBaha: ['sv/abdul-bahas-skrifter-i-urval.html', `${SITE}abdul-bahas-skrifter/abdul-bahas-skrifter-i-urval.html`],
  bab: ['sv/babs-skrifter-i-urval.html', `${SITE}babs-skrifter/babs-skrifter-i-urval`],
  prayers: ['sv/boner.html', `${SITE}b%C3%B6ner/`],
};
const AUTHORS = { bahaullah: 'Bahá’u’lláh', abdulBaha: '‘Abdu’l-Bahá', bab: 'Báb' };

/** A page's book: from its title to the site's navigation after it. */
async function book(key) {
  const html = await cachedText(...PAGES[key]);
  const from = html.indexOf('publicationlandingpage-title');
  const to = html.indexOf('<aside', from);
  if (from < 0 || to < 0) throw new Error(`${PAGES[key][0]}: book not found`);
  return html.slice(from, to);
}

/**
 * The paragraphs of a stretch of HTML, in order: class and text. A
 * paragraph runs to its </p> — or, where the page leaves one open, to the
 * next tag that opens a block. Endnote marks (<sup>) are left out.
 */
function paras(html) {
  return html
    .split(/<p\b/)
    .slice(1)
    .map((p) => {
      const cls = (p.match(/^[^>]*class="([^"]*)"/) || [, ''])[1];
      const body = p.slice(p.indexOf('>') + 1).split(/<\/p>|<div\b|<\/div>|<h\d\b/)[0];
      return { cls, html: body, t: htmlText(body.replace(/<br\s*\/?>/g, ' ')) };
    })
    .filter((p) => p.t);
}

/* -------------------------------------------------------- Hidden Words */

/**
 * Förborgade ord: "Del I från arabiska", "Del II från persiska"; each
 * Hidden Word one paragraph — its invocation in bold, a line break, its
 * text and its number ("(A12)", "(P5)"). The parts' opening words and the
 * closing words (numbered "(P83)" here) are not Hidden Words. Arabic no.
 * 24 is marked "(24)"; Arabic no. 30 is not on the page.
 */
async function hiddenWords() {
  const out = [];
  let part = null;
  for (const p of paras(await book('hiddenWords'))) {
    if (/^Del I från arabiska$/.test(p.t)) part = 'ar';
    if (/^Del II från persiska$/.test(p.t)) part = 'fa';
    const mark = p.html.match(/<sub>\s*\(([AP]?)(\d+)\)\s*<\/sub>\s*$/);
    if (!part || !mark) continue;
    const no = Number(mark[2]);
    if (mark[1] && mark[1] !== (part === 'ar' ? 'A' : 'P')) throw new Error(`Förborgade ord: (${mark[1]}${no}) in part ${part}`);
    if (part === 'fa' && no === 83) continue; // the closing words
    const [, invocation, text] = p.html.replace(/<sub>[\s\S]*$/, '').match(/^\s*<strong>([\s\S]*?)<\/strong>\s*<br\s*\/?>([\s\S]*)$/) ?? [];
    if (!text) throw new Error(`Förborgade ord: (${mark[1]}${no}) has no invocation`);
    out.push({
      paras: [htmlText(invocation), htmlText(text)],
      author: AUTHORS.bahaullah,
      source: `Förborgade ord, ${part === 'ar' ? 'från arabiska' : 'från persiska'}, nr ${no}`,
      ref: { w: 'hidden-words', s: `${part}-${no}` },
      kind: 'quote',
    });
  }
  const count = (part) => out.filter((t) => t.ref.s.startsWith(part)).length;
  if (count('ar-') !== 70 || count('fa-') !== 82) throw new Error(`Förborgade ord: ${count('ar-')} + ${count('fa-')} Hidden Words`);
  return out;
}

/* ----------------------------------------------- numbered sections */

/** Sections under headings matched by `re` (the number in group 1). */
function sections(html, re) {
  const heads = [...html.matchAll(re)];
  return heads.map((m, i) => ({ no: m[1], paras: paras(html.slice(m.index + m[0].length, heads[i + 1]?.index ?? html.length)).map((p) => p.t) }));
}

/** Axplock (Gleanings): sections –1–…–166–. */
async function gleanings() {
  const out = sections(await book('gleanings'), /<h2 id="h-\d+">–(\d+)–<\/h2>/g).map((s) => ({
    paras: s.paras,
    author: AUTHORS.bahaullah,
    source: `Axplock ur Bahá’u’lláhs skrifter, ${s.no}`,
    ref: { w: 'gleanings', s: s.no },
  }));
  if (out.length !== 166 || out.some((s, i) => s.ref.s !== String(i + 1) || !s.paras.length)) throw new Error(`Axplock: ${out.length} sections`);
  return out;
}

/** ‘Abdu’l-Bahás skrifter i urval: sections 1–237, after the preface. */
async function abdulBaha() {
  const html = await book('abdulBaha');
  const body = html.slice(html.lastIndexOf('<h1>‘Abdu’l-Bahás skrifter i urval</h1>'));
  const out = sections(body, /<h2>(\d+)<\/h2>/g).map((s) => ({
    paras: s.paras,
    author: AUTHORS.abdulBaha,
    source: `‘Abdu’l-Bahás skrifter i urval, ${s.no}`,
    ref: { w: 'selections-abdul-baha', s: s.no },
  }));
  if (out.length !== 237 || out.some((s, i) => s.ref.s !== String(i + 1) || !s.paras.length)) throw new Error(`‘Abdu’l-Bahás skrifter i urval: ${out.length} sections`);
  return out;
}

/* ------------------------------------------------------------- the Báb */

/** An excerpt's place in the Bayán or the Book of Names ("XVI, 17.", "VI 15", "II. 7."). */
const PLACE = /\s[IVXL]+[,.]?\s?\d+\.?$/;

/**
 * Where the page's breaks between excerpts are wrong — checked one by one
 * against the English edition, the same compilation, whose excerpts the
 * page otherwise follows: these paragraphs open an excerpt though the
 * page sets no break before them…
 */
const OPENS = [
  'Gud är helgad över sina tjänare', // 5: "God is sanctified from His servants" (XVI, 17)
  'Gud betygar att det icke finnes någon annan Gud än Han. Hans är rikena', // 6: "God testifieth that there is none other God but Him. His are the kingdoms"
  'O Gud vår Herre! Skydda oss genom Din nåd', // 7: "O God our Lord! Protect us through Thy grace"
  'Jag bönfaller Dig att förlåta mig, o min Herre, för alla ord', // 7: "I beg Thee to forgive me, O my Lord, for every mention"
  'O min Herre, i all evighet har Du varit', // 7: "Throughout eternity Thou hast been, O my Lord"
  'O min Gud, Jag har försummat att lära känna Dig', // 7: "O my God! I have failed to know Thee"
  'Du vet mycket väl, o min Gud, att vedermödor', // 7: "Thou knowest full well, O my God, that tribulations"
];
/** …and these go on with the excerpt before them, though the page sets a break before them. */
const CONTINUES = [
  'Skåda likaså denna uppenbarelse', // 3: the excerpt "Since that Day is a great Day…" (VIII, 14)
  'Betrakta ej såsom en tom föreställning', // 4: the excerpt "Rid thou thyself of all attachments…"
  // 6: one excerpt, "All men have proceeded from God…"
  'Sann död inträffar',
  'Sann uppståndelse från gravarna',
  'Paradiset innebär',
  'Allting tillhör Honom',
  'Sannerligen, Du är den djupast efterlängtade', // 7: the prayer "How can I praise Thee, O Lord…"
  'Lovad och prisad vare Du, o Herre! Både', // 7: under its first line, "He is God, the Sovereign Ruler…"
  'Säg: o min Gud! O Du som är himlarnas', // 7: under its first line, "In the Name of thy Lord, the Creator…"
];

/**
 * Bábs skrifter i urval: chapters 1–7 under "<h1><span>n</span>…", the
 * excerpts of a chapter parted by a line break between paragraphs (where
 * the page has them right: see OPENS, CONTINUES); in chapters 3 and 5 an
 * excerpt ends with its place in the Bayán or the Book of Names ("II,
 * 16."), kept as in English. A line in italics alone above a text ("I
 * Guds namn…") is its first paragraph, as in English. Chapters 1–2 are
 * unused, as in English; the endnotes follow chapter 7.
 */
async function bab() {
  const html = await book('bab');
  const chapters = [...html.matchAll(/<h1><span>(\d)<\/span>/g)];
  const end = html.indexOf('<h1>Slutnoter');
  const used = new Set();
  const marked = (list, t) => list.filter((s) => t.startsWith(s) && used.add(s)).length > 0;
  const out = [];
  chapters.forEach((m, i) => {
    const ch = Number(m[1]);
    if (ch < 3) return;
    const region = html.slice(m.index, chapters[i + 1]?.index ?? end).replace(/^[\s\S]*?<\/h1>/, '');
    // the chapter's paragraphs, each knowing whether a break stands before it
    const ps = region.split(/<br\s*\/?>/).flatMap((chunk) => paras(chunk).map((p, k) => ({ ...p, broken: k === 0 })));
    const units = [];
    let cur = null;
    for (const p of ps) {
      const opens = marked(OPENS, p.t);
      const goesOn = marked(CONTINUES, p.t);
      const leadOnly = cur && cur.em.every(Boolean); // an invocation in italics waiting for its text
      if (!cur || opens || cur.placed || (p.broken && !goesOn && !leadOnly)) units.push((cur = { paras: [], em: [] }));
      cur.paras.push(p.t);
      cur.em.push(!htmlText(p.html.replace(/<em>[\s\S]*?<\/em>/g, '')));
      cur.placed = (ch === 3 || ch === 5) && PLACE.test(p.t);
    }
    units.forEach((u, k) => out.push({ paras: u.paras, author: AUTHORS.bab, source: 'Bábs skrifter i urval', ref: { w: 'selections-bab', s: `${ch}.${k + 1}` } }));
  });
  const unused = [...OPENS, ...CONTINUES].filter((s) => !used.has(s));
  if (unused.length) throw new Error(`Bábs skrifter i urval: repairs not found: ${unused.join(' | ')}`);
  return out;
}

/* -------------------------------------------------------- prayer book */

/**
 * Topics left out, as in English: the obligatory prayers, the special
 * tablets (Aḥmad, the Long Healing Prayer, Fire), the Tablets of
 * Visitation, and the prayers for the departed, for funerals and for
 * marriage.
 */
const SKIP = new Set([
  'FÖR DE BORTGÅNGNA', 'OBLIGATORISKA BÖNER', 'KORT OBLIGATORISK BÖN', 'MEDELLÅNG OBLIGATORISK BÖN', 'LÅNG OBLIGATORISK BÖN',
  'SKRIFTEN TILL AHMAD', 'BESÖKSSKRIFTER', 'ÄKTENSKAP', 'BEGRAVNINGSBÖN', 'DEN LÅNGA HELANDEBÖNEN', 'ELDSKRIFTEN',
]);
const OCCASIONS = { SKOTTDAGARNA: 'intercalary', FASTAN: 'fast', 'NAW-RÚZ': 'naw-ruz' };
const SIGNED = { 'Bahá’u’lláh': AUTHORS.bahaullah, '‘Abdu’l-Bahá': AUTHORS.abdulBaha, Báb: AUTHORS.bab };
const signed = (s) => SIGNED[s.replace(/'/g, '’').trim()];
/** An invocation set like a note above a prayer ("Han är Gud!"): the prayer's first line. */
const isInvocation = (t) => t.split(' ').length <= 8 && /^[^.?:]+!$/.test(t);

/**
 * Bahá'í böner: topics under h2/h3 headings; each prayer its paragraphs
 * and then its author ("<div class="author">"). A paragraph of the
 * "description" class is a note or directions: a prayer printed with
 * one is left out, as English leaves out a prayer with directions or a
 * note — except where it opens the topic of a day English also prays on
 * (the Intercalary Days, the Fast, Naw-Rúz), which it introduces: there
 * it is left out and the prayer kept. A description that is an
 * invocation ("Han är Gud!") is the prayer's first line. Every prayer is
 * counted, so `<n>` names the book's n-th prayer (the quotations signed
 * by others that open some topics are not prayers).
 */
async function prayerBook() {
  const html = await book('prayers');
  const body = html.slice(html.indexOf('<h2>Del I: BAHÁ’Í-BÖNER'));
  const tokens = body.matchAll(/<(h[23])\b[^>]*>([\s\S]*?)<\/\1>|<div class="author">([\s\S]*?)<\/div>|<p\b([^>]*)>([\s\S]*?)<\/p>/g);
  const out = [];
  const left = { topic: 0, note: [], unsigned: 0 };
  let topic = '';
  let cur = [];
  let note = false;
  let n = 0;
  for (const [, h, heading, author, attrs, inner] of tokens) {
    if (h) {
      topic = htmlText(heading);
      cur = [];
      note = false;
      continue;
    }
    if (author !== undefined) {
      if (!cur.length) continue;
      const by = signed(htmlText(author));
      if (by) n++;
      if (!by) left.unsigned++; // a quotation's source, not a prayer's author
      else if (SKIP.has(topic)) left.topic++;
      else if (note) left.note.push(n);
      else out.push({ paras: cur, author: by, source: 'Bahá’í böner', ref: { w: 'bahai-boner', s: String(n) }, kind: 'prayer', ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}) });
      cur = [];
      note = false;
      continue;
    }
    const t = htmlText(inner.replace(/<br\s*\/?>/g, ' '));
    if (!t) continue;
    if (/class="description/.test(attrs)) {
      if (isInvocation(t) && !cur.length) cur.push(t);
      else if (!(OCCASIONS[topic] && !cur.length)) note = true;
      continue;
    }
    cur.push(t);
  }
  return { prayers: out, left, counted: n };
}

/* ---------------------------------------------------------------- load */

/**
 * The pages break a paragraph in two at some page breaks (the first part
 * ends in the middle of a sentence, often with a space, the second begins
 * in lower case): joined here, in the Gleanings and the prayer book (verse
 * in ‘Abdu’l-Bahá's selections is set in lines and stays so). A line above
 * a prayer with no end punctuation and a few words ("Bön under
 * graviditet") is its title, left out.
 */
const TERMINAL = /[.!?:;”“"’»›)\]…—]$/;
function mended(t) {
  if (t.ref.w !== 'gleanings' && t.ref.w !== 'bahai-boner') return t;
  const paras = [];
  for (const p of t.paras) {
    if (paras.length && !TERMINAL.test(paras.at(-1)) && /^\p{Ll}/u.test(p)) paras[paras.length - 1] = `${paras.at(-1)} ${p}`;
    else paras.push(p);
  }
  if (t.ref.w === 'bahai-boner' && paras.length > 1 && !TERMINAL.test(paras[0]) && paras[0].split(' ').length <= 6) paras.shift();
  return { ...t, paras };
}

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await abdulBaha()), ...(await bab()), ...book.prayers];
  sourced(texts, {
    'hidden-words': PAGES.hiddenWords[0],
    gleanings: PAGES.gleanings[0],
    'selections-abdul-baha': PAGES.abdulBaha[0],
    'selections-bab': PAGES.bab[0],
    'bahai-boner': PAGES.prayers[0],
  });
  const notes = shareBabChapters(texts, english, 'sv');
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahai-boner');
  notes.push(
    `prayer book: ${book.counted} prayers, ${book.prayers.length} kept; left out ${book.left.topic} in topics English leaves out, ` +
      `${book.left.note.length} printed with directions or a note (${book.left.note.join(', ')}), ${book.left.unsigned} quotations signed by others; ` +
      `${twins} the same as a numbered passage`,
  );
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  // paragraphs that do not match English one to one
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const by = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(by)}`);
  return { texts: texts.map(mended).map((t) => ({ ...t, credit: CREDIT_OF[t.ref.w] ?? 'skrifter-bahai-se' })), notes };
}
