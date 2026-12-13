/**
 * Icelandic — Bahá’í vefbókasafnið (bokasafn.bahai.is), "opinber vefheimild
 * bahá’í rita á íslensku" of the National Spiritual Assembly of the
 * Bahá’ís of Iceland. The site is a JavaScript app: each work's text is
 * an HTML file its API serves (/api/aws/<path>/template.html), else a
 * Word file to download:
 *  - Hulin orð (The Hidden Words),
 *  - Úrval úr ritum Bahá’u’lláh (Gleanings),
 *  - Úrval úr ritum Bábsins (Selections from the Writings of the Báb;
 *    Word only),
 *  - Bahá’í bænir (the prayer book),
 *  - Ljós heimsins (tablets of ‘Abdu’l-Bahá; paragraphs only as fill).
 * Its notice (fyrirvari) welcomes use of the texts on conditions: they
 * are not to be used so as to distort the original's purpose, and any use
 * carries the notice „Höfundarréttur © Andlegt þjóðarráð bahá’ía á
 * Íslandi“ with a reference to the site; commercial use needs leave.
 */
import { cached, cachedText, htmlText, sourced, unzip } from './lib.mjs';
import { sameAsNumbered, shareBabChapters } from './shared.mjs';

export const language = {
  code: 'is',
  name: 'Íslenska',
  dir: 'ltr',
  credit: 'bokasafn-bahai-is',
  credits: {
    // the notice the site's terms ask to go with any text used
    'bokasafn-bahai-is': { name: 'Bahá’í vefbókasafnið', publisher: 'Andlegt þjóðarráð bahá’ía á Íslandi', url: 'https://bokasafn.bahai.is/', label: 'bokasafn.bahai.is', notice: 'Höfundarréttur © Andlegt þjóðarráð bahá’ía á Íslandi' },
  },
};

const SITE = 'https://bokasafn.bahai.is';
const WORKS = '/helgirit-leidsogn';
const template = (file, path) => cachedText(`is/${file}.template.html`, `${SITE}/api/aws${WORKS}${path}template.html`);
const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Bábinn', abdulBaha: '‘Abdu’l‑Bahá' };

/**
 * Text of a fragment of the library's markup: the paragraph numbers in
 * the margin (a.b-pnum) and the endnote marks go; a word linked to the
 * glossary stays (lib's htmlText would drop it with its link).
 */
const text = (html) =>
  htmlText(
    html
      .replace(/<a class="b-location-copy[^"]*"[^>]*>[\s\S]*?<\/a>/g, '')
      .replace(/<a class="b-note b-glossary-reference"[^>]*>([\s\S]*?)<\/a>/g, '$1')
      .replace(/<br\s*\/?>/g, ' '),
  );

/* -------------------------------------------------------- Hidden Words */

/**
 * Hulin orð: "Fyrri hluti – Úr arabísku" (1–71) and "Seinni hluti – Úr
 * persnesku" (1–82); each Hidden Word its number ("12.") and a paragraph
 * whose invocation is set apart by a line break. The parts' opening words
 * and the closing words are not numbered.
 */
async function hiddenWords() {
  const html = await template('hulin-ord', '/bahaullah/hulin-ord/');
  const second = html.indexOf('Seinni hluti</h2>');
  const out = [];
  for (const m of html.matchAll(/<p class="b-margin-number[^"]*">[\s\S]*?(\d+)\.<\/p><p class="b-initialcap[^"]*">([\s\S]*?)<\/p>/g)) {
    const part = m.index > second ? 'fa' : 'ar';
    const [invocation, body] = m[2].split(/<br\s*\/?>/);
    if (!body) throw new Error(`Hulin orð: ${part} ${m[1]} has no invocation`);
    out.push({
      paras: [text(invocation), text(body)],
      author: AUTHORS.bahaullah,
      source: `Hulin orð, ${part === 'ar' ? 'úr arabísku' : 'úr persnesku'}, ${m[1]}`,
      ref: { w: 'hidden-words', s: `${part}-${m[1]}` },
      kind: 'quote',
    });
  }
  const count = (part) => out.filter((t) => t.ref.s.startsWith(part)).length;
  if (count('ar-') !== 71 || count('fa-') !== 82) throw new Error(`Hulin orð: ${count('ar-')} + ${count('fa-')} Hidden Words`);
  return out;
}

/* ------------------------------------------------------------ Gleanings */

/** Úrval úr ritum Bahá’u’lláh: sections 1–166, each after its number; the glossary follows. */
async function gleanings() {
  const html = await template('urval-ur-ritum-bahaullah', '/bahaullah/urval-ur-ritum-bahaullah/');
  const body = html.slice(html.indexOf('b-global-selection-number'), html.indexOf('<dl class="b-glossary"'));
  const heads = [...body.matchAll(/b-global-selection-number[^>]*>(?:<a[^>]*>[^<]*<\/a>)*(\d+)<\/p>/g)];
  const out = heads.map((m, i) => ({
    paras: [...body.slice(m.index, heads[i + 1]?.index).matchAll(/<p class="[^"]*b-toc-numbering-paragraph[^"]*">([\s\S]*?)<\/p>/g)].map((p) => text(p[1])),
    author: AUTHORS.bahaullah,
    source: `Úrval úr ritum Bahá’u’lláh, ${m[1]}`,
    ref: { w: 'gleanings', s: m[1] },
  }));
  if (out.length !== 166 || out.some((s, i) => s.ref.s !== String(i + 1) || !s.paras.length)) throw new Error(`Úrval úr ritum Bahá’u’lláh: ${out.length} sections`);
  return out;
}

/* ------------------------------------------------------------- the Báb */

const XML_ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
/**
 * The paragraphs of a Word file: lib's docxParagraphs, copied here with
 * two changes this file needs — a run set in capitals (<w:caps/>) is
 * written in capitals, as the page shows it (the first word of an
 * excerpt; other excerpts have it typed so), and a line break inside a
 * paragraph parts two paragraphs (the file breaks lines between the
 * paragraphs of an excerpt).
 */
function docxParas(buf) {
  const xml = unzip(buf)['word/document.xml'].toString('utf8');
  const out = [];
  for (const [p] of xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)) {
    const center = /<w:jc w:val="center"\/>/.test(p);
    const lines = [''];
    for (const [r] of p.matchAll(/<w:r\b[\s\S]*?<\/w:r>/g)) {
      const caps = /<w:caps\/>|<w:caps w:val="(1|true|on)"\/>/.test(r);
      for (const x of r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br\b([^>]*)\/>|<w:noBreakHyphen\/>/g)) {
        if (x[1] !== undefined) {
          const t = x[1].replace(/&(amp|lt|gt|quot|apos);/g, (e) => XML_ENT[e]);
          lines[lines.length - 1] += caps ? t.toLocaleUpperCase('is') : t;
        } else if (x[0].startsWith('<w:br')) {
          if (!/w:type="page"/.test(x[2])) lines.push('');
        } else if (x[0].startsWith('<w:noBreakHyphen')) lines[lines.length - 1] += '‑';
        else lines[lines.length - 1] += ' ';
      }
    }
    const ts = lines.map((t) => t.replace(/\s+/g, ' ').trim()).filter(Boolean);
    out.push({ t: ts.join(' '), lines: ts, center });
  }
  return out;
}

/** An excerpt's place in the Bayán or the Book of Names ("XVI, 17.", "VI, 15"). */
const PLACE = /\s[IVXL]+[,.]?\s?\d+\.?$/;
/** A text opens with its first word in capitals ("SEG:", "Ó ÞÉR sem…", "Í NAFNI…"). */
function opensInCapitals(t) {
  const [first, second = ''] = t.replace(/^[„“"(]/, '').split(' ');
  const word = (/^\p{Lu}$/u.test(first) ? second : first).replace(/\P{L}/gu, '');
  return word.length >= 2 && word === word.toLocaleUpperCase('is');
}

/**
 * Úrval úr ritum Bábsins (Word): chapters 1–7, each under its number set
 * alone in the middle of a line; an excerpt opens with its first word in
 * capitals, or after an empty line; a line in the middle above a text ("Í
 * nafni Guðs…", "Hann er Guð…") is its first paragraph, as in English;
 * the chapters' titles are in capitals or in brackets. In chapters 3 and
 * 5 an excerpt ends with its place in the Bayán or the Book of Names
 * ("II, 16."), kept as in English. Chapters 1–2 are unused, as in English.
 */
async function bab() {
  const ps = docxParas(await cached('is/urval-ur-ritum-babsins.docx', `${SITE}${WORKS}/babinn/urval-ur-ritum-babsins/urval-ur-ritum-babsins.docx`));
  const out = [];
  let ch = 0;
  let cur = null;
  let open = true; // the next text opens an excerpt
  let lead = [];
  let prevLead = 0;
  const seen = {};
  for (const p of ps) {
    if (p.center && /^[1-7]$/.test(p.t)) {
      ch = Number(p.t);
      cur = null;
      open = true;
      lead = [];
      prevLead = 0;
      continue;
    }
    if (ch < 3) continue;
    if (!p.t) {
      open = true;
      continue;
    }
    if (p.center) {
      if (p.t === p.t.toLocaleUpperCase('is') || /^\(.*\)$/.test(p.t)) continue; // a title
      // an invocation above the text; a line the sentence goes on after (a comma) is one with the next
      for (const line of p.lines) lead.push(/,$/.test(lead.at(-1) ?? '') && lead.length > prevLead ? `${lead.pop()} ${line}` : line);
      prevLead = lead.length;
      open = true;
      continue;
    }
    if (open || !cur || opensInCapitals(p.t)) {
      seen[ch] = (seen[ch] || 0) + 1;
      out.push((cur = { paras: [...lead], author: AUTHORS.bab, source: 'Úrval úr ritum Bábsins', ref: { w: 'selections-bab', s: `${ch}.${seen[ch]}` } }));
      lead = [];
      prevLead = 0;
    }
    cur.paras.push(...p.lines);
    open = (ch === 3 || ch === 5) && PLACE.test(p.lines.at(-1));
  }
  return out;
}

/* -------------------------------------------- Ljós heimsins (fill) */

/**
 * Ljós heimsins, "Úrval úr töflum ‘Abdu’l-Bahá": 40 tablets, each under
 * its number; their numbered paragraphs make up the year's last quotes
 * (`fill`), as paragraphs of a longer work, only where the Hidden Words,
 * Gleanings and the Báb's excerpts fall short of 366.
 */
async function lightOfTheWorld() {
  const out = [];
  for (let n = 1; n <= 40; n++) {
    const html = await template(`ljos-heimsins/${String(n).padStart(2, '0')}`, `/abdul-baha/ljos-heimsins/${String(n).padStart(2, '0')}/`);
    const end = html.indexOf('b-endnotes');
    let i = 0;
    for (const p of (end < 0 ? html : html.slice(0, end)).matchAll(/<p class="[^"]*b-toc-numbering-paragraph[^"]*">([\s\S]*?)<\/p>/g)) {
      i++;
      const t = text(p[1]);
      if (t) out.push({ paras: [t], author: AUTHORS.abdulBaha, source: `Ljós heimsins, ${n}`, ref: { w: 'ljos-heimsins', s: `${n}.${i}` }, kind: 'quote', fill: true });
    }
  }
  return out;
}

/* -------------------------------------------------------- prayer book */

/**
 * Parts and topics left out, as in English: the obligatory prayers, the
 * Long Healing Prayer, marriage, the departed (and the funeral prayer),
 * the special tablets (Aḥmad, Fire, Holy Mariner, Visitation) and the
 * notes at the end.
 */
const SKIP = new Set(['Skyldubænir', 'Langa lækningabænin', 'Hjónaband', 'Hinir látnu', 'Útfararbænin', 'Almennar bænir fyrir hinum látnu', 'Sérstakar töflur', 'Skýringar og tilvísanir']);
const OCCASIONS = { 'Ayyám-i-Há: Aukadagarnir': 'intercalary', Fastan: 'fast', 'Naw-rúz': 'naw-ruz' };
const SIGNED = { 'Bahá’u’lláh': AUTHORS.bahaullah, Bábinn: AUTHORS.bab, '‘Abdu’l‑Bahá': AUTHORS.abdulBaha };

/**
 * Bahá’í bænir: parts (h2), topics (h3) and sub-topics (h4); a prayer is
 * its paragraphs (the first "b-initialcap", then plain ones) and its
 * author, set right ("—Bahá’u’lláh"). Directions ("b-global-instructions",
 * also inside a paragraph) or a note of another kind printed with a prayer
 * leave it out, as English does — except the notes that open the topic of
 * a day English also prays on (Ayyám-i-Há, the Fast, Naw-Rúz), which
 * introduce it: there the note is left out and the prayers kept. A line
 * naming whom a Tablet of the Divine Plan was revealed for ("Opinberuð
 * fyrir bahá’ía í …") is a heading. Every prayer is counted, so `<n>`
 * names the book's n-th prayer.
 */
async function prayerBook() {
  const html = await template('bahai-baenir', '/baenir/bahai-baenir/');
  const body = html.slice(html.indexOf('<h2 class="b-title">'));
  const out = [];
  const left = { topic: 0, note: [], unsigned: 0 };
  const heads = {};
  let cur = [];
  let note = false;
  let n = 0;
  const skipped = () => Object.values(heads).some((h) => SKIP.has(h));
  for (const [, h, heading, attrs = '', inner] of body.matchAll(/<(h[2-4])\b[^>]*>([\s\S]*?)<\/\1>|<p\b([^>]*)>([\s\S]*?)<\/p>/g)) {
    if (h) {
      heads[h] = text(heading);
      if (h === 'h2') delete heads.h3;
      if (h !== 'h4') delete heads.h4;
      cur = [];
      note = false;
      continue;
    }
    const cls = (attrs.match(/class="([^"]*)"/) || [, ''])[1];
    const t = text(inner);
    if (!t) continue;
    if (/b-align-right/.test(cls)) {
      const by = SIGNED[t.replace(/^—/, '')];
      if (by) n++;
      if (!cur.length || !by) left.unsigned++; // a note's source, not a prayer's author
      else if (skipped()) left.topic++;
      else if (note) left.note.push(n);
      else out.push({ paras: cur, author: by, source: 'Bahá’í bænir', ref: { w: 'bahai-baenir', s: String(n) }, kind: 'prayer', ...(OCCASIONS[heads.h3] ? { occasion: OCCASIONS[heads.h3] } : {}) });
      cur = [];
      note = false;
      continue;
    }
    if (/b-global-instructions/.test(cls + inner)) note = true;
    else if (cls === '' || cls === 'b-initialcap') {
      cur.push(t);
      continue;
    } else if (/b-uppercase b-text-smaller1 b-align-center/.test(cls) && /^Opinberuð fyrir/.test(t)) continue;
    else if (!(OCCASIONS[heads.h3] && !cur.length)) note = true;
  }
  return { prayers: out, left, counted: n };
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const book = await prayerBook();
  const texts = [...(await hiddenWords()), ...(await gleanings()), ...(await bab()), ...(await lightOfTheWorld()), ...book.prayers];
  const FILE = {
    'hidden-words': 'is/hulin-ord.template.html',
    gleanings: 'is/urval-ur-ritum-bahaullah.template.html',
    'selections-bab': 'is/urval-ur-ritum-babsins.docx',
    'bahai-baenir': 'is/bahai-baenir.template.html',
  };
  // Ljós heimsins: one page for each tablet
  sourced(texts, (t) => (t.ref.w === 'ljos-heimsins' ? `is/ljos-heimsins/${t.ref.s.split('.')[0].padStart(2, '0')}.template.html` : FILE[t.ref.w]));
  const notes = shareBabChapters(texts, english, 'is');
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'bahai-baenir');
  notes.push(
    `prayer book: ${book.counted} prayers, ${book.prayers.length} kept; left out ${book.left.topic} in parts or topics English leaves out, ` +
      `${book.left.note.length} printed with directions or a note (${book.left.note.join(', ')}), ${book.left.unsigned} notes signed by their source; ` +
      `${twins} the same as a numbered passage`,
  );
  const per = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(per)}`);
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = texts.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`) && en.get(`${t.ref.w}/${t.ref.s}`).paras.length !== t.paras.length);
  notes.push(`paragraph counts that differ from English: ${JSON.stringify(differ.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {}))}`);
  return { texts, notes };
}
