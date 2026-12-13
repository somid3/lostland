/**
 * Bulgarian — the library of the Bahá’í community of Bulgaria, bahai.bg
 * ("Бахайска общност - България - Библиотека"; "© 2008-2026 Национален
 * духовен съвет на бахаите в България"), books as PDF:
 *  - Избрано от Писанията на Абдул Баха (© 1998 Национален духовен съвет
 *    на бахаите в България, издателство "Кармел"), 1–237: the quotes;
 *  - Послания на Бахаулла, разкрити след Кетаб-е-Акдас (© 1995), 17
 *    tablets, Кетаб-е-Икан (© 1995) and Кетаб-е-Акдас: paragraphs that
 *    stand alone fill the year;
 *  - Бахайски молитви (© 1996): the prayers.
 * The PDFs are set in old fonts without a map to letters; bg-pdf-lines.py
 * reads their windows-1251 codes back (see there).
 */
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { CACHE, ROOT, cached, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'bg',
  name: 'Български',
  dir: 'ltr',
  credit: 'bahai-bg',
  credits: {
    'bahai-bg': {
      name: 'Бахайска общност - България - Библиотека',
      publisher: 'Национален духовен съвет на бахаите в България',
      url: 'https://www.bahai.bg/library',
      label: 'bahai.bg',
      notice: '© 2008-2026 Национален духовен съвет на бахаите в България',
    },
  },
};

const BOOKS = 'http://www.bahai.bg/download/books/';
const PDFS = {
  abdulBaha: ['bg/abdul-baha.pdf', `${BOOKS}Selections%20from%20the%20Writings%20of%20Abdu'l-Baha.pdf`],
  tablets: ['bg/tablets.pdf', `${BOOKS}Tablets.pdf`],
  prayers: ['bg/prayers.pdf', `${BOOKS}Prayers.pdf`],
  iqan: ['bg/iqan.pdf', `${BOOKS}The%20Kitab-i-Iqan.pdf`],
  aqdas: ['bg/aqdas.pdf', `${BOOKS}Aqdas.pdf`],
};
const AUTHORS = { bahaullah: 'Бахаулла', bab: 'Баб', abdulBaha: 'Абдул Баха' };

/** A book's lines, read by bg-pdf-lines.py; cached beside the PDF. */
async function pages(key) {
  await cached(...PDFS[key]);
  const src = path.join(CACHE, PDFS[key][0]);
  const json = `${src}.bg-lines.json`;
  if (!fs.existsSync(json)) {
    const py = process.env.DAILY_PYTHON || path.join(ROOT, '.cache/venv/bin/python');
    execFileSync(py, ['-I', path.join(ROOT, 'scripts/daily/bg-pdf-lines.py'), src, json], { stdio: 'inherit' });
  }
  return JSON.parse(fs.readFileSync(json, 'utf8')).map((p) => ({ ...p, lines: rows(p.lines) }));
}

const fontOf = (l) => l.font.replace(/^[A-Z]+\+/, '');
const tidy = (s) => s.replace(/\s+/g, ' ').trim();

/** A page's lines, one per row: a line can come out in pieces ("106. " and the rest). */
function rows(lines) {
  const out = [];
  for (const l of [...lines].sort((a, b) => a.top - b.top || a.x0 - b.x0)) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && l.size === last.size && l.x0 > last.x0) {
      last.text = `${last.text}${l.x0 - last.x1 > 1 && !/\s$/.test(last.text) ? ' ' : ''}${l.text}`;
      last.x1 = l.x1;
    } else out.push({ ...l });
  }
  return out;
}

/**
 * Words broken at a line's end ("свеще-" / "ните") are joined; a hyphen
 * the word keeps ("най-" / "достойният") stays where the book prints the
 * word whole with it elsewhere, and not without it, and before a capital.
 */
function joiner(allPages) {
  const seen = new Set();
  for (const p of allPages) for (const l of p.lines) for (const w of tidy(l.text).split(' ').slice(0, -1)) seen.add(w.toLowerCase().replace(/^[^\p{L}]+|[^\p{L}-]+$/gu, ''));
  return (text, line) => {
    const a = text.match(/(\p{L}+)-$/u);
    const b = line.match(/^(\p{L}+)/u);
    if (a && b) {
      const whole = `${a[1]}${b[1]}`.toLowerCase();
      const kept = `${a[1]}-${b[1]}`.toLowerCase();
      if (/^\p{Lu}/u.test(b[1])) return text + line; // a name of two parts: "Садратул-" / "Мунтаха"
      return seen.has(kept) && !seen.has(whole) ? text + line : text.slice(0, -1) + line;
    }
    return text ? `${text} ${line}` : line;
  };
}

/**
 * An indented line opens a paragraph, except where it goes on from the
 * line before: after a word broken at the line's end, or in a small letter
 * (the second line of an item in a list, of a line of verse, of a note).
 */
const opens = (indented, before, line) => indented && !/-$/.test(before) && !/^\p{Ll}/u.test(line);

/* ---------------------------------------------- Selections of ‘Abdu’l‑Bahá */

/**
 * Pages 10–322. The text is in 11 points; the running heads, page numbers
 * and footnotes are smaller (their marks in the text, superscripts, are
 * left out by the line reader). A section opens with its number ("1. О,
 * народи на света!"); a paragraph with an indented line.
 */
async function abdulBaha() {
  const book = await pages('abdulBaha');
  const join = joiner(book);
  const sections = [];
  let para = null;
  for (const p of book.slice(9, 322)) {
    // two footnotes are set in 11 points: their mark left out, they open with a space
    const body = p.lines.filter((l) => l.size === 11 && !(/^\s/.test(l.text) && l.top > 480));
    if (!body.length) continue;
    const margin = Math.min(...body.map((l) => l.x0));
    for (const l of body) {
      let t = tidy(l.text);
      const m = t.match(/^(\d+)\.\s*/);
      if (m && Number(m[1]) === sections.length + 1 && l.x0 < margin + 5) {
        sections.push({ no: Number(m[1]), paras: [] });
        t = t.slice(m[0].length);
        para = null;
      }
      if (!sections.length) continue;
      if (!para || opens(l.x0 >= margin + 15, para.t, t)) sections.at(-1).paras.push((para = { t: '' }));
      para.t = join(para.t, t);
    }
  }
  if (sections.length !== 237) throw new Error(`bg: Selections: ${sections.length} sections`);
  return sections.map((s) => ({
    paras: s.paras.map((q) => tidy(q.t)).filter(Boolean),
    author: AUTHORS.abdulBaha,
    source: `Избрано от Писанията на Абдул Баха, № ${s.no}`,
    ref: { w: 'selections-abdul-baha', s: String(s.no) },
  }));
}

/* --------------------------------------------------- Tablets, to fill */

/** Addressed to God ("О, Господи мой!", "Слава Тебе", or Ти, Теб, Твоят… with a capital inside a sentence): a prayer, not a quote. */
const ADDRESSED =
  /^(Кажи: )?О, (Боже|Господи|Господарю)|^(Слава Тебе|Хвала Тебе|Прославен да си|Всевъзхвален|Смирено Те моля|Моля Те)|[\p{L},;:–—] (Ти|Теб|Тебе|Те|Твой|Твоя|Твоят|Твоето|Твоите|Твоята)(?!\p{L})/u;
/**
 * A paragraph that opens with a quotation, leads into one, or points back:
 * "И", "Но", "Те", "Тези", "също", "обаче", "По същия начин", "В друг
 * откъс", "гореказаните", "въпросният човек", "тази тема", "Когато
 * беседата достигна този етап", "както изложихме".
 */
const POINTS_BACK =
  /^[„“”"'’«»]|^(И |А |Но |Затова|Следователно|Освен това|Също така|Що се отнася|Относно|По отношение|Колкото до|Ето защо|Така |Тези |Това е |Този |Тази |Те |Тя |То |Независимо от|Накратко|Още веднъж|По същия начин|В друг|Друг|Отново при|Освен |Такива |Такова |Такъв |Именно|Например|Както и да е|Да продължим|В светлината на това|Погледнато|Какво повече|Приключваме|Отклонихме|Разкрито от)|^Той (?!е Бог)|^\S+( \S+)? (обаче|също)(?!\p{L})|гореспоменат|гореказан|въпросн|споменат\p{L}* по-горе|(?<!\p{L})следн(ия|ите|ото|ата|ият)(?!\p{L})|освен това|този етап|нещо повече|тази тема|предшестващите страници|този самозванец|изложихме|споменахме|казахме по-горе/iu;
/**
 * Words to the one a tablet was sent to: his letters, greetings, a
 * vocative to a named person ("О, Хади!", "о, Зейнул-Мукаррабин,"), "ти",
 * "твоят", "споменаваш", news ("Наскоро…"); and what a tablet tells of its
 * own days (this Wronged One, the calumnies).
 */
const PERSONAL =
  /(?<!\p{L})(писм(о|ото|ата|а)|поздрав\p{L}*|ти|теб|тебе|твой|твоя|твоят|твоето|твоите|твоята|твое|споменаваш|питаш|молиш)(?!\p{L})|^О, [А-Я]\p{Ll}+([- ][А-Я]\p{Ll}+)*!|, о, [А-Я]\p{Ll}+([- ][А-Я]\p{Ll}+)*[,!]|^Наскоро|приятелю мой|спомен(аваме|ем) (онзи|този)|Призоваваме те|тази страна|тези райони|Хади|Онеправдан|Този Слуга|клевет/iu;
const ENDS = /[.!?…][”’"»“]?$/;
/** An item of a numbered list ("Четвърто: Всеки…"): it goes on from the items before it. */
const ITEM = /^(Първ|Втор|Трет|Четвърт|Пет|Шест|Седм|Осм|Девет|Десет)\p{Ll}*[:.]/u;
const letters = (s) => s.toLowerCase().replace(/[^\p{L}]/gu, '');

/**
 * Pages 10–279: a tablet's number and name (12 points), its text in 11
 * points (font MSTT31c67b), a large first letter beside the first lines.
 * Left out: the running heads, the lines in italics (an opening line, who a
 * tablet was revealed for), a part's heading ("Първият Тараз") and the
 * paragraph that goes on from it in a small letter, footnotes, and every
 * paragraph that does not stand alone (see above).
 */
async function tablets() {
  const book = await pages('tablets');
  const join = joiner(book);
  const toc = new Map();
  let entry = null;
  for (const l of book[7].lines) {
    const t = tidy(l.text);
    const m = t.match(/^(\d+)\.\s*(.*)$/);
    if (m) toc.set((entry = Number(m[1])), m[2]);
    else if (entry) toc.set(entry, `${toc.get(entry)} ${t}`);
  }
  for (const [k, v] of toc) toc.set(k, v.replace(/[\s.]*\d*$/, '').trim());
  if (toc.size !== 17) throw new Error(`bg: Tablets: ${toc.size} names`);
  const units = [];
  let no = 0;
  let para = null;
  for (const p of book.slice(9, 279)) {
    const cap = p.lines.find((l) => l.size >= 30);
    const body = p.lines.filter((l) => l.size === 11 && fontOf(l) === 'MSTT31c67b' && l.top > 50);
    const margin = Math.min(...body.map((l) => l.x0));
    for (const l of p.lines) {
      const t = tidy(l.text);
      if (l.size === 12 && /^\d+$/.test(t)) {
        no = Number(t);
        para = null;
        continue;
      }
      if (l.size === 11 && fontOf(l) === 'MSTT31c7de') {
        para = { t: '', heading: true }; // a part's heading: what follows goes on from it
        continue;
      }
      if (l.size >= 30 || !body.includes(l) || !no) continue;
      let line = t;
      const besideCap = cap && l.top >= cap.top && l.top < cap.top + 40;
      const capped = cap && l === body.find((b) => b.top >= cap.top); // the large letter opens a paragraph
      if (capped) line = `${cap.text.trim()[0]}${/^\p{Lu}/u.test(line) ? ' ' : ''}${line}`;
      if (!para || capped || opens(!besideCap && l.x0 >= margin + 15, para.t, line)) units.push((para = { no, t: '', after: para?.heading }));
      para.t = join(para.t, line);
    }
  }
  const count = {};
  return standing(units, (u, t) => {
    const n = (count[u.no] = (count[u.no] ?? 0) + 1);
    return {
      source: `Послания на Бахаулла, ${toc.get(u.no)}`,
      ref: { w: 'poslaniya-na-bahaulla', s: `${u.no}.${n}` },
      skip: u.after,
    };
  });
}

/**
 * The paragraphs that stand alone, as quotes of Bahá’u’lláh to fill the
 * year; each paragraph printed twice is used once.
 */
const seen = new Set();
function standing(units, place) {
  const out = [];
  const left = { personal: 0, toGod: 0, twice: 0 };
  for (const u of units) {
    const t = tidy(u.t);
    const { source, ref, skip } = place(u, t);
    if (skip || /^\p{Ll}/u.test(t) || !ENDS.test(t)) continue;
    if (ADDRESSED.test(t)) {
      left.toGod++;
      continue;
    }
    if (POINTS_BACK.test(t) || PERSONAL.test(t) || ITEM.test(t)) {
      left.personal++;
      continue;
    }
    if (seen.has(letters(t))) {
      left.twice++;
      continue;
    }
    seen.add(letters(t));
    out.push({ paras: [t], author: AUTHORS.bahaullah, source, ref, kind: 'quote', fill: true });
  }
  return { texts: out, left, units: units.length };
}

/* ------------------------------------------------ The Kitáb-i-Aqdas, to fill */

/**
 * Pages 37–112, the text of the Book (the rest is introduction, the texts
 * that go with it, questions and answers, synopsis and notes), in 11
 * points; each paragraph's number is set in its margin in 8 points; a
 * paragraph opens with an indented line. Left out: the running heads and
 * page numbers, the marks of footnotes ("*", "†"), the heading in capitals, and paragraph 1, which opens with
 * a large letter and two words in small capitals the line reader leaves
 * out. This book's font sets the Latin "K" for the Cyrillic "К" ("Kажи"):
 * read as the letter it stands for, the glyph being the same.
 */
async function aqdas() {
  const book = await pages('aqdas');
  const join = joiner(book);
  const units = [];
  let para = null;
  for (const p of book.slice(36, 112)) {
    const body = p.lines.filter((l) => l.size === 11 && l.top > 70 && l.top < 515 && /\p{Ll}/u.test(l.text));
    const margin = Math.min(...body.map((l) => l.x0));
    for (const l of body) {
      const line = tidy(l.text)
        .replace(/K(?=\p{Script=Cyrillic})|(?<=\p{Script=Cyrillic})K/gu, 'К')
        .replace(/(?<=\p{L})[*†]/gu, ''); // marks of the notes at the page's foot
      const no = p.lines.find((m) => m.size < 9 && /^\d+$/.test(m.text.trim()) && Math.abs(m.top - l.top) < 8);
      if (!para || no || opens(l.x0 >= margin + 15, para.t, line)) units.push((para = { no: no ? Number(no.text) : null, t: '' }));
      para.t = join(para.t, line);
    }
  }
  return standing(units, (u, t) => ({
    source: `Кетаб-е-Акдас${u.no ? `, ${u.no}` : ''}`,
    ref: { w: 'ketab-e-akdas', s: String(u.no ?? units.indexOf(u)) },
    skip: !u.no || /^(\p{Lu})\1/u.test(t) || /покойни/u.test(t), // the shares of an inheritance: no day's reading
  }));
}

/* ------------------------------------------------- The Kitáb-i-Íqán, to fill */

/**
 * Pages 7–190, in 11 points: a paragraph ends where its last line stops
 * short of the measure (the book's paragraphs are justified; the opening
 * one is set narrower, to 301 points). Left out: the translator's foreword
 * (page 6), the running heads and page numbers, the heading in capitals
 * on page 7, the part headings (another font), footnotes (9.5 points), the
 * glossary (10 points). The two large first letters are printed twice
 * ("ЗЗ начението"), the first in a Latin font ("CC ъщността"): read once,
 * as the Cyrillic letter.
 */
async function iqan() {
  const book = await pages('iqan');
  const join = joiner(book);
  const units = [];
  let para = null;
  let part = 1;
  for (const p of book.slice(6, 190)) {
    for (const l of p.lines) {
      if (fontOf(l) === 'MSTT31c727' && /ЧАСТ ВТОРА/.test(l.text)) {
        part = 2;
        para = null;
      }
      if (l.size !== 11 || fontOf(l) !== 'MSTT31c73d' || l.top < 60 || l.top > 505) continue;
      let line = tidy(l.text);
      if (!/\p{Ll}/u.test(line)) continue; // the heading in capitals
      line = line.replace(/^(\S)\1 (?=\p{Ll})/u, (_, c) => ({ C: 'С' })[c] ?? c);
      if (!para) units.push((para = { part, t: '' }));
      para.t = join(para.t, line);
      if (l.x1 < 290) para = null; // a short line ends the paragraph
    }
  }
  const counts = { 1: 0, 2: 0 };
  return standing(units, (u) => {
    const n = ++counts[u.part];
    return {
      source: `Кетаб-е-Икан, ${u.part === 1 ? 'Част първа' : 'Част втора'}`,
      ref: { w: 'ketab-e-ikan', s: `${u.part}.${n}` },
    };
  });
}

/* ---------------------------------------------------------- Prayer book */

/**
 * Topics left out, as English leaves them out: the obligatory prayers,
 * marriage, the special tablets. (The prayer for the departed that is said
 * together is left out by its directions; the other prayers for the
 * departed stay.)
 */
const SKIP_TOPIC = /^(ЗАДЪЛЖИТЕЛН|КРАТКА ЗАДЪЛЖИТЕЛНА|СРЕДНА ЗАДЪЛЖИТЕЛНА|ДЪЛГА ЗАДЪЛЖИТЕЛНА|БРАКОСЪЧЕТАВАНЕ|ОГНЕНО ПОСЛАНИЕ|ПОСЛАНИЕ ДО АХМАД|ПОСЛАНИЕ ЗА СВЕТИЯ МОРЕПЛАВАТЕЛ|ПОСЛАНИЯ ЗА ПОСЕЩЕНИЕ|СЪДЪРЖАНИЕ)/;
const OCCASION = { 'ДНИ, ПРИБАВЕНИ КЪМ КАЛЕНДАРА': 'intercalary', 'НОУ РУЗ': 'naw-ruz', ПОСТИ: 'fast' };
const AUTHOR = /^(Бахаулла|Баб|Абдул Баха)$/;
/** Words of direction set in a prayer's own lines: left out, as a prayer printed with directions. */
const DIRECTION = /нека (той |тя )?(повтори|каже|произнесе|чете)|деветнадесет пъти|деветнайсет пъти|казвайки:$/u;
/** A heading in capitals, as a name: the names in it keep their capital. */
/** A glyph the old font gives no letter for ("сърца ¦ обич", a narrow 0xA6): the prayer is left out, not guessed at. */
const UNREAD = /¦/;
const title = (s) =>
  (s.charAt(0) + s.slice(1).toLowerCase())
    .replace(/^Ноу руз$/, 'Ноу Руз')
    .replace(/(?<= (на|в) )(запада|завета|делото|божествения)(?!\p{L})/gu, (w) => w[0].toUpperCase() + w.slice(1));

/**
 * Pages 13–301: a topic's heading (12 points, a second line joined), a
 * heading inside it (11 points), prayers in 10 points, each closed by its
 * author's name in italics, set right; a large first letter opens each
 * prayer and the line after the first is set in beside it. Notes in 9
 * points before a prayer are directions: that prayer is left out, as
 * English leaves it out, except the notes that open an occasion (the
 * Fast, Naw-Rúz, the intercalary days), which are left out themselves.
 */
async function prayers() {
  const book = await pages('prayers');
  const join = joiner(book);
  const out = [];
  const left = { topics: 0, directions: 0, unread: 0 };
  let topic = '';
  let sub = '';
  let cur = [];
  let para = null;
  let first = 0; // lines into the prayer
  let rubric = false;
  let lastHeading = -1;
  let n = 0;
  const close = (author) => {
    const paras = cur.map((q) => tidy(q.t)).filter(Boolean);
    n++;
    if (SKIP_TOPIC.test(topic)) left.topics++;
    else if (paras.some((q) => UNREAD.test(q))) left.unread++;
    else if (rubric || paras.some((q) => DIRECTION.test(q))) left.directions++;
    else {
      const t = {
        paras,
        author,
        source: `Бахайски молитви, ${title(sub || topic)}`,
        ref: { w: 'bahaiski-molitvi', s: String(n) },
        kind: 'prayer',
      };
      if (OCCASION[topic]) t.occasion = OCCASION[topic];
      out.push(t);
    }
    [cur, para, first, rubric] = [[], null, 0, false];
  };
  for (const p of book.slice(12, 301)) {
    const body = p.lines.filter((l) => l.size === 10 && fontOf(l) === 'MSTT31c605');
    const margin = body.length ? Math.min(...body.map((l) => l.x0)) : 0;
    p.lines.forEach((l, i) => {
      const t = tidy(l.text);
      const f = fontOf(l);
      if (l.size === 12 && f === 'MSTT31c61b') {
        if (cur.length) throw new Error(`bg: prayer without author before ${t} (page ${p.page})`);
        topic = lastHeading === i - 1 ? `${topic} ${t}` : t;
        sub = '';
        lastHeading = i;
        rubric = false;
        return;
      }
      lastHeading = -2;
      if (l.size === 12 || l.size === 11) {
        if (l.size === 11 && f === 'MSTT31c61b') sub = /-$/.test(sub) && !cur.length && i > 0 && p.lines[i - 1].size === 11 ? sub.slice(0, -1) + t : t;
        return;
      }
      if (l.size === 10 && f === 'MSTT31c6e9' && AUTHOR.test(t)) {
        if (!cur.length) throw new Error(`bg: ${t} with no prayer (page ${p.page})`);
        close(t);
        return;
      }
      if (l.size === 9) {
        if (l.top < 40 || l.top > 365) return; // running head, page number
        if (!OCCASION[topic]) rubric = true;
        return;
      }
      if (!body.includes(l)) return;
      let line = t;
      if (first === 0) line = line.replace(/^(\p{Lu})(?=\p{Lu}\p{Ll})/u, '$1 '); // the large first letter, a word of its own
      if (!para || opens(first !== 1 && l.x0 >= margin + 10, para.t, line)) cur.push((para = { t: '' }));
      para.t = join(para.t, line);
      first++;
    });
  }
  if (cur.length) throw new Error('bg: a prayer without author at the end');
  return { texts: out, left };
}

export async function load() {
  seen.clear();
  const ab = await abdulBaha();
  const fill = await tablets();
  const ikan = await iqan();
  const akdas = await aqdas();
  const book = await prayers();
  const texts = [...ab, ...book.texts];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahaiski-molitvi');
  texts.push(...fill.texts, ...ikan.texts, ...akdas.texts);
  sourced(texts, {
    'selections-abdul-baha': PDFS.abdulBaha[0],
    'poslaniya-na-bahaulla': PDFS.tablets[0],
    'bahaiski-molitvi': PDFS.prayers[0],
    'ketab-e-ikan': PDFS.iqan[0],
    'ketab-e-akdas': PDFS.aqdas[0],
  });
  return {
    texts,
    notes: [
      `Избрано от Писанията на Абдул Баха ${ab.length}`,
      `fill: ${fill.texts.length} paragraphs of Послания на Бахаулла (of ${fill.units}; ${fill.left.toGod} left out as addressed to God, ${fill.left.personal} as pointing back or to the one a tablet was sent to, ${fill.left.twice} printed twice)`,
      `fill: ${ikan.texts.length} paragraphs of Кетаб-е-Икан (of ${ikan.units}; ${ikan.left.toGod} left out as addressed to God, ${ikan.left.personal} as pointing back or to the one it was written for, ${ikan.left.twice} printed twice)`,
      `fill: ${akdas.texts.length} paragraphs of Кетаб-е-Акдас (of ${akdas.units}; ${akdas.left.toGod} left out as addressed to God, ${akdas.left.personal} as pointing back or to one person, ${akdas.left.twice} printed twice)`,
      `Бахайски молитви: ${book.texts.length} prayers (${book.left.topics} left out by topic, ${book.left.directions} printed with directions, ${book.left.unread} with a glyph not read), ${twins} printed word for word in a numbered work`,
    ],
  };
}
