/**
 * Filipino (Tagalog) — the books of bahai.org.ph, the site of the Bahá’ís
 * of the Philippines (ph.bahai.org redirects there; its footer reads
 * "© 2017 Bahá’ís of the Philippines"). Its Literature pages carry the
 * Filipino editions as Word files:
 *  - Ang Natatagong mga Salita (The Hidden Words; "Karapatang-ari © 1965,
 *    1989, 2008, 2017 ng National Spiritual Assembly of the Bahá’ís of the
 *    Philippines, Inc.", Bahá’í Publishing Trust, Philippines),
 *  - Mga Dalanging Bahai (the prayer book: "© 2008 by the National
 *    Spiritual Assembly of the Bahá’ís of the Philippines, Inc. All Rights
 *    Reserved", Bahá’í Publishing Trust, Manila),
 *  - Mga Pinili mula sa mga Kasulatan ni ‘Abdu’l‑Bahá (Selections from the
 *    Writings of ‘Abdu’l‑Bahá) and Mga Dalangin at mga Pagninilay ni
 *    Bahá’u’lláh (Prayers and Meditations): both set the English and the
 *    Filipino side by side, paragraph by paragraph, in a table; only the
 *    Filipino column is read. Neither prints a notice of its own; the
 *    site's is credited.
 * The site has no robots.txt and states no terms of use.
 */
import { cached, sourced, unzip } from './lib.mjs';
import { MAX_QUOTE_WORDS } from './en.mjs';
import { sameAsNumbered } from './shared.mjs';

const SITE = 'https://www.bahai.org.ph/';
const LIT = `${SITE}Literature/`;
const DOCS = {
  hiddenWords: ['fil/ang-natatagong-mga-salita.docx', `${LIT}${encodeURI('Bahaullah/Ang Natatagong mga Salita.docx')}`],
  prayers: ['fil/mga-dalanging-bahai.docx', `${LIT}${encodeURI('Prayers/Mga Dalanging Bahai.docx')}`],
  abdulBaha: ['fil/mga-pinili-abdul-baha.docx', `${LIT}${encodeURI('‘Abdu’l‑Bahá/Mga Pinili mula sa mga Kasulatan ni ‘Abdu’l‑Bahá.docx')}`],
  meditations: ['fil/mga-dalangin-at-mga-pagninilay.docx', `${LIT}${encodeURI('Bahaullah/Mga Dalangin at mga Pagninilay ni Bahá’u’lláh.docx')}`],
};
const NSA = 'National Spiritual Assembly of the Bahá’ís of the Philippines';
const SITE_NOTICE = '© 2017 Bahá’ís of the Philippines';

export const language = {
  code: 'fil',
  name: 'Filipino',
  dir: 'ltr',
  credit: 'mga-dalanging-bahai',
  credits: {
    'natatagong-mga-salita': {
      name: 'Ang Natatagong mga Salita',
      publisher: NSA,
      url: DOCS.hiddenWords[1],
      label: 'bahai.org.ph',
      notice: `Karapatang-ari © 1965, 1989, 2008, 2017 ng ${NSA}, Inc.`,
    },
    'mga-dalanging-bahai': {
      name: 'Mga Dalanging Bahai',
      publisher: NSA,
      url: DOCS.prayers[1],
      label: 'bahai.org.ph',
      notice: `© 2008 by the ${NSA}, Inc. All Rights Reserved`,
    },
    'mga-pinili-abdul-baha': {
      name: 'Mga Pinili mula sa mga Kasulatan ni ‘Abdu’l‑Bahá',
      publisher: 'Bahá’ís of the Philippines',
      url: DOCS.abdulBaha[1],
      label: 'bahai.org.ph',
      notice: SITE_NOTICE,
    },
    'mga-dalangin-at-mga-pagninilay': {
      name: 'Mga Dalangin at mga Pagninilay ni Bahá’u’lláh',
      publisher: 'Bahá’ís of the Philippines',
      url: DOCS.meditations[1],
      label: 'bahai.org.ph',
      notice: SITE_NOTICE,
    },
  },
};

const AUTHORS = { bahaullah: 'Bahá’u’lláh', bab: 'Ang Báb', abdulBaha: '‘Abdu’l-Bahá' };
/** The prayer book signs as "Bahá’u’lláh", "Ang Báb", "‘Abdu’l-Bahá" (once "‘Abdul-Bahá"). */
const SIGNED = /\s*(Bahá’u’lláh|Ang Báb|‘Abdu’?l-Bahá)$/;
const authorOf = (name) => (name === 'Bahá’u’lláh' ? AUTHORS.bahaullah : name === 'Ang Báb' ? AUTHORS.bab : AUTHORS.abdulBaha);

/* ---------------------------------------------------------------- Word */

const XML_ENT = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&apos;': "'" };
const on = (rpr, tag) => new RegExp(`<w:${tag}/>|<w:${tag} w:val="(1|true|on)"/>`).test(rpr);

/** The text of a run: its <w:t>, tabs and breaks as spaces, soft hyphens dropped. */
function runText(r) {
  let t = '';
  for (const x of r.matchAll(/<w:t(?: [^>]*)?>([^<]*)<\/w:t>|<w:tab\/>|<w:br[^>]*\/>|<w:noBreakHyphen\/>|<w:softHyphen\/>/g)) {
    if (x[1] !== undefined) t += x[1].replace(/&(amp|lt|gt|quot|apos);/g, (m) => XML_ENT[m]);
    else if (x[0].startsWith('<w:noBreakHyphen')) t += '‑';
    else if (x[0].startsWith('<w:softHyphen')) t += '';
    else t += ' ';
  }
  return t;
}

/**
 * A paragraph of Word XML: its text (white space collapsed; `raw` keeps
 * it), whether it is set (almost) wholly in italics, centred, and whether
 * it is a drop cap (the first letter of a prayer, set in a frame).
 */
function para(p) {
  const ppr = (p.match(/<w:pPr>[\s\S]*?<\/w:pPr>/) || [''])[0];
  let raw = '';
  let italic = 0;
  for (const r of p.matchAll(/<w:r[ >][\s\S]*?<\/w:r>/g)) {
    const rpr = (r[0].match(/<w:rPr>[\s\S]*?<\/w:rPr>/) || [''])[0];
    const t = runText(r[0]);
    raw += t;
    if (on(rpr, 'i')) italic += (t.match(/\p{L}/gu) ?? []).length;
  }
  const letters = (raw.match(/\p{L}/gu) ?? []).length;
  return {
    raw,
    t: raw.replace(/\s+/g, ' ').trim(),
    italic: letters > 0 && italic / letters > 0.8,
    center: /<w:jc w:val="center"\/>/.test(ppr),
    drop: /w:dropCap="drop"/.test(ppr),
  };
}

const documentXml = (buf) => unzip(buf)['word/document.xml'].toString('utf8');
const paragraphs = (xml) => [...xml.matchAll(/<w:p[ >][\s\S]*?<\/w:p>/g)].map((m) => para(m[0]));

/* ------------------------------------------------------- Hidden Words */

/** An invocation: "O Anak ng Espiritu!", "Nakapanghihinayang! … O mga Mangingibig ng Makamundong Nasa!". */
const INVOCATION = /^(O |Nakapanghihinayang!).{0,110}!$/;

/**
 * Ang Natatagong mga Salita: "Unang Bahagi—Mula sa Arabe" (71) and
 * "Ikalawang Bahagi—Mula sa Persiyano" (82), each after its "Preambulo".
 * A Hidden Word is its invocation and its text, unnumbered. Left out: the
 * preambles, the lines between some of them ("Sa ikawalo ng pinakabanal
 * na mga talata…:") and the closing words in italics.
 */
function hiddenWords(buf) {
  const out = [];
  let part = null;
  let cur = null;
  for (const p of paragraphs(documentXml(buf))) {
    const t = p.t;
    if (/^Unang Bahagi—/.test(t)) [part, cur] = ['ar', null];
    else if (/^Ikalawang Bahagi—/.test(t)) [part, cur] = ['fa', null];
    if (!part || !t || p.italic || /Bahagi—|^Preambulo$/.test(t) || /:$/.test(t)) continue;
    if (INVOCATION.test(t)) {
      cur = { part, paras: [t] };
      out.push(cur);
    } else if (cur) {
      if (cur.paras.length !== 1) throw new Error(`Natatagong mga Salita: a second text after "${cur.paras[0]}"`);
      cur.paras.push(t);
    } // else the preamble
  }
  const n = { ar: 0, fa: 0 };
  const texts = out.map((h) => {
    if (h.paras.length !== 2) throw new Error(`Natatagong mga Salita: "${h.paras[0]}" has no text`);
    const k = ++n[h.part];
    return {
      paras: h.paras,
      author: AUTHORS.bahaullah,
      source: `Ang Natatagong mga Salita, ${h.part === 'ar' ? 'mula sa Arabe' : 'mula sa Persiyano'} ${k}`,
      ref: { w: 'hidden-words', s: `${h.part}-${k}` },
      kind: 'quote',
      credit: 'natatagong-mga-salita',
    };
  });
  if (n.ar !== 71 || n.fa !== 82) throw new Error(`Natatagong mga Salita: ${n.ar} + ${n.fa} Hidden Words`);
  return texts;
}

/* --------------------------------------------- the two-column books */

/**
 * The Filipino column of a book set as a table (English left, Filipino
 * right): a row "– N –" (or "N" in Roman numerals) opens section N; every
 * other row is a paragraph of it, its number ("12.3 ") left out. A
 * paragraph the layout broke in two (the second half opening in lower
 * case) is joined. Rows before section 1 (title, preface) are left out,
 * and so is a line that names what follows ("Anga Tableta ng Pagdalaw").
 */
function columns(buf, { roman }) {
  const xml = documentXml(buf);
  const sections = [];
  for (const row of xml.matchAll(/<w:tr[ >][\s\S]*?<\/w:tr>/g)) {
    const cells = [...row[0].matchAll(/<w:tc>[\s\S]*?<\/w:tc>/g)].map((c) => paragraphs(c[0]).map((p) => p.t).filter(Boolean));
    if (cells.length !== 2) throw new Error(`a row of ${cells.length} cells`);
    const [en, fil] = cells;
    // the English column misprints one ("– 2271 –" for 227), the Filipino one gives some as "II"
    const head = (en[0] ?? '').match(roman ? /^– ([IVXLC]+) –$/ : /^– (\d+) –$/);
    if (head) {
      const n = sections.length + 1;
      const said = [roman ? fromRoman(head[1]) : Number(head[1]), ...fil.map((t) => (roman ? fromRoman(t.replace(/[–\s]/g, '')) : Number(t.replace(/[–\s]/g, ''))))];
      if (!said.includes(n)) throw new Error(`section "${en[0]}" / "${fil[0]}" after ${sections.length}`);
      sections.push({ n, paras: [] });
      continue;
    }
    if (!sections.length || !fil.length) continue;
    const s = sections.at(-1);
    for (const [i, t] of fil.entries()) {
      const m = t.match(/^(\d+)\.(\d+)\s+(.*)$/);
      if (m && Number(m[1]) !== s.n) throw new Error(`paragraph ${m[1]}.${m[2]} in section ${s.n}`);
      const body = m ? m[3] : t;
      if (!m && en.length === fil.length && /^(The Tablet of Visitation|Prayer for the Dead)\.?$/.test(en[i])) continue;
      if (i > 0 && /^\p{Ll}/u.test(body)) s.paras[s.paras.length - 1] += ` ${body}`;
      else s.paras.push(body);
    }
  }
  return sections;
}

function fromRoman(s) {
  const v = { I: 1, V: 5, X: 10, L: 50, C: 100 };
  let n = 0;
  for (let i = 0; i < s.length; i++) n += v[s[i]] < (v[s[i + 1]] ?? 0) ? -v[s[i]] : v[s[i]];
  return n;
}

/**
 * Mga Pinili mula sa mga Kasulatan ni ‘Abdu’l‑Bahá: 237 sections, named as
 * English names them (English's role decides how each is used).
 */
function abdulBaha(buf) {
  const sections = columns(buf, { roman: false });
  if (sections.length !== 237) throw new Error(`Mga Pinili: ${sections.length} sections`);
  return sections.map((s) => ({
    paras: s.paras,
    author: AUTHORS.abdulBaha,
    source: `Mga Pinili mula sa mga Kasulatan ni ‘Abdu’l‑Bahá, ${s.n}`,
    ref: { w: 'selections-abdul-baha', s: String(s.n) },
    credit: 'mga-pinili-abdul-baha',
  }));
}

/** Mga Dalangin at mga Pagninilay ni Bahá’u’lláh: 184 sections, as English numbers them. */
function meditations(buf) {
  const sections = columns(buf, { roman: true });
  if (sections.length !== 184) throw new Error(`Mga Dalangin at mga Pagninilay: ${sections.length} sections`);
  return sections.map((s) => ({
    paras: s.paras,
    author: AUTHORS.bahaullah,
    source: `Mga Dalangin at mga Pagninilay ni Bahá’u’lláh, ${s.n}`,
    ref: { w: 'prayers-meditations', s: String(s.n) },
    credit: 'mga-dalangin-at-mga-pagninilay',
  }));
}

/* ---------------------------------------------------------- prayer book */

/**
 * Topics not used (as English leaves them out): marriage, the departed,
 * the Spiritual Assembly's prayers (each printed with its directions), the
 * special tablets (Fire, Aḥmad, Visitation). The obligatory prayers come
 * before the first topic and are not read.
 */
const SKIP_TOPIC = /^(Pag-iisang Dibdib|Para sa Yumao|Spiritual Assembly|Ang Tableta ng Apoy|Ang Tableta ni Ahmad|Ang Tableta ng Pagdalaw)$/;
const OCCASIONS = { 'Paningit na mga Araw': 'intercalary', 'Ang Pag-aayuno': 'fast', 'Naw-Rúz': 'naw-ruz' };
/** A topic's heading: centred, bold, short, no sentence. */
const isHeading = (p) => p.center && !p.drop && p.t.length < 60 && !/[.,:;“]/.test(p.t) && p.t !== 'R';

/**
 * Mga Dalanging Bahai: topics as centred headings (one, "Mga Dalangin
 * para sa / Iba’t-ibang mga Pagkakataon", on two lines); prayers parted by
 * a centred "R"; each prayer's first letter a drop cap of its own, joined
 * here to the rest of its word; the author at the end of the last
 * paragraph or on a line of its own. Lines in italics are a topic's
 * introduction (right below its heading: left out) or a note or quotation
 * above a prayer: such a prayer is not used, as English leaves out
 * prayers printed with notes. Every signed prayer is counted, so `<n>`
 * names the book's n-th.
 */
function prayerBook(buf) {
  const ps = paragraphs(documentXml(buf));
  const from = ps.findIndex((p) => p.t === 'Mga Dalangin para sa');
  if (from < 0) throw new Error('Mga Dalanging Bahai: the first topic was not found');
  const items = [];
  let topic = '';
  let heading = false; // the last line was a heading (one ending in "sa" goes on in the next)
  let top = false; // nothing but italics since the topic's heading
  let cur = null;
  let drop = '';
  const close = () => {
    if (cur?.paras.length) items.push(cur);
    cur = null;
  };
  for (const p of ps.slice(from)) {
    if (!p.t) continue;
    if (p.center && p.t === 'R') {
      close();
      top = false;
      continue;
    }
    if (isHeading(p)) {
      close();
      topic = heading && /\bsa$/.test(topic) ? `${topic} ${p.t}` : p.t; // "Mga Dalangin para sa / Iba’t-ibang…"
      heading = top = true;
      continue;
    }
    heading = false;
    if (p.drop) {
      drop += p.t;
      continue;
    }
    cur ??= { topic, paras: [], noted: false };
    if (p.italic && !drop && !cur.paras.length) {
      // the topic's introduction (left out), or a note above a prayer
      if (!top) cur.noted = true;
      continue;
    }
    top = false;
    let t = drop ? drop + (/^\s/.test(p.raw) ? ' ' : '') + p.t : p.t;
    drop = '';
    const signed = t.match(SIGNED);
    if (signed) {
      t = t.slice(0, signed.index).trim();
      if (t) cur.paras.push(t);
      cur.author = authorOf(signed[1]);
      close();
      continue;
    }
    cur.paras.push(t);
  }
  close();
  const out = [];
  const left = { topic: 0, noted: [], unsigned: [] };
  let n = 0;
  for (const it of items) {
    n++;
    if (SKIP_TOPIC.test(it.topic)) left.topic++;
    else if (it.noted) left.noted.push(n);
    else if (!it.author) left.unsigned.push(n);
    else {
      const occasion = OCCASIONS[it.topic];
      out.push({
        paras: it.paras,
        author: it.author,
        source: `Mga Dalanging Bahai, ${it.topic}`,
        ref: { w: 'mga-dalanging-bahai', s: String(n) },
        kind: 'prayer',
        ...(occasion ? { occasion } : {}),
        credit: 'mga-dalanging-bahai',
      });
    }
  }
  return { prayers: out, numbered: n, left, topics: [...new Set(items.map((i) => i.topic))] };
}

/**
 * To fill the year: each further paragraph of a section of the Selections
 * that English quotes from but that runs too long to be a quote (the build
 * may show its opening paragraph), as it stands in the book; a line in
 * square brackets (where and when it was written) is not one.
 */
function fillFrom(sections, english, max) {
  const role = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t.role]));
  const out = [];
  for (const t of sections) {
    if (role.get(`${t.ref.w}/${t.ref.s}`) !== 'quote' || words(t.paras) <= max || t.paras.length < 2) continue;
    t.paras.forEach((p, i) => {
      if (i === 0 || /^\[.*\]$/.test(p)) return; // the opening, or an editor's line ("[Isinulat sa…]")
      out.push({
        paras: [p],
        author: t.author,
        source: `${t.source}.${i + 1}`,
        ref: { w: 'mga-pinili-abdul-baha', s: `${t.ref.s}.${i + 1}` },
        kind: 'quote',
        fill: true,
        credit: t.credit,
      });
    });
  }
  return out;
}

const words = (paras) => paras.join(' ').split(/\s+/).filter(Boolean).length;

/** How many Filipino words run to an English one: the median over the Hidden Words. */
function scaleOf(english, hw) {
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const r = hw.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`)).map((t) => words(t.paras) / words(en.get(`${t.ref.w}/${t.ref.s}`).paras)).sort((a, b) => a - b);
  return r[Math.floor(r.length / 2)];
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const get = async ([file, url]) => cached(file, url);
  const hw = hiddenWords(await get(DOCS.hiddenWords));
  const ab = abdulBaha(await get(DOCS.abdulBaha));
  const pm = meditations(await get(DOCS.meditations));
  const pb = prayerBook(await get(DOCS.prayers));
  const fill = fillFrom(ab, english, MAX_QUOTE_WORDS * scaleOf(english, hw));
  const texts = [...hw, ...ab, ...pm, ...pb.prayers, ...fill];
  const twins = sameAsNumbered(texts, (t) => t.ref.w === 'mga-dalanging-bahai');

  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const differ = (w) =>
    texts
      .filter((t) => t.ref.w === w && en.has(`${w}/${t.ref.s}`) && en.get(`${w}/${t.ref.s}`).paras.length !== t.paras.length)
      .map((t) => `${t.ref.s} (${t.paras.length}/${en.get(`${w}/${t.ref.s}`).paras.length})`);
  const notes = [
    `Hidden Words: ${hw.length}`,
    `‘Abdu’l-Bahá's Selections: ${ab.length} sections; paragraphs not as English's: ${differ('selections-abdul-baha').join(', ') || 'none'}`,
    `Prayers and Meditations: ${pm.length} sections; paragraphs not as English's: ${differ('prayers-meditations').join(', ') || 'none'}`,
    `prayer book: ${pb.numbered} prayers, ${pb.prayers.length} kept, ${twins} printed word for word in Prayers and Meditations; left out: ${pb.left.topic} in topics English leaves out, ${pb.left.noted.length} printed with a note (${pb.left.noted.join(', ')}), unsigned: ${pb.left.unsigned.join(', ') || 'none'}`,
    `fill: ${fill.length} paragraphs of the Selections' sections too long to be quotes`,
    `prayer book topics: ${pb.topics.join(' · ')}`,
  ];
  const FILE = { 'hidden-words': DOCS.hiddenWords, 'selections-abdul-baha': DOCS.abdulBaha, 'mga-pinili-abdul-baha': DOCS.abdulBaha, 'prayers-meditations': DOCS.meditations, 'mga-dalanging-bahai': DOCS.prayers };
  sourced(texts, (t) => FILE[t.ref.w][0]);
  return { texts, notes };
}
