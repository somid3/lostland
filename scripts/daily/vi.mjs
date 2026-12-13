/**
 * Vietnamese — the library of bahai.org.vn ("Thư viện sách Baha'i"), the
 * site of the Cộng đồng Tôn giáo Baha'i Việt Nam, whose books are published
 * by its National Spiritual Assembly (Hội Đồng Tinh Thần Tôn Giáo Baha'i
 * Việt Nam, as each book's title page says), as PDF:
 *  - Ẩn Ngôn của Đức Baha'u'llah (The Hidden Words, Vietnamese and English
 *    on facing pages: the Vietnamese is read),
 *  - Trích Thánh Thư của Đức Baha'u'llah (= Gleanings),
 *  - Kinh Cầu Nguyện Baha'i (the prayer book),
 *  - Kinh Xác Tín (the Kitáb‑i‑Íqán): paragraphs only to fill the year.
 * The library has none of the Báb's writings ("Chưa có sẵn"), and no
 * Selections from the Writings of ‘Abdu’l‑Bahá or Prayers and Meditations.
 * The site states "© 2023 Cộng đồng Tôn giáo Baha’i Việt Nam" and no terms
 * of use.
 */
import { cached, htmlText, pdfLines, roman, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'vi',
  name: 'Tiếng Việt',
  dir: 'ltr',
  credit: 'bahai-org-vn',
  credits: {
    // the library page and the site's footer
    'bahai-org-vn': { name: 'Thư viện sách Baha’i', publisher: 'Hội Đồng Tinh Thần Tôn Giáo Baha’i Việt Nam', url: 'https://bahai.org.vn/thu-vien/', label: 'bahai.org.vn', notice: '© 2023 Cộng đồng Tôn giáo Baha’i Việt Nam' },
  },
};

const UP = 'https://bahai.org.vn/wp177/wp-content/uploads/';
/** The library's file names are written with decomposed accents (NFD). */
const up = (file) => UP + encodeURI(file.normalize('NFD'));
const PDFS = {
  hiddenWords: ['vi/An-ngon-Anh-Viet-A6.pdf', up('2025/09/An-ngon-Anh-Viet-A6.pdf')],
  gleanings: ['vi/Trich-Thanh-thu-Gleanings.pdf', up('2021/01/Trích-Thánh-thư-của-Dức-Bahaullah-Gleanings.pdf')],
  prayers: ['vi/Kinh-Cau-Nguyen-Bahai.pdf', up('2021/01/KINH-CẦU-NGUYỆN-BAHAI.pdf')],
  iqan: ['vi/Kinh-Xac-tin.pdf', up('2021/01/Kinh-Xác-tín.pdf')],
  // the English Kitáb‑i‑Íqán, only to know which paragraphs Gleanings gives
  iqanEnglish: ['vi/kitab-i-iqan-en.xhtml', 'https://www.bahai.org/library/authoritative-texts/bahaullah/kitab-i-iqan/kitab-i-iqan.xhtml'],
};
const AUTHORS = { bahaullah: 'Đức Baha’u’llah', bab: 'Đức Bab', abdulBaha: 'Đức Abdul-Baha' };

/* ----------------------------------------------------------------- PDF */

/**
 * One line after another. Vietnamese words are not broken at a line's
 * end, but a name joined by hyphens can be ("Ali-" / "Muhammad"): it is
 * joined again, its hyphen kept. A dash set apart (" –") is punctuation.
 */
const joinLine = (text, line) => {
  if (!text) return line.trimStart();
  const a = text.trimEnd();
  return /\p{L}-$/u.test(a) ? `${a}${line.trimStart()}` : `${a} ${line.trimStart()}`;
};
/** Justification spaces. */
const tidy = (s) => s.replace(/\s+/g, ' ').trim();
/**
 * A page's lines, one per row: a justified line can come out in pieces at
 * the same height, and a prayer's first letter is set in another font
 * ("L" + "ạy Thượng Đế…"): pieces that touch are joined without a space.
 * The row keeps the font of its longest piece.
 */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const last = out.at(-1);
    if (last && Math.abs(last.top - l.top) < 2 && l.size === last.size) {
      const touch = l.x0 - last.x1 < 1;
      const font = l.text.trim().length > last.text.trim().length ? l.font : last.font;
      Object.assign(last, { text: touch ? `${last.text.trimEnd()}${l.text.trimStart()}` : `${last.text.trimEnd()} ${l.text.trimStart()}`, x1: Math.max(last.x1, l.x1), font });
      if (touch) last.x0 = Math.min(last.x0, l.x0);
    } else out.push({ ...l });
  }
  return out;
}
const font = (l, f) => l.font.endsWith(f);
/**
 * Justified lines run to the margin (x ≈ 555): a line that stops short
 * after a sentence's end ends a paragraph. (A line can stop a little short
 * mid-sentence: "Hãy đứng lên, và phụng sự / Ngài là…".)
 */
const endsParagraph = (l) => l.x1 < 530 && /[.!?…:;”’)»"]$/.test(l.text.trim());

/* -------------------------------------------------------- Hidden Words */

/**
 * Ẩn Ngôn: two parts ("Phần Tiếng Á Rập - Arabic", "Phần Tiếng Ba Tư -
 * Persian"); each Hidden Word is set in Vietnamese ("1. HỠI CON CỦA TINH
 * THẦN!" and its text), then in English under the same number. The
 * Vietnamese one is kept, as [invocation, text]; its number is left out.
 * The parts' opening words, set in another type or above the first
 * number ("Nhân danh Đấng Hùng biện…"), and the closing words ("Lời kết")
 * are not numbered. A wide space parts one Hidden Word from the next.
 */
async function hiddenWords() {
  await cached(...PDFS.hiddenWords);
  const found = [];
  const seen = { ar: new Set(), fa: new Set() };
  let part = null;
  let cur = null;
  let prev = null;
  for (const page of pdfLines(PDFS.hiddenWords[0])) {
    if (page.page < 3) continue; // the title and the contents
    prev = null;
    for (const l of rows(page.lines)) {
      const t = tidy(l.text);
      if (/^\d+$/.test(t)) continue; // the page's number
      if (font(l, 'F1') || font(l, 'F5')) {
        if (/Arabic/.test(t)) part = 'ar';
        if (/Persian/.test(t)) part = 'fa';
        if (/^Lời kết/.test(t)) part = null;
        cur = null; // a heading, or a part's opening words
        prev = l;
        continue;
      }
      // a wide space (or a page that starts lower down) ends a Hidden Word
      if ((prev && l.top - prev.top > 30) || (!prev && l.top > 40)) cur = null;
      prev = l;
      const m = t.match(/^(\d+)\.\s*(.*)$/);
      if (m && part) {
        const lang = seen[part].has(m[1]) ? 'en' : 'vi';
        seen[part].add(m[1]);
        found.push((cur = { part, no: m[1], lang, invocation: m[2], body: [] }));
        continue;
      }
      if (!cur) continue;
      // the invocation runs on in capitals ("HỠI NHỮNG AI CÓ TRÍ ĐỂ / HIỂU VÀ CÓ TAI ĐỂ NGHE!")
      if (!cur.body.length && !/!$/.test(cur.invocation) && t === t.toUpperCase()) cur.invocation = `${cur.invocation} ${t}`;
      else cur.body.push(t);
    }
  }
  const vi = found.filter((h) => h.lang === 'vi');
  // Vietnamese letters tell the two apart: the invocation shows which one
  // an entry is, and every line of a Vietnamese one is Vietnamese (the
  // English after it, and the Vietnamese lines before Persian no. 48 that
  // follow English no. 47, are not taken)
  const VIET = /[À-ÿĂăĐđĨĩŨũƠơƯư\u1EA0-\u1EF9]/u;
  for (const h of found) {
    if (VIET.test(h.invocation) !== (h.lang === 'vi')) throw new Error(`Ẩn Ngôn: ${h.part} ${h.no} (${h.lang}) is not in the language expected ("${h.invocation}")`);
    if (h.lang === 'vi') for (const line of h.body) if (!VIET.test(line) && line.split(' ').length > 2) throw new Error(`Ẩn Ngôn: ${h.part} ${h.no}: "${line}" is not Vietnamese`);
  }
  const count = { ar: vi.filter((h) => h.part === 'ar').length, fa: vi.filter((h) => h.part === 'fa').length };
  if (count.ar !== 71 || count.fa !== 82) throw new Error(`Ẩn Ngôn: ${count.ar} + ${count.fa} Hidden Words`);
  return vi.map(({ part, no, invocation, body }) => ({
    paras: [tidy(invocation), tidy(body.reduce(joinLine, ''))],
    author: AUTHORS.bahaullah,
    source: `Ẩn Ngôn, ${part === 'ar' ? 'Phần Tiếng Á Rập' : 'Phần Tiếng Ba Tư'}, số ${no}`,
    ref: { w: 'hidden-words', s: `${part}-${no}` },
    kind: 'quote',
  }));
}

/* ----------------------------------------------------------- Gleanings */

/**
 * Trích Thánh Thư (= Gleanings): sections I–CLXVI, each under its Roman
 * number. A paragraph ends with a line that ends it (see endsParagraph);
 * most are also parted by a wider space (a few pages indent them instead).
 * The colophon and the contents follow section CLXVI.
 */
async function gleanings() {
  await cached(...PDFS.gleanings);
  const out = [];
  let cur = null;
  let para = null;
  let prev = null; // the line before, on this page
  let ended = true; // the line before ended a paragraph
  let done = false;
  for (const page of pdfLines(PDFS.gleanings[0])) {
    if (page.page === 1) continue; // the title page
    prev = null;
    for (const l of rows(page.lines)) {
      const t = tidy(l.text);
      if (font(l, 'F2') && l.size < 12) {
        if (/^[IVXLC]+\.$/.test(t)) {
          out.push((cur = { no: t.slice(0, -1), paras: [] }));
          ended = true;
        } else done = true; // "Mục lục": the contents
        prev = l;
        continue;
      }
      if (done || !cur || !font(l, 'F3') || l.size < 12) continue; // page numbers, the colophon
      if (ended || (prev && l.top - prev.top > 20) || l.x0 > 100) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
      ended = endsParagraph(l);
      prev = l;
    }
  }
  return out.map((s) => ({
    paras: s.paras.map((p) => tidy(p.t)),
    author: AUTHORS.bahaullah,
    source: `Trích Thánh Thư của Đức Baha’u’llah, ${s.no}`,
    ref: { w: 'gleanings', s: String(roman(s.no)) },
  }));
}

/* -------------------------------------------------------------- Íqán */

/**
 * Kinh Xác Tín (the Kitáb‑i‑Íqán): paragraphs 1–290, each under its number
 * (as in English). Left out: the foreword, the opening invocation, the
 * part headings, "KẾT THÚC PHẦN THỨ NHẤT" and "Hết" (set centred), the
 * footnotes at a page's foot (after a wide space), the colophon.
 */
async function iqan() {
  await cached(...PDFS.iqan);
  const paras = new Map();
  let no = 0;
  for (const page of pdfLines(PDFS.iqan[0])) {
    if (page.page < 4) continue; // the title, the foreword, the contents
    let prev = null;
    let notes = false;
    for (const l of rows(page.lines)) {
      const t = tidy(l.text);
      if (l.size < 13 || font(l, 'F2') || notes) continue; // page numbers, headings, the colophon
      if (/^\d+$/.test(t) && l.x1 < 100) {
        no = Number(t);
        if (no !== paras.size + 1) throw new Error(`Kinh Xác Tín: paragraph ${no} after ${paras.size}`);
        paras.set(no, '');
        prev = l;
        continue;
      }
      // a wide space: the page's footnotes
      if (prev && l.top - prev.top > 28) {
        notes = true;
        continue;
      }
      prev = l;
      if (l.x0 > 150 || !no) continue; // set centred; the invocation before paragraph 1
      paras.set(no, joinLine(paras.get(no), l.text));
    }
  }
  if (paras.size !== 290) throw new Error(`Kinh Xác Tín: ${paras.size} paragraphs`);
  return [...paras].map(([n, t]) => ({ n, t: tidy(t) }));
}

/** Runs of six words, letters only: to find a passage given twice. */
const shingles = (s) => {
  const w = s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z]+/g, ' ').trim().split(' ');
  return w.slice(0, -5).map((_, i) => w.slice(i, i + 6).join(' '));
};

/**
 * The fill: paragraphs of Kinh Xác Tín. Left out: a paragraph Gleanings
 * gives (Gleanings is in part the Íqán: XIII, XIX, XXII, CXXV…), found by
 * the English texts — a fifth of the English paragraph's words, in runs of
 * six, in English Gleanings — since the two Vietnamese books do not always
 * share a translation; and a paragraph with a number set among its words
 * (a stray paragraph number: "Với 60 những bông hoa").
 */
async function iqanFill(english) {
  const paras = await iqan();
  const html = (await cached(...PDFS.iqanEnglish)).toString('utf8');
  const part = (from, to) =>
    [...html.slice(html.indexOf(from), to ? html.indexOf(to) : undefined).matchAll(/<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => htmlText(m[1]));
  // Part One: the invocation, paragraphs 1–101, "END OF PART ONE"; Part Two: 102–290, "END", the notes
  const en = [...part('>Part One</h2>', '>Part Two</h2>').slice(1, 102), ...part('>Part Two</h2>').slice(0, 189)];
  if (!/^No man shall attain/.test(en[0]) || !/^And now, We beseech/.test(en[100]) || !/^Glorified be our Lord/.test(en[289])) {
    throw new Error('Kitáb‑i‑Íqán (English): its paragraphs are not where expected');
  }
  const gleanings = new Set(english.corpus.filter((t) => t.ref.w === 'gleanings').flatMap((t) => shingles(t.paras.join(' '))));
  const left = { given: [], numbers: [] };
  const out = [];
  for (const { n, t } of paras) {
    const sh = shingles(en[n - 1]);
    if (sh.filter((x) => gleanings.has(x)).length >= sh.length * 0.2) left.given.push(n);
    else if (/\p{L} \d+ \p{L}/u.test(t)) left.numbers.push(n);
    else {
      out.push({
        paras: [t],
        author: AUTHORS.bahaullah,
        source: `Kinh Xác Tín, đoạn ${n}`,
        ref: { w: 'kinh-xac-tin', s: String(n) },
        kind: 'quote',
        fill: true,
      });
    }
  }
  return { fill: out, left };
}

/* --------------------------------------------------------- prayer book */

/**
 * Topics left out, as in English: the obligatory prayers, the prayer for
 * the departed (Tang Lễ), marriage (Hôn Lễ), the special tablets (Ahmad,
 * the Fire Tablet, the Long Healing Prayer, the Tablet of Visitation);
 * here also the tablets that are not prayers (Carmel, the Kitáb‑i‑'Ahd,
 * Riḍván) and the book's opening words. The lists of the feasts and holy
 * days close the book.
 */
const SKIP = /^(Phúc thay cho|Hãy cất tiếng ca|VỀ KINH CẦU NGUYỆN BẮT BUỘC|BẢN KINH CẦU NGUYỆN BẮT BUỘC|TANG LỄ|KINH AHMAD|LỬA THIÊNG|CHỮA BỆNH DÀI|HÔN LỄ|KINH BẢN CARMEL|KINH BẢN GIAO ƯỚC|RIDVAN|VIẾNG NƠI THÁNH)/;
const OCCASIONS = { 'DƯ NHẬT': 'intercalary', 'CHAY GIỚI': 'fast', NAWRUZ: 'naw-ruz' };
/** The author's name under a prayer (set with or without apostrophes, hyphens, dashes around it). */
const SIGNED = { ĐứcBahaullah: AUTHORS.bahaullah, ĐứcBab: AUTHORS.bab, ĐứcAbdulBaha: AUTHORS.abdulBaha };
const authorOf = (t) => SIGNED[t.replace(/[^\p{L}]/gu, '')];
/** A paragraph wholly in brackets: a note or an introduction, not the prayer ("(Thánh Lễ Naw-ruz, 21-3, …)"). */
const BRACKETED = /^\(.*\)[.:]?$/;

/**
 * Kinh Cầu Nguyện Baha'i: topics under headings; each prayer ends with its
 * author's name, set on the right (mostly small). A paragraph starts
 * indented, after a wider space, or after a line that ends it.
 * A paragraph wholly in brackets is a note or an introduction and is left
 * out (as English leaves out "(Naw-Rúz, March 21, is the first day of the
 * Bahá’í year.)"); a line set further in, signed or not, is a saying above
 * a topic's prayers, not a prayer; a prayer on a page with a footnote, or
 * after an unsigned line set further in (a direction), is left out.
 * Every prayer is counted, so `<n>` names the book's n-th prayer.
 */
async function prayerBook() {
  await cached(...PDFS.prayers);
  const out = [];
  const left = { topic: 0, rubric: [], notes: [], cited: [] };
  let topic = '';
  let n = 0;
  let cur = null;
  let para = null;
  let prev = null;
  pages: for (const page of pdfLines(PDFS.prayers[0])) {
    if (page.page < 4) continue; // the title page and the contents
    const lines = rows(page.lines);
    const noted = lines.some((l) => l.size < 10); // a footnote on the page
    prev = null;
    for (const l of lines) {
      const t = tidy(l.text);
      if (font(l, 'F2')) {
        if (/^CÁC LỄ 19 NGÀY/.test(t)) break pages; // the calendar's lists close the book
        topic = t;
        cur = null;
        prev = null;
        continue;
      }
      const skip = SKIP.test(topic);
      if (l.size < 12 || (l.x0 > 400 && authorOf(t))) {
        if (/^\d+$/.test(t) || l.size < 10) continue; // the page's number, a footnote
        if (l.x0 > 300 && authorOf(t)) {
          const paras = (cur?.paras ?? []).map((p) => tidy(p.t));
          const kept = paras.filter((p) => !BRACKETED.test(p));
          if (kept.length && !cur.saying) {
            n++;
            if (skip) left.topic++;
            else if (cur.rubric) left.rubric.push(n);
            else {
              if (kept.length < paras.length) left.notes.push(n);
              out.push({
                paras: kept,
                author: authorOf(t),
                source: 'Kinh Cầu Nguyện Baha’i',
                ref: { w: 'kinh-cau-nguyen', s: String(n) },
                kind: 'prayer',
                ...(OCCASIONS[topic] ? { occasion: OCCASIONS[topic] } : {}),
              });
            }
          }
          cur = null;
          prev = l;
          continue;
        }
        // "-Đức Abdul-Baha, Quảng bá Nền Hòa bình Thế giới, tr. 23": a passage
        // quoted above a topic's prayers, with its source — not a prayer
        if (l.x0 > 250 && /^-.+,/.test(t)) {
          if (!skip && cur?.paras.length) left.cited.push(t.replace(/^-\s*|\s*-$/g, ''));
          cur = null;
          prev = l;
          continue;
        }
        if (!skip) throw new Error(`Kinh Cầu Nguyện: a small line not known, p. ${page.page}: "${t}"`);
        continue;
      }
      if (!cur) {
        cur = { paras: [], rubric: false, saying: false };
        para = null;
      }
      if (noted) cur.rubric = true;
      // a line set further in than any prayer: a saying (signed) or a direction
      if (l.x0 > 130 && l.x1 < 520) {
        if (cur.paras.length && !skip) throw new Error(`Kinh Cầu Nguyện: a line set in within a prayer, p. ${page.page}: "${t}"`);
        cur.saying = true;
        cur.rubric = true;
        prev = l;
        continue;
      }
      if (cur.saying) cur.saying = false; // unsigned: a direction for the prayer below
      const starts = !para || l.x0 > 110 || (prev && l.top - prev.top > 20) || (prev && prev.size >= 12 && endsParagraph(prev));
      if (starts) cur.paras.push((para = { t: '' }));
      para.t = joinLine(para.t, l.text);
      prev = l;
    }
  }
  return { prayers: out, left, numbered: n };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...book.prayers];
  const notes = [];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'kinh-cau-nguyen');
  notes.push(
    `prayer book: ${book.numbered} prayers, ${book.prayers.length - twins} kept, ${twins} more printed word for word in a numbered work; left out: ${book.left.topic} in topics English leaves out, ${book.left.rubric.length} with a direction or a footnote (${book.left.rubric.join(', ') || 'none'}); a note in brackets left out above ${book.left.notes.join(', ') || 'none'}; passages quoted above a topic, not prayers: ${book.left.cited.join('; ') || 'none'}`,
  );
  const fill = await iqanFill(english);
  texts.push(...fill.fill);
  notes.push(
    `fill: ${fill.fill.length} paragraphs of Kinh Xác Tín; left out ${fill.left.given.length} that Gleanings gives (${fill.left.given.join(', ')}), ${fill.left.numbers.length} with a stray number (${fill.left.numbers.join(', ')})`,
  );
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  // paragraphs that do not match English one to one
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const counts = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(counts)}`);
  const FILE = { 'hidden-words': PDFS.hiddenWords, gleanings: PDFS.gleanings, 'kinh-cau-nguyen': PDFS.prayers, 'kinh-xac-tin': PDFS.iqan };
  sourced(texts, (t) => FILE[t.ref.w][0]);
  return { texts: texts.map((t) => ({ ...t, credit: 'bahai-org-vn' })), notes };
}
