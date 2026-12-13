/**
 * Japanese — the On-Line Bahá’í Library Japan (オンライン・バハイ図書館,
 * bahaijp.org/library.htm), the library of the National Spiritual
 * Assembly of the Bahá’ís of Japan: its pages say "日本バハイ全国精神行政会が
 * 掲載を許可しています" and it links to "日本バハイ正式サイト NSA-Japan Official
 * Website". The library marks unreviewed, provisional translations with
 * (＊) ("翻訳が未校閲の非正式な文献です"): none of them is used. The pages
 * are Web pages saved from Microsoft Word (Shift_JIS, a few UTF-8).
 * Read from it:
 *  - 隠されたる言葉 (The Hidden Words), numbered as in English;
 *  - 落穂集 (Gleanings), its 166 sections under their numbers;
 *  - 祈りの書 (the prayer book, 2015 edition of the US 2002 book) and
 *    アブドル・バハ 26の祈り (twenty-six prayers of ‘Abdu’l‑Bahá);
 *  - to fill the year: paragraphs of Bahá’u’lláh's Tablets revealed after
 *    the Kitáb‑i‑Aqdas (those the library does not mark as provisional).
 * The library has no Japanese Selections from the Writings of ‘Abdu’l‑Bahá,
 * and of the Báb's Selections only chapters 1–2 (which English does not
 * quote from). Its pages state no terms of use.
 */
import { cached, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'ja',
  name: '日本語',
  dir: 'ltr',
  credit: 'bahaijp',
  credits: {
    bahaijp: {
      name: 'オンライン・バハイ図書館',
      publisher: '日本バハイ全国精神行政会',
      url: 'https://www.bahaijp.org/library.htm',
      label: 'bahaijp.org/library',
      // the site's footer (bahaijp.org), as it gives it; the library's pages carry none
      notice: "© 2026 All Right Reserved | National Spiritual Assembly of the Bahái's of Japan",
    },
  },
};

const SITE = 'https://www.bahaijp.org/library/';

/* ------------------------------------------------------------ Word HTML */

const ENT = { nbsp: ' ', amp: '&', lt: '<', gt: '>', quot: '"', apos: '’' };
/** Japanese (and other wide) characters: a source line break between two is no space. */
const WIDE = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\u3000-\u303f\uff00-\uffef\u2010-\u206f]/u;

/**
 * The text of a fragment of Word HTML. Only markup is taken away: the
 * readings set above some kanji (furigana: <rt>, with the brackets <rp>
 * shown where ruby is not supported — a reading aid, not part of the
 * text), footnote references, Word's own tags. Spaces are collapsed; a
 * line break in the page's source between two Japanese characters is no
 * space (as a browser lays out Japanese). The ideographic spaces the page
 * sets are kept; a half-width space between two Japanese characters is
 * Word's spacing (a run of "&nbsp;" marked mso-spacerun, a lone space
 * between two runs: "降りかかって いる") and is collapsed away.
 */
let spaces = 0;
const JA = '[\\p{Script=Han}\\p{Script=Hiragana}\\p{Script=Katakana}\\u3000-\\u303f\\uff00-\\uffef]';
const LAYOUT_SPACE = new RegExp(`(?<=${JA}) (?=${JA})`, 'gu');
function wordText(html) {
  const s = html
    .replace(/<rt\b[\s\S]*?<\/rt>|<rp\b[\s\S]*?<\/rp>/gi, '')
    // a footnote reference: a link to the footnote, its number with it
    .replace(/<a\b[^>]*href=["']?#_?(ftn|edn|footnote)[^>]*>[\s\S]*?<\/a>/gi, '')
    .replace(/<!--[\s\S]*?-->|<!\[[^\]]*\]>/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/&(nbsp|amp|lt|gt|quot|apos);/g, (_, e) => ENT[e])
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)));
  return s
    .replace(/[ \t\r]*\n\s*/g, (m, at) => (WIDE.test(s[at - 1] ?? '') && WIDE.test(s[at + m.length] ?? '') ? '' : ' '))
    .replace(/[\s\u3000]+/g, (m) => (/\u3000/.test(m) ? m.replace(/[^\u3000]/g, '') : ' '))
    .replace(/^[\s\u3000]+|[\s\u3000]+$/g, '')
    .replace(LAYOUT_SPACE, () => (spaces++, ''));
}

/**
 * A page's paragraphs (<p> and headings), in order, up to its footnotes:
 * text, alignment, whether it is all bold, its left indent (pt), and its
 * tag ("h1"…).
 */
function wordParagraphs(buf) {
  const head = buf.subarray(0, 4000).toString('latin1');
  let html = new TextDecoder(/charset=["']?utf-8/i.test(head) ? 'utf-8' : 'shift_jis').decode(buf);
  html = html.slice(Math.max(0, html.search(/<body/i)));
  const notes = html.search(/<div[^>]*mso-element:\s*(footnote|endnote)-list/i);
  if (notes > 0) html = html.slice(0, notes);
  const out = [];
  for (const m of html.matchAll(/<(p|h[1-6])\b([^>]*)>([\s\S]*?)<\/\1>/gi)) {
    const attrs = m[2];
    const inner = m[3];
    const t = wordText(inner);
    if (!t) continue;
    const align = (attrs.match(/\balign=["']?(\w+)/i) || attrs.match(/text-align:\s*(\w+)/i) || [, 'left'])[1].toLowerCase();
    const plain = inner.replace(/<rt\b[\s\S]*?<\/rt>|<rp\b[\s\S]*?<\/rp>/gi, '');
    // bold when every piece of text sits inside <b>
    const unbold = plain.replace(/<b\b[^>]*>[\s\S]*?<\/b>/gi, '').replace(/<[^>]+>/g, '').replace(/&nbsp;|\s|\u3000/g, '');
    out.push({
      tag: m[1].toLowerCase(),
      align,
      bold: /<b\b/i.test(plain) && !unbold,
      indent: Number((attrs.match(/margin-left:\s*([\d.]+)pt/) || [, 0])[1]),
      t,
    });
  }
  return out;
}

const page = async (file) => wordParagraphs(await cached(`ja/library/${file}`, SITE + file));

/* ---------------------------------------------------------------- text */

/** A paragraph that ends a sentence (or a call, or a quotation), or an invocation ("偉大なる栄光の主の御名において"). */
const ENDS = /([。！？!?」』）)]|において)$/;
/**
 * Paragraphs as the source sets them, but a paragraph the page breaks
 * mid-sentence (a line end of the Word layout: "…握りしめ" / "ている僕であり")
 * joined to the next — with no space, as Japanese is written.
 */
let joins = 0;
function joinBroken(paras) {
  const out = [];
  for (const p of paras) {
    if (out.length && !ENDS.test(out.at(-1))) {
      out[out.length - 1] += p;
      joins++;
    } else out.push(p);
  }
  return out;
}

/** Kanji numerals as the Hidden Words number them (一…八十二); "＋" is the page's typo for 十 (Arabic 20). */
function kanjiNumber(s) {
  const d = { 一: 1, 二: 2, 三: 3, 四: 4, 五: 5, 六: 6, 七: 7, 八: 8, 九: 9 };
  const [tens, ones] = /[十＋]/.test(s) ? s.split(/[十＋]/) : ['', s];
  return (/[十＋]/.test(s) ? (d[tens] ?? 1) * 10 : 0) + (d[ones] ?? 0);
}
const fullWidth = (s) => s.replace(/[０-９]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0));

export const AUTHORS = { bahaullah: 'バハオラ', bab: 'バブ', abdulBaha: 'アブドル・バハ' };

/* ------------------------------------------------------- Hidden Words */

/**
 * 隠されたる言葉: アラビア編 (1–71), ペルシャ編 (1–82). Each Hidden Word is a
 * line with its number and call ("一　おお心霊の子よ！") and a paragraph of
 * text: [call, text], as in English. The parts' opening and closing words
 * and the lines set between some Hidden Words in the Persian part ("楽園の
 * 第五書簡の…") are not Hidden Words and are left out.
 */
async function hiddenWords() {
  const out = [];
  let part = 'ar';
  let await_ = null;
  for (const p of await page('baha/hw_j.htm')) {
    if (/^ペルシャ[編篇]$/.test(p.t)) part = 'fa';
    const m = p.t.match(/^([一二三四五六七八九十＋]+)[\s\u3000]+(.+)$/);
    if (m) {
      const no = kanjiNumber(m[1]);
      const seen = out.filter((h) => h.part === part).length;
      if (no !== seen + 1) throw new Error(`隠されたる言葉 ${part}: no. ${no} after ${seen}`);
      out.push((await_ = { part, no, paras: [m[2]] }));
    } else if (await_) {
      await_.paras.push(p.t); // the text: one paragraph
      await_ = null;
    }
  }
  if (out.filter((h) => h.part === 'ar').length !== 71 || out.filter((h) => h.part === 'fa').length !== 82 || out.some((h) => h.paras.length !== 2)) {
    throw new Error(`隠されたる言葉: ${out.length} Hidden Words`);
  }
  return out.map((h) => ({
    paras: h.paras,
    author: AUTHORS.bahaullah,
    source: `隠されたる言葉、${h.part === 'ar' ? 'アラビア編' : 'ペルシャ編'}、${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
  }));
}

/* ----------------------------------------------------------- Gleanings */

/**
 * 落穂集: each section under its number ("<1>", "<３>"); the title lines
 * above and the translators' afterword (あとがき) below are left out.
 */
async function gleanings() {
  const out = [];
  let cur = null;
  for (const p of await page('baha/gl_j.htm')) {
    const no = fullWidth(p.t).match(/^[<＜]\s*(\d+)\s*[>＞]$/)?.[1];
    if (no) {
      if (Number(no) !== out.length + 1) throw new Error(`落穂集: section ${no} after ${out.length}`);
      out.push((cur = { paras: [], author: AUTHORS.bahaullah, source: `落穂集、${no}`, ref: { w: 'gleanings', s: no } }));
    } else if (p.align === 'center' && p.bold) cur = null; // the title, the afterword
    else if (cur) cur.paras.push(p.t);
  }
  if (out.length !== 166 || out.some((s) => !s.paras.length)) throw new Error(`落穂集: ${out.length} sections`);
  for (const s of out) s.paras = joinBroken(s.paras);
  return out;
}

/* ---------------------------------------------------------- the prayers */

const SIGNED = /^(.*?[。！？」』）)])?[\s\u3000]*(バハオラ|アブドル・バハ|バブ)$/;
/** Topics left out, as in English: the introduction, the obligatory prayers, the long healing prayer, marriage, the departed, the Hands of the Cause (a salutation English's year does not have), the special tablets (Aḥmad, Visitation, Fire, Holy Mariner). */
const SKIP = /^(祈りの心得|大業の翼成者|日々の必須の祈り|短い日々の必須の祈り|中位の長さの日々の必須の祈り|長い日々の必須の祈り|長い治癒の祈り|結婚|故人のための|女性のための故人の祈り|アーマドへの書簡|参堂の書|火の書簡|聖なる水夫の書簡)/;
const OCCASIONS = { 閏日の祈り: 'intercalary', 断食の祈り: 'fast', 'ノー・ルーズの祈り': 'naw-ruz' };
/** A line wholly in brackets is a note, not the prayer: left out (as English leaves out such lines). */
const BRACKETED = /^[（(][\s\S]*[）)]$/;
/** Notes the book sets above the prayers of an occasion (on the calendar, the Fast). */
const NOTE = /^(バ\s?ハ\s?イ\s?の\s?暦|「アグダスの書」には次のように記されています)/;
/**
 * Directions for reciting a prayer ("…この祈りを毎朝唱えよ。", "会議室に入る時は
 * 常に、…この祈りを唱えよ。", "次のように嘆願せよ。"): English leaves such prayers out.
 */
const DIRECTIONS = /(唱えよ|熟読せよ|嘆願せよ)。?[）)]?$|この祈りを[^。]*(唱えよ|熟読せよ)/;
/**
 * Prayers under other words set with them, which English leaves out the
 * same way: 202 (the Feast: how to enter the gathering, "…自分の心に話しかけ
 * なさい"), 205 (under the heading "精神行政会の閉会時に唱える祈り", a direction
 * for reciting it), 206 (the Fund: an exhortation to give, "神の友らはみな…
 * 献金すべきである").
 */
const NOT_PRAYERS = new Set([202, 205, 206]);
/**
 * 祈りの書: topics as headings (<h1> or a bold line); each prayer closes
 * with its author's name, on a line of its own or after its last
 * sentence. As in English, the topics in SKIP are left out, and so is a
 * prayer set with directions; so is one the book prints with no author's
 * name. `<n>` counts the book's prayers in order, the ones left out too.
 */
async function prayerBook() {
  const items = [];
  let topic = '';
  let cur = [];
  let lost = 0;
  const left = { topics: 0, directions: [], noAuthor: [], notes: 0 };
  for (const p of await page('prayer/prayers_j.htm')) {
    if (p.tag === 'h1' || p.bold) {
      if (BRACKETED.test(p.t)) continue; // "(日に一度、昼に唱える)": a note under a heading
      if (cur.length) left.noAuthor.push(`${topic}: ${cur[0].slice(0, 12)}…`);
      cur = [];
      topic = p.t;
      continue;
    }
    if (BRACKETED.test(p.t) || NOTE.test(p.t)) {
      left.notes++;
      continue;
    }
    const signed = p.t.match(SIGNED);
    if (signed) {
      if (signed[1]) cur.push(signed[1].trim());
      items.push({ n: items.length + 1, topic, paras: joinBroken(cur), author: signed[2] });
      cur = [];
    } else cur.push(p.t);
  }
  if (cur.length) lost++;
  const out = [];
  for (const it of items) {
    if (SKIP.test(it.topic)) {
      left.topics++;
      continue;
    }
    if (it.paras.some((x) => DIRECTIONS.test(x)) || NOT_PRAYERS.has(it.n)) {
      left.directions.push(it.n);
      continue;
    }
    out.push({
      paras: it.paras,
      author: it.author,
      source: '祈りの書',
      ref: { w: 'inori-no-sho', s: String(it.n) },
      kind: 'prayer',
      ...(OCCASIONS[it.topic] ? { occasion: OCCASIONS[it.topic] } : {}),
    });
  }
  return { prayers: out, signed: items.length, left, lost };
}

/**
 * アブドル・バハ 26の祈り: each under its number ("（１２）"). The notes the
 * page sets below a prayer ("＊バハオラの廟") are left out, and as in
 * English so are the prayers for the departed (11, 12) and the one set in
 * lines of verse (26).
 */
const AB_LEFT = { 11: 'for the departed', 12: 'for the departed', 26: 'verse' };
async function abdulBahaPrayers() {
  const out = [];
  for (const p of await page('ab/ab26_j.htm')) {
    const no = fullWidth(p.t).match(/^（(\d+)）$/)?.[1];
    if (no) {
      if (Number(no) !== out.length + 1) throw new Error(`26の祈り: prayer ${no} after ${out.length}`);
      out.push({ paras: [], author: AUTHORS.abdulBaha, source: 'アブドル・バハ　26の祈り', ref: { w: 'abdul-baha-26-no-inori', s: no }, kind: 'prayer' });
    } else if (out.length && !/^＊/.test(p.t)) out.at(-1).paras.push(p.t);
  }
  if (out.length !== 26 || out.some((x) => !x.paras.length)) throw new Error(`26の祈り: ${out.length} prayers`);
  return out.filter((x) => !AB_LEFT[x.ref.s]).map((x) => ({ ...x, paras: joinBroken(x.paras) }));
}

/* ------------------------------------------------------------ the fill */

/**
 * The fill: paragraphs of works of Bahá’u’lláh the library gives as
 * approved translations — the Tablets revealed after the Kitáb‑i‑Aqdas
 * (each on its page; the provisional ones, marked (＊), are not read).
 * Each paragraph is a text of its own, cited to its tablet under the
 * library's name for it. Note marks ("[4]") are removed; the notes the
 * Tarazat page sets at its end, and the headings ("第一の吉報"), are not
 * text. (The library's Kitáb‑i‑Íqán is not used: its text carries
 * scanning errors — "ｏ" for "。", "II", "口葉" — and the translators'
 * references to the Qur'án in brackets.) A paragraph that gives a word's
 * reading in brackets ("遮（さえぎ）られず", "「僕」（しもべ）"), opens with a
 * heading the page ran into it ("第　五　の　葉「最高のペン」が…"), is
 * addressed to God ("あなた": a prayer, not a quote) or leads into what
 * follows ("…こう述べるべきである。") is passed over.
 */
const FILL = [
  ['baha/carmel_j.htm', 'ローへ・カルメル（カルメルの書簡）', 'tablet-carmel'],
  ['baha/holy_j.htm', 'ローヘ・アグダス（最も神聖なる書簡）', 'tablet-aqdas'],
  ['baha/glad_j.htm', 'ベシャラトの書簡（吉報）', 'bisharat'],
  ['baha/ornam_j.htm', 'タラザトの書簡（飾り）', 'tarazat'],
  ['baha/effulg_j.htm', 'タジャリヤトの書簡', 'tajalliyat'],
  ['baha/parad_j.htm', 'カラマテ・フェルドフィエ（楽園の言葉）', 'kalimat'],
  ['baha/world_j.htm', 'ローへ・ダンニャ（世界の書簡）', 'tablet-world'],
  ['baha/wisdom_j.htm', 'アシュレ・コレ・ヘール（知恵の言葉）', 'words-of-wisdom'],
];
const HEADING = /^第[\s　]*[一二三四五六七八九十]+[\s　]*の[\s　]*(葉|飾り|光輝|吉報)/;
async function fill() {
  const out = [];
  const passed = { reading: 0, heading: 0, prayer: 0, lead: 0 };
  for (const [file, title, w] of FILL) {
    const ps = await page(file);
    // body paragraphs: not headings, not centred, not the notes at the page's end
    const body = ps.filter((p) => !p.bold && p.tag === 'p' && p.align !== 'center' && !/^\[\d+\]/.test(p.t)).map((p) => p.t);
    joinBroken(body).forEach((t, i) => {
      if (HEADING.test(t)) return void passed.heading++;
      if (/[\p{Script=Han}」]（[\p{Script=Hiragana}ー]+）/u.test(t)) return void passed.reading++;
      // addressed to God ("あなた", as the translation calls Him): a prayer, not a quote
      if (/あなた/.test(t)) return void passed.prayer++;
      // words that lead into what follows ("…こう述べるべきである。")
      if (/(こう|次のように|次の通り)[^。！]*。$/.test(t)) return void passed.lead++;
      const text = t.replace(/\[\d+\]/g, '');
      out.push({ paras: [text], author: AUTHORS.bahaullah, source: title, ref: { w, s: String(i + 1) }, kind: 'quote', fill: true });
    });
  }
  return { texts: out, passed };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const notes = [];
  const hw = await hiddenWords();
  const gl = await gleanings();
  const book = await prayerBook();
  const ab26 = await abdulBahaPrayers();
  const extra = await fill();
  const texts = [...hw, ...gl, ...book.prayers, ...ab26, ...extra.texts];

  // each passage's source: the page it was read from
  const FILES = { 'hidden-words': 'baha/hw_j.htm', gleanings: 'baha/gl_j.htm', 'inori-no-sho': 'prayer/prayers_j.htm', 'abdul-baha-26-no-inori': 'ab/ab26_j.htm' };
  for (const [file, , w] of FILL) FILES[w] = file;
  sourced(texts, (t) => `ja/library/${FILES[t.ref.w]}`);
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'inori-no-sho' || t.ref.w === 'abdul-baha-26-no-inori');
  notes.push(
    `祈りの書: ${book.signed} signed prayers, ${book.prayers.length} kept; left out: ${book.left.topics} under topics English leaves out, ` +
      `${book.left.directions.length} set with directions or not prayers (${book.left.directions.join(', ')}), naming no author: ${book.left.noAuthor.join(' | ') || 'none'}; ` +
      `${book.left.notes} bracketed lines and notes left out; 26の祈り: ${ab26.length} kept (left out: ${Object.entries(AB_LEFT).map(([n, why]) => `${n} ${why}`).join(', ')}); ${twins} printed word for word in a numbered work`,
  );
  notes.push(`fill: ${extra.texts.length} paragraphs of the Tablets; passed over: ${extra.passed.reading} giving a reading in brackets, ${extra.passed.heading} opening with a heading, ${extra.passed.prayer} addressed to God, ${extra.passed.lead} leading into the next`);
  notes.push(`paragraphs joined where the page broke them mid-sentence: ${joins}; Word's half-width spaces between Japanese characters removed: ${spaces}`);

  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  notes.push(`paragraph counts that differ from English: ${differ.map((t) => `${t.ref.w}/${t.ref.s}`).join(', ') || 'none'}`);
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  return { texts, notes };
}
