/**
 * Russian — the Bahá’í Library (Библиотека Бахаи) of the Bahá’í community
 * of Russia (bahai.ru/library; "Централизованная религиозная организация
 * «Община последователей веры Бахаи в России»"), one EPUB per book:
 *  - Сокровенные Слова (the Hidden Words);
 *  - Крупицы из Писаний Бахауллы (Gleanings), numbered I–CLXVI;
 *  - Избранное из Писаний Абдул-Баха (Selections), numbered 1–237 — the
 *    library calls it a provisional translation ("Предварительный перевод");
 *  - Избранное из Писаний Баба: the excerpts have no chapter headings, so
 *    each is matched with English by hand (BAB below);
 *  - Молитвы бахаи (the prayer book), its topics read from the library's
 *    contents page.
 * The library's footer: "© 2026 Священные Писания Бахаи. Все права защищены."
 */
import { cached, cachedText, epubDocuments, htmlText, roman, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'ru',
  paused: '30 Dec 2026: the National Spiritual Assembly of the Bahá’ís of Russia asked that the Russian texts not be shared until it has replied to the request for permission',
  name: 'Русский',
  dir: 'ltr',
  credit: 'bahai-ru',
  credits: {
    'bahai-ru': {
      name: 'Библиотека Бахаи',
      publisher: 'Община последователей веры Бахаи в России',
      url: 'https://bahai.ru/library/',
      label: 'bahai.ru',
      notice: '© 2026 Священные Писания Бахаи. Все права защищены.',
    },
  },
};

const LIB = 'https://bahai.ru/library/';
const BOOK = { hiddenWords: 1, gleanings: 3, bab: 10, prayers: 13, abdulBaha: 23 };
const AUTHORS = { bahaullah: 'Бахаулла', bab: 'Баб', abdulBaha: 'Абдул-Баха' };

/* ---------------------------------------------------------------- EPUB */

/**
 * A book's sections in reading order: the library's section id, its title
 * (the h2, the first words of the passage) and its blocks — each
 * `<div class="paragraph">`, as the list of its `<p>`s (or its own text).
 */
async function book(no) {
  const epub = await cached(`ru/book-${no}.epub`, `${LIB}ebook_api.php?book_id=${no}&language_code=ru&format=epub`);
  const out = [];
  for (const d of epubDocuments(epub)) {
    const id = d.path.match(/section_(\d+)\.xhtml$/)?.[1];
    if (!id) continue;
    const title = htmlText(d.html.match(/<h2[^>]*>([\s\S]*?)<\/h2>/)?.[1] ?? '');
    const blocks = [...d.html.matchAll(/<div class="paragraph">([\s\S]*?)<\/div>/g)]
      .map((m) => (/<p\b/.test(m[1]) ? [...m[1].matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((p) => htmlText(p[1])) : [htmlText(m[1])]))
      .map((b) => b.filter(Boolean))
      .filter((b) => b.length);
    out.push({ id: Number(id), title, blocks, paras: blocks.flat() });
  }
  return out;
}

/**
 * Footnotes, as some books carry them inline: the note itself in brackets
 * at the end of its paragraph ("[1 Коран 17:81]", "[3. 30 сентября 1912
 * года.]"), its mark ("[1]", "[**]") or a number set against the word or
 * the closing quote ("Сан-Франциско1.", "Божие»1."). Nothing else changes.
 */
function unnote(p) {
  return p
    .replace(/\s*\[\d+\.?\s[^\]]*\]/g, '')
    .replace(/\[(\d+|\*+)\]/g, '')
    .replace(/(\p{L})\d{1,2}(?=[\s.,;:!?»”)]|$)/gu, '$1')
    .replace(/([!?.»”;])\d{1,2}(?=[\s.,;:]|$)/g, '$1')
    .replace(/\s+/g, ' ')
    .trim();
}

/* -------------------------------------------------------- Hidden Words */

/** Each Hidden Word is one block: "N. INVOCATION", then its text. */
async function hiddenWords() {
  const out = [];
  for (const s of await book(BOOK.hiddenWords)) {
    const part = /арабск/i.test(s.title) ? 'ar' : /персидск/i.test(s.title) ? 'fa' : null;
    if (!part) continue;
    for (const block of s.blocks) {
      // the opening lines, the preface and the closing passage carry no number
      const m = block[0].match(/^(\d+)\.\s+(.+)$/);
      if (!m) continue;
      out.push({
        paras: [m[2], ...block.slice(1)],
        author: AUTHORS.bahaullah,
        source: `Сокровенные Слова, ${part === 'ar' ? 'с арабского' : 'с персидского'}, № ${m[1]}`,
        ref: { w: 'hidden-words', s: `${part}-${m[1]}` },
      });
    }
  }
  return out;
}

/* ----------------------------------------------------------- Gleanings */

/** "CXXXVIII. Видишь Ты…": the number heads the section's title. */
async function gleanings() {
  const out = [];
  let glossary = 0;
  for (const s of await book(BOOK.gleanings)) {
    const m = s.title.match(/^([IVXLC]+)\.\s/);
    if (!m) continue;
    let paras = s.paras;
    // the last section runs on into the book's glossary ("Абха - [Араб. Ред. ] …")
    const g = paras.findIndex((p, i) => i > 0 && /^[\p{Lu}][^.!?]{0,60} - /u.test(p));
    if (g > 0 && roman(m[1]) === 166) {
      glossary = paras.length - g;
      paras = paras.slice(0, g);
    }
    // four sections (XXVIII, XLIX, LXXIX, LXXXIV) repeat their number before the first words
    paras = [paras[0].replace(new RegExp(`^${m[1]}\\.\\s+`), ''), ...paras.slice(1)];
    out.push({
      paras: paras.map(unnote),
      author: AUTHORS.bahaullah,
      source: `Крупицы из Писаний Бахауллы, ${m[1]}`,
      ref: { w: 'gleanings', s: String(roman(m[1])) },
    });
  }
  return { texts: out, glossary };
}

/* ------------------------------------------------ Selections, ‘Abdu’l-Bahá */

/**
 * Later in the book the notes are set as plain numbers: the mark after its
 * word with a space ("страну 1,"), the note after the paragraph's last
 * sentence (" 1 Германия."). Each is named here as printed — [what is
 * printed, what stays], or [where the notes start, null] to end the
 * paragraph there — by section id. Sections 158, 206 and 227, set the same
 * way, are left out (English leaves them out too). The prayer book took one
 * prayer from section 206 with its note (6147) and names the source of
 * another after its last words (6100).
 */
const PRINTED_NOTES = {
  1406: [['страну 1,', 'страну,'], [' 1 Германия.', '']],
  1408: [[' 1 Коран 3:35; 2:254.', '']],
  1412: [['океана 1 так', 'океана так'], [' 1 Тихий океан.', '']],
  1415: [[' 1 Абдул-Баха (прим. пер.).', ''], [' 1 Евангелие от Матфея 19:24, Евангелие от Марка 10:25.', '']],
  1416: [['Чейз 2 —', 'Чейз —'], [' 2 Торнтон Чейз - первый Бахаи в Америке (прим. пер.).', ''], ['вознесения (3) этой', 'вознесения этой']],
  1440: [['Смуты 1 вообразил', 'Смуты вообразил'], [' 1 Мухаммад-Али, Мирза - единокровный брат Абдул-Баха (прим. пер.).', ''], ['Гробницу (1) -', 'Гробницу -'], ['ничто» 1.', 'ничто».']],
  1443: [[' [1] Иоанн Креститель.', '']],
  1447: [
    ['Лотос! 1 ...', 'Лотос! ...'],
    [' 1 Божественное Древо Лотос - Садратул-Мунтаха (араб.).', null],
    ['Точки 3 и', 'Точки и'],
    ['Тува 4 -', 'Тува -'],
    [' 3 Баб (прим. пер.).', null],
    ['Аниса 5 было', 'Аниса было'],
    [' 6. 5 Древо Жизни (прим. пер.). 6 Ср. Коран 4:80.', '.'],
  ],
  1452: [['друзей 1. Как', 'друзей. Как'], [' 1 Упомянутое письмо было подписано', null]],
  1454: [['ножны» 1. Таково', 'ножны». Таково'], [' 1 Евангелие от Иоанна 18:11.', ''], ['Бога» 1; все', 'Бога»; все']],
  1459: [[' 1 Коран 61:4; цитата немного изменена', null], ['Возвышенный 2 -', 'Возвышенный -'], [' 2 Баб.', ''], [' 1 Коран 67:3.', '']],
  1461: [['тверже" 1. 1 Коран 2:69.', 'тверже".']],
  1470: [[' 1 Крупицы из Писаний Бахауллы, LXXII.', '']],
  1473: [[' 1 Коран 76:5.', '']],
  1477: [['Садратул-Мунтаха 1. С', 'Садратул-Мунтаха. С'], [' 1 Предел в небесах, далее которого', null]],
  6100: [[' (Бахаулла. Молитвы и размышления, XXXVIII).', '']],
  6147: [['"смесь в котором с кафуром" 3. 3 Коран 76:5.', '"смесь в котором с кафуром".']],
};
const ABS_LEFT_OUT = new Set([1410, 1458, 1479]);

/** A section's paragraphs with its plain-number notes taken out (see PRINTED_NOTES). */
function printedNotes(id, paras) {
  const out = [...paras];
  for (const [printed, stays] of PRINTED_NOTES[id] ?? []) {
    const hits = out.map((p, i) => [i, p.split(printed).length - 1]).filter(([, n]) => n);
    if (hits.length !== 1 || hits[0][1] !== 1) throw new Error(`ru: note "${printed}" of section ${id} not found once`);
    const i = hits[0][0];
    out[i] = stays === null ? out[i].slice(0, out[i].indexOf(printed)) : out[i].replace(printed, stays);
  }
  return out;
}

async function abdulBaha() {
  const out = [];
  for (const s of await book(BOOK.abdulBaha)) {
    const m = s.title.match(/^(\d+)\.\s/);
    if (!m || ABS_LEFT_OUT.has(s.id)) continue; // the preface; sections whose notes are not told apart
    out.push({
      paras: printedNotes(s.id, s.paras).map(unnote).filter(Boolean),
      author: AUTHORS.abdulBaha,
      source: `Избранное из Писаний Абдул-Баха, № ${m[1]}`,
      ref: { w: 'selections-abdul-baha', s: m[1] },
    });
  }
  return out;
}

/* --------------------------------------------------- Selections, the Báb */

/**
 * The library's sections of the Báb's Selections carry no chapter
 * headings; each excerpt of chapters 3–7 is matched here with English's
 * by its content (and, in chapters 3 and 5, by the Bayán's chapter
 * reference that ends it). Chapters 1–2 are not used, as in English.
 *  - [section, English place] — the same passage;
 *  - [section, English place, from, to] — that passage is paragraphs
 *    from…to-1 of a section holding two (in 445 and 452 the second one's
 *    title, "Сколь многочисленны пробужденные к жизни души,...", is set as
 *    a paragraph between them and is left out);
 *  - two sections with one place — English prints them as one passage;
 *  - [section, null] — no English counterpart (6.7 of English is split
 *    here, with paragraphs English does not have): the edition's own name.
 */
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
const BAB = [
  // chapter 3, Persian Bayán: 371 holds 3.29 and, after its reference line "(III, 13).", 3.30
  ...range(343, 370).map((s, i) => [s, `3.${i + 1}`]),
  [371, '3.29', 0, 3],
  [371, '3.30', 3, 6],
  ...range(372, 380).map((s, i) => [s, `3.${i + 31}`]),
  // chapter 4, Dalá’il-i-Sab‘ih
  ...range(381, 390).map((s, i) => [s, `4.${i + 1}`]),
  // chapter 5, Kitáb-i-Asmá’
  ...range(391, 411).map((s, i) => [s, `5.${i + 1}`]),
  // chapter 6: 412 holds 6.1 and 6.2
  [412, '6.1', 0, 3],
  [412, '6.2', 3, 8],
  ...range(413, 416).map((s, i) => [s, `6.${i + 3}`]),
  [417, null],
  [418, null],
  ...range(419, 426).map((s, i) => [s, `6.${i + 8}`]),
  // chapter 7, prayers: 436 + 437 = 7.10; 445 = 7.18 + 7.19; 452 = 7.26 + 7.27
  ...range(427, 435).map((s, i) => [s, `7.${i + 1}`]),
  [436, '7.10'],
  [437, '7.10'],
  ...range(438, 444).map((s, i) => [s, `7.${i + 11}`]),
  [445, '7.18', 0, 4],
  [445, '7.19', 5, 8],
  ...range(446, 451).map((s, i) => [s, `7.${i + 20}`]),
  [452, '7.26', 0, 2],
  [452, '7.27', 3, 8],
  ...range(453, 473).map((s, i) => [s, `7.${i + 28}`]),
];
/** Where the chapters start, to check the library's sections are still these. */
const BAB_STARTS = {
  343: /^Лучше наставить одну душу/,
  381: /^Ты просил рассказать об основах религии/,
  391: /^О вы, коим дарован Байан! Не хулите/,
  412: /^Скажи: Бог есть Господь/,
  427: /^Во Имя Бога, Господа неодолимого величия/,
  473: /^Кто избавляет от трудностей, помимо Бога\?/,
};
const SPLIT_SIZE = { 371: 6, 412: 8, 445: 8, 452: 8 };

async function bab() {
  const sections = new Map((await book(BOOK.bab)).map((s) => [s.id, s]));
  for (const [id, re] of Object.entries(BAB_STARTS)) {
    if (!re.test(sections.get(Number(id))?.paras[0] ?? '')) throw new Error(`ru: the Báb's Selections changed (section ${id})`);
  }
  for (const [id, n] of Object.entries(SPLIT_SIZE)) {
    if (sections.get(Number(id)).paras.length !== n) throw new Error(`ru: the Báb's Selections changed (section ${id})`);
  }
  for (const id of [445, 452]) {
    const title = sections.get(id).paras[id === 445 ? 4 : 2];
    if (!/\.\.\.$/.test(title)) throw new Error(`ru: the Báb's Selections changed (section ${id})`);
  }
  const out = [];
  const byPlace = new Map();
  const own = {};
  for (const [id, place, from, to] of BAB) {
    const s = sections.get(id);
    const paras = (from === undefined ? s.paras : s.paras.slice(from, to)).map(unnote);
    const ch = place ? place.split('.')[0] : String(id < 427 ? 6 : 7);
    if (place && byPlace.has(place)) {
      byPlace.get(place).paras.push(...paras);
      continue;
    }
    own[ch] = (own[ch] || 0) + 1;
    const t = {
      paras,
      author: AUTHORS.bab,
      source: 'Избранное из Писаний Баба',
      ref: { w: 'selections-bab', s: place ?? `ru:${ch}.${id}` },
      kind: ch === '7' ? 'prayer' : 'quote',
    };
    if (place) byPlace.set(place, t);
    out.push(t);
  }
  return out;
}

/* --------------------------------------------------------- Prayer book */

/** The prayer book's contents page: each section with its part and topic. */
async function prayerTopics() {
  const html = await cachedText('ru/text-13.html', `${LIB}text.php?book_id=${BOOK.prayers}&language_code=ru`);
  const rows = [...html.matchAll(/<li class="section-item[^"]*" style="margin-left: (\d+)px;">\s*<a href="text\.php\?book_id=13&page=\d+&section_id=(\d+)[^"]*">\s*([\s\S]*?)\s*<\/a>/g)];
  const where = new Map();
  let part = '';
  let topic = '';
  for (const [, margin, id, title] of rows) {
    const t = htmlText(title);
    // 40: a part ("Общие молитвы"); 60: a topic; 80: a prayer. The Tablet of
    // Riḍván alone sits at 20, between two topics, and starts no part.
    if (Number(margin) === 40) [part, topic] = [t, ''];
    else if (Number(margin) !== 80) topic = t;
    where.set(Number(id), { part, topic, title: t, level: Number(margin) });
  }
  return where;
}

/** Left out, as in English: the obligatory prayers, the special tablets, the departed, marriage. */
const SKIP_TOPIC = /обязательн|Выдержки из «Обзора|Об усопших|^Брак$|Послание к Ахмаду|Скрижали о посещении|Огненная скрижаль|Скрижаль к Ризвану|исцеляющая/i;
const OCCASION = { 'Вставные дни': 'intercalary', Пост: 'fast', Навруз: 'naw-ruz' };
/** The additional prayers name their author in the heading, not under each prayer. */
const PART_AUTHOR = [
  [/Бахауллой/, AUTHORS.bahaullah],
  [/Бабом/, AUTHORS.bab],
  [/Абдул-Баха/, AUTHORS.abdulBaha],
];
/**
 * Prayers the book prints with words of direction or explanation before
 * them ("Всякий раз, когда входите в зал совещаний, читайте эту молитву…",
 * "…молиться Ему и общаться с Ним в полночь, говоря:"): left out, as English
 * leaves out every prayer set with directions.
 */
const DIRECTIONS = new Set([692, 725, 726, 782, 785, 800, 802, 803, 804, 806, 858, 884]);
/**
 * An editorial note opening a section, not a part of the prayer: the dates
 * of the Intercalary Days and of the Fast. Left out; the prayer stays.
 */
const NOTE_FIRST = new Set([865, 866]);
const AUTHOR_LINE = /^[~—–-]\s*(Бахаулла|Баб|Абдул-Баха)\s*[—–-]?$/;

async function prayers() {
  const where = await prayerTopics();
  const out = [];
  const skipped = { topics: 0, directions: 0 };
  let inBook = false;
  for (const s of await book(BOOK.prayers)) {
    const at = where.get(s.id) ?? {};
    if (/^Общие молитвы$/.test(at.part)) inBook = true; // the opening verses and the obligatory prayers come before
    if (!inBook || at.level === 40) continue; // a part's own page: an introduction
    const topic = at.topic;
    if (SKIP_TOPIC.test(topic) || SKIP_TOPIC.test(at.title) || SKIP_TOPIC.test(at.part)) {
      skipped.topics++;
      continue;
    }
    if (DIRECTIONS.has(s.id)) {
      skipped.directions++;
      continue;
    }
    let paras = printedNotes(s.id, s.paras).map(unnote).filter(Boolean);
    if (NOTE_FIRST.has(s.id)) paras = paras.slice(1);
    // a wholly parenthesised line is an editorial note ("(Молитва открыта для бахаи Канады)")
    let author = null;
    for (;;) {
      const last = paras.at(-1) ?? '';
      if (/^\(.*\)\.?$/.test(last)) paras = paras.slice(0, -1);
      else if (AUTHOR_LINE.test(last)) {
        author ??= AUTHORS[{ Бахаулла: 'bahaullah', Баб: 'bab', 'Абдул-Баха': 'abdulBaha' }[last.match(AUTHOR_LINE)[1]]];
        paras = paras.slice(0, -1);
      } else break;
    }
    paras = paras.filter((p) => !/^\(.*\)\.?$/.test(p));
    author ??= PART_AUTHOR.find(([re]) => re.test(topic) || re.test(at.part))?.[1];
    // the prayers of the Tablets of the Divine Plan, under that heading, are ‘Abdu’l-Bahá's
    if (!author && /Скрижалей Божественного Предначертания/.test(topic)) author = AUTHORS.abdulBaha;
    if (!paras.length) continue; // a heading's page
    if (!author) throw new Error(`ru: no author for prayer ${s.id}`);
    const t = {
      paras,
      author,
      source: topic ? `Молитвы бахаи, ${topic}` : 'Молитвы бахаи',
      ref: { w: 'molitvy', s: String(s.id) },
      kind: 'prayer',
    };
    const occasion = OCCASION[topic];
    if (occasion) t.occasion = occasion;
    out.push(t);
  }
  return { texts: out, skipped };
}

/* ---------------------------------------------------------------- load */

export async function load() {
  const hw = await hiddenWords();
  const gl = await gleanings();
  const ab = await abdulBaha();
  const bb = await bab();
  const book = await prayers();
  const texts = [...hw, ...gl.texts, ...ab, ...bb, ...book.texts];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'molitvy');
  sourced(texts, { 'hidden-words': 'ru/book-1.epub', gleanings: 'ru/book-3.epub', 'selections-bab': 'ru/book-10.epub', molitvy: 'ru/book-13.epub', 'selections-abdul-baha': 'ru/book-23.epub' });
  const shared = bb.filter((t) => !t.ref.s.startsWith('ru:')).length;
  const notes = [
    `Сокровенные Слова ${hw.length}, Крупицы ${gl.texts.length} (glossary after CLXVI left out: ${gl.glossary} entries), Избранное Абдул-Баха ${ab.length} (provisional translation), Избранное Баба ${bb.length} (chapters 3–7; ${shared} matched with English by content)`,
    `Молитвы бахаи: ${book.texts.length} prayers (${book.skipped.topics} left out by topic, ${book.skipped.directions} printed with directions), ${twins} printed word for word in a numbered work`,
  ];
  return { texts, notes };
}
