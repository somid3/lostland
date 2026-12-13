/**
 * Chinese (Simplified) — 巴哈伊经典检索 (Bahá'í Literature Search,
 * yiwen.mybahaibook.org), the Chinese–English database of the writings
 * of the Bahá'í Publishing Trust Malaysia (马来西亚巴哈伊出版社, as its
 * site mybahaibook.com names itself). The search page is a JavaScript
 * application; it loads a work a chapter at a time as JSON
 * (getWord.php?c=<chapter>&json=yes: each paragraph's number, English
 * and Chinese) and shows a whole work in Chinese on one page
 * (showBook.php?book=<work>). Read from it:
 *  - 隐言经 (The Hidden Words), its two parts as JSON (numbered);
 *  - 巴哈欧拉圣作选粹 (Gleanings), 阿博都-巴哈文选 (Selections from the
 *    Writings of ‘Abdu’l‑Bahá): numbered sections, whole works;
 *  - 巴哈伊祷文 (the prayer book), 阿博都-巴哈祷文 (Prayers of
 *    ‘Abdu’l‑Bahá).
 * The site says "Copyright © 2026 马来西亚巴哈伊出版社 All Rights
 * Reserved." and gives no terms of use.
 */
import { cachedText, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'zh-Hans',
  name: '简体中文',
  dir: 'ltr',
  credit: 'mybahaibook',
  credits: {
    // as the site names itself (page title) and its publisher (footer)
    mybahaibook: { name: '巴哈伊经典检索', publisher: '马来西亚巴哈伊出版社', url: 'https://yiwen.mybahaibook.org/', label: 'yiwen.mybahaibook.org', notice: 'Copyright © 2026 马来西亚巴哈伊出版社 All Rights Reserved.' },
  },
};

const SITE = 'https://yiwen.mybahaibook.org';
/** The site's robots.txt asks for 20 seconds between requests: cached() keeps it. */
const get = cachedText;
/** A work on one page, in Chinese: its chapter headings and paragraphs. */
async function book(id) {
  const html = await get(`zh-Hans/yiwen/showBook-${id}.html`, `${SITE}/showBook.php?book=${id}`);
  return [...html.matchAll(/<p class="(title|chapter|words)">([\s\S]*?)<\/p>/g)].map((m) => ({ cls: m[1], raw: m[2] }));
}
/** A chapter's paragraphs as JSON: number, type (0 = the text), Chinese, English. */
async function chapter(id) {
  const json = JSON.parse(await get(`zh-Hans/yiwen/word-${id}.json`, `${SITE}/getWord.php?c=${id}&json=yes`));
  return Object.entries(json).filter(([k]) => /^\d+$/.test(k)).map(([, v]) => v);
}

export const AUTHORS = { bahaullah: '巴哈欧拉', bab: '巴布', abdulBaha: '阿博都-巴哈' };
/** The prayer book signs each prayer "——巴哈欧拉", "——巴布", "——阿博都—巴哈". */
const SIGNED = { 巴哈欧拉: AUTHORS.bahaullah, 巴布: AUTHORS.bab, '阿博都—巴哈': AUTHORS.abdulBaha, '阿博都-巴哈': AUTHORS.abdulBaha };

/* ---------------------------------------------------------------- text */

const WIDE = /[\p{Script=Han}\u3000-\u303f\uff00-\uffef\u2010-\u206f]/u;
/**
 * A paragraph as the page sets it: the translators' notes (after a line
 * break, numbered ①, ②… or 1., 2.…) and the note marks in the text are left out; a
 * line break inside a paragraph (lines of verse, set apart by the page)
 * joins two lines — with no space between Chinese characters.
 */
function clean(raw) {
  const [text, ...notes] = raw.split(/<br\s*\/?>/);
  if (notes.length && !/^\s*([\u2460-\u2473]|\d+\.)/.test(notes[0])) throw new Error(`a line break before something that is not a note: ${notes[0].slice(0, 40)}`);
  if (/<\/?[a-z][^>]*>/i.test(text)) throw new Error(`markup in a paragraph: ${text.slice(0, 60)}`);
  // a note numbered "1." is marked "[1]" in the text
  const numbered = new Set(notes.map((n) => n.match(/^\s*(\d+)\./)?.[1]).filter(Boolean));
  return text
    .replace(/\[(\d+)\]/g, (m, n) => (numbered.has(n) ? '' : m))
    .replace(/[\u2460-\u2473]/g, '')
    .replace(/[ \t]*[\n\u2028\u2029][ \t]*/g, (m, at, s) => (WIDE.test(s[at - 1] ?? '') && WIDE.test(s[at + m.length] ?? '') ? '' : ' '))
    .replace(/\s+/g, ' ')
    .trim();
}

/**
 * A paragraph added to a text — unless the page prints the same paragraph
 * again right after it (Gleanings XXXVIII on the site): it is given once.
 */
const twice = [];
function add(text, t) {
  if (text.paras.at(-1) === t) twice.push(text.source ?? `巴哈伊祷文，${text.no}`);
  else text.paras.push(t);
}

/* ------------------------------------------------------- Hidden Words */

/**
 * 隐言经: 上卷 (from the Arabic, 1–71) and 下卷 (from the Persian, 1–82),
 * each Hidden Word numbered in the JSON; its call ("灵之子啊！") is a
 * line of its own, kept as [invocation, text] like the other editions —
 * but in Arabic nos. 39 and 48, which the source sets as one paragraph.
 * The parts' opening words, the lines between some Hidden Words and the
 * closing words are not numbered (type ≠ 0) and are left out.
 */
async function hiddenWords() {
  const out = [];
  for (const [id, part, name] of [[54, 'ar', '上卷'], [55, 'fa', '下卷']]) {
    const words = (await chapter(id)).filter((w) => w.type === '0');
    words.forEach((w, i) => {
      if (Number(w.word_code) !== i + 1) throw new Error(`隐言经 ${name}: no. ${w.word_code} where ${i + 1} was expected`);
      const [invocation, ...body] = w.word_cn.split('\n');
      out.push({
        paras: body.length ? [clean(invocation), clean(body.join('\n'))] : [clean(invocation)],
        author: AUTHORS.bahaullah,
        source: `隐言经，${name}，${w.word_code}`,
        ref: { w: 'hidden-words', s: `${part}-${w.word_code}` },
        kind: 'quote',
        en: w.word_en,
      });
    });
    if (words.length !== (part === 'ar' ? 71 : 82)) throw new Error(`隐言经 ${name}: ${words.length} Hidden Words`);
  }
  return out;
}

/* ------------------------------------------------- numbered sections */

/**
 * A work of numbered sections: each under a chapter heading ("12 …",
 * its opening words) and a paragraph holding its number alone (a note
 * mark may follow it).
 */
async function sections(id, title, work, author, count) {
  const out = [];
  let cur = null;
  for (const p of await book(id)) {
    if (p.cls !== 'words') {
      cur = null;
      continue;
    }
    const t = clean(p.raw);
    const no = t.match(/^\d+$/)?.[0];
    if (no) {
      if (Number(no) !== out.length + 1) throw new Error(`${title}: section ${no} after ${out.length}`);
      out.push((cur = { paras: [], author, source: `${title}，${no}`, ref: { w: work, s: no } }));
    } else if (cur && t) add(cur, t);
  }
  if (out.length !== count || out.some((s) => !s.paras.length)) throw new Error(`${title}: ${out.length} sections`);
  return out;
}

/* -------------------------------------------------------- prayer books */

/** Topics left out, as in English: the Hands of the Cause (a salutation English's year does not have), the obligatory prayers, the departed, marriage, the Long Healing Prayer, the special tablets (Aḥmad, Fire, Holy Mariner, Visitation); also the Tablets of Carmel and of Riḍván and the words on China, which are not prayers. */
const SKIP = new Set(['圣辅祷文', '短篇必诵祷文', '中篇必诵祷文', '长篇必诵祷文', '为逝者祈祷', '婚姻祷文', '长篇医治祷文', '艾哈迈德书简', '圣火书简', '卡尔迈勒书简', '里兹万书简', '圣航者书简', '朝圣书简', '中国']);
const OCCASIONS = { 闰日祷文: 'intercalary', 斋戒祷文: 'fast', 诺鲁孜颂: 'naw-ruz' };
/** A note on the day, set above its prayer: not part of it. */
const DATE_NOTE = /^(闰日，从二月二十六日至三月一日|诺鲁孜——公历三月二十一日)/;
/**
 * Directions for reciting a prayer, set above it: a line wholly in
 * brackets, or a line telling when or how to recite it ("…应每日诵读此祷文。",
 * "在聚会开始时吟诵此祷文：", "你可以如是说："). English leaves such prayers out.
 */
const DIRECTIONS = /^（.*）$|(诵|读)(此|以下|这一|这篇|此篇)?之?祷文|如是说：$/;
/**
 * Prayers the book prints under other words set above them, which English
 * leaves out the same way: no. 73 (the Fund) opens with an exhortation to
 * give ("所有上帝之友……都应尽力捐献"); its prayer is Selections 235.
 */
const INTRODUCED = new Set(['73']);
/** Verse: lines that mostly end without a sentence stop. English leaves verse out. */
const isVerse = (paras) => paras.length > 3 && paras.filter((p) => !/[。！？」』）]$/.test(p)).length >= paras.length / 2;

/**
 * 巴哈伊祷文: topics as chapters; each prayer under its number and above
 * its author's name ("——巴哈欧拉"). A topic's heading is repeated as its
 * first paragraph, and some topics open with an introduction, which are
 * not prayers; the appendix closes the book. As in English, the topics
 * in SKIP are left out, and so is a prayer set with directions; so is
 * one the book prints with no author's name (188, for the Fast). `<n>` is
 * the book's own number.
 */
async function prayerBook() {
  const items = [];
  let topic = '';
  let cur = null;
  for (const p of await book(900)) {
    if (p.cls === 'chapter') {
      topic = clean(p.raw);
      cur = null;
      if (/^附录/.test(topic)) break; // the appendix
      continue;
    }
    if (p.cls !== 'words') continue;
    const t = clean(p.raw);
    const no = t.match(/^\d+$/)?.[0];
    if (no) {
      if (Number(no) !== items.length + 1) throw new Error(`巴哈伊祷文: prayer ${no} after ${items.length}`);
      items.push((cur = { no, topic, paras: [], by: null, notes: 0 }));
    } else if (cur && !cur.by) {
      const by = t.match(/^——(.+)$/)?.[1];
      if (by) cur.by = by;
      else if (!cur.paras.length && DATE_NOTE.test(t)) cur.notes++;
      else add(cur, t);
    }
  }
  const out = [];
  const left = { topics: 0, directions: [], noAuthor: [], verse: [] };
  for (const it of items) {
    if (SKIP.has(it.topic)) {
      left.topics++;
      continue;
    }
    if (isVerse(it.paras)) {
      left.verse.push(it.no);
      continue;
    }
    if (it.paras.some((x) => DIRECTIONS.test(x)) || INTRODUCED.has(it.no)) {
      left.directions.push(it.no);
      continue;
    }
    if (!it.by) {
      left.noAuthor.push(it.no); // the book names no author
      continue;
    }
    const author = SIGNED[it.by];
    if (!author) throw new Error(`巴哈伊祷文: prayer ${it.no} signed "${it.by}"`);
    out.push({
      paras: it.paras,
      author,
      source: '巴哈伊祷文',
      ref: { w: 'bahayi-daowen', s: it.no },
      kind: 'prayer',
      ...(OCCASIONS[it.topic] ? { occasion: OCCASIONS[it.topic] } : {}),
    });
  }
  const notes = items.reduce((n, it) => n + it.notes, 0);
  return { prayers: out, numbered: items.length, left, notes };
}

/** Chinese numerals as the book numbers its prayers (壹…贰拾陆). */
const NUMERAL = { 壹: 1, 贰: 2, 叁: 3, 肆: 4, 伍: 5, 陆: 6, 柒: 7, 捌: 8, 玖: 9 };
const numeral = (s) => {
  const [tens, ones] = s.includes('拾') ? s.split('拾') : ['', s];
  return (s.includes('拾') ? (NUMERAL[tens] ?? 1) * 10 : 0) + (NUMERAL[ones] ?? 0);
};

/**
 * 阿博都-巴哈祷文: 26 prayers, each under its number ("- 拾贰 -"); a line
 * above some ("祂乃上帝。") is its first paragraph, as in English. Left
 * out as English would: the prayers for the departed (11, 12) and the one
 * set as verse (26).
 */
const DEPARTED = new Set(['11', '12']);
async function abdulBahaPrayers() {
  const out = [];
  for (const p of await book(34)) {
    if (p.cls !== 'words') continue;
    const t = clean(p.raw);
    const no = t.match(/^-\s*([壹贰叁肆伍陆柒捌玖拾]+)\s*-$/)?.[1];
    if (no) {
      if (numeral(no) !== out.length + 1) throw new Error(`阿博都-巴哈祷文: prayer ${no} after ${out.length}`);
      out.push({ paras: [], author: AUTHORS.abdulBaha, source: '阿博都-巴哈祷文', ref: { w: 'abodu-baha-daowen', s: String(out.length + 1) }, kind: 'prayer' });
    } else if (out.length && t) add(out.at(-1), t);
  }
  if (out.length !== 26 || out.some((x) => !x.paras.length)) throw new Error(`阿博都-巴哈祷文: ${out.length} prayers`);
  const verse = out.filter((x) => isVerse(x.paras)).map((x) => x.ref.s);
  // as in English, prayers for the departed are left out: 11 and 12 (a soul, souls, risen to the Kingdom)
  return { prayers: out.filter((x) => !isVerse(x.paras) && !DEPARTED.has(x.ref.s)), verse };
}

/* ---------------------------------------------------------------- load */

/** Letters alone, to compare an English text the site gives with English's own. */
const enLetters = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z]+/g, '');
/**
 * Single-letter edits between `a` and the closest beginning of `b`, if at
 * most `max` (else Infinity): the site's English is an older printing
 * ("hath" / "has", "behoveth" / "behooveth"), a few letters apart.
 */
function editsWithin(a, b, max, { prefix = false } = {}) {
  if (!prefix && Math.abs(a.length - b.length) > max) return Infinity;
  if (prefix) b = b.slice(0, a.length + max);
  let prev = Array.from({ length: b.length + 1 }, (_, j) => j);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    if (Math.min(...cur) > max) return Infinity;
    prev = cur;
  }
  const d = prefix ? Math.min(...prev) : prev[b.length];
  return d <= max ? d : Infinity;
}

export async function load({ english }) {
  const hw = await hiddenWords();
  const gleanings = await sections(25, '巴哈欧拉圣作选粹', 'gleanings', AUTHORS.bahaullah, 166);
  const selections = await sections(9, '阿博都-巴哈文选', 'selections-abdul-baha', AUTHORS.abdulBaha, 237);
  const book = await prayerBook();
  const more = await abdulBahaPrayers();
  const notes = [];

  // the numbering is English's: each Hidden Word comes with the English
  // text it translates, which must be English's text of that Hidden Word
  // (the site's English is an older printing: "hath" / "has", "lieth" /
  // "lies"… — a few letters apart)
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const apart = hw.map((t) => {
    const [a, b] = [enLetters(t.en), enLetters(en.get(`hidden-words/${t.ref.s}`).paras.join(' '))];
    return editsWithin(a, b, Math.max(6, Math.round(b.length * 0.04)));
  });
  const off = hw.filter((t, i) => apart[i] === Infinity);
  if (off.length) throw new Error(`隐言经: the English given with ${off.map((t) => t.ref.s).join(', ')} is not English's`);
  notes.push(`隐言经: all ${hw.length} Hidden Words come with English's text of the same number (${apart.filter(Boolean).length} of them a few letters apart: an older printing)`);
  for (const t of hw) delete t.en;
  // and each section's heading gives its English opening words (where
  // English has the section: it leaves out those set with notes)
  const dropped = new Set(english.dropped ?? []);
  for (const [id, work] of [[25, 'gleanings'], [9, 'selections-abdul-baha']]) {
    const heads = JSON.parse(await get(`zh-Hans/yiwen/chapters-${id}.json`, `${SITE}/getChapter.php?c=${id}&json=yes`));
    let checked = 0;
    let near = 0;
    const absent = [];
    const wrong = heads.filter((h) => {
      const [, no, words] = h.en.match(/^(\d+)\s+(.*)$/) ?? [];
      const e = en.get(`${work}/${no}`);
      if (!e) {
        if (!dropped.has(`${work}/${no}`)) absent.push(no);
        return false;
      }
      checked++;
      const opening = enLetters(words.replace(/[.…]+\s*$/, ''));
      const d = editsWithin(opening, enLetters(e.paras.join(' ')), Math.max(3, Math.round(opening.length * 0.12)), { prefix: true });
      if (d) near++;
      return d === Infinity;
    });
    if (wrong.length || heads.length !== (work === 'gleanings' ? 166 : 237)) throw new Error(`${work}: English openings differ for ${wrong.map((h) => h.en.slice(0, 30)).join(' | ')}`);
    notes.push(
      `${work}: the ${checked} sections English has open as English's section of the same number (${near} a few letters apart: an older printing); ` +
        `${heads.length - checked - absent.length} English leaves out` + (absent.length ? `; not in English's corpus: ${absent.join(', ')}` : ''),
    );
  }

  const texts = [...hw, ...gleanings, ...selections, ...book.prayers, ...more.prayers];
  // each passage's source: the page or JSON it was read from
  const FILES = { gleanings: 'showBook-25.html', 'selections-abdul-baha': 'showBook-9.html', 'bahayi-daowen': 'showBook-900.html', 'abodu-baha-daowen': 'showBook-34.html' };
  sourced(texts, (t) => `zh-Hans/yiwen/${t.ref.w === 'hidden-words' ? `word-${t.ref.s.startsWith('ar-') ? 54 : 55}.json` : FILES[t.ref.w]}`);
  const inBook = (t) => t.ref.w === 'bahayi-daowen' || t.ref.w === 'abodu-baha-daowen';
  const twins = sameAsNumbered(texts, inBook);
  notes.push(
    `巴哈伊祷文: ${book.numbered} numbered prayers, ${book.prayers.length} kept; left out: ${book.left.topics} under topics English leaves out, ` +
      `${book.left.directions.length} set with directions or words set above them (${book.left.directions.join(', ')}), ${book.left.noAuthor.length} naming no author (${book.left.noAuthor.join(', ')}); ${book.notes} notes on the day left out; ` +
      `set as verse (${book.left.verse.join(', ') || 'none'}); 阿博都-巴哈祷文: ${more.prayers.length} kept, left out as verse: ${more.verse.join(', ')}, for the departed: ${[...DEPARTED].join(', ')}; ${twins} prayers printed word for word in a numbered work`,
  );
  if (twice.length) notes.push(`a paragraph the page prints twice in a row, given once: ${twice.join(', ')}`);
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const by = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(by)}`);
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  return { texts: texts.map((t) => ({ ...t, credit: 'mybahaibook' })), notes };
}
