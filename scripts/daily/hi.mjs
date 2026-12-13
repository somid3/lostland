/**
 * Hindi — the Hindi texts of the National Spiritual Assembly of the
 * Bahá'ís of India, from its library (library.bahai.in, "बहाई लेखों का
 * संग्रह": the official source of the writings in electronic form, whose
 * publications are offered "for download and use"; © भारत के बहाइयों की
 * राष्ट्रिय आध्यात्मिक सभा), as Word documents (.docx):
 *  - निगूढ़ वचन (The Hidden Words),
 *  - अब्दुल बहा के लेखों से संकलन (Selections from the Writings of ‘Abdu’l‑Bahá),
 *  - बाब के पावन लेखों का संकलन (Selections from the Writings of the Báb),
 *  - भगवद्वाणी: बहाई प्रार्थनाएँ (the prayer book).
 * The library's Gleanings is a PDF only, set in a legacy 8-bit Devanagari
 * font with no Unicode map: its text comes out as Latin letters
 * ("cgkmYYkkg" for बहाउल्लाह), so it is left out.
 */
import { cached, sourced } from './lib.mjs';
import { hindiDocx } from './hi-docx.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

export const language = {
  code: 'hi',
  name: 'हिन्दी',
  dir: 'ltr',
  credit: 'bahai-in',
  credits: {
    // as library.bahai.in names itself and its publisher (page title, footer)
    'bahai-in': { name: 'बहाई लेखों का संग्रह', publisher: 'भारत के बहाइयों की राष्ट्रिय आध्यात्मिक सभा', url: 'https://library.bahai.in/', label: 'library.bahai.in', notice: '© २०२१ भारत के बहाइयों की राष्ट्रिय आध्यात्मिक सभा' },
  },
};

const LIB = 'https://library.bahai.in/wp-content/uploads/';
const DOCS = {
  hiddenWords: ['hi/Hidden-Words.docx', `${LIB}2021/04/Hidden-Words.docx`],
  abdulBaha: ['hi/Selections-Writings-Abdul-Baha.docx', `${LIB}2021/07/Selections-Writings-Abdul-Baha.docx`],
  bab: ['hi/Selections-from-the-Writings-of-the-Bab.docx', `${LIB}2021/04/Selections-from-the-Writings-of-the-Bab.docx`],
  prayers: ['hi/Bhagwadwani-Bahai-Prayers.docx', `${LIB}2021/04/Bhagwadwani-Bahai-Prayers.docx`],
};
/** The authors' names as the prayer book signs its prayers. */
const AUTHORS = { bahaullah: 'बहाउल्लाह', bab: 'बाब', abdulBaha: 'अब्दुल-बहा' };

const docx = async ([file, url]) => hindiDocx(await cached(file, url));
/** Headings and names compared without the joiners some are typed with. */
const norm = (s) => s.normalize('NFC').replace(/[‌‍]/g, '');

/* -------------------------------------------------------- Hidden Words */

/**
 * निगूढ़ वचन: two parts ("अरबी से", "फारसी से"); each Hidden Word is its
 * invocation and its text, then its number in braces ("{12}") — a few are
 * set as one paragraph, and Persian no. 20 opens with the line that leads
 * to it ("…वह कहता हैं :"); each is kept as set. The parts' opening words
 * (in bold) and the closing words have no number.
 */
async function hiddenWords() {
  const PARTS = { 'अरबी से': 'ar', 'फारसी से': 'fa' };
  const out = [];
  const count = { ar: 0, fa: 0 };
  let part = null;
  let cur = [];
  for (const p of await docx(DOCS.hiddenWords)) {
    if (PARTS[p.t]) {
      part = PARTS[p.t];
      cur = [];
      continue;
    }
    const no = p.t.match(/^\{\s*(\d+)\s*\}$/)?.[1];
    if (no) {
      if (!part || Number(no) !== ++count[part] || !cur.length || cur.length > 3) {
        throw new Error(`निगूढ़ वचन: unexpected {${no}} (${part}, ${cur.length} paragraphs)`);
      }
      out.push({
        paras: cur,
        author: AUTHORS.bahaullah,
        source: `निगूढ़ वचन, ${part === 'ar' ? 'अरबी से' : 'फारसी से'}, ${no}`,
        ref: { w: 'hidden-words', s: `${part}-${no}` },
        kind: 'quote',
      });
      cur = [];
    } else if (p.bold || p.center) cur = []; // a heading, or a part's opening words
    else if (p.t) cur.push(p.t);
  }
  if (count.ar !== 71 || count.fa !== 82) throw new Error(`निगूढ़ वचन: ${count.ar} + ${count.fa} Hidden Words`);
  return out;
}

/* ------------------------------------------- Selections of ‘Abdu’l-Bahá */

/**
 * अब्दुल बहा के लेखों से संकलन: sections 1–237, each under a line holding
 * its number alone, from the heading above section 1 to the translation
 * notes. The name signed under the last section is not part of its text.
 */
async function abdulBaha() {
  const source = 'अब्दुल बहा के लेखों से संकलन';
  const ps = await docx(DOCS.abdulBaha);
  const from = ps.findIndex((p) => p.t === source);
  const to = ps.findIndex((p) => p.t === 'अनुवाद सम्बंधी टिप्पणियाँ');
  if (from < 0 || to < from) throw new Error(`${source}: sections not found`);
  const out = [];
  for (const p of ps.slice(from + 1, to)) {
    if (/^\d+$/.test(p.t)) {
      if (Number(p.t) !== out.length + 1) throw new Error(`${source}: section ${p.t} after ${out.length}`);
      out.push({ paras: [], author: AUTHORS.abdulBaha, source: `${source}, ${p.t}`, ref: { w: 'selections-abdul-baha', s: p.t } });
    } else if (p.t && !/^-\s*अब्दुल[ -]बहा$/.test(p.t)) out.at(-1)?.paras.push(p.t);
  }
  if (out.length !== 237 || out.some((s) => !s.paras.length)) throw new Error(`${source}: ${out.length} sections`);
  return out;
}

/* ------------------------------------------------------------- the Báb */

/**
 * An excerpt's place in the Persian Bayán or the Book of Names, which ends
 * it in chapters 3 and 5 ("VII.15.", typed also "vii19", "v 14", "11.16",
 * "ii.i"); a note's number may follow it ("xvi.19.69").
 */
const PLACE = /(?:^|[\s।!?’”])([IVXLivxl]+|11)[.\s]?(\d+|i)\.?(\d*)$/;

/**
 * बाब के पावन लेखों का संकलन: chapters 1–7, each under a bold number. In
 * chapters 3 and 5 each excerpt ends with its place (see PLACE); in chapter
 * 7 the prayers are parted by a "*". Chapters 4 and 6 run on with nothing
 * between their excerpts, so these cannot be told apart: there each
 * paragraph is a unit of its own, used only to fill the year (not those
 * that open by pointing back: "इसी प्रकार…", "परन्तु…"). Chapters 1–2 are
 * unused, as in English. The notes follow "* * *".
 */
const POINTS_BACK = /^(इसी प्रकार|अतः|और |परन्तु|किन्तु|लेकिन|फिर भी|तब |इसलिए|इसलिये|नहीं,)/;
async function bab() {
  const source = 'बाब के पावन लेखों का संकलन';
  const out = [];
  const seen = {};
  let ch = 0;
  let cur = null;
  for (const p of await docx(DOCS.bab)) {
    if (p.t === '* * *') break;
    if (p.bold && p.center) {
      if (/^[1-7]$/.test(p.t)) ch = Number(p.t);
      cur = null; // a chapter's number or title, a tablet's name
      continue;
    }
    if (!p.t || ch < 3) continue;
    if (ch === 4 || ch === 6) {
      seen[ch] = (seen[ch] || 0) + 1;
      if (!POINTS_BACK.test(p.t)) out.push({ paras: [p.t], author: AUTHORS.bab, source, ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` }, fill: true });
      continue;
    }
    if (p.t === '*') {
      cur = null;
      continue;
    }
    if (!cur) {
      seen[ch] = (seen[ch] || 0) + 1;
      out.push((cur = { paras: [], author: AUTHORS.bab, source, ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` } }));
    }
    const place = ch !== 7 && p.t.match(PLACE);
    cur.paras.push(place?.[3] ? p.t.slice(0, -place[3].length) : p.t);
    if (place) cur = null;
  }
  return out;
}
const placeOf = (t) => {
  const m = t.paras.at(-1).match(PLACE);
  return m && `${m[1] === '11' ? 'II' : m[1].toUpperCase()}.${m[2] === 'i' ? '1' : m[2]}`;
};

/* -------------------------------------------------------- prayer book */

const PARTS = new Map([
  ['अनिवार्य प्रार्थनाएँ', 'obligatory'],
  ['विशेष शक्तिसम्पन्न प्रार्थनाएं', 'special'],
  ['विशेष अवसरों के लिए प्रार्थनाएं', 'occasions'],
].map(([h, part]) => [norm(h), part]));
/** Topics left out: as in English, the departed and marriage, the special
 * tablets (Aḥmad, Fire) and the Tablets of Visitation; here also the
 * Tablets of Riḍván and of Carmel, which are not prayers. */
const SKIP = new Set(
  ['दिवंगतों के लिये', 'विवाह', 'अहमद की पाती', 'अग्नि पाती', 'तीर्थयात्रा की पाती', 'तीर्थयात्रा की प्रार्थना', 'रिज़वान की पाती', 'कार्मल की पाती'].map(norm),
);
const OCCASIONS = new Map([['अधिदिवस', 'intercalary'], ['उपवास', 'fast'], ['नवरूज़ की प्रार्थना', 'naw-ruz']].map(([h, o]) => [norm(h), o]));
const SIGNED = new Map(Object.values(AUTHORS).map((a) => [norm(a), a]));

/**
 * भगवद्वाणी: बहाई प्रार्थनाएँ: topics under bold, centred headings; each
 * prayer under its number ("(12)") and above its author's name
 * ("- बहाउल्लाह"). Lines wholly in brackets are instructions, and the
 * passages a topic opens with (signed, but not numbered) are not prayers.
 * Under "(45)" a counsel to mothers, signed, comes before the prayer: a
 * number's prayer is its last signed text. The obligatory prayers and the
 * topics in SKIP are left out. `<n>` is the book's own number, which
 * counts every prayer in book order.
 */
async function prayerBook() {
  const ps = await docx(DOCS.prayers);
  const items = [];
  let part = '';
  let topic = '';
  let item = null;
  const close = () => {
    if (item?.cur.length) item.texts.push({ paras: item.cur, author: '' }); // no name below it
    if (item?.texts.length) items.push(item);
    item = null;
  };
  // from the contents on (the opening words above them are not prayers)
  for (const p of ps.slice(ps.findIndex((q) => q.t === 'विषय सूची') + 1)) {
    const t = p.t;
    if (!t) continue;
    const no = t.match(/^\((\d+)\)$/)?.[1];
    const by = t.match(/^-\s*(\S.*)$/)?.[1];
    if (no) {
      close();
      item = { no: Number(no), part, topic, texts: [], cur: [] };
    } else if (by) {
      if (item?.cur.length) item.texts.push({ paras: item.cur, author: by });
      if (item) item.cur = [];
    } else if (p.bold && p.center) {
      if (item && (item.cur.length || item.texts.length)) close();
      const h = norm(t);
      if (h === norm('प्रार्थना का प्रभाव')) break; // the book's last pages
      if (PARTS.has(h)) part = PARTS.get(h);
      topic = h;
      if (item) item.topic = h; // a heading just below the number
    } else if (item && !/^\(.*\)$/.test(t)) item.cur.push(t);
  }
  close();
  const out = [];
  items.forEach((it, i) => {
    if (it.no !== i + 1) throw new Error(`भगवद्वाणी: prayer (${it.no}) where (${i + 1}) was expected`);
    if (it.part === 'obligatory' || SKIP.has(it.topic)) return;
    const { paras, author } = it.texts.at(-1);
    if (!SIGNED.has(norm(author))) throw new Error(`भगवद्वाणी: (${it.no}) signed "${author}"`);
    out.push({
      paras,
      author: SIGNED.get(norm(author)),
      source: 'भगवद्वाणी: बहाई प्रार्थनाएँ',
      ref: { w: 'bhagwadwani', s: String(it.no) },
      kind: 'prayer',
      ...(OCCASIONS.has(it.topic) ? { occasion: OCCASIONS.get(it.topic) } : {}),
    });
  });
  return { prayers: out, numbered: items.length };
}

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await abdulBaha()), ...(await bab()), ...book.prayers];
  sourced(texts, {
    'hidden-words': DOCS.hiddenWords[0],
    'selections-abdul-baha': DOCS.abdulBaha[0],
    'selections-bab': DOCS.bab[0],
    bhagwadwani: DOCS.prayers[0],
  });
  const notes = shareBabChapters(texts, english, 'hi');
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bhagwadwani');
  notes.push(
    `prayer book: ${book.numbered} numbered prayers, ${texts.filter((t) => t.ref.w === 'bhagwadwani').length} kept, ${twins} more printed word for word in a numbered work`,
  );
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  // the Báb's places, against English's, where the excerpts share a name
  const placed = texts.filter((t) => t.ref.w === 'selections-bab' && /^[35]\./.test(t.ref.s) && en.has(`${t.ref.w}/${t.ref.s}`));
  const off = placed.filter((t) => placeOf(t) !== en.get(`${t.ref.w}/${t.ref.s}`).paras.at(-1).match(/([IVXL]+), (\d+)\.$/)?.slice(1).join('.'));
  notes.push(`Báb: places agree with English for ${placed.length - off.length} of ${placed.length} excerpts${off.length ? ` (not: ${off.map((t) => `${t.ref.s} ${placeOf(t)}`).join(', ')})` : ''}`);
  // paragraphs that do not match English one to one
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const by = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(by)}`);
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}; Gleanings left out (PDF in a legacy font, no Unicode text)`);
  return { texts: texts.map((t) => ({ ...t, credit: 'bahai-in' })), notes };
}
