/**
 * Ukrainian — the writings the National Spiritual Assembly of the Bahá’ís
 * of Ukraine publishes on bahai.ua ("ПИСАННЯ БАХАЇ | Офіційний сайт бахаї
 * України", "2026 © Національні Духовні Збори Бахаї України"), one EPUB per
 * book:
 *  - Потаємні Слова (the Hidden Words);
 *  - Вибране з Писань Бахаулли: its first part, "Крупини з Писань
 *    Бахаулли", is 59 passages of Gleanings numbered 1–59, with a table of
 *    their sources ("1. Крупини з Писань Бахаулли, II.", "9. … XXVII.1–
 *    XXVII.2."). A whole section is Gleanings under its own number; a few
 *    paragraphs of one keep the book's number. Its second part, "Скрижалі
 *    з Писань Бахаулли" (six tablets, 60–65, abridged), only fills the
 *    year: paragraphs that stand alone;
 *  - Вибране з Писань Абдул-Баха (Selections, Київ 2021), 1–237;
 *  - Молитви Бахаї (the prayer book), one document per topic, and the
 *    prayers of ‘Abdu’l‑Bahá translated in 2021.
 */
import { cached, epubDocuments, htmlText, roman, sourceOf } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'uk',
  name: 'Українська',
  dir: 'ltr',
  credit: 'bahai-ua',
  credits: {
    'bahai-ua': {
      name: 'Писання Бахаї',
      publisher: 'Національні Духовні Збори Бахаї України',
      url: 'https://bahai.ua/writings-ua/',
      label: 'bahai.ua',
      notice: '2026 © Національні Духовні Збори Бахаї України',
      // the address goes with the copyright line itself, in a text's (i)
      noticeUrl: 'https://bahai.ua/writings-ua/',
    },
  },
};

const EPUB = 'https://bahai.ua/downloads/ebooks/epub/';
const AUTHORS = { bahaullah: 'Бахаулла', bab: 'Баб', abdulBaha: 'Абдул-Баха' };
const BOOK_ID = 'molytvy-bahai';

async function documents(name) {
  return epubDocuments(await cached(`uk/${name}.epub`, `${EPUB}${name}.epub`));
}
const doc = (docs, file) => {
  const d = docs.find((x) => x.path.endsWith(`/${file}`));
  if (!d) throw new Error(`uk: ${file} missing`);
  return d.html;
};
/** A reference the translators set in the text: "(Коран 3:67)", "(Коран 81:6, 10)". */
const VERSE_REF = /\s*\(Коран \d+:\d+(?:,\s*\d+)*\)/g;

/* -------------------------------------------------------- Hidden Words */

/**
 * "<p><span class="verse-num">1.</span> О СИНУ ДУХА!<br/>Моя перша
 * порада…</p>". The opening and closing words of each part, and the three
 * lines in the Persian part that say where a passage was written, are not
 * numbered and are left out, as English leaves them out.
 */
async function hiddenWords() {
  const docs = await documents('PotaiemniSlova');
  const out = [];
  for (const [file, part, name, count] of [
    ['arabic.xhtml', 'ar', 'з арабської', 71],
    ['persian.xhtml', 'fa', 'з перської', 82],
  ]) {
    let n = 0;
    for (const m of doc(docs, file).matchAll(/<p>\s*<span class="verse-num">(\d+)\.<\/span>([\s\S]*?)<br\/>([\s\S]*?)<\/p>/g)) {
      if (Number(m[1]) !== ++n) throw new Error(`uk: Hidden Words ${part} ${m[1]} out of order`);
      out.push({
        paras: [htmlText(m[2]), htmlText(m[3])],
        author: AUTHORS.bahaullah,
        source: `Потаємні Слова, ${name}, № ${m[1]}`,
        ref: { w: 'hidden-words', s: `${part}-${m[1]}` },
        src: sourceOf('uk/PotaiemniSlova.epub', file),
      });
    }
    if (n !== count) throw new Error(`uk: Hidden Words ${part}: ${n} of ${count}`);
  }
  return out;
}

/* ----------------------------------------------------------- Gleanings */

/**
 * The table names three passages as whole sections that are only their
 * beginning: 6 (XIII: its first paragraph of twelve), 10 (XXXI: its first
 * sentences) and 26 (LXXV: its first paragraph of three). They keep the
 * book's number. Every other whole section has English's paragraphs.
 */
const OPENINGS = new Set([6, 10, 26]);

/**
 * Passage n of "Крупини з Писань Бахаулли": its number stands alone
 * ("<p class="block_2">5</p>", once in another style), its paragraphs
 * follow; the empty paragraphs around the numbers are spacing. Its source
 * comes from the table at the end of the book.
 */
async function gleanings(english, docs) {
  const sources = new Map();
  for (const m of doc(docs, 'reference.html').matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)) {
    const t = htmlText(m[1]).match(/^(\d+)\.\s+(.+?)\.?$/);
    if (t) sources.set(Number(t[1]), t[2]);
  }
  const units = [];
  for (const m of doc(docs, 'gleanings.html').matchAll(/<p class="(block_\d+)"[^>]*>([\s\S]*?)<\/p>/g)) {
    const t = htmlText(m[2]);
    if (!t) continue;
    if (/^\d+$/.test(t) && Number(t) === units.length + 1) units.push({ n: Number(t), paras: [] });
    else if (units.length) units.at(-1).paras.push(t);
    else throw new Error(`uk: Gleanings: text before the first number: ${t.slice(0, 40)}`);
  }
  if (units.length !== 59 || units.some((u, i) => u.n !== i + 1)) throw new Error(`uk: Gleanings: ${units.length} passages, not 1–59`);
  const out = [];
  let parts = 0;
  for (const u of units) {
    const src = sources.get(u.n) ?? '';
    if (/^Бахаулла\. Потаємні Слова/.test(src)) continue; // a Hidden Word, given in full above
    const m = src.match(/^Крупини з Писань Бахаулли, ([IVXLC]+)(\.\d.*)?$/);
    if (!m) throw new Error(`uk: Gleanings ${u.n}: source "${src}"`);
    const whole = !m[2] && !OPENINGS.has(u.n);
    if (!whole) parts++;
    const e = whole && english?.corpus.find((t) => t.ref.w === 'gleanings' && t.ref.s === String(roman(m[1])));
    if (e && e.paras.length !== u.paras.length) throw new Error(`uk: Gleanings ${u.n} (${m[1]}): ${u.paras.length} paragraphs, English ${e.paras.length}`);
    out.push({
      paras: u.paras,
      author: AUTHORS.bahaullah,
      source: `Крупини з Писань Бахаулли, ${whole ? m[1] : src.slice(src.indexOf(', ') + 2)}`,
      ref: whole ? { w: 'gleanings', s: String(roman(m[1])) } : { w: 'vybrane-z-pysan-bahaully', s: String(u.n) },
      kind: 'quote',
      src: sourceOf('uk/VybraneBahaullah.epub', 'gleanings.html'),
    });
  }
  return { texts: out, parts };
}

/* ------------------------------------------------- Tablets, to fill */

/** Addressed to God ("О Господи мій!", "Славен будь Ти", or Ти, Тебе, Твій… with a capital inside a sentence): a prayer, not a quote. */
const ADDRESSED =
  /^(Промов: )?О (мій )?(Боже|Господи)|^(Славен будь Ти|Звеличений Ти|Уславлений Ти|Благаю Тебе|Молю Тебе)|[\p{L},;:–—] (Ти|Тебе|Тобі|Тобою|Твій|Твоя|Твоє|Твої|Твого|Твоєї|Твоєму|Твоїй|Твоїм|Твоїх|Твоїми|Твою)(?!\p{L})/u;
/** A paragraph that opens with a quotation, leads into one, or points back to what went before. */
const POINTS_BACK =
  /^[„“”«»"'’]|^(І |А |Але |Та |Проте|Однак|Тому|Отже|Також|Крім того|Що ж до|Щодо|Стосовно|Що стосується|Стисло кажучи|Сказане|Ми чули|Як часто Ми|Великим є твоє)|вищезгадан|згадан\p{L}* вище|наведен\p{L}* нижче|про якого йдеться|такі піднесені слова/u;
/**
 * Words to the one a tablet was sent to: his letters, greetings, his
 * name or his country ("О Хаді!", "тих країв"), "ти" and "твій"; and what
 * the tablet tells of its own days ("Зганьблений цей", "Слуга цей", the
 * calumnies of its enemies).
 */
const PERSONAL =
  /(?<!\p{L})(лист(а|и|ів|ом|і)?|вітання|привітання|ти|тебе|тобі|твій|твоє|твоя|твої|твого|твоєї|твоєму|твоїй|твоїм|твоїх|твоїми|твою)(?!\p{L})|Хаді|Гейдар|Мурад|тих країв|тих краях|Зганьблен|Слуга цей|Слуги цього|наклеп/u;
/** A paragraph that ends a sentence: not a lead-in to what follows it. */
const ENDS = /[.!?…][”’"»“]?$/;
const shingles = (s) => {
  const w = s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};

/**
 * The second part of Вибране з Писань Бахаулли: a tablet's number on its
 * own (60–65) and its name, then its paragraphs. Each paragraph that stands
 * alone is a text, to fill the year only. Left out: a short heading
 * ("Тараз перший", "Блага вість перша,") and the paragraph that goes on
 * from it in a small letter or names what it is ("Це встановлення
 * Малого Миру…"), the opening lines, a paragraph addressed to God,
 * one that opens with a quotation or points back, words to the one the
 * tablet was sent to, and a paragraph given above.
 */
function tablets(docs, given) {
  const html = doc(docs, 'tablets.html');
  const out = [];
  const left = { personal: 0, toGod: 0, overlap: 0 };
  let no = 0;
  let name = '';
  let n = 0;
  let prev = '';
  const seen = [];
  for (const m of html.matchAll(/<(h[1-6]|p)\b[^>]*>([\s\S]*?)<\/\1>/g)) {
    const t = htmlText(m[2]);
    if (!t) continue;
    if (/^\d+$/.test(t)) {
      no = Number(t);
      seen.push(no);
      [name, n, prev] = ['', 0, ''];
      continue;
    }
    if (m[1] === 'h1') continue;
    if (m[1] === 'h2') {
      name = t;
      continue;
    }
    if (!no || !name) throw new Error(`uk: tablets: text before a tablet's name: ${t.slice(0, 40)}`);
    n++;
    const after = prev;
    prev = t;
    if (/^\p{Ll}/u.test(t) || !ENDS.test(t) || t.split(' ').length < 10) continue; // headings, lead-ins, opening lines
    // what a tablet, or the part under a heading, is: "Це Пресвята Скрижаль…", "Це встановлення Малого Миру…"
    if (/^Це /.test(t) && (n <= 3 || after.split(' ').length < 8)) continue;
    if (ADDRESSED.test(t)) {
      left.toGod++;
      continue;
    }
    if (POINTS_BACK.test(t) || PERSONAL.test(t)) {
      left.personal++;
      continue;
    }
    const sh = shingles(t);
    if (sh.filter((x) => given.has(x)).length > sh.length * 0.5) {
      left.overlap++;
      continue;
    }
    out.push({
      paras: [t.replace(VERSE_REF, '')],
      author: AUTHORS.bahaullah,
      source: `Скрижалі з Писань Бахаулли, ${name}`,
      ref: { w: 'vybrane-z-pysan-bahaully', s: `${no}.${n}` },
      kind: 'quote',
      src: sourceOf('uk/VybraneBahaullah.epub', 'tablets.html'),
      fill: true,
    });
  }
  if (seen.join() !== '60,61,62,63,64,65') throw new Error(`uk: tablets ${seen.join()}`);
  return { texts: out, left };
}

/* ------------------------------------------- Selections of ‘Abdu’l‑Bahá */

const MARK = '\u0001';
/**
 * A footnote mark is "<sup><a href="#ftnt1">[1]</a></sup>", set on its own
 * line between the word and the stop after it ("знов»\n<sup>…</sup>\n.");
 * the notes are in another file. Taken out with the line breaks around it;
 * so is a line break left before a stop where a mark once stood
 * ("пуп’янки\n, з’являються"). The EPUB's text is kept as it is, also
 * where it lacks a space after a stop (",кривавий", ",і закликаючи"),
 * which the printed book, the PDF beside it, has ("Йоан57, кривавий").
 */
function paragraphText(inner) {
  return htmlText(inner.replace(/<sup>[\s\S]*?<\/sup>/g, MARK).replace(/[ \t]*\r?\n\s*(?=[,.;:!?…»)])/g, ''))
    .replace(new RegExp(`\\s*${MARK}\\s*(?=[.,;:!?…»”)\\]]|$)`, 'g'), '')
    .replace(new RegExp(`\\s*${MARK}\\s*`, 'g'), ' ');
}

async function abdulBaha() {
  const html = doc(await documents('VybraneAbdulBaha'), 'selections-ab.xhtml');
  const heads = [...html.matchAll(/<h2[^>]*>\s*(\d+)\s*<\/h2>/g)];
  if (heads.length !== 237 || heads.some((h, i) => Number(h[1]) !== i + 1)) throw new Error(`uk: Selections: ${heads.length} sections`);
  const out = [];
  let notes = 0;
  heads.forEach((h, i) => {
    const body = html.slice(h.index + h[0].length, heads[i + 1]?.index ?? html.length);
    const paras = [...body.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((m) => paragraphText(m[1])).filter(Boolean);
    // a wholly parenthesised line is an editorial note ("(Написано спеціально для … «Бахаулла та Нова Ера».)")
    const kept = paras.filter((p) => !/^\(.*\)\.?$/.test(p));
    notes += paras.length - kept.length;
    if (!kept.length) throw new Error(`uk: Selections ${h[1]} empty`);
    out.push({
      paras: kept,
      author: AUTHORS.abdulBaha,
      source: `Вибране з Писань Абдул-Баха, № ${h[1]}`,
      ref: { w: 'selections-abdul-baha', s: h[1] },
      src: sourceOf('uk/VybraneAbdulBaha.epub', 'selections-ab.xhtml'),
    });
  });
  return { texts: out, notes };
}

/* --------------------------------------------------------- Prayer book */

/** Topics left out, as English leaves them out: obligatory prayers, special tablets, the departed, marriage. */
const SKIP_DOCS = new Set(['intro', 'obligatory', 'short', 'medium', 'long', 'general', 'departed', 'marriage', 'occasional', 'ahmad', 'fire-tablet', 'holy-mariner', 'visitation', 'nav']);
const SKIP_HEADING = /Довга молитва про зцілення/;
const OCCASION = { intercalary: 'intercalary', fast: 'fast', nawruz: 'naw-ruz' };
const AUTHOR = /^(Бахаулла|Баб|Абдул-Баха)$/;
/**
 * The prayers of ‘Abdu’l‑Bahá translated in 2021 close each with his name;
 * one name is missing, so two prayers run together. English prints them
 * apart (Additional Prayers Revealed by ‘Abdu’l‑Bahá, 30 and 31): the
 * second starts here.
 */
const STARTS = [/^О Ти, ласкавий Господи! Ці душі — друзі Твої/];
/**
 * Words of direction set in the prayer's own paragraphs ("Що ж до справ
 * його, нехай повторить він дев’ятнадцять разів: …", "Належить тобі
 * сказати:"): left out, as a prayer printed with directions.
 */
const DIRECTION = /нехай (він |вона )?(повторить|промовляє|промовить|читає|скаже)(?!\p{L})|Належить тобі сказати:/u;
/** The words on the Ḥuqúqu’lláh that open its topic: a statement, not a prayer. */
const NOT_DAILY = [/^Хукукулла — істинно великий закон/];

/**
 * A topic's page: its heading, then prayers, each closed by its author's
 * name set to the right. A line set in italics before a prayer is a
 * direction or note: that prayer is left out, as English leaves it out —
 * unless the line says only for whom ‘Abdu’l‑Bahá revealed it ("Явлена для
 * бахаї Канади:") or is a short heading ("Додаткові молитви, відкриті
 * Бахауллою"). Centred lines are headings and notes on the whole topic (the
 * Fast: "В Кітаб-і-Акдас сказано: …"), left out.
 */
async function prayers() {
  const docs = await documents('Molytvy-Bahai');
  const out = [];
  const skipped = { topics: 0, directions: 0 };
  let starts = 0;
  for (const d of docs) {
    const name = d.path.split('/').pop().replace(/\.x?html$/, '');
    const body = d.html.slice(d.html.indexOf('<body'));
    if (SKIP_DOCS.has(name)) {
      skipped.topics += (body.match(/<p[^>]*text-align: right;[^>]*>\s*<em>\s*(Бахаулла|Баб|Абдул-Баха)\s*<\/em>/g) ?? []).length;
      continue;
    }
    let topic = '';
    let sub = '';
    let cur = [];
    let rubric = false;
    let n = 0;
    const close = (author) => {
      if (!cur.length) return;
      n++;
      if (SKIP_HEADING.test(sub) || cur.some((p) => NOT_DAILY.some((re) => re.test(p)))) skipped.topics++;
      else if (rubric || cur.some((p) => DIRECTION.test(p))) skipped.directions++;
      else {
        const t = {
          paras: cur.map((p) => p.replace(VERSE_REF, '')),
          author,
          source: `Молитви Бахаї, ${sub || topic}`,
          ref: { w: BOOK_ID, s: `${name}-${n}` },
          kind: 'prayer',
          src: sourceOf('uk/Molytvy-Bahai.epub', d.path),
        };
        if (OCCASION[name]) t.occasion = OCCASION[name];
        out.push(t);
      }
      cur = [];
      rubric = false;
    };
    for (const m of body.matchAll(/<(h[1-3]|p)\b([^>]*)>([\s\S]*?)<\/\1>/g)) {
      const [, tag, attrs, inner] = m;
      const t = htmlText(inner);
      if (!t) continue;
      const align = (attrs.match(/text-align:\s*(\w+)/) || attrs.match(/align="(\w+)"/) || [])[1] ?? '';
      if (tag === 'h1' || tag === 'h2') {
        if (cur.length) throw new Error(`uk: prayer without author before "${t}" (${name})`);
        [topic, sub] = [t, ''];
      } else if (tag === 'h3') {
        if (cur.length) throw new Error(`uk: prayer without author before "${t}" (${name})`);
        sub = t;
      } else if (align === 'right') {
        if (!AUTHOR.test(t)) throw new Error(`uk: "${t}" set right in ${name}`);
        if (!cur.length) throw new Error(`uk: ${t} with no prayer before it (${name})`);
        close(t);
      } else if (align === 'center') {
        if (cur.length) throw new Error(`uk: centred line inside a prayer: "${t}" (${name})`);
      } else if (/^\s*<(em|i|strong|b)>/.test(inner)) {
        if (/^Явлена для бахаї [^:]+:$/.test(t)) continue; // for whom it was revealed
        if (!cur.length && t.split(' ').length <= 6 && !/[.:!?…)]$/.test(t)) {
          sub = t; // a heading
          continue;
        }
        rubric = true;
      } else {
        // one prayer's last paragraph carries its author's name on a line of its own
        const own = inner.match(/\n\s*(Бахаулла|Баб|Абдул-Баха)\s*$/);
        if (STARTS.some((re) => re.test(t))) {
          starts++;
          close(AUTHORS.abdulBaha);
        }
        if (own) {
          cur.push(htmlText(inner.slice(0, own.index)));
          close(own[1]);
        } else cur.push(t);
      }
    }
    if (cur.length) throw new Error(`uk: prayer without author at the end of ${name}`);
  }
  if (starts !== STARTS.length) throw new Error(`uk: prayer starts found ${starts} of ${STARTS.length}`);
  return { texts: out, skipped };
}

export async function load({ english } = {}) {
  const hw = await hiddenWords();
  const vb = await documents('VybraneBahaullah');
  const gl = await gleanings(english, vb);
  const ab = await abdulBaha();
  const book = await prayers();
  const texts = [...hw, ...gl.texts, ...ab.texts, ...book.texts];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === BOOK_ID);
  // the fill: paragraphs of the tablets not given above
  const fill = tablets(vb, new Set(texts.flatMap((t) => shingles(t.paras.join(' ')))));
  texts.push(...fill.texts);
  const notes = [
    `Потаємні Слова ${hw.length}, Крупини ${gl.texts.length} (${gl.parts} of them parts of a section, not shared), Вибране Абдул-Баха ${ab.texts.length} (${ab.notes} editorial notes left out)`,
    `fill: ${fill.texts.length} paragraphs of Скрижалі з Писань Бахаулли (${fill.left.toGod} left out as addressed to God, ${fill.left.personal} as pointing back or to the one a tablet was sent to, ${fill.left.overlap} as given above)`,
    `Молитви Бахаї: ${book.texts.length} prayers (${book.skipped.topics} left out by topic or as not for the day, ${book.skipped.directions} printed with directions or notes), ${twins} printed word for word in a numbered work`,
  ];
  return { texts, notes };
}
