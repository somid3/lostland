/**
 * Arabic — texts in Arabic only:
 *  - the texts revealed in Arabic, as the Persian edition of the Bahá'í
 *    Reference Library gives them (bahai.org/fa/library): the Arabic
 *    Hidden Words, and the Arabic passages of Gleanings, Prayers and
 *    Meditations, the Selections from the Writings of ‘Abdu’l‑Bahá and of
 *    the Báb;
 *  - the Persian Hidden Words in the Arabic translation published by the
 *    Arabic Bahá'í Reference Library (reference.bahai.org/ar).
 * Passages revealed in Persian, which have no Arabic version there, are
 * not shown in the Arabic year.
 */
import fs from 'node:fs';
import path from 'node:path';
import { CREDIT, persianEdition, summons } from './bahai-org-fa.mjs';
import { CACHE, cached, docParagraphs, sourceOf, unzip, words } from './lib.mjs';
import { shareBabChapters } from './shared.mjs';

export const language = {
  code: 'ar',
  name: 'العربية',
  dir: 'rtl',
  credit: 'bahai-org-fa',
  credits: {
    'bahai-org-fa': CREDIT,
    'bahai-ref-ar': { name: 'مكتبة المراجع البهائية', publisher: 'Bahá’í International Community', url: 'https://reference.bahai.org/ar/', label: 'reference.bahai.org/ar', notice: 'حقوق النشر محفوظة. الجامعة البهائية العالمية' },
  },
};

const ar = (n) => String(n).replace(/\d/g, (d) => '٠١٢٣٤٥٦٧٨٩'[d]);
/** Names and titles as the Arabic Reference Library gives them. */
const AUTHORS = { 'حضرت بهاءالله': 'حضرة بهاءالله', 'حضرت عبدالبهاء': 'حضرة عبدالبهاء', 'حضرت باب': 'حضرة الباب' };
const TITLES = {
  gleanings: 'منتخبات من آثار حضرة بهاءالله',
  'prayers-meditations': 'مناجاة: مجموعه اذكار و ادعيه من آثار حضرة بهاءالله',
  'selections-bab': 'منتخبات آيات من آثار حضرة النقطة الأولى',
};
const PHW = 'التّرجمة العربية للكلمات المكنونة بالفارسية';

/**
 * The Persian Hidden Words in Arabic. The document sets each one as its
 * centred heading line(s) and then its text, broken into lines; a Hidden
 * Word is kept as [heading, text] like the other editions. The closing
 * words after the last one (set apart by a rule in the Persian edition)
 * and the colophon are left out.
 *
 * The document has no no. 35 ("O My Friends! Quench ye the lamp of
 * error…"): it goes from no. 34 to no. 36. The numbers below follow from
 * that, and were checked heading by heading against the Persian edition
 * (and the length of each against its Persian original, below).
 */
const MISSING = new Set([35]);
async function persianHiddenWords() {
  const doc = path.join(CACHE, 'ar/phw.doc');
  const zip = await cached('ar/phw-ar-doc.zip', 'https://reference.bahai.org/download/phw-ar-doc.zip');
  if (!fs.existsSync(doc)) {
    const files = unzip(zip);
    fs.writeFileSync(doc, files[Object.keys(files).find((n) => /Farsiyyih/.test(n))]);
  }
  const ps = docParagraphs('ar/phw.doc').filter((p) => p.t);
  const start = ps.findIndex((p) => p.t.startsWith('بسم')) + 1;
  const end = ps.findIndex((p) => p.t.startsWith('إن عروس المعاني'));
  const out = [];
  let cur = null;
  for (const p of ps.slice(start, end)) {
    if (p.center) {
      if (!cur || cur.body.length) out.push((cur = { head: [], body: [] }));
      cur.head.push(p.t);
    } else cur.body.push(p.t);
  }
  const numbers = Array.from({ length: 82 }, (_, i) => i + 1).filter((n) => !MISSING.has(n));
  if (out.length !== numbers.length || out.some((h) => !h.body.length)) throw new Error(`Persian Hidden Words in Arabic: ${out.length} found, ${numbers.length} expected`);
  return out.map((h, i) => ({
    paras: [h.head.join(' '), h.body.join(' ')],
    author: 'حضرة بهاءالله',
    source: `${PHW}، ${ar(numbers[i])}`,
    ref: { w: 'hidden-words', s: `fa-${numbers[i]}` },
    lang: 'ar',
    kind: 'quote',
    credit: 'bahai-ref-ar',
    src: sourceOf('ar/phw-ar-doc.zip', 'Farsiyyih .doc'),
  }));
}

export async function load({ english }) {
  const all = (await persianEdition()).map((t) => ({ ...t, credit: 'bahai-org-fa' }));
  // the Báb's excerpts are named as in the Persian edition they come from
  const notes = shareBabChapters(all, english, 'fa');
  const texts = all.filter((t) => t.lang === 'ar');
  for (const t of texts) {
    t.author = AUTHORS[t.author] ?? t.author;
    const no = t.source.match(/[۰-۹]+$/)?.[0];
    if (t.ref.w === 'hidden-words') t.source = `الكلمات المكنونة العربية، ${ar(t.ref.s.slice(3))}`;
    else if (TITLES[t.ref.w]) t.source = no ? `${TITLES[t.ref.w]}، ${ar(t.ref.s)}` : TITLES[t.ref.w];
    if (t.ref.w === 'prayers-meditations') t.kind = 'prayer';
  }
  // each translated Hidden Word runs about as long as its Persian original
  const persian = new Map(all.filter((t) => t.ref.w === 'hidden-words').map((t) => [t.ref.s, words(t.paras)]));
  for (const t of await persianHiddenWords()) {
    const r = words(t.paras) / persian.get(t.ref.s);
    if (r < 0.5 || r > 1.6) throw new Error(`Persian Hidden Words in Arabic: no. ${t.ref.s} does not match its original (×${r.toFixed(2)})`);
    texts.push(t);
  }
  // too few of these works are in Arabic for a quote a day: the year is
  // filled with paragraphs of the Summons of the Lord of Hosts (in Arabic)
  for (const t of await summons()) {
    if (t.lang !== 'ar') continue;
    texts.push({ ...t, author: AUTHORS[t.author] ?? t.author, kind: 'quote', fill: true, credit: 'bahai-org-fa' });
  }
  const by = texts.reduce((o, t) => ((o[t.ref.w] = (o[t.ref.w] || 0) + 1), o), {});
  notes.push(`texts per work: ${JSON.stringify(by)}`);
  return { texts, notes };
}
