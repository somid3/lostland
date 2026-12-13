/**
 * English — the Bahá'í Reference Library (bahai.org/library), and the
 * English year every other language follows where it can.
 *
 * The selection below is the one Daily has always used (same rules, same
 * seeds), so the English days do not change. Each text now also records
 * where it sits in its source — work, section, paragraphs — so another
 * language's translation of the same passage, and the songs of it, can
 * be found.
 */
import { BIC, cachedText, excludedSource, paragraphs, htmlText, roman, shuffle, sourced, words } from './lib.mjs';

/** English in Daily's "Read in" menu (see scripts/daily/README.md). */
export const language = {
  code: 'en',
  name: 'English',
  dir: 'ltr',
  credit: 'bahai-org',
  credits: {
    'bahai-org': { name: 'Bahá’í Reference Library', publisher: 'Bahá’í International Community', url: 'https://www.bahai.org/library/', label: 'bahai.org/library', notice: BIC },
  },
};

const LIB = 'https://www.bahai.org/library/authoritative-texts/';
const SOURCES = {
  hiddenWords: 'bahaullah/hidden-words/hidden-words.xhtml',
  prayers: 'prayers/bahai-prayers/bahai-prayers.xhtml',
  meditations: 'bahaullah/prayers-meditations/prayers-meditations.xhtml',
  gleanings: 'bahaullah/gleanings-writings-bahaullah/gleanings-writings-bahaullah.xhtml',
  abdulBaha: 'abdul-baha/selections-writings-abdul-baha/selections-writings-abdul-baha.xhtml',
  bab: 'the-bab/selections-writings-bab/selections-writings-bab.xhtml',
  morePrayersBaha: 'bahaullah/additional-prayers-revealed-bahaullah/additional-prayers-revealed-bahaullah.xhtml',
  morePrayersAbdulBaha: 'abdul-baha/additional-prayers-revealed-abdul-baha/additional-prayers-revealed-abdul-baha.xhtml',
};

/** Longest texts shown on the page (words). */
export const MAX_PRAYER_WORDS = Number(process.env.MAXP || 520);
/** A day's three prayers: short up to SHORT_MAX words, medium up to MEDIUM_MAX, long beyond. */
export const SHORT_MAX = 100;
export const MEDIUM_MAX = 220;
export const MAX_QUOTE_WORDS = Number(process.env.MAXQ || 200);
export const MIN_QUOTE_WORDS = 18;
/** Prayer topics for particular occasions — not suited to a daily page. */
const SKIP_TOPICS = new Set(['The Departed', 'Marriage']);

async function load(key) {
  const html = await cachedText(SOURCES[key].split('/').pop(), LIB + SOURCES[key]);
  const body = html.slice(html.indexOf('<body'));
  // the library's page footer (download notice, "Last modified") is not the text
  const footer = body.indexOf('<div class="wf">');
  return footer < 0 ? body : body.slice(0, footer);
}

const SECTION_MARK = /^– ([IVXLC]+|\d+) –$/;
const sectionNo = (mark) => {
  const no = mark.replace(/[– ]/g, '');
  return { no, id: /^\d+$/.test(no) ? no : String(roman(no)) };
};

/** Works laid out as "– I –" numbered sections (whole sections only). */
function numberedSections(html) {
  const out = [];
  let cur = null;
  for (const p of paragraphs(html)) {
    if (SECTION_MARK.test(p.t)) {
      cur = { ...sectionNo(p.t), paras: [], plain: true };
      out.push(cur);
    } else if (cur) {
      // body paragraphs carry no class, or the "first paragraph" class
      if (p.cls !== '' && p.cls !== cur.first && cur.paras.length) cur.plain = false;
      if (!cur.paras.length) cur.first = p.cls;
      cur.paras.push(p.t);
    }
  }
  return out;
}

async function hiddenWords() {
  const html = await load('hiddenWords');
  const out = [];
  let part = 'Arabic';
  let last = 0;
  for (const m of html.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const t = htmlText(m[1]);
    const n = m[1].match(/^\s*<a[^>]*>\s*(\d+)\.\s*<\/a>/);
    if (!n) continue;
    const no = Number(n[1]);
    if (no < last) part = 'Persian';
    last = no;
    const inv = (m[1].match(/<span[^>]*>([\s\S]*?)<\/span>/) || [])[1];
    const invocation = inv ? htmlText(inv) : '';
    let body = t.replace(/^\d+\.\s*/, '');
    const paras = [];
    if (invocation && body.startsWith(invocation)) {
      paras.push(invocation);
      body = body.slice(invocation.length).trim();
    }
    paras.push(body);
    out.push({
      paras,
      author: 'Bahá’u’lláh',
      source: `The Hidden Words, ${part} no. ${no}`,
      ref: { w: 'hidden-words', s: `${part === 'Arabic' ? 'ar' : 'fa'}-${no}` },
    });
  }
  return out;
}

/**
 * The prayer book, between two part headings. Every prayer — the ones
 * left out too — is counted, so `<part>-<n>` names the n-th prayer of
 * that part of the book.
 */
async function bookPrayers(fromHeading, toHeading, part) {
  const html = await load('prayers');
  const a = html.search(new RegExp(`<h2[^>]*>[\\s\\S]{0,80}${fromHeading}`));
  const b = html.search(new RegExp(`<h2[^>]*>[\\s\\S]{0,80}${toHeading}`));
  const ps = paragraphs(html.slice(a, b));
  // body paragraphs use the two commonest classes; "—Author" closes a prayer;
  // anything else is a topic heading or a rubric (rubric ⇒ skip that prayer)
  const freq = {};
  for (const p of ps) if (!/^—/.test(p.t)) freq[p.cls] = (freq[p.cls] || 0) + 1;
  const body = new Set(Object.entries(freq).sort((x, y) => y[1] - x[1]).slice(0, 2).map((e) => e[0]));
  const out = [];
  let topic = '';
  let cur = [];
  let rubric = false;
  let n = 0;
  for (const p of ps) {
    if (/^—/.test(p.t)) {
      if (cur.length) n++;
      if (cur.length && !rubric && !SKIP_TOPICS.has(topic)) {
        out.push({ paras: cur, author: p.t.slice(1), source: 'Bahá’í Prayers', topic, ref: { w: 'bahai-prayers', s: `${part}-${n}` } });
      }
      cur = [];
      rubric = false;
    } else if (body.has(p.cls)) {
      // a wholly parenthesised line is an editorial note, not the prayer
      if (!/^\(.*\)$/.test(p.t)) cur.push(p.t);
    } else if (!cur.length && p.t.split(' ').length <= 6 && !/[.!?”)]$/.test(p.t)) {
      topic = p.t; // a heading between prayers
      rubric = false;
    } else {
      rubric = true; // instruction or note attached to this prayer
    }
  }
  return out;
}

/** Collections laid out as prayer … "—Author" … "* * *". */
async function attributedPrayers(src, source, work) {
  const out = [];
  let cur = [];
  for (const p of paragraphs(await load(src))) {
    if (/^—/.test(p.t)) {
      if (cur.length) out.push({ paras: cur, author: p.t.slice(1), source, ref: { w: work, s: String(out.length + 1) } });
      cur = [];
    } else if (/^[*\s]+$/.test(p.t)) cur = [];
    else cur.push(p.t);
  }
  return out;
}

/** Selections from the Writings of the Báb: prayers + headed excerpts. */
async function babSelections() {
  const html = await load('bab');
  const source = 'Selections from the Writings of the Báb';
  // the seven chapters, by where their headings start
  const chapters = [...html.matchAll(/<h2[^>]*>/g)].map((m) => m.index);
  const chapterAt = (offset) => chapters.filter((at) => at <= offset).length;
  const cut = (from, to) => {
    const a = html.search(from);
    return [html.slice(a, html.search(to)), a];
  };
  // every prayer / excerpt begins at a "first paragraph"-class <p>
  const units = ([region, base]) => {
    const ps = paragraphs(region);
    const freq = {};
    for (const p of ps) if (p.cls) freq[p.cls] = (freq[p.cls] || 0) + 1;
    const first = Object.entries(freq).sort((x, y) => y[1] - x[1])[0][0];
    const out = [];
    let lead = [];
    const seen = {};
    for (const p of ps) {
      if (p.cls === first) {
        const ch = chapterAt(base + p.at);
        seen[ch] = (seen[ch] || 0) + 1;
        out.push({ paras: [...lead, p.t], author: 'The Báb', source, ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` } });
        lead = [];
      } else if (p.cls === '') out.at(-1)?.paras.push(p.t);
      else lead = /^\d+$/.test(p.t) ? [] : [p.t]; // an invocation line above the text (not a section number)
    }
    return out;
  };
  const prayers = units(cut(/<h2[^>]*>[\s\S]{0,80}Prayers and Meditations/, /<h2[^>]*>[\s\S]{0,80}Key to Passages/));
  const quotes = units(cut(/<h2[^>]*>[\s\S]{0,80}Excerpts from the Persian Bay/, /<h2[^>]*>[\s\S]{0,80}Prayers and Meditations/));
  return { prayers, quotes };
}

const key = (e) => e.paras.join(' ').replace(/[^a-z]/gi, '').toLowerCase().slice(0, 70);
function dedupe(list) {
  const seen = new Set();
  return list.filter((e) => !seen.has(key(e)) && seen.add(key(e)));
}

export const DAYS = 19 * 19 + 5;
/** Slots 0…360 = month 1 day 1 … month 19 day 19; slots 361…365 = Ayyám-i-Há. */
export const slot = (month, day) => (month - 1) * 19 + (day - 1);
export const HA = 361;
export const LENGTHS = ['short', 'medium', 'long'];
export const lengthOf = (p, scale = 1) =>
  words(p.paras) <= SHORT_MAX * scale ? 'short' : words(p.paras) <= MEDIUM_MAX * scale ? 'medium' : 'long';

/** Texts addressed to God belong with the prayers, not the quotes. */
const isPrayer = (q) => /^(O (my |Thou |our )?(God|Lord)|O Thou|Glor(y|ified)|Praise|Lauded|Magnified|He is God)/.test(q.paras.join(' '));
/** Replies to a correspondent's letter read poorly out of context. */
const isReply = (q) => /\b(thy|your) letters?\b|Thou hast (asked|written)|^As to /i.test(q.paras.join(' '));

/**
 * Every English text, and the English year: one unique quote a day, and a
 * short, a medium and a long prayer. Returns the year (texts carry `ref`)
 * and the corpus, with each text's role.
 */
export async function buildEnglish({ report = false } = {}) {
  const hw = await hiddenWords();
  const bp = await bookPrayers('General Prayers', 'Occasional Prayers', 'general');
  const occ = await bookPrayers('Occasional Prayers', 'Special Tablets', 'occasional');
  // sections set with directions, notes or verse (not plain text) are left
  // out — and, by the same rule, from every other language's year (`dropped`)
  const dropped = [];
  const plainOnly = (work) => (s) => s.plain || (dropped.push(`${work}/${s.id}`), false);
  const pm = numberedSections(await load('meditations'))
    .filter(plainOnly('prayers-meditations'))
    .map((s) => ({ paras: s.paras, author: 'Bahá’u’lláh', source: `Prayers and Meditations, ${s.no}`, ref: { w: 'prayers-meditations', s: s.id } }));
  const gl = numberedSections(await load('gleanings'))
    .filter(plainOnly('gleanings'))
    .map((s) => ({ paras: s.paras, author: 'Bahá’u’lláh', source: `Gleanings from the Writings of Bahá’u’lláh, ${s.no}`, ref: { w: 'gleanings', s: s.id } }));
  const ab = numberedSections(await load('abdulBaha'))
    .filter(plainOnly('selections-abdul-baha'))
    .map((s) => ({ paras: s.paras, author: '‘Abdu’l‑Bahá', source: `Selections from the Writings of ‘Abdu’l‑Bahá, no. ${s.no}`, ref: { w: 'selections-abdul-baha', s: s.id } }));
  const bab = await babSelections();
  const moreB = await attributedPrayers('morePrayersBaha', 'Additional Prayers Revealed by Bahá’u’lláh', 'additional-prayers-bahaullah');
  const moreA = await attributedPrayers('morePrayersAbdulBaha', 'Additional Prayers Revealed by ‘Abdu’l‑Bahá', 'additional-prayers-abdul-baha');
  // each work is one page of the Bahá’í Reference Library
  const FILE_OF = {
    'hidden-words': 'hiddenWords', 'bahai-prayers': 'prayers', 'prayers-meditations': 'meditations', gleanings: 'gleanings',
    'selections-abdul-baha': 'abdulBaha', 'selections-bab': 'bab',
    'additional-prayers-bahaullah': 'morePrayersBaha', 'additional-prayers-abdul-baha': 'morePrayersAbdulBaha',
  };
  for (const list of [hw, bp, occ, pm, gl, ab, bab.prayers, bab.quotes, moreB, moreA]) sourced(list, (t) => SOURCES[FILE_OF[t.ref.w]].split('/').pop());
  const kept = (t) => !excludedSource(t.src?.url);

  const fitsPrayer = (p) => kept(p) && words(p.paras) <= MAX_PRAYER_WORDS;
  const fits = (q) => kept(q) && words(q.paras) >= MIN_QUOTE_WORDS && words(q.paras) <= MAX_QUOTE_WORDS;

  // prayers: the prayer books first, then whole prayer-sections of other works
  const prayerPool = dedupe([
    ...occ, ...bp, ...moreB, ...moreA, ...bab.prayers, ...pm,
    ...[...gl, ...ab].filter(isPrayer),
  ]).filter(fitsPrayer);
  const prayerKeys = new Set(prayerPool.map(key));

  // quotes: whole short texts first; then, only as far as needed, the opening
  // paragraph of longer Gleanings sections (still cited to its section)
  const whole = dedupe([...hw, ...gl, ...ab, ...bab.quotes]).filter(
    (q) => fits(q) && !isPrayer(q) && !isReply(q) && !prayerKeys.has(key(q)),
  );
  const openings = gl
    .filter((q) => !fits(q) && !isPrayer(q) && !isReply({ paras: [q.paras[0]] }))
    .map((q) => ({ ...q, paras: [q.paras[0]], excerpt: true, ref: { ...q.ref, p: [0] } }))
    .filter((q) => fits(q) && /[.!”’]$/.test(q.paras[0]));
  const quotePool = [...whole, ...shuffle(openings, 7).slice(0, Math.max(0, DAYS - whole.length))];

  if (report) {
    console.log({ hiddenWords: hw.length, bahaiPrayers: bp.length, meditations: pm.length, gleanings: gl.length, abdulBaha: ab.length, babPrayers: bab.prayers.length, babQuotes: bab.quotes.length, moreB: moreB.length, moreA: moreA.length });
    console.log({ whole: whole.length, openings: openings.length, prayerPool: prayerPool.length, quotePool: quotePool.length, need: DAYS });
  }
  if (prayerPool.length < DAYS || quotePool.length < DAYS) {
    throw new Error(`Not enough texts: ${prayerPool.length} prayers, ${quotePool.length} quotes, need ${DAYS}.`);
  }

  // ── assign one unique pair to every day of the Bahá'í year ──────────────
  const pinned = new Map(); // slot → prayer (prayers revealed for an occasion)
  const take = (topic) => prayerPool.filter((p) => p.topic === topic);
  take('Naw-Rúz').forEach((p) => pinned.set(slot(1, 1), p));
  take('Intercalary Days').forEach((p, i) => pinned.set(HA + i, p));
  take('The Fast').forEach((p, i) => pinned.set(slot(19, 1 + i * 4), p)); // spread through the Fast

  const pinnedSet = new Set(pinned.values());
  const quotes = shuffle(quotePool, 95).slice(0, DAYS);

  // Every day offers a SHORT, a MEDIUM and a LONG prayer (the page opens on
  // the medium one). There are not 3 × 366 prayers, so each length cycles
  // through its own shuffled list: a prayer returns only after every other
  // prayer of its length has had its day.
  const cycles = Object.fromEntries(
    LENGTHS.map((len, n) => [len, shuffle(prayerPool.filter((p) => !pinnedSet.has(p) && lengthOf(p) === len), 19 + n)]),
  );
  const used = { short: 0, medium: 0, long: 0 };

  const year = [];
  for (let i = 0; i < DAYS; i++) {
    const q = quotes[i];
    const pin = pinned.get(i); // a prayer revealed for this very day
    const prayers = {};
    for (const len of LENGTHS) {
      prayers[len] = pin && lengthOf(pin) === len ? pin : cycles[len][used[len]++ % cycles[len].length];
    }
    year.push({
      quote: q,
      prayers,
      // on its occasion the pinned prayer is the one shown first
      ...(pin && lengthOf(pin) !== 'medium' ? { first: lengthOf(pin) } : {}),
    });
  }

  // every text, with its role on Daily, so other languages can follow suit
  const all = [...hw, ...bp, ...occ, ...pm, ...gl, ...ab, ...bab.prayers, ...bab.quotes, ...moreB, ...moreA];
  const prayerRefs = new Set(prayerPool.map((p) => `${p.ref.w}/${p.ref.s}`));
  const quoteRefs = new Set(whole.map((q) => `${q.ref.w}/${q.ref.s}`));
  const role = (t) => {
    const id = `${t.ref.w}/${t.ref.s}`;
    if (prayerRefs.has(id)) return 'prayer';
    if (quoteRefs.has(id)) return 'quote';
    if (isPrayer(t)) return 'prayer';
    if (isReply(t)) return 'reply';
    return 'quote';
  };
  const corpus = all.map((t) => ({ ...t, role: role(t) }));
  const stats = {
    prayersPerLength: Object.fromEntries(LENGTHS.map((len) => [len, cycles[len].length])),
    pinned: pinned.size,
  };
  return { year, corpus, stats, dropped, ...samePassages(corpus) };
}

/** Works whose numbering other editions share: their names come first. */
const NUMBERED = ['hidden-words', 'gleanings', 'prayers-meditations', 'selections-abdul-baha', 'selections-bab'];
const letters = (s) => s.toLowerCase().replace(/[^a-z]+/g, ' ').trim();

/** Single-letter edits between two strings, if at most `max` (else Infinity). */
function editsWithin(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return Infinity;
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    let best = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      best = Math.min(best, cur[j]);
    }
    if (best > max) return Infinity;
    prev = cur;
  }
  return prev[b.length] <= max ? prev[b.length] : Infinity;
}

/**
 * Passages the English library prints in two places — a prayer of the
 * prayer book that is also a section of Prayers and Meditations, say. The
 * sources themselves establish that they are one passage, so each is known
 * by one name: the one in a numbered work. Three kinds, all checked word
 * for word, never guessed:
 *  - same: the same words (letters compared, punctuation aside);
 *  - near: the same words but for a spelling or two ("tranquillity" /
 *    "tranquility": at most 3 letters, in a text of 100 letters or more);
 *  - parts: a book's prayer that is a run of whole paragraphs of a
 *    numbered passage (paragraphs 3–4 of a section, say).
 * Returns { same: { copy: name }, parts: { copy: { id: name, p: [paragraph
 * indexes in the named passage] } }, near: [[copy, name, letters]] }.
 */
function samePassages(corpus) {
  const id = (r) => `${r.w}/${r.s}`;
  const rank = (ref) => (NUMBERED.includes(ref.w) ? NUMBERED.indexOf(ref.w) : NUMBERED.length);
  const groups = new Map();
  for (const t of corpus) {
    const key = letters(t.paras.join(' '));
    if (!groups.has(key)) groups.set(key, []);
    groups.get(key).push(t.ref);
  }
  const same = {};
  for (const refs of groups.values()) {
    if (refs.length < 2) continue;
    const name = [...refs].sort((a, b) => rank(a) - rank(b))[0];
    for (const r of refs) if (r !== name) same[id(r)] = id(name);
  }
  const numbered = corpus.filter((t) => NUMBERED.includes(t.ref.w));
  const books = corpus.filter((t) => !NUMBERED.includes(t.ref.w) && !same[id(t.ref)]);
  // near: compared only with numbered passages of about the same length
  const near = [];
  const flat = numbered.map((t) => ({ t, k: letters(t.paras.join(' ')) }));
  for (const b of books) {
    const k = letters(b.paras.join(' '));
    if (k.length < 100) continue;
    for (const n of flat) {
      if (Math.abs(n.k.length - k.length) > 3 || n.k.slice(0, 20) !== k.slice(0, 20)) continue;
      const d = editsWithin(k, n.k, 3);
      if (d <= 3) {
        same[id(b.ref)] = id(n.t.ref);
        near.push([id(b.ref), id(n.t.ref), d]);
        break;
      }
    }
  }
  // parts: every paragraph of the prayer, in order, is a paragraph of one passage
  const where = new Map();
  for (const t of numbered) {
    t.paras.forEach((p, i) => {
      const k = letters(p);
      if (!where.has(k)) where.set(k, []);
      where.get(k).push([t, i]);
    });
  }
  const parts = {};
  for (const b of books) {
    if (same[id(b.ref)]) continue;
    const keys = b.paras.map(letters);
    for (const [t, i] of where.get(keys[0]) ?? []) {
      if (t.paras.length <= keys.length || i + keys.length > t.paras.length) continue;
      if (keys.every((k, j) => letters(t.paras[i + j]) === k)) {
        parts[id(b.ref)] = { id: id(t.ref), p: keys.map((_, j) => i + j) };
        break;
      }
    }
  }
  return { same, parts, near };
}
