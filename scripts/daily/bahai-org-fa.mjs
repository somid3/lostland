/**
 * The Persian edition of the Bahá'í Reference Library (bahai.org/fa/library):
 * the original texts — in Persian or in Arabic, as they were revealed — of
 * the works English Daily draws on, laid out with the same numbering as
 * the English editions (Hidden Words, Gleanings, Prayers and Meditations,
 * Selections from the Writings of ‘Abdu’l‑Bahá, of the Báb).
 *
 * Used by the Persian year (texts in both languages, as the Persian
 * library gives them) and the Arabic year (the texts in Arabic).
 */
import { BIC, arabicOrPersian, cachedText, digits, htmlText, sourced } from './lib.mjs';

/** How Daily credits the Persian library (Persian and Arabic years). */
export const CREDIT = { name: 'کتابخانهٔ مراجع بهائی', publisher: 'Bahá’í International Community', url: 'https://www.bahai.org/fa/library/', label: 'bahai.org/fa/library', notice: BIC };

const LIB = 'https://www.bahai.org/fa/library/authoritative-texts/';
const FILES = {
  hiddenWords: 'bahaullah/hidden-words/hidden-words.xhtml',
  gleanings: 'bahaullah/gleanings-writings-bahaullah/gleanings-writings-bahaullah.xhtml',
  meditations: 'bahaullah/prayers-meditations/prayers-meditations.xhtml',
  abdulBaha: 'abdul-baha/selections-writings-abdul-baha/selections-writings-abdul-baha.xhtml',
  bab: 'the-bab/selections-writings-bab/selections-writings-bab.xhtml',
  summons: 'bahaullah/summons-lord-hosts/summons-lord-hosts.xhtml',
};
/** Titles as the Persian library lists them. */
export const TITLES = {
  'hidden-words': 'کلمات مکنونه',
  gleanings: 'منتخباتى از آثار حضرت بهاءالله',
  'prayers-meditations': 'مناجات: مجموعه‌ای از اذکار و ادعیۀ حضرت بهاءالله',
  'selections-abdul-baha': 'منتخباتى از مكاتيب حضرت عبدالبهاء - جلد اوّل',
  'selections-bab': 'منتخبات آيات از آثار حضرت نقطهٔ اولى',
  summons: 'الواح نازله از قلم حضرت بهاء‌اللّه',
};
export const AUTHORS = { bahaullah: 'حضرت بهاءالله', abdulBaha: 'حضرت عبدالبهاء', bab: 'حضرت باب' };

const fileOf = (key) => `fa/${FILES[key].split('/').pop()}`;
/** Each work's cache file (a text came from the file of its work). */
const WORK_FILE = {
  'hidden-words': fileOf('hiddenWords'),
  gleanings: fileOf('gleanings'),
  'prayers-meditations': fileOf('meditations'),
  'selections-abdul-baha': fileOf('abdulBaha'),
  'selections-bab': fileOf('bab'),
  summons: fileOf('summons'),
};

async function load(key) {
  const html = await cachedText(fileOf(key), LIB + FILES[key]);
  let body = html.slice(html.indexOf('<body'));
  // the text ends where the notes, the closing words of the Hidden Words
  // (set apart by a rule) or the page's footer begin
  for (const end of [/<h2[^>]*>(?:\s|<a[^>]*><\/a>)*\[?یادداشت‌ها/, /<hr class="fc"/, /<div class="wf"/]) {
    const at = body.search(end);
    if (at > 0) body = body.slice(0, at);
  }
  return body;
}

/** Paragraphs and (optionally) invocation headings, in document order. */
function blocks(html, withHeadings = false) {
  const re = withHeadings ? /<(p|h2)([^>]*)>([\s\S]*?)<\/\1>/g : /<(p)([^>]*)>([\s\S]*?)<\/p>/g;
  return [...html.matchAll(re)].map((m) => ({
    tag: m[1],
    cls: (m[2].match(/class="([^"]*)"/) || [, ''])[1],
    t: htmlText(m[3]),
    at: m.index,
  }));
}
const isNumber = (b) => /^\d+$/.test(digits(b.t)) && /\b(ub|xc)\b/.test(b.cls);

/** Works laid out as numbered sections: a paragraph holding just the number. */
function numbered(html) {
  const out = [];
  let cur = null;
  for (const b of blocks(html)) {
    if (isNumber(b)) {
      cur = { id: digits(b.t), paras: [] };
      out.push(cur);
    } else if (cur && b.t) cur.paras.push(b.t);
  }
  return out;
}

const fa = (n) => String(n).replace(/\d/g, (d) => '۰۱۲۳۴۵۶۷۸۹'[d]);
const cite = (work, no) => `${TITLES[work]}، ${fa(no)}`;

/** The Hidden Words: Arabic part 1–71 (in Arabic), Persian part 1–82 (in Persian). */
async function hiddenWords() {
  const html = await load('hiddenWords');
  const out = [];
  let part = 'ar';
  let last = 0;
  let cur = null;
  for (const b of blocks(html)) {
    if (isNumber(b)) {
      const no = Number(digits(b.t));
      if (no < last) part = 'fa';
      last = no;
      cur = { no, paras: [] };
      out.push({
        paras: cur.paras,
        author: AUTHORS.bahaullah,
        source: `${part === 'ar' ? 'کلمات مکنونهٔ عربی' : 'کلمات مکنونهٔ فارسی'}، ${fa(no)}`,
        ref: { w: 'hidden-words', s: `${part}-${no}` },
        lang: part,
        kind: 'quote',
      });
    } else if (cur && b.t && !/\bc\b/.test(b.cls)) cur.paras.push(b.t);
    else if (/\bc\b/.test(b.cls)) cur = null; // a part heading closes the last one
  }
  // [invocation, body] as in English: a longer body stays whole
  for (const t of out) if (t.paras.length > 2) t.paras = [t.paras[0], t.paras.slice(1).join(' ')];
  return out;
}

/** Selections from the Writings of the Báb: chapters, then each excerpt in order. */
async function bab() {
  const html = await load('bab');
  const chapters = [...html.matchAll(/<h2 class="c g"/g)].map((m) => m.index);
  const chapterAt = (offset) => chapters.filter((at) => at <= offset).length;
  const bs = blocks(html, true);
  const freq = {};
  for (const b of bs) if (b.tag === 'p' && b.cls) freq[b.cls] = (freq[b.cls] || 0) + 1;
  const first = Object.entries(freq).sort((x, y) => y[1] - x[1])[0][0];
  const out = [];
  const seen = {};
  let lead = [];
  for (const b of bs) {
    if (b.tag === 'h2' && /\bc g\b/.test(b.cls)) {
      lead = [];
      continue;
    }
    if (b.tag === 'p' && b.cls === first) {
      const ch = chapterAt(b.at);
      seen[ch] = (seen[ch] || 0) + 1;
      out.push({ paras: [...lead, b.t], author: AUTHORS.bab, source: `${TITLES['selections-bab']}`, ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` } });
      lead = [];
    } else if (b.tag === 'p' && !/\bxc\b/.test(b.cls)) out.at(-1)?.paras.push(b.t);
    else if (b.tag === 'h2') lead = [...lead, b.t]; // invocation lines above an excerpt
  }
  return out;
}

/**
 * The tablets of the Summons of the Lord of Hosts, paragraph by numbered
 * paragraph: `<tablet>.<paragraph>`, tablets counted in order. Not a work
 * English Daily draws on: a language uses it only to fill its year.
 */
export async function summons() {
  const html = (await load('summons')).replace(/<a class="td[^"]*">[\s\S]*?<\/a>/g, '');
  const tablets = [...html.matchAll(/<h2 class="c g">([\s\S]*?)<\/h2>/g)].map((m) => ({ at: m.index, title: htmlText(m[1]) }));
  const out = [];
  let cur = null;
  for (const b of blocks(html)) {
    const tablet = tablets.filter((t) => t.at < b.at).length;
    if (!tablet) continue;
    if (/\bdb\b/.test(b.cls) && /^\d+$/.test(digits(b.t))) {
      const no = digits(b.t);
      cur = { paras: [], author: AUTHORS.bahaullah, source: `${tablets[tablet - 1].title}، ${fa(no)}`, ref: { w: 'summons', s: `${tablet}.${no}` } };
      out.push(cur);
    } else if (cur && b.t && !/\b(ub|c|xc)\b/.test(b.cls)) cur.paras.push(b.t);
    else cur = null; // an invocation or a heading ends the paragraph
  }
  // tablets counted in order, the foreword (no numbered paragraphs) aside
  const order = [...new Set(out.map((t) => t.ref.s.split('.')[0]))];
  for (const t of out) {
    const [tablet, no] = t.ref.s.split('.');
    t.ref.s = `${order.indexOf(tablet) + 1}.${no}`;
    t.lang = arabicOrPersian(t.paras.join(' '));
  }
  // (the last paragraph of the Súriy-i-Mulúk carries a stray number in the source)
  return sourced(out.filter((t) => t.paras.length && !/\d$/.test(digits(t.paras.at(-1)))), WORK_FILE);
}

/**
 * Every text of the Persian edition, each with the language it is in.
 * `english` gives the English counterpart's role and paragraph count.
 */
export async function persianEdition() {
  const texts = [...(await hiddenWords())];
  const sections = [
    ['gleanings', 'gleanings', AUTHORS.bahaullah],
    ['meditations', 'prayers-meditations', AUTHORS.bahaullah],
    ['abdulBaha', 'selections-abdul-baha', AUTHORS.abdulBaha],
  ];
  for (const [key, work, author] of sections) {
    for (const s of numbered(await load(key))) {
      texts.push({ paras: s.paras, author, source: cite(work, s.id), ref: { w: work, s: s.id } });
    }
  }
  texts.push(...(await bab()));
  for (const t of texts) t.lang ??= arabicOrPersian(t.paras.join(' '));
  return sourced(texts, WORK_FILE);
}
