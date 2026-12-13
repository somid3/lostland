/**
 * Dutch — the Bahá’í-referentiebibliotheek (bahai-referentiebibliotheek.nl),
 * "de officiële online-bron van Nederlandstalige Bahá’í-geschriften" of the
 * Bahá’í-gemeenschap Nederland, as Word documents (.docx) of the Bahá’í
 * Uitgeverij Nederland:
 *  - De Verborgen Woorden (The Hidden Words);
 *  - Bloemlezing uit de Geschriften van Bahá’u’lláh (= Gleanings: "Voor deze
 *    editie is de paragraaf-indeling van de Engelstalige uitgave aangehouden");
 *  - Bahá’í-gebeden (the prayer book: "een rechtstreekse vertaling van Bahá’í
 *    Prayers (Bahá’í Publishing Trust, Wilmette USA, 2013)", with prayers from
 *    other sources, whose sources its endnotes name);
 *  - Bahá’í-gebeden, nieuw vertaalde gebeden (newly translated prayers of
 *    Bahá’u’lláh and ‘Abdu’l‑Bahá, from the Additional Prayers);
 *  - to fill the year only: Tafelen van Bahá’u’lláh (Tablets of Bahá’u’lláh
 *    revealed after the Kitáb-i-Aqdas).
 * Terms (bahai-referentiebibliotheek.nl/copyright): use is allowed with the
 * notice “Copyright © Bahá’í-gemeenschap Nederland” and a link; commercial
 * use needs permission first. The books say "Alle rechten voorbehouden".
 */
import { cached, roman, sourced } from './lib.mjs';
import { dutchDocx, dutchEndnotes } from './nl-docx.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'nl',
  name: 'Nederlands',
  dir: 'ltr',
  credit: 'bahai-nl',
  credits: {
    // the notice the site's terms ask for, with a link to the library
    'bahai-nl': { name: 'Bahá’í-referentiebibliotheek', publisher: 'Bahá’í-gemeenschap Nederland', url: 'https://bahai-referentiebibliotheek.nl/', label: 'bahai-referentiebibliotheek.nl', notice: 'Copyright © Bahá’í-gemeenschap Nederland' },
  },
};

const UP = 'https://bahai-referentiebibliotheek.nl/wp-content/uploads/';
const DOCS = {
  hiddenWords: ['nl/Bahaullah-De-Verborgen-Woorden-20150101.docx', `${UP}2023/09/Bahaullah-De-Verborgen-Woorden-20150101.docx`],
  gleanings: ['nl/Bahaullah-Bloemlezing-uit-de-Geschriften-20071211.docx', `${UP}2023/12/Bahaullah-Bloemlezing-uit-de-Geschriften-20071211.docx`],
  prayers: ['nl/Bahai-gebeden-20201013.docx', `${UP}2023/09/Bahai-gebeden-20201013.docx`],
  newPrayers: ['nl/Bahai-gebeden-nieuw-vertaald-20220119.docx', `${UP}2023/12/Bahai-gebeden-nieuw-vertaald-20220119.docx`],
  tablets: ['nl/Bahaullah-Tafelen-van-Bahaullah-20220105.docx', `${UP}2023/12/Bahaullah-Tafelen-van-Bahaullah-20220105.docx`],
};
const BAHAULLAH = 'Bahá’u’lláh';
/** The authors as the books sign the prayers (apostrophes are typed several ways). */
const AUTHORS = [
  [/^bah[aá]\W?u\W?ll[aá]h$/i, BAHAULLAH],
  [/^\W?abdu\W?l\W?bah[aá]$/i, '‘Abdu’l-Bahá'],
  [/^(de )?b[aá]b$/i, 'De Báb'],
];
const authorOf = (s) => AUTHORS.find(([re]) => re.test(s.trim()))?.[1];

/**
 * A word the layout of an earlier edition broke at a line's end, left in
 * the text ("Zijn Boodschap- pers"), is joined; a Dutch word cut short
 * before "en", "of" or "tot" ("avond- en ochtendstond") is not broken.
 */
const unbreak = (t) => t.replace(/(\p{Ll})- (?!(?:en|of|tot)\b)(\p{Ll})/gu, '$1$2');
const read = (buf) => dutchDocx(buf).map((p) => ({ ...p, t: unbreak(p.t) }));
const docx = async ([file, url]) => read(await cached(file, url));

/* -------------------------------------------------------- Hidden Words */

/**
 * De Verborgen Woorden: "Deel I ‑ uit het Arabisch", "Deel II ‑ uit het
 * Perzisch"; each Hidden Word is its number and invocation on one line
 * ("1 O ZOON VAN GEEST!") and its text below — kept as [invocation, text],
 * the invocation in capitals as the book sets it. The parts' opening and
 * closing words and the lines between some Persian Hidden Words are set in
 * italics and left out; so is the afterword (Nawoord).
 */
async function hiddenWords() {
  const out = [];
  const count = { ar: 0, fa: 0 };
  let part = null;
  let cur = null;
  for (const p of await docx(DOCS.hiddenWords)) {
    const head = p.t.match(/^Deel (II?) ‑ uit het (Arabisch|Perzisch)$/);
    if (head) {
      part = head[1] === 'I' ? 'ar' : 'fa';
      cur = null;
      continue;
    }
    if (part && /^Nawoord/.test(p.t)) break;
    if (!part || !p.t || p.italic) continue;
    const item = p.t.match(/^(\d+) (\S.*!)$/);
    if (item) {
      if (Number(item[1]) !== ++count[part]) throw new Error(`De Verborgen Woorden: ${part} ${item[1]} after ${count[part] - 1}`);
      out.push((cur = { part, no: item[1], paras: [item[2]] }));
    } else if (cur) {
      if (cur.paras.length > 1) throw new Error(`De Verborgen Woorden: ${cur.part} ${cur.no} has a third paragraph`);
      cur.paras.push(p.t);
    }
  }
  if (count.ar !== 71 || count.fa !== 82 || out.some((h) => h.paras.length !== 2)) throw new Error(`De Verborgen Woorden: ${count.ar} + ${count.fa}`);
  return out.map(({ part, no, paras }) => ({
    paras,
    author: BAHAULLAH,
    source: `De Verborgen Woorden, ${part === 'ar' ? 'uit het Arabisch' : 'uit het Perzisch'}, nr. ${no}`,
    ref: { w: 'hidden-words', s: `${part}-${no}` },
    kind: 'quote',
  }));
}

/* ------------------------------------------------------------ Gleanings */

/**
 * Bloemlezing uit de Geschriften van Bahá’u’lláh: sections I–CLXVI, each
 * opening with its number ("XIV. De goddelijke Lentetijd is gekomen…"),
 * under five part headings. The document has no heading for CLXII: it runs
 * on in CLXI from the paragraph that opens it in English ("De Albarmhartige
 * heeft de mens het gezichtsvermogen geschonken…" = "The All-Merciful hath
 * conferred upon man the faculty of vision…"), and the sections after it
 * are numbered one less (CLXII–CLXV for CLXIII–CLXVI). CLXI is parted again
 * and the four renumbered; their paragraphs are checked against English.
 */
const PARTED = { 161: 4 };
async function gleanings(english) {
  const found = [];
  let cur = null;
  for (const p of await docx(DOCS.gleanings)) {
    if (!p.t) continue;
    const m = p.t.match(/^([IVXLC]+)\. (\S.*)$/);
    if (m && roman(m[1]) === found.length + 1) {
      found.push((cur = { no: roman(m[1]), paras: [m[2]] }));
    } else if (/^Kop/.test(p.style)) cur = null; // a part's heading
    else if (cur) cur.paras.push(p.t);
  }
  if (found.length !== 165) throw new Error(`Bloemlezing: ${found.length} sections`);
  const out = [];
  for (const s of found) {
    const at = PARTED[s.no];
    if (at) out.push({ no: s.no, paras: s.paras.slice(0, at) }, { no: s.no + 1, paras: s.paras.slice(at) });
    else out.push({ no: s.no > 161 ? s.no + 1 : s.no, paras: s.paras });
  }
  const en = new Map(english.corpus.filter((t) => t.ref.w === 'gleanings').map((t) => [t.ref.s, t.paras.length]));
  for (const no of [161, 162, 163, 164, 165]) {
    const n = out.find((s) => s.no === no)?.paras.length;
    if (n !== en.get(String(no))) throw new Error(`Bloemlezing: section ${no} does not match English (${n} paragraphs, English ${en.get(String(no))})`);
  }
  return out.map((s) => ({
    paras: s.paras,
    author: BAHAULLAH,
    source: `Bloemlezing uit de Geschriften van Bahá’u’lláh, ${toRoman(s.no)}`,
    ref: { w: 'gleanings', s: String(s.no) },
  }));
}
function toRoman(n) {
  const r = [[100, 'C'], [90, 'XC'], [50, 'L'], [40, 'XL'], [10, 'X'], [9, 'IX'], [5, 'V'], [4, 'IV'], [1, 'I']];
  let s = '';
  for (const [v, l] of r) while (n >= v) (s += l), (n -= v);
  return s;
}

/* ---------------------------------------------------------- prayer book */

const PARTS = { 'Verplichte gebeden': 'obligatory', 'Algemene gebeden': 'general', 'Gebeden voor bijzondere gelegenheden': 'occasional', 'Speciale Tafelen': 'special', Verantwoording: 'end' };
/** Topics left out, as in English: Huwelijk (marriage), Overledenen (the departed). */
const SKIP_TOPICS = new Set(['Huwelijk', 'Overledenen']);
/** Left out as English leaves it out: the Long Healing Prayer (a special tablet). */
const SKIP_SUBTOPICS = new Set(['Het lange genezingsgebed']);
const OCCASIONS = { 'Naw-Rúz': 'naw-ruz', Schrikkeldagen: 'intercalary', Vasten: 'fast' };
/** An endnote naming a whole section of Prayers and Meditations (not "(gedeelte)", a part). */
const MEDITATION = /^Prayers and Meditations, nr\. (\d+)$/;

/**
 * Bahá’í-gebeden: parts and topics (Kop1), the prayers numbered (Kop2:
 * "12", "230a"), each signed below (Bijschrift). Directions and notes for a
 * prayer are set in italics before it or within it ("Laat eenieder die…
 * dit gebed dag en nacht reciteren:"), or as a line above its number
 * ("Geopenbaard aan de bahá’ís van Canada", the prayers of the Tablets of
 * the Divine Plan, which English leaves out for the same line): as in
 * English, such a prayer is left out; so are the obligatory prayers, the
 * special tablets, and the topics and sub-topics above. A topic's
 * introduction, set as a sub-heading (Kop3), belongs to no prayer. `<n>` is
 * the book's own number.
 *
 * Prayers the book took from other works carry an endnote naming the
 * source. One that names a section of Prayers and Meditations ("Prayers and
 * Meditations, nr. 2") and gives all of it — as many paragraphs as English,
 * each the same paragraph (checked by reading: 2, 80, 94, 113, 117, 161) —
 * is that section, named as English names it (there is no Dutch Prayers and
 * Meditations to name it otherwise). One that gives part of a section (4,
 * 58, 102, and 176 "(gedeelte)") keeps the book's name.
 */
async function prayerBook(english) {
  const buf = await cached(...DOCS.prayers);
  const ps = read(buf);
  const endnotes = dutchEndnotes(buf);
  const items = [];
  let part = null;
  let topic = '';
  let sub = '';
  let item = null;
  let noted = false; // a direction or note set since the last prayer
  // from the first part's heading in the text (not the contents)
  for (const p of ps.slice(ps.findIndex((q) => q.style === 'Kop1' && q.t === 'Verplichte gebeden'))) {
    if (!p.t) continue;
    if (p.style === 'Kop1') {
      if (PARTS[p.t]) part = PARTS[p.t];
      else topic = p.t;
      if (part === 'end') break;
      sub = '';
      item = null;
      noted = false;
      continue;
    }
    if (p.style === 'Kop2') {
      if (/^\d+[a-z]?$/.test(p.t)) {
        items.push((item = { no: p.t, part, topic, sub, paras: [], noted, sources: [] }));
        noted = false;
      } else noted = true; // a note above a prayer ("Geopenbaard aan de bahá’ís van…"), as English takes it
      continue;
    }
    if (p.style === 'Bijschrift') {
      if (item && p.t) item.author = p.t;
      item = null;
      continue;
    }
    if (p.style === 'Kop3' || p.style === 'Plattetekst2') continue; // a topic's introduction
    if (p.italic) {
      if (item) item.noted = true;
      else noted = true;
      continue;
    }
    if (!item) {
      if (p.bold || p.style === 'opening') sub = p.t; // a sub-topic ("Middernacht")
      else noted = true;
      continue;
    }
    item.paras.push(p.t);
    item.sources.push(...p.endnotes.map((id) => endnotes[id]));
  }
  const en = new Map(english.corpus.filter((t) => t.ref.w === 'prayers-meditations').map((t) => [t.ref.s, t]));
  const out = [];
  const left = { noted: [], skipped: 0, part: [] };
  for (const it of items) {
    if (it.part !== 'general' && it.part !== 'occasional') continue;
    if (SKIP_TOPICS.has(it.topic) || SKIP_SUBTOPICS.has(it.sub)) {
      left.skipped++;
      continue;
    }
    if (it.noted) {
      left.noted.push(it.no);
      continue;
    }
    const author = authorOf(it.author ?? '');
    if (!author || !it.paras.length) throw new Error(`Bahá’í-gebeden: prayer ${it.no} signed "${it.author}"`);
    const pm = it.sources.map((s) => s?.match(MEDITATION)?.[1]).find(Boolean);
    const whole = pm && en.get(pm)?.paras.length === it.paras.length;
    if (pm && !whole) left.part.push(`${it.no} (P&M ${pm}: ${it.paras.length} of ${en.get(pm)?.paras.length} paragraphs)`);
    out.push({
      paras: it.paras,
      author,
      source: `Bahá’í-gebeden, nr. ${it.no}`,
      ref: whole ? { w: 'prayers-meditations', s: pm } : { w: 'bahai-gebeden', s: it.no },
      kind: 'prayer',
      ...(OCCASIONS[it.topic] ? { occasion: OCCASIONS[it.topic] } : {}),
    });
  }
  return { prayers: out, numbered: items.length, left };
}

/**
 * Bahá’í-gebeden, nieuw vertaalde gebeden: prayers numbered "– 1 –" to
 * "– 62 –", each signed below (in italics, as its opening line "Hij is
 * God!" is). Left out: one that is a direction ("Laat hij…
 * negentienmaal herhalen: …"). The one set in verse (nr. 62) keeps its
 * lines, each a paragraph, as English gives the same prayer.
 */
async function newPrayers() {
  const out = [];
  const left = [];
  let item = null;
  const ps = await docx(DOCS.newPrayers);
  for (const p of ps.slice(ps.findIndex((q) => q.style === 'Eindnoottekst'))) {
    if (!p.t) continue;
    const no = p.t.match(/^– (\d+) –$/)?.[1];
    if (no) {
      if (Number(no) !== out.length + 1) throw new Error(`nieuw vertaalde gebeden: ${no} after ${out.length}`);
      out.push((item = { no, paras: [] }));
    } else if (item && authorOf(p.t)) {
      item.author = authorOf(p.t);
      item = null;
    } else if (item) item.paras.push(p.t);
  }
  if (out.length !== 62 || out.some((t) => !t.author)) throw new Error(`nieuw vertaalde gebeden: ${out.length} prayers`);
  const kept = [];
  for (const t of out) {
    if (t.paras.some((p) => /^Laat (hij|zij)\b/.test(p))) {
      left.push(t.no);
      continue;
    }
    kept.push({ paras: t.paras, author: t.author, source: `Bahá’í-gebeden, nieuw vertaalde gebeden, nr. ${t.no}`, ref: { w: 'nieuw-vertaalde-gebeden', s: t.no }, kind: 'prayer' });
  }
  return { prayers: kept, left };
}

/* ----------------------------------------------------------- the fill */

/** Letters alone, in runs of four words: to find a passage given twice. */
const shingles = (s) => {
  const w = s.toLowerCase().replace(/[^\p{L}]+/gu, ' ').trim().split(' ');
  return w.slice(0, -3).map((_, i) => w.slice(i, i + 4).join(' '));
};
/** Addressed to God (a prayer, not a quote): "U", "Uw", "Gij" in capitals within a sentence. */
const ADDRESSED = /^(O (God|Heer|mijn God|mijn Heer|Gij)\b|Glorie zij U|Lof zij U|Ere zij U|Verheerlijkt zij|Geprezen zijt Gij|Ik smeek U)|[\p{L},;–] (U|Uw|Gij)\b/u;
/** A paragraph that points back to what went before it, or leads into a quotation. */
const POINTS_BACK = /^(En |Maar |Doch |Want |Dus |Daarom|Derhalve|Bovendien|Evenzo|Ook |Aldus|Zo |Weet bovendien|Op een andere plaats|Als dit punt|Dit zijn |Deze (glorierijke|verheven)|Wat betreft|Wat uw|Na |Ten (eerste|tweede|derde|vierde|vijfde|zesde)|In antwoord op|Ik zal ook|We zullen u verhalen|[“"‘])|^[^.!?]*\b(bovendien|dit onderwerp|deze kwestie)\b|\b(voornoemde|bovengenoemde|bovenvermelde|volgende (passage|woorden))\b/;
/**
 * Letters and greetings to the one the tablet was sent to ("uw brief",
 * "breng Mijn groeten over"), blessings that close a tablet, and the words
 * of Bahá’u’lláh's secretary in whose name some tablets were written ("deze
 * nederige dienaar"; Holy Writ too, as the book's note says, but not a
 * day's quote without the tablet around it).
 */
const PERSONAL = /\bbrie(f|ven)\b|\bgroeten\b|\buw (naam|moeder|broer|dichtkunst|voornemen)\b|^(Moge (Zijn|Mijn|de) (glorie|heerlijkheid)|(Zijn|Mijn) glorie ruste|De (glorie|heerlijkheid)\b[^.!?]*\bruste op u\b|Zegen en vrede)|\b[Dd]eze (nederige|deemoedige)\b|\bdeze dienaar\b/;
/** A paragraph that ends a sentence: not a lead-in to the heading below it. */
const ENDS = /[.!?][”’"]?$/;

/**
 * Tafelen van Bahá’u’lláh, to fill the year: the tablets (Kop2: number and
 * name), some in parts under their own headings (Kop4: "De tweede Blijde
 * Tijding", "Het eerste Ṭaráz", "eerste blad"…). A part is a text of its
 * own; a tablet without parts gives its paragraphs. Left out: the lines
 * above a tablet and notes (Plattetekst, Voetnoottekst, a paragraph in
 * square brackets), a part that opens in its heading's sentence (a small
 * letter: "De eerste Blijde Tijding / die het Moederboek…"), a paragraph
 * that leads into a heading or quotation or points back, one addressed to
 * God, the personal lines above, and any passage given in the texts above (a fifth of its
 * words, in runs of four, found there: Lawḥ-i-Karmil is the Bloemlezing's
 * section XI; the prayer for the Hands of the Cause is in the prayer book).
 * The sources list at the end (Bronvermelding) is not text.
 */
async function tablets(given) {
  const ps = await docx(DOCS.tablets);
  const units = [];
  let tablet = null;
  let name = '';
  let unit = null;
  let label = '';
  for (const p of ps.slice(ps.findIndex((q) => q.style === 'Kop2' && q.t === '1'))) {
    if (!p.t) continue;
    if (p.style === 'Kop2') {
      if (p.t === 'Bronvermelding') break;
      if (/^\d+$/.test(p.t)) tablet = Number(p.t);
      else name = p.t;
      unit = null;
      label = '';
      continue;
    }
    if (p.style === 'Kop5') {
      name = `${name} ${p.t}`;
      continue;
    }
    if (p.style === 'Kop4') {
      label = p.t;
      units.push((unit = { tablet, name, label, paras: [], whole: true }));
      continue;
    }
    if (p.style !== '' || p.center || /^\[.*\]$/.test(p.t)) continue; // a tablet's opening lines, a note
    if (unit?.whole) unit.paras.push(p.t);
    else units.push({ tablet, name, label: '', paras: [p.t], whole: false });
  }
  const n = {};
  const out = [];
  let overlap = 0;
  for (const u of units) {
    n[u.tablet] = (n[u.tablet] || 0) + 1;
    const all = u.paras.join(' ');
    if (/^\p{Ll}/u.test(all) || ADDRESSED.test(all) || POINTS_BACK.test(all) || PERSONAL.test(all) || !u.paras.every((p) => ENDS.test(p))) continue;
    const sh = shingles(u.paras.join(' '));
    if (sh.filter((s) => given.has(s)).length > sh.length * 0.2) {
      overlap++;
      continue;
    }
    out.push({
      paras: u.paras,
      author: BAHAULLAH,
      source: `Tafelen van Bahá’u’lláh, ${u.name}${u.label ? `, ${u.label}` : ''}`,
      ref: { w: 'tafelen-van-bahaullah', s: `${u.tablet}.${n[u.tablet]}` },
      kind: 'quote',
      fill: true,
    });
  }
  return { fill: out, overlap };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const book = await prayerBook(english);
  const added = await newPrayers();
  const texts = [...(await hiddenWords()), ...(await gleanings(english)), ...book.prayers, ...added.prayers];
  const notes = [];
  // a passage printed in two works (Bloemlezing XLII is Hidden Word Persian
  // 77, word for word) is one day's quote, under the name of the work
  // English names first (the Hidden Words): the copy would show the same
  // words on a second day
  const quotes = texts.filter((t) => t.ref.w === 'hidden-words' || t.ref.w === 'gleanings');
  const sets = new Map(quotes.map((t) => [t, new Set(shingles(t.paras.join(' ')))]));
  const twice = [];
  for (const g of quotes.filter((t) => t.ref.w === 'gleanings')) {
    const b = sets.get(g);
    for (const h of quotes.filter((t) => t.ref.w === 'hidden-words')) {
      const a = sets.get(h);
      let n = 0;
      for (const x of a) if (b.has(x)) n++;
      if (n > 0.9 * Math.max(a.size, b.size)) twice.push([g, h]);
    }
  }
  for (const [g] of twice) texts.splice(texts.indexOf(g), 1);
  notes.push(`the same words in two works, kept once: ${twice.map(([g, h]) => `${g.source} = ${h.source}`).join('; ')}`);
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const named = book.prayers.filter((t) => t.ref.w === 'prayers-meditations');
  notes.push(
    `prayer book: ${book.numbered} numbered prayers, ${book.prayers.length} kept — ${named.length} named by their endnote as Prayers and Meditations ${named.map((t) => t.ref.s).join(', ')}; ` +
      `part of a section only: ${book.left.part.join(', ')}; left out with a direction or note: ${book.left.noted.join(', ')}; ${book.left.skipped} on marriage, the departed or the Long Healing Prayer`,
  );
  const inBook = (t) => t.ref.w === 'bahai-gebeden' || t.ref.w === 'nieuw-vertaalde-gebeden';
  const before = texts.filter(inBook).map((t) => t.source);
  const twins = sameAsNumbered(texts, inBook);
  const gone = before.filter((s) => !texts.some((t) => t.source === s));
  notes.push(`newly translated prayers: ${added.prayers.length} kept, left out ${added.left.join(', ')} (a direction); printed word for word in a numbered work: ${twins}${gone.length ? ` (${gone.join('; ')})` : ''}`);
  // the fill: passages not given above (in the Bloemlezing, or as a prayer)
  const fill = await tablets(new Set(texts.flatMap((t) => shingles(t.paras.join(' ')))));
  texts.push(...fill.fill);
  sourced(texts, {
    'hidden-words': DOCS.hiddenWords[0],
    gleanings: DOCS.gleanings[0],
    'prayers-meditations': DOCS.prayers[0],
    'bahai-gebeden': DOCS.prayers[0],
    'nieuw-vertaalde-gebeden': DOCS.newPrayers[0],
    'tafelen-van-bahaullah': DOCS.tablets[0],
  });
  notes.push(`fill: ${fill.fill.length} passages of the Tafelen van Bahá’u’lláh (${fill.overlap} left out as given in the Bloemlezing or the prayer books)`);
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  const by = differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(by)} (${differ.filter((t) => t.ref.w === 'gleanings').map((t) => t.ref.s).join(', ')})`);
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  return { texts, notes };
}
