/**
 * Thai — the library of bahai.or.th, the site of the Spiritual Assembly of
 * the Bahá’ís of Thailand (ธรรมสภาบาไฮแห่งประเทศไทย: "© Copyright 2025 -
 * Spiritual Assembly of the Baha'is of Thailand"). Its library pages carry
 * the Thai editions as web pages:
 *  - พระวจนะเร้นลับของพระบาฮาอุลลาห์ (The Hidden Words),
 *  - ประมวลพระธรรมบางบทของพระบาฮาอุลลาห์ (the Universal House of Justice's
 *    1979 compilation of passages from Bahá’u’lláh's Writings: its
 *    paragraphs fill the year),
 *  - ประมวลพระธรรมบางบทของพระอับดุลบาฮา (the 1979 compilation of passages
 *    from ‘Abdu’l‑Bahá's Writings; the part from Some Answered Questions
 *    and later is left out),
 *  - ประมวลธรรมนิพนธ์บางบทของพระบ๊อบ (passages from the Báb's Writings: the
 *    first 42 passages as quotes, the rest — its prayers — as prayers),
 *  - บทอธิษฐานของศาสนาบาไฮ (the prayer book, 1993).
 * The site states no terms of use; the pages' own notices are credited.
 *
 * Thai is written without spaces between words; the spaces the source
 * prints mark phrases and sentences and are kept as they are (HTML's
 * runs of white space become one). The pages were made from Word files
 * and some characters did not survive (curly quotation marks, dashes,
 * the Arabic words of some prayers show as "?"): a text with a "?" in it
 * is left out whole, never mended.
 */
import { cachedText, htmlText, sourced } from './lib.mjs';
import { MAX_QUOTE_WORDS } from './en.mjs';
import { sameAsNumbered } from './shared.mjs';

const SITE = 'https://www.bahai.or.th/';
const PAGES = {
  hiddenWords: ['th/hidden-words.html', `${SITE}%e0%b8%9e%e0%b8%a3%e0%b8%b0%e0%b8%a7%e0%b8%88%e0%b8%99%e0%b8%b0%e0%b9%80%e0%b8%a3%e0%b9%89%e0%b8%99%e0%b8%a5%e0%b8%b1%e0%b8%9a%e0%b8%82%e0%b8%ad%e0%b8%87%e0%b8%9e%e0%b8%a3%e0%b8%b0%e0%b8%9a%e0%b8%b2/`],
  compilation: ['th/gleanings.html', `${SITE}%e0%b8%9b%e0%b8%a3%e0%b8%b0%e0%b8%a1%e0%b8%a7%e0%b8%a5%e0%b8%9e%e0%b8%a3%e0%b8%b0%e0%b8%98%e0%b8%a3%e0%b8%a3%e0%b8%a1%e0%b8%9a%e0%b8%b2%e0%b8%87%e0%b8%9a%e0%b8%97%e0%b8%82%e0%b8%ad%e0%b8%87%e0%b8%9e-2/`],
  bab: ['th/bab.html', `${SITE}%e0%b8%9b%e0%b8%a3%e0%b8%b0%e0%b8%a1%e0%b8%a7%e0%b8%a5%e0%b8%98%e0%b8%a3%e0%b8%a3%e0%b8%a1%e0%b8%99%e0%b8%b4%e0%b8%9e%e0%b8%99%e0%b8%98%e0%b9%8c%e0%b8%9a%e0%b8%b2%e0%b8%87%e0%b8%9a%e0%b8%97%e0%b8%82/`],
  abdulBaha: ['th/abdul-baha.html', `${SITE}%e0%b8%9b%e0%b8%a3%e0%b8%b0%e0%b8%a1%e0%b8%a7%e0%b8%a5%e0%b8%9e%e0%b8%a3%e0%b8%b0%e0%b8%98%e0%b8%a3%e0%b8%a3%e0%b8%a1%e0%b8%9a%e0%b8%b2%e0%b8%87%e0%b8%9a%e0%b8%97%e0%b8%82%e0%b8%ad%e0%b8%87%e0%b8%9e/`],
  prayers: ['th/prayers-collection.html', `${SITE}%e0%b8%9a%e0%b8%97%e0%b8%ad%e0%b8%98%e0%b8%b4%e0%b8%a9%e0%b8%90%e0%b8%b2%e0%b8%99-%e0%b8%ab%e0%b8%99%e0%b9%89%e0%b8%b2%e0%b8%9b%e0%b8%81%e0%b8%aa%e0%b8%b5%e0%b8%99%e0%b9%89%e0%b8%b3%e0%b8%95%e0%b8%b2/`],
};
const NOTICE = '© Copyright 2025 - Spiritual Assembly of the Baha’is of Thailand';
const PUBLISHER = 'ธรรมสภาบาไฮแห่งประเทศไทย';

export const language = {
  code: 'th',
  name: 'ไทย',
  dir: 'ltr',
  credit: 'bot-athitthan',
  credits: {
    'phra-wachana-ren-lap': { name: 'พระวจนะเร้นลับของพระบาฮาอุลลาห์', publisher: PUBLISHER, url: PAGES.hiddenWords[1], label: 'bahai.or.th', notice: NOTICE },
    'pramuan-bahaullah': { name: 'ประมวลพระธรรมบางบทของพระบาฮาอุลลาห์', publisher: PUBLISHER, url: PAGES.compilation[1], label: 'bahai.or.th', notice: NOTICE },
    'pramuan-abdul-baha': { name: 'ประมวลพระธรรมบางบทของพระอับดุลบาฮา', publisher: PUBLISHER, url: PAGES.abdulBaha[1], label: 'bahai.or.th', notice: NOTICE },
    'pramuan-bab': { name: 'ประมวลธรรมนิพนธ์บางบทของพระบ๊อบ', publisher: PUBLISHER, url: PAGES.bab[1], label: 'bahai.or.th', notice: NOTICE },
    'bot-athitthan': { name: 'บทอธิษฐานของศาสนาบาไฮ', publisher: PUBLISHER, url: PAGES.prayers[1], label: 'bahai.or.th', notice: `${NOTICE} · จัดพิมพ์โดย ธรรมสภาบาไฮแห่งประเทศไทย 1993` },
  },
};

const AUTHORS = { bahaullah: 'พระบาฮาอุลลาห์', bab: 'พระบ๊อบ', abdulBaha: 'พระอับดุลบาฮา' };
const authorOf = (t) => Object.values(AUTHORS).find((a) => a === t);

/* ---------------------------------------------------------------- HTML */

/**
 * The <p> elements of a page: their text (a line break reads as a space,
 * footnote marks and links are dropped, white space collapsed), and
 * whether they are set in bold or italics.
 */
function pars(html) {
  return [...html.matchAll(/<p([^>]*)>([\s\S]*?)<\/p>/g)].map((m) => ({
    t: htmlText(m[2].replace(/<br\s*\/?>/gi, ' ')),
    bold: /<(b|strong)>/.test(m[2]),
    italic: /<(i|em)>/.test(m[2]),
  }));
}
/** A character the source lost: it shows "?" (Thai itself has no use for one). */
const damaged = (paras) => paras.some((p) => p.includes('?'));
/** A footnote asterisk after a word. */
const noAsterisk = (p) => p.replace(/(?<=\p{L})\*+/gu, '').replace(/\s+/g, ' ').trim();
/** Thai letters: how long a text runs. */
const letters = (s) => (s.match(/\p{L}/gu) ?? []).length;

/* ------------------------------------------------------- Hidden Words */

/**
 * พระวจนะเร้นลับ: "ภาคที่ 1 ภาษาอาหรับ" (71) and "ภาคที่ 2 ภาษาเปอร์เซีย"
 * (82). Each is an invocation ("ดูกร บุตรแห่งธรรม") and its text, then its
 * number in brackets — a paragraph of its own, or the end of the text. The
 * part's opening words, the headings, the lines between some of them
 * ("ในบรรทัดแรก…"), a footnote ("* คือ…") and the closing words
 * are left out.
 */
function hiddenWords(html) {
  const out = [];
  const odd = [];
  let part = null;
  let expect = 0;
  let cur = null;
  for (const { t } of pars(html)) {
    if (/^ภาคที่ 1\b/.test(t)) [part, expect, cur] = ['ar', 1, null];
    else if (/^ภาคที่ 2\b/.test(t)) [part, expect, cur] = ['fa', 1, null];
    if (!part || /^ภาคที่ \d/.test(t) || /^พระวจนะเร้นลับ$/.test(t)) continue;
    if (part === 'fa' && expect === 83) break; // the closing words
    // before an item's invocation: the part's opening words
    if (cur === null && !/^(ดูกร|อนิจจา)/.test(t)) continue;
    cur ??= [];
    const only = t.match(/^\((\d+)\)$/);
    const tail = !only && t.match(/\s*\((\d+)\)$/);
    const n = only ? Number(only[1]) : tail ? Number(tail[1]) : null;
    const body = tail ? t.slice(0, tail.index) : null;
    if (n === null) {
      if (/^\*\s*คือ/.test(t) || /^ในบรรทัด/.test(t)) continue;
      cur.push(noAsterisk(t));
      continue;
    }
    if (body) cur.push(noAsterisk(body));
    if (n !== expect) throw new Error(`พระวจนะเร้นลับ: ${part}-${n} after ${expect - 1}`);
    if (cur.length !== 2) odd.push(`${part}-${n} (${cur.length} paragraphs)`);
    out.push({ part, n, paras: cur });
    expect++;
    cur = null;
  }
  const count = (p) => out.filter((h) => h.part === p).length;
  if (count('ar') !== 71 || count('fa') !== 82) throw new Error(`พระวจนะเร้นลับ: ${count('ar')} + ${count('fa')} Hidden Words`);
  return {
    texts: out.map((h) => ({
      paras: h.paras,
      author: AUTHORS.bahaullah,
      source: `พระวจนะเร้นลับ ${h.part === 'ar' ? 'ภาษาอาหรับ' : 'ภาษาเปอร์เซีย'} ${h.n}`,
      ref: { w: 'hidden-words', s: `${h.part}-${h.n}` },
      kind: 'quote',
      credit: 'phra-wachana-ren-lap',
    })),
    odd,
  };
}

/* -------------------------------------------- the compilations (Word) */

/** A passage's number in brackets opens its first paragraph: "(12) ดูกร…". */
const OPEN = /^\((\d+)\)\s*\??\s*(.*)$/;
/** An editorial heading: "ข้อความที่ตัดตอนมาจาก…" (an excerpt from …), "บทความที่คัดเลือกมาจาก…". */
const HEADING = /^(ข้อความที่ตัดตอนมาจาก|บทความที่คัดเลือกมาจาก|พระธรรมบทที่ ?คัดเลือกตัดตอนมาจาก|บทอธิษฐานและการเจริญภาวนา$)/;

/** The numbered passages of a page after `from` (a paragraph's text), up to `to`: [{ n, paras }]. */
function numbered(html, from, to) {
  const ps = pars(html);
  const start = ps.findIndex((p) => p.t.startsWith(from));
  const end = ps.findIndex((p, i) => i > start && p.t.startsWith(to));
  if (start < 0 || end < 0) throw new Error(`th: "${from}" … "${to}" not found`);
  const items = [];
  let cur = null;
  for (const { t } of ps.slice(start + 1, end)) {
    const m = t.match(OPEN);
    if (m) {
      cur = { n: Number(m[1]), paras: [] };
      items.push(cur);
      if (m[2] && !HEADING.test(m[2])) cur.paras.push(noAsterisk(m[2]));
    } else if (cur && t && !HEADING.test(t)) cur.paras.push(noAsterisk(t));
  }
  return items;
}

/**
 * Quotes from numbered passages: a passage with no lost character is one
 * text (the build takes its opening paragraph where it runs too long); the
 * paragraphs of a passage that is too long for a quote — and any
 * undamaged paragraph of a passage with a lost character in it — fill the
 * year, each as it stands in the book.
 */
function passages(items, { work, author, title, max }) {
  const out = [];
  const base = (it, s) => ({ author, source: `${title} ข้อ ${it.n}`, ref: { w: work, s }, kind: 'quote', credit: work });
  for (const it of items) {
    const bad = damaged(it.paras);
    if (!bad) out.push({ paras: it.paras, ...base(it, String(it.n)) });
    if (bad || letters(it.paras.join('')) > max) {
      it.paras.forEach((p, i) => {
        if ((i > 0 || bad) && !p.includes('?') && it.paras.length > 1) out.push({ paras: [p], ...base(it, `${it.n}.${i + 1}`), fill: true });
      });
    }
  }
  return out;
}

/**
 * ประมวลพระธรรมบางบทของพระอับดุลบาฮา: 38 numbered passages. The 30th
 * ends with the heading of what follows ("บทความที่คัดเลือกมาจากหนังสือชื่อ
 * คำเฉลยปัญหาบางข้อ": Some Answered Questions, then The Secret of Divine
 * Civilization and others): talks and books are not used, so the passages
 * 1–30 (letters and tablets) are.
 */
function abdulBaha(html, max) {
  const items = numbered(html, 'พระอับดุลบาฮา', '1415 ศรีวรา');
  if (items.length !== 38 || items.some((it, i) => it.n !== i + 1)) throw new Error(`‘Abdu’l-Bahá: ${items.length} passages`);
  const kept = items.slice(0, 30);
  return {
    texts: passages(kept, {
      work: 'pramuan-abdul-baha',
      author: AUTHORS.abdulBaha,
      title: 'ประมวลพระธรรมบางบทของพระอับดุลบาฮา',
      max,
    }),
    damaged: kept.filter((it) => damaged(it.paras)).map((it) => it.n),
  };
}

/**
 * ประมวลธรรมนิพนธ์บางบทของพระบ๊อบ: passages 2–75 (the first, a letter to
 * the first Letter of the Living, has no number of its own and is not
 * used): 2–42 are passages from the Writings, 43–75 prayers.
 */
function bab(html, max) {
  const items = numbered(html, 'นี่คือสาส์นจากตัวอักษร', '1415 ศรีวรา');
  if (items.length !== 74 || items.some((it, i) => it.n !== i + 2)) throw new Error(`Báb: ${items.length} passages`);
  const lost = items.filter((it) => damaged(it.paras)).map((it) => it.n);
  const texts = passages(items.filter((it) => it.n < 43), { work: 'pramuan-bab', author: AUTHORS.bab, title: 'ประมวลธรรมนิพนธ์บางบทของพระบ๊อบ', max });
  for (const it of items.filter((it) => it.n >= 43 && !damaged(it.paras))) {
    texts.push({
      paras: it.paras,
      author: AUTHORS.bab,
      source: `ประมวลธรรมนิพนธ์บางบทของพระบ๊อบ ข้อ ${it.n}`,
      ref: { w: 'pramuan-bab', s: String(it.n) },
      kind: 'prayer',
      credit: 'pramuan-bab',
    });
  }
  return { texts, lost };
}

/**
 * ประมวลพระธรรมบางบทของพระบาฮาอุลลาห์: passages from the Writings of
 * Bahá’u’lláh, each under its source in English ("GWB II, 5", "TB 16-17")
 * — set apart from the text by the layout, not in a way that says which
 * source goes with which paragraph. The sources, the headings
 * ("ข่าวดีข้อแรก") and "* * *" are left out; each paragraph of 80 letters
 * or more is a text of its own, used only to fill the year.
 */
function compilation(html) {
  const ps = pars(html).map((p) => p.t);
  const start = ps.findIndex((t) => /^Gleanings from the Writings/.test(t));
  const end = ps.findIndex((t, i) => i > start && t.startsWith('1415 ศรีวรา'));
  if (start < 0 || end < 0) throw new Error('ประมวลพระธรรมบางบทของพระบาฮาอุลลาห์: its text was not found');
  const out = [];
  const lost = [];
  let n = 0;
  for (const t of ps.slice(start + 1, end)) {
    if (/^(GWB|TB|[IVXLC]+\.?,? ?\d)/.test(t) || /^[*\s]+$/.test(t) || letters(t) < 80) continue;
    n++;
    if (damaged([t])) {
      lost.push(n);
      continue;
    }
    out.push({
      paras: [noAsterisk(t)],
      author: AUTHORS.bahaullah,
      source: 'ประมวลพระธรรมบางบทของพระบาฮาอุลลาห์',
      ref: { w: 'pramuan-bahaullah', s: String(n) },
      kind: 'quote',
      fill: true,
      credit: 'pramuan-bahaullah',
    });
  }
  return { texts: out, lost, total: n };
}

/* ---------------------------------------------------------- prayer book */

/**
 * Topics not used (as English leaves them out): the obligatory prayers,
 * the prayers for the departed, for marriage, the special tablets
 * (Aḥmad, Fire), the prayers at the shrines (the visitation tablets), the
 * Riḍván prayers, and the five steps for solving a problem (not a prayer).
 */
const SKIP_TOPIC = /^บทอธิษฐานบังคับ|ถึงแก่กรรม|สำหรับคู่สมรส|ธรรมจารึกถึงอาหมัด|ธรรมจารึกอัคคี|สถูป|ริสวัน|ขั้นตอนอธิษฐาน/;
const OCCASIONS = [
  [/อัยยัมมีฮา/, 'intercalary'],
  [/ถือศีลอด/, 'fast'],
  [/นอร์รูซ/, 'naw-ruz'],
];

/**
 * บทอธิษฐานของศาสนาบาไฮ (the prayer book, 1993): topics in bold, then
 * each prayer in one or more paragraphs and the author's name on a line of
 * its own ("พระบาฮาอุลลาห์", "พระบ๊อบ", "พระอับดุลบาฮา"). A line in brackets
 * ("(ออกจากบ้าน)": for leaving home) names the occasion and is left out;
 * so are the passages in italics above a topic. A prayer printed with
 * directions in italics (the obligatory prayers) is not used. Every signed
 * prayer is counted, so `<n>` names the book's n-th.
 */
function prayerBook(html) {
  const ps = pars(html);
  const from = ps.findIndex((p) => p.bold && p.t === 'บทอธิษฐานบังคับประจำวัน');
  const to = ps.findIndex((p, i) => i > from && p.bold && /^คำอธิบายศัพท์/.test(p.t));
  if (from < 0 || to < 0) throw new Error('บทอธิษฐาน: its text was not found');
  const out = [];
  const left = { topic: 0, damaged: [], other: [], direction: [] };
  let topic = '';
  let pending = [];
  let direction = false;
  let afterHeading = false;
  let n = 0;
  for (const p of ps.slice(from, to)) {
    const t = p.t.replace(/^[\s?]+$/, '');
    if (!t) continue;
    if (p.bold) {
      topic = afterHeading ? `${topic} ${t}` : t;
      afterHeading = true;
      pending = [];
      direction = false;
      continue;
    }
    afterHeading = false;
    const signed = t.replace(/[?\s]+$/, '');
    if (authorOf(signed) || /^ท่านโชกิ/.test(signed)) {
      const paras = pending;
      const hadDirection = direction;
      pending = [];
      direction = false;
      if (!paras.length) continue;
      n++;
      const author = authorOf(signed);
      if (SKIP_TOPIC.test(topic)) left.topic++;
      else if (!author) left.other.push(n);
      else if (hadDirection) left.direction.push(n);
      else if (damaged(paras) || signed !== t.trim()) left.damaged.push(n);
      else {
        const occasion = OCCASIONS.find(([re]) => re.test(topic))?.[1];
        out.push({
          paras,
          author,
          source: 'บทอธิษฐานของศาสนาบาไฮ',
          ref: { w: 'bot-athitthan', s: String(n) },
          kind: 'prayer',
          ...(occasion ? { occasion } : {}),
          credit: 'bot-athitthan',
        });
      }
      continue;
    }
    if (/^\(.*\)$/.test(t)) continue; // "(ออกจากบ้าน)": the occasion of the prayer below
    if (p.italic) {
      direction = true; // directions for the prayer below, or a saying above the topic
      continue;
    }
    pending.push(noAsterisk(t));
  }
  return { prayers: out, left, numbered: n };
}

/**
 * How many Thai letters run to an English word, as the build measures
 * it: the median over the Hidden Words (the same passages in both).
 */
function scaleOf(english, texts) {
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const ratios = texts
    .filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && !damaged(t.paras))
    .map((t) => letters(t.paras.join('')) / en.get(`${t.ref.w}/${t.ref.s}`).paras.join(' ').split(' ').length)
    .sort((a, b) => a - b);
  return ratios[Math.floor(ratios.length / 2)];
}

/* ---------------------------------------------------------------- load */

/** A prayer word for word like an earlier one (the Báb's prayers are also in the prayer book) is kept once. */
const key = (t) => t.paras.join('').replace(/\s+/g, '');

export async function load({ english }) {
  const get = async ([file, url]) => cachedText(file, url);
  const hw = hiddenWords(await get(PAGES.hiddenWords));
  const max = MAX_QUOTE_WORDS * scaleOf(english, hw.texts);
  const ab = abdulBaha(await get(PAGES.abdulBaha), max);
  const bb = bab(await get(PAGES.bab), max);
  const cp = compilation(await get(PAGES.compilation));
  const pb = prayerBook(await get(PAGES.prayers));
  const texts = [...hw.texts.filter((t) => !damaged(t.paras)), ...ab.texts, ...bb.texts, ...cp.texts, ...pb.prayers];
  const seen = new Set();
  const twice = [];
  for (const t of texts.filter((t) => t.kind === 'prayer').sort((a, b) => (a.ref.w === 'bot-athitthan' ? 0 : 1) - (b.ref.w === 'bot-athitthan' ? 0 : 1))) {
    if (seen.has(key(t))) twice.push(`${t.ref.w}/${t.ref.s}`);
    seen.add(key(t));
  }
  const kept = texts.filter((t) => !twice.includes(`${t.ref.w}/${t.ref.s}`));
  const twins = sameAsNumbered(kept, (t) => t.ref.w === 'bot-athitthan');
  const notes = [];
  const lostHw = hw.texts.filter((t) => damaged(t.paras)).map((t) => t.ref.s);
  notes.push(`Hidden Words: ${hw.texts.length - lostHw.length} of ${hw.texts.length} kept; left out for a lost character ("?"): ${lostHw.join(', ') || 'none'}; not two paragraphs: ${hw.odd.join(', ') || 'none'}`);
  notes.push(`‘Abdu’l-Bahá: passages 1–30 (31–38 are talks and books), ${ab.texts.filter((t) => !t.fill).length} kept whole, ${ab.texts.filter((t) => t.fill).length} paragraphs as fill; passages with a lost character (only their undamaged paragraphs fill): ${ab.damaged.join(', ') || 'none'}`);
  notes.push(`Báb: ${bb.texts.filter((t) => t.kind === 'quote' && !t.fill).length} passages whole, ${bb.texts.filter((t) => t.fill).length} paragraphs as fill and ${bb.texts.filter((t) => t.kind === 'prayer').length} prayers kept; passages with a lost character: ${bb.lost.join(', ') || 'none'}`);
  notes.push(`compilation of Bahá’u’lláh: ${cp.texts.length} of ${cp.total} paragraphs kept (fill); ${cp.lost.length} left out for a lost character`);
  notes.push(
    `prayer book: ${pb.numbered} signed prayers, ${pb.prayers.length} kept, ${twins} printed word for word in a numbered work; left out: ${pb.left.topic} in topics English leaves out, ${pb.left.damaged.length} with a lost character or mark after the name (${pb.left.damaged.join(', ')}), ${pb.left.direction.length} with directions in italics (${pb.left.direction.join(', ')}), ${pb.left.other.length} signed by another (${pb.left.other.join(', ')}); prayers of the Báb's book already in the prayer book, left out of it: ${twice.join(', ') || 'none'}`,
  );
  const by = kept.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  const FILE = { 'hidden-words': PAGES.hiddenWords, 'pramuan-bahaullah': PAGES.compilation, 'pramuan-bab': PAGES.bab, 'pramuan-abdul-baha': PAGES.abdulBaha, 'bot-athitthan': PAGES.prayers };
  sourced(kept, (t) => FILE[t.ref.w][0]);
  return { texts: kept, notes };
}
