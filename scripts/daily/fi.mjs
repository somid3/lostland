/**
 * Finnish — Bahá’í-kirjasto (kirjasto.bahai.fi), the web library of the
 * Bahá’í community of Finland: "Tätä verkkokirjastoa ylläpitää Suomen
 * bahá’í-yhteisön oma kustannuslaitos, Suomen bahá’í-julkaisut"; footer
 * "© Suomen Bahá’íden Kansallinen Henkinen Neuvosto / Suomen bahá’í-yhteisö".
 * One HTML page per work (Concrete CMS):
 *  - Kätketyt sanat (The Hidden Words; 2011),
 *  - Poimintoja Bahá’u’lláhin kirjoituksista (Gleanings),
 *  - ‘Abdu’l-Bahán kirjoituksia (Selections from the Writings of
 *    ‘Abdu’l-Bahá; the page says the edition is unfinished — it has all 237
 *    sections),
 *  - Bahá’í-rukouksia (the prayer book: one entry per prayer, with its
 *    topics and author; includes the prayers of the Báb).
 * The library has no Selections from the Writings of the Báb and no Prayers
 * and Meditations; there is no terms page (only privacy and cookie notices),
 * so no ban on reuse.
 */
import { cachedText, sourced } from './lib.mjs';
import { sameAsNumbered } from './shared.mjs';

export const language = {
  code: 'fi',
  name: 'Suomi',
  dir: 'ltr',
  credit: 'kirjasto-bahai-fi',
  credits: {
    'kirjasto-bahai-fi': { name: 'Bahá’í-kirjasto', publisher: 'Suomen Bahá’íden Kansallinen Henkinen Neuvosto / Suomen bahá’í-yhteisö', url: 'https://kirjasto.bahai.fi/', label: 'kirjasto.bahai.fi', notice: '© Suomen Bahá’íden Kansallinen Henkinen Neuvosto / Suomen bahá’í-yhteisö' },
  },
};

const SITE = 'https://kirjasto.bahai.fi/arvovaltaiset-tekstit';
const page = (file, path) => cachedText(`fi/${file}.html`, `${SITE}/${path}`);
const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l-Bahá' };

/* ------------------------------------------------------------- markup */

const ENT = {
  auml: 'ä', Auml: 'Ä', ouml: 'ö', Ouml: 'Ö', aacute: 'á', Aacute: 'Á', iacute: 'í', Iacute: 'Í', uacute: 'ú',
  rdquo: '”', ldquo: '“', rsquo: '’', lsquo: '‘', ndash: '–', quot: '"', amp: '&', lt: '<', gt: '>', nbsp: ' ',
  emsp: ' ', thinsp: ' ', not: '¬', times: '×', copy: '©', shy: '',
};
/** Text of a fragment: footnote marks and page marks (<sup>) removed, entities read, spaces collapsed. */
function text(html) {
  return html
    .replace(/<sup[\s\S]*?<\/sup>/g, '')
    .replace(/<br\s*\/?>/g, ' ')
    .replace(/<[^>]+>/g, '')
    .replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCodePoint(parseInt(n, 16)))
    .replace(/&#(\d+);/g, (_, n) => String.fromCodePoint(Number(n)))
    .replace(/&([A-Za-z]+);/g, (m, n) => {
      if (!(n in ENT)) throw new Error(`fi: unknown entity ${m}`);
      return ENT[n];
    })
    .replace(/\s+/g, ' ')
    .trim();
}

/* -------------------------------------------------------- Hidden Words */

/**
 * Kätketyt sanat: "I osa – arabiankielinen alkuteos" (1–71) and "II osa –
 * persiankielinen alkuteos" (1–82); each Hidden Word is a heading with its
 * number (id "a-12" / "p-12") and a paragraph whose invocation is set
 * apart by a line break. The introduction and the parts' opening line
 * ("VOIMALLISEN ILMAISIJAN NIMEEN") are not Hidden Words.
 */
async function hiddenWords() {
  const html = await page('katketyt-sanat', 'bahaullah/katketyt-sanat');
  const out = [];
  for (const m of html.matchAll(/<h3><a [^>]*id="([ap])-(\d+)"[^>]*>\d+<\/a><\/h3>\s*<p>([\s\S]*?)<\/p>/g)) {
    const [invocation, ...rest] = m[3].split(/<br\s*\/?>/);
    if (!rest.length) throw new Error(`Kätketyt sanat: ${m[1]}-${m[2]} has no invocation`);
    out.push({
      paras: [text(invocation), text(rest.join(' '))],
      author: AUTHORS.bahaullah,
      source: `Kätketyt sanat, ${m[1] === 'a' ? 'arabiasta' : 'persiasta'}, ${m[2]}`,
      ref: { w: 'hidden-words', s: `${m[1] === 'a' ? 'ar' : 'fa'}-${m[2]}` },
      kind: 'quote',
    });
  }
  const count = (p) => out.filter((t) => t.ref.s.startsWith(p)).length;
  if (count('ar-') !== 71 || count('fa-') !== 82) throw new Error(`Kätketyt sanat: ${count('ar-')} + ${count('fa-')} Hidden Words`);
  return out;
}

/* --------------------------------------------- numbered sections of a work */

/**
 * A work set in numbered sections: `<h2 …>N</h2>` and the paragraphs
 * (also those in a blockquote) after it, up to the next heading or the
 * end notes. The number is the heading's text (a footnote mark is dropped
 * with its <sup>); the sections must run 1…`count`.
 */
function sections(html, count, { w, author, source }) {
  const from = html.indexOf('class="mainContent"');
  const ends = ['id="Loppuviitteet"', 'id="viitteet"', '<ol class="viitesrc"', '</section>'].map((s) => html.indexOf(s, from)).filter((i) => i > 0);
  const body = html.slice(from, Math.min(...ends));
  const heads = [...body.matchAll(/<h2\b[^>]*>([\s\S]*?)<\/h2>/g)].filter((m) => /^\d+$/.test(text(m[1])));
  const out = heads.map((m, i) => {
    const n = text(m[1]);
    const chunk = body.slice(m.index + m[0].length, heads[i + 1]?.index);
    const paras = [...chunk.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)].map((p) => text(p[1])).filter(Boolean);
    return { paras, author, source: `${source}, ${n}`, ref: { w, s: n } };
  });
  if (out.length !== count || out.some((s, i) => s.ref.s !== String(i + 1) || !s.paras.length)) throw new Error(`${source}: ${out.length} sections`);
  return out;
}

async function gleanings() {
  const html = await page('poimintoja', 'bahaullah/poimintoja-bahaullahin-kirjoituksista');
  return sections(html, 166, { w: 'gleanings', author: AUTHORS.bahaullah, source: 'Poimintoja Bahá’u’lláhin kirjoituksista' });
}

/**
 * ‘Abdu’l-Bahán kirjoituksia: 237 sections, as English's Selections. Section
 * 219 begins with a short opening line ("Oi te … Kirjeenne – –") that the
 * text repeats in full: the line is left out as a heading.
 */
async function abdulBaha() {
  const html = await page('abdul-bahan-kirjoituksia', 'abdul-baha/abdul-bahan-kirjoituksia');
  const out = sections(html, 237, { w: 'selections-abdul-baha', author: AUTHORS.abdulBaha, source: '‘Abdu’l-Bahán kirjoituksia' });
  for (const t of out) {
    const [a, b] = t.paras;
    if (b && a.endsWith('– –') && a.split(' ').length <= 12 && b.startsWith(a.replace(/\s*– –$/, ''))) t.paras.shift();
  }
  return out;
}

/* -------------------------------------------------------- prayer book */

/**
 * Topics left out, as in English: the obligatory prayers, the Long
 * Healing Prayer, marriage, the departed, the special tablets (Aḥmad,
 * Fire, Holy Mariner), the Tablets of Visitation and the pilgrimage
 * prayers (visitation tablets too).
 */
const SKIP = /^(Velvollisuusrukous|Pitkä parannusrukous|Avioliitto|Poismenneille|Rukous kuolleille|Aḥmadin muistio|Tulimuistio|Pyhän merenkulkijan muistio|Vierailumuistiot|Pyhiinvaellus)/;
const OCCASIONS = { Paasto: 'fast', 'Välipäivät, ayyám-i-há': 'intercalary', 'Naw-rúz': 'naw-ruz' };
const FAST_DAYS = 5;
const BY = { 'Bahá’u’lláh': AUTHORS.bahaullah, Báb: AUTHORS.bab, '‘Abdu’l-Bahá': AUTHORS.abdulBaha };

/**
 * Bahá’í-rukouksia: one entry per prayer (`entryDetails`), with its topics
 * (data-topics), its text (`entryContent`, id = the prayer's number in the
 * library) and its author. A paragraph in italics is a direction or note
 * and leaves the prayer out, as English does — except where it opens the
 * topic of a day English also prays on (the Fast, Ayyám-i-Há, Naw-Rúz):
 * there the note is left out and the prayer kept — and except an
 * invocation in italics ("Hän on Jumala, …!") and a one-word label
 * ("Naisille"), which are part of, or a heading to, the prayer: the
 * invocation stays, the label goes.
 */
async function prayerBook() {
  const html = await page('bahai-rukouksia', 'bahai-rukouksia');
  const out = [];
  const left = { topic: [], note: [], unsigned: [] };
  for (const m of html.matchAll(/<div class="entryDetails">([\s\S]*?)<div class="showMore">/g)) {
    const e = m[1];
    const id = e.match(/class="entryContent" id="(\d+)"/)[1];
    const topics = JSON.parse(text(e.match(/data-topics="([^"]*)"/)[1]).replace(/&quot;/g, '"') || '[]');
    const author = text(e.match(/class="entryAuthor">([\s\S]*?)<\/div>/)[1]);
    if (!author) {
      left.unsigned.push(id); // the library names no author: not guessed
      continue;
    }
    if (!BY[author]) throw new Error(`Bahá’í-rukouksia ${id}: author "${author}"`);
    const content = e.slice(e.indexOf(`id="${id}">`) + `id="${id}">`.length, e.indexOf('class="entryAuthor"'));
    const occasion = topics.map((t) => OCCASIONS[t]).find(Boolean);
    if (topics.some((t) => SKIP.test(t))) {
      left.topic.push(id);
      continue;
    }
    const paras = [];
    let note = false;
    for (const p of content.matchAll(/<p\b[^>]*>([\s\S]*?)<\/p>/g)) {
      const t = text(p[1]);
      if (!t) continue;
      if (/^\s*<em>[\s\S]*<\/em>\s*$/.test(p[1])) {
        if (!paras.length && t.endsWith('!') && t.split(' ').length <= 20) paras.push(t); // an invocation
        else if (!paras.length && t.split(' ').length <= 2) continue; // a label
        else note = true;
        continue;
      }
      paras.push(t.replace(/(?<=[\p{L}”’])\d{1,2}(?=[”’.,;:!?\s]|$)/gu, '')); // a footnote number set in the line
    }
    if (note && !occasion) {
      left.note.push(id);
      continue;
    }
    if (!paras.length) throw new Error(`Bahá’í-rukouksia ${id}: no text`);
    out.push({ paras, author: BY[author], source: 'Bahá’í-rukouksia', ref: { w: 'bahai-rukouksia', s: id }, kind: 'prayer', ...(occasion ? { occasion } : {}) });
  }
  // follow.mjs gives the Fast's prayers the days 1, 5, 9, 13 and 17 of 'Alá’ (five: a sixth
  // would fall beyond the year), so only the first five keep their occasion; the others are
  // ordinary prayers
  let fast = 0;
  for (const t of out) if (t.occasion === 'fast' && ++fast > FAST_DAYS) delete t.occasion;
  return { prayers: out, left, fast };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await abdulBaha()), ...book.prayers];
  sourced(texts, {
    'hidden-words': 'fi/katketyt-sanat.html',
    gleanings: 'fi/poimintoja.html',
    'selections-abdul-baha': 'fi/abdul-bahan-kirjoituksia.html',
    'bahai-rukouksia': 'fi/bahai-rukouksia.html',
  });
  const notes = [];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahai-rukouksia');
  notes.push(
    `prayer book: ${book.prayers.length + book.left.topic.length + book.left.note.length + book.left.unsigned.length} entries, ${book.prayers.length} kept; left out ${book.left.topic.length} in topics English leaves out, ` +
      `${book.left.note.length} printed with directions or a note (${book.left.note.join(', ')}), ${book.left.unsigned.length} with no author named (${book.left.unsigned.join(', ')}); ${twins} the same as a numbered passage`,
  );
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {}))}`);
  return { texts, notes };
}
