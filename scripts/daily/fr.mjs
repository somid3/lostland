/**
 * French — the Bibliothèque Bahá’íe de référence (bibliotheque-bahaie.fr):
 * "la source officielle francophone des écrits Bahá’ís" of the Bahá’ís of
 * France, whose site and domain are, it says, the property of the
 * Assemblée spirituelle nationale des Bahá’ís de France. Its books are PDF
 * files it sets itself (translations of the Commission de traduction):
 *  - Les Paroles cachées (The Hidden Words);
 *  - Florilège d’Écrits de Bahá’u’lláh (= Gleanings, sections I–CLXVI);
 *  - Sélection d’Écrits de ‘Abdu’l-Bahá (= Selections, sections 1–237);
 *  - Vingt-six prières de ‘Abdu’l-Bahá (March 2021): the twenty-six
 *    prayers the Bahá’í World Centre released that month, in the same
 *    order — the last twenty-six of English's Additional Prayers Revealed
 *    by ‘Abdu’l-Bahá (27–52), checked below;
 *  - Jours de souvenance (= Days of Remembrance): its prayers only.
 * The library has no prayer book, no Prayers and Meditations and nothing
 * of the Báb's. Its terms ("Mentions légales", after bahai.org/legal) allow
 * the Content to be used if its intent is not distorted, with the notice
 * « Copyright © Communauté internationale Bahá’íe »; commercial use needs
 * permission first.
 *
 * Three of its prayers are short: Daily shows them in turn, every third
 * day (`spreadPrayers`).
 *
 * The library replaces a book's file when it revises it (the file's name
 * carries the time it was put up): if a download fails, take the book's
 * new address from the library.
 */
import { cached, pdfLines, roman, sourceOf } from './lib.mjs';

export const language = {
  code: 'fr',
  name: 'Français',
  dir: 'ltr',
  credit: 'bibliotheque-bahaie',
  // few prayers (three short ones of its own): spread them as far apart as the year allows
  spreadPrayers: true,
  credits: {
    // the notice the library's terms ask for, with a link to the library
    'bibliotheque-bahaie': {
      name: 'Bibliothèque Bahá’íe de référence',
      publisher: 'Assemblée spirituelle nationale des Bahá’ís de France',
      url: 'https://bibliotheque-bahaie.fr/',
      label: 'bibliotheque-bahaie.fr',
      notice: 'Copyright © Communauté internationale Bahá’íe',
    },
  },
};

const STORE = 'https://vcxfsnyrkpdmbgivigtn.supabase.co/storage/v1/object/public/pdfs/c0571734-a9a2-41f2-858f-4bc2f1d803b8/';
const PDFS = {
  hiddenWords: ['fr/paroles-cachees.pdf', `${STORE}1793349357877-Bahaullah_-_Les_Paroles_cachees.pdf`],
  gleanings: ['fr/florilege.pdf', `${STORE}1797004561069-Bahaullah_-_Florileges_dEcrits.pdf`],
  abdulBaha: ['fr/selection-abdul-baha.pdf', `${STORE}1796989180807-Abdul-Baha_-_Selection_dEcrits.pdf`],
  twentySix: ['fr/vingt-six-prieres.pdf', `${STORE}1792451124136-Abdul-Baha_-_Vingt-six_prieres.pdf`],
  days: ['fr/jours-de-souvenance.pdf', `${STORE}1797005166022-Bahaullah_-_Jours_de_souvenance.pdf`],
};
const AUTHORS = { bahaullah: 'Bahá’u’lláh', abdulBaha: '‘Abdu’l-Bahá' };

/* ----------------------------------------------------------------- PDF */

/**
 * The books set 12-point type: titles are larger, the notes 10 points, the
 * numbers in the margin smaller still. A paragraph starts indented (or set
 * apart further in: a line centred above a prayer); its other lines start
 * at the margin (71 points).
 */
const bold = (l) => /Bold/.test(l.font);
const italic = (l) => /Italic/.test(l.font);
const body = (l) => l.size >= 11 && l.size < 13;
const INDENT = 80;
/** The page number, under the text. */
const folio = (l) => l.top > 780;

/**
 * A page's lines, one per row: a justified line can come out in pieces,
 * and the words in capitals that open a section sit a little higher than
 * the rest of their line (lines of the same size are 16 points apart).
 */
function rows(lines) {
  const out = [];
  for (const l of lines) {
    const row = out.findLast((r) => r.size === l.size && Math.abs(r.top - l.top) < 8);
    if (row) row.pieces.push(l);
    else out.push({ ...l, pieces: [l] });
  }
  return out.map(({ pieces, ...row }) => {
    const ps = pieces.sort((a, b) => a.x0 - b.x0);
    return { ...row, text: ps.map((p) => p.text.trim()).join(' '), x0: ps[0].x0, x1: Math.max(...ps.map((p) => p.x1)), font: ps[0].font };
  });
}

/**
 * Every line of a book, page by page, without the page numbers and
 * without the last page (who translated it, and the file's date).
 */
function* bookLines(file) {
  for (const page of pdfLines(file)) {
    const lines = rows(page.lines);
    if (lines.some((l) => /^Version électronique/.test(l.text.trim()))) continue;
    for (const l of lines) if (!folio(l)) yield l;
  }
}

/**
 * One line after another. These books break no word at a line's end: a
 * line that ends with a hyphen ends with a dash ("illuminé-"), so lines
 * are always joined with a space.
 */
const joinLine = (text, line) => (text ? `${text.trimEnd()} ${line.trimStart()}` : line.trim());

/**
 * What the PDF's text adds to the printed words: a space where a footnote
 * number was taken out before a comma or a full stop ("sacré¹." comes out
 * "sacré ."), a capital Q set apart from the rest of a word in capitals
 * at a section's start ("Q UICONQUE"), and runs of spaces.
 */
const tidy = (s) =>
  s
    .replace(/\s+/g, ' ')
    .replace(/ ([,.])(?=\s|$|[»”)])/g, '$1')
    .replace(/(^|[\s«“])Q (U\p{Lu})/gu, '$1Q$2')
    .trim();

/**
 * Numbered sections: a bold line gives a section's number (`heading`
 * returns it, or null); the part a section is in is the last large bold
 * title above it. Stops at the notes.
 */
function sections(file, heading) {
  const out = [];
  let part = '';
  let cur = null;
  let para = null;
  for (const l of bookLines(file)) {
    const t = l.text.trim();
    if (bold(l) && l.size > 15) {
      if (t === 'Notes') break;
      part = t;
      cur = null;
      continue;
    }
    const no = bold(l) ? heading(t) : null;
    if (no) {
      out.push((cur = { no, part, paras: [], italics: [] }));
      para = null;
      continue;
    }
    if (!cur || bold(l) || !body(l)) continue;
    if (!para || l.x0 > INDENT) cur.paras.push((para = { t: '' }));
    para.t = joinLine(para.t, l.text);
    if (italic(l)) cur.italics.push(cur.paras.length - 1);
  }
  return out.map((s) => ({ ...s, paras: s.paras.map((p) => tidy(p.t)), italics: [...new Set(s.italics)] }));
}

/* --------------------------------------------------------------- books */

/**
 * Les Paroles cachées: "Première partie" (revealed in Arabic) and "Seconde
 * partie" (in Persian). A Hidden Word opens with its invocation in
 * capitals, set indented, its number in the margin beside it; the
 * invocation runs to its "!", the text follows from the margin — kept as
 * [invocation, text] like the other editions. The prologue, the epilogue
 * and the lines that introduce some of the Persian ones are left out: they
 * are set in italics, all but one ("À la troisième des lignes les plus
 * sacrées…", before the Persian 48), which follows the 47th as a
 * paragraph of its own, starting at the margin under a line that ends
 * short.
 */
async function hiddenWords() {
  await cached(...PDFS.hiddenWords);
  const found = [];
  let part = null;
  let cur = null;
  for (const page of pdfLines(PDFS.hiddenWords[0])) {
    const lines = rows(page.lines);
    const numbers = lines.filter((l) => l.size < 10 && l.x0 < 60 && /^\d+$/.test(l.text.trim()));
    for (const l of lines) {
      const t = l.text.trim();
      if (folio(l) || /^Version électronique/.test(t)) continue;
      if (bold(l)) {
        if (t === 'Première partie') part = 'ar';
        if (t === 'Seconde partie') part = 'fa';
        cur = null;
        continue;
      }
      if (!part || !body(l)) continue;
      if (italic(l) || t === '~') {
        cur = null;
        continue;
      }
      const no = l.x0 > INDENT && numbers.find((n) => Math.abs(n.top - l.top) < 6);
      if (no) found.push((cur = { part, no: no.text.trim(), lines: [] }));
      if (cur) cur.lines.push(l);
    }
  }
  return found.map(({ part, no, lines }) => {
    const end = lines.slice(0, 3).findIndex((l) => /!$/.test(l.text.trim()));
    if (end < 0) throw new Error(`Paroles cachées: no invocation in ${part}-${no}`);
    const paras = [lines.slice(0, end + 1).reduce((s, l) => joinLine(s, l.text), '')];
    let prev = null;
    for (const l of lines.slice(end + 1)) {
      if (prev && prev.x1 < 480 && l.x0 < INDENT) break; // a paragraph that introduces the next one
      if (paras.length === 1 || l.x0 > INDENT) paras.push('');
      paras[paras.length - 1] = joinLine(paras.at(-1), l.text);
      prev = l;
    }
    return {
      paras: paras.map(tidy),
      author: AUTHORS.bahaullah,
      source: `Les Paroles cachées, ${part === 'ar' ? 'de l’arabe' : 'du persan'}, n° ${no}`,
      ref: { w: 'hidden-words', s: `${part}-${no}` },
      kind: 'quote',
      src: sourceOf(PDFS.hiddenWords[0]),
    };
  });
}

/** Florilège d’Écrits de Bahá’u’lláh (= Gleanings): sections "– I –" to "– CLXVI –". */
async function gleanings() {
  await cached(...PDFS.gleanings);
  const heading = (t) => t.match(/^–\s+([IVXLC]+)\s+–$/)?.[1] ?? null;
  return sections(PDFS.gleanings[0], heading).map((s) => ({
    paras: s.paras,
    author: AUTHORS.bahaullah,
    source: `Florilège d’Écrits de Bahá’u’lláh, ${s.no}`,
    ref: { w: 'gleanings', s: String(roman(s.no)) },
    src: sourceOf(PDFS.gleanings[0]),
  }));
}

/**
 * Sélection d’Écrits de ‘Abdu’l-Bahá: sections "– 1 –" to "– 237 –", after
 * the preface. A refrain set in italics in a section is part of its text.
 * As in English, the sections printed with directions or notes are left
 * out (the build drops the ones English drops).
 */
async function abdulBaha() {
  await cached(...PDFS.abdulBaha);
  const heading = (t) => t.match(/^–\s+(\d+)\s+–$/)?.[1] ?? null;
  return sections(PDFS.abdulBaha[0], heading).map((s) => ({
    paras: s.paras,
    author: AUTHORS.abdulBaha,
    source: `Sélection d’Écrits de ‘Abdu’l-Bahá, n° ${s.no}`,
    ref: { w: 'selections-abdul-baha', s: s.no },
    src: sourceOf(PDFS.abdulBaha[0]),
  }));
}

/**
 * Vingt-six prières de ‘Abdu’l-Bahá: prayers "- 1 -" to "- 26 -". A line
 * centred above a prayer ("Il est Dieu.") is its first paragraph, as in
 * English; the last prayer is in verse, a line a paragraph, as in English.
 * They are the twenty-six prayers the Bahá’í World Centre released in
 * March 2021, in the same order, which English gives as Additional Prayers
 * Revealed by ‘Abdu’l-Bahá 27–52: each one has as many paragraphs as
 * English's (checked here), and all twenty-six openings were compared by
 * hand ("Il est Dieu. Ô toi qui, en adoration, tournes autour du Lieu…" =
 * "He is God. O thou who circlest in adoration about the Spot…"; "Ô
 * invisible Ami !…" = "O Thou unseen Friend!…"; … "Ô si généreux, si plein
 * de grâce, toi Seigneur," = "O Lord so rich in bounty, so replete with
 * grace,").
 */
const FIRST_OF_26 = 27;
async function twentySix(english) {
  await cached(...PDFS.twentySix);
  const heading = (t) => t.match(/^-\s+(\d+)\s+-$/)?.[1] ?? null;
  const found = sections(PDFS.twentySix[0], heading);
  if (found.length !== 26 || found.some((s, i) => Number(s.no) !== i + 1)) throw new Error(`Vingt-six prières: ${found.length} prayers`);
  const en = new Map(english.corpus.filter((t) => t.ref.w === 'additional-prayers-abdul-baha').map((t) => [t.ref.s, t]));
  return found.map((s) => {
    const s2 = String(Number(s.no) + FIRST_OF_26 - 1);
    const e = en.get(s2);
    if (!e) throw new Error(`Vingt-six prières ${s.no}: English has no Additional Prayer ${s2}`);
    if (e.paras.length !== s.paras.length) throw new Error(`Vingt-six prières ${s.no}: ${s.paras.length} paragraphs, English ${s2} ${e.paras.length}`);
    return {
      paras: s.paras,
      author: AUTHORS.abdulBaha,
      source: `Vingt-six prières de ‘Abdu’l-Bahá, n° ${s.no}`,
      ref: { w: 'additional-prayers-abdul-baha', s: s2 },
      kind: 'prayer',
      src: sourceOf(PDFS.twentySix[0]),
    };
  });
}

/**
 * Jours de souvenance: forty-five extracts for the holy days, "- 1 -" to
 * "- 45 -", under each day's title; a line in italics centred above an
 * extract ("Il est le Tout-Puissant.") is its first paragraph. Only its
 * prayers are taken — the extracts addressed to God from beginning to end
 * and no longer than a prayer Daily shows (520 words): n° 1 and 5
 * (Naw-Rúz), 8, 13, 18, 19 and 20 (Riḍván). Left out: the tablets, the
 * Tablet of Visitation (33), the longer prayers (2, 3, 11, 14, 15, 17, 22)
 * and n° 41, a prayer that tells, halfway, of the day it was revealed. The
 * first is the prayer for Naw-Rúz that English prints in Prayers and
 * Meditations (XLVI) and in its prayer book: the same five paragraphs,
 * under the line above them ("Ô mon Dieu, sois loué d’avoir fait de
 * Naw-Rúz un jour de fête pour ceux qui ont observé le jeûne par amour
 * pour toi…" = "Praised be Thou, O my God, that Thou hast ordained
 * Naw-Rúz as a festival unto those who have observed the fast for love of
 * Thee…").
 */
const PRAYERS_OF_DAYS = ['1', '5', '8', '13', '18', '19', '20'];
const SAME_AS = { 1: { w: 'prayers-meditations', s: '46' } };
async function daysOfRemembrance(english) {
  await cached(...PDFS.days);
  const heading = (t) => t.match(/^-\s+(\d+)\s+-$/)?.[1] ?? null;
  const found = sections(PDFS.days[0], heading);
  if (found.length !== 45 || found.some((s, i) => Number(s.no) !== i + 1)) throw new Error(`Jours de souvenance: ${found.length} extracts`);
  const pm46 = english.corpus.find((t) => t.ref.w === 'prayers-meditations' && t.ref.s === '46');
  const first = found[0];
  if (first.paras.length !== pm46.paras.length + 1) throw new Error(`Jours de souvenance 1: ${first.paras.length} paragraphs, Prayers and Meditations XLVI ${pm46.paras.length} (+1)`);
  return found
    .filter((s) => PRAYERS_OF_DAYS.includes(s.no))
    .map((s) => ({
      paras: s.paras,
      author: AUTHORS.bahaullah,
      source: `Jours de souvenance, ${s.part}, n° ${s.no}`,
      ref: SAME_AS[s.no] ?? { w: 'jours-de-souvenance', s: s.no },
      kind: 'prayer',
      src: sourceOf(PDFS.days[0]),
      ...(s.part === 'Naw-Rúz' ? { occasion: 'naw-ruz' } : {}),
    }));
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const texts = [
    ...(await hiddenWords()),
    ...(await gleanings()),
    ...(await abdulBaha()),
    ...(await twentySix(english)),
    ...(await daysOfRemembrance(english)),
  ];
  const notes = [];
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  // paragraphs that do not match English one to one
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const counts = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(counts)}`);
  return { texts: texts.map((t) => ({ ...t, credit: 'bibliotheque-bahaie' })), notes };
}
