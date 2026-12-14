/**
 * Croatian — bahai.hr, "službene stranice Bahá'í zajednice Hrvatske" (the
 * official site of the Bahá'í community of Croatia), its page "Bahá'í
 * spisi i tekstovi" and "Bahá'í molitve", as HTML:
 *  - Skrivene riječi (The Hidden Words),
 *  - Ulomci iz spisa Bahá'u'lláha (= Gleanings),
 *  - Bahá'í molitve (the prayer page),
 *  - to fill the year only: further paragraphs of the Ulomci's long
 *    sections, where they stand alone.
 * Left out: everything the site marks as an unrevised translation
 * ("nerevidirani prijevod"): Izbor iz Bábovih spisa, Kitáb-i-Aqdas, Ploče
 * Bahá'u'lláha, Posljednja Volja i Oporuka, and the nine prayers whose
 * author line carries "(nerev.)" (all prayers for Ayyám-i-Há and the fast).
 * Talks (Pariški govori) are not used: the Writings only.
 * The site's only notice is "Copyright © Bahá'í zajednica Hrvatske". Its
 * robots.txt (Cloudflare's managed file) allows every agent, with the
 * signal "search=yes,ai-train=no", and shuts out the crawlers that train AI
 * models by name; this build is not one (see lib.mjs).
 */
import { MAX_QUOTE_WORDS } from './en.mjs';
import { cachedText, htmlText, sourced } from './lib.mjs';

export const language = {
  code: 'hr',
  name: 'Hrvatski',
  dir: 'ltr',
  credit: 'bahai-hr',
  credits: {
    'bahai-hr': { name: 'Bahá’í spisi i tekstovi', publisher: 'Bahá’í zajednica Hrvatske', url: 'https://www.bahai.hr/resources/', label: 'bahai.hr', notice: 'Copyright © Bahá’í zajednica Hrvatske' },
  },
};

const SITE = 'https://www.bahai.hr';
const PAGES = {
  hiddenWords: ['hr/skrivene-rijeci.html', `${SITE}/resources/skrivene-rijeci/`],
  gleanings: ['hr/ulomci-iz-spisa-bahaullaha.html', `${SITE}/resources/ulomci-iz-spisa-bahaullaha/`],
  prayers: ['hr/molitve.html', `${SITE}/resources/molitve/`],
};
const A = { bahaullah: 'Bahá’u’lláh', bab: 'Báb', abdulBaha: '‘Abdu’l-Bahá' };

/** The block elements of a page in order: tag and its <br>-separated lines (tags and footnote marks removed). */
function blocks(html, tags) {
  const re = new RegExp(`<(${tags})\\b[^>]*>([\\s\\S]*?)</\\1>`, 'g');
  const out = [];
  for (const m of html.matchAll(re)) {
    const lines = m[2].split(/<br\s*\/?>/).map((l) => htmlText(l)).filter((l) => l !== '');
    if (lines.length) out.push({ tag: m[1], lines });
  }
  return out;
}
/** Ends a <p> the page leaves open where a heading or another <p> begins. */
function closeParagraphs(html) {
  let open = false;
  return html.replace(/<(\/?)(p|h[1-6])\b[^>]*>/g, (tag, slash) => {
    const isP = /^<\/?p\b/.test(tag);
    if (slash) {
      if (isP) open = false;
      return tag;
    }
    const out = open ? `</p>${tag}` : tag;
    open = isP;
    return out;
  });
}
/** Footnote marks after a word (*, †, ‡, §), and extra spaces. */
const tidy = (s) => s.replace(/(?<=[\p{L}\p{P}])[*†‡§]+/gu, '').replace(/\s+/g, ' ').trim();

/* -------------------------------------------------------- Hidden Words */

/**
 * Two parts ("Prvi dio – s arapskog", "Drugi dio – s perzijskog"); each
 * Hidden Word is a paragraph "– N –", its invocation, then its text (kept
 * as [invocation, text]). A paragraph that does not open with a number
 * continues the Hidden Word before it (one of the Persian ones is in
 * several), except the introductions and the closing words.
 */
async function hiddenWords() {
  const html = await cachedText(...PAGES.hiddenWords);
  const out = [];
  let part = null;
  let cur = null;
  for (const b of blocks(html, 'h2|p')) {
    if (b.tag === 'h2') {
      if (/Prvi dio/.test(b.lines[0])) part = 'ar';
      else if (/Drugi dio/.test(b.lines[0])) part = 'fa';
      cur = null;
      continue;
    }
    if (!part) continue;
    const n = b.lines[0].match(/^[–-] (\d+) [–-]$/);
    if (n) {
      cur = { part, no: Number(n[1]), paras: [b.lines[1], tidy(b.lines.slice(2).join(' '))] };
      out.push(cur);
    } else if (cur && !/^~/.test(b.lines[0])) cur.paras.push(tidy(b.lines.join(' ')));
    else cur = null; // the ornament "~ ~ ~" ends the part; what follows is the closing words
  }
  const count = { ar: 0, fa: 0 };
  for (const h of out) if (h.no !== ++count[h.part]) throw new Error(`Skrivene riječi: ${h.part} ${h.no}`);
  if (count.ar !== 71 || count.fa !== 82) throw new Error(`Skrivene riječi: ${count.ar} + ${count.fa}`);
  return out.map((h) => ({
    paras: h.paras,
    author: A.bahaullah,
    source: `Skrivene riječi, ${h.part === 'ar' ? 's arapskog' : 's perzijskog'}, ${h.no}`,
    ref: { w: 'hidden-words', s: `${h.part}-${h.no}` },
    kind: 'quote',
  }));
}

/* ----------------------------------------------------------- Gleanings */

/** Ulomci: sections under "~ I ~" … "~ CLXVI ~", each paragraph a <p>; the introduction before "~ I ~" is left out. */
async function gleanings() {
  const html = await cachedText(...PAGES.gleanings);
  const out = [];
  let cur = null;
  for (const b of blocks(html, 'h2|h3|p')) {
    const h = b.tag === 'h2' && b.lines[0].match(/^~ ([IVXLC]+) ~$/);
    if (h) {
      out.push((cur = { roman: h[1], paras: [] }));
      continue;
    }
    if (cur && b.tag === 'p') cur.paras.push(tidy(b.lines.join(' ')));
  }
  if (out.length !== 166) throw new Error(`Ulomci: ${out.length} sections`);
  return out.map((s, i) => ({
    paras: s.paras,
    author: A.bahaullah,
    source: `Ulomci iz spisa Bahá’u’lláha, ${s.roman}`,
    ref: { w: 'gleanings', s: String(i + 1) },
  }));
}

/* ------------------------------------------------------------- prayers */

const AUTHOR = [
  [/^Bahá’u’lláh$/, A.bahaullah],
  [/^Báb$/, A.bab],
  [/^‘Abdu’l-Bahá$/, A.abdulBaha],
];
const AUTHOR_LINE = /^– (Bahá’u’lláh|Báb|‘Abdu’l-Bahá|Shoghi Effendi|iz pisma napisanog u ime Shoghija Effendija)(?: \[\d+\])?(?: \((nerev\.)\))?(?: (.+))?$/;
/** Topics left out, as in English: marriage, the departed, the obligatory prayers, the special tablets, the long healing prayer, and the quotations. */
const SKIP_H2 = /^(PLOČE ZAODJEVENE|KRATKI IZBOR)/;
const SKIP_H3 = /^(BRAK|PREMINULI|KRATKA OBVEZATNA|SREDNJA OBVEZATNA|DUGAČKA OBVEZATNA|DIJELOVI IZ PLOČE RIDVÁN)/;
const SKIP_H4 = /^(DUGAČKA MOLITVA ZA OZDRAVLJENJE)/;
const OCCASIONS = [[/^POST$|^DUGAČKA MOLITVA ZA POST$/, 'fast'], [/^NAW-RÚZ/, 'naw-ruz'], [/^AYYÁM-I-HÁ/, 'intercalary']];

/**
 * The page mixes passages of the Writings (in quotation marks), directions
 * and explanations in among the prayers. A prayer addresses God ("Ti", "Tvoj…"
 * with a capital), is not quoted, and has no directions ("izgovorite ovu
 * molitvu", a title or direction ending in a colon) or title line.
 */
const TO_GOD = /(^|[^\p{L}])(Ti|Tebe|Tebi|Tobom|Tobi|Tvoj\p{L}*)(?![\p{L}])/u;
function isPrayer(paras, author) {
  const first = paras[0];
  if (/^[“„"]/.test(first)) return false; // a quotation
  if (/izgovorite ovu molitvu|Molitva koju treba|Molitva iz /i.test(paras.join(' '))) return false; // directions, a title
  if (/:$/.test(first) && first.split(' ').length < 25) return false;
  // the Báb's short prayers ("Ima li drugog Otklonitelja poteškoća osim Boga?") and a wish ("Dao Bog da…") speak of God rather than to Him
  return author === A.bab || /^Dao Bog da /.test(first) || TO_GOD.test(paras.join(' '));
}

/**
 * The prayer page: topics (h2/h3/h4), prayers of one or more paragraphs,
 * each closed by a line "– Author" (sometimes with a footnote number, or
 * "(nerev.)" for an unrevised translation: left out). In the section of
 * newly translated prayers the author line shares its paragraph with the
 * first lines of the prayer after it.
 */
async function prayers() {
  // in the section of newly translated prayers the author's paragraph is left open
  // ("<p class="author">– ‘Abdu’l-Bahá [10]" and then the next topic's <h3>): closed here,
  // so the topic stays a heading and not the first words of the prayer after it
  const html = closeParagraphs(await cachedText(...PAGES.prayers));
  const out = [];
  const left = { revision: 0, author: 0, topic: 0, notPrayer: 0 };
  let h2 = '';
  let h3 = '';
  let h4 = '';
  let cur = [];
  let n = 0;
  let started = false;
  const skipped = () => SKIP_H2.test(h2) || SKIP_H3.test(h3) || SKIP_H4.test(h4);
  for (const b of blocks(html, 'h1|h2|h3|h4|p')) {
    if (/^h[1-4]$/.test(b.tag)) {
      const t = tidy(b.lines.join(' '));
      if (b.tag === 'h2') (h2 = t), (h3 = ''), (h4 = ''), (started = true);
      else if (b.tag === 'h3') (h3 = t), (h4 = '');
      else if (b.tag === 'h4') h4 = t;
      cur = [];
      continue;
    }
    if (!started) continue; // the quotations before the first heading
    const lines = [...b.lines];
    let first = true;
    while (lines.length) {
      const m = first && lines[0].match(AUTHOR_LINE);
      first = false;
      if (m) {
        lines.shift();
        if (m[3]) lines.unshift(m[3]); // the first line of the next prayer, in the same paragraph
        n++;
        const author = AUTHOR.find(([re]) => re.test(m[1]))?.[1];
        if (cur.length) {
          if (skipped()) left.topic++;
          else if (m[2]) left.revision++;
          else if (!author) left.author++;
          else if (!isPrayer(cur, author)) left.notPrayer++;
          else {
            const occasion = OCCASIONS.find(([re]) => re.test(h3))?.[1];
            out.push({ paras: cur, author, source: `Bahá’í molitve, ${(h3 || h2).toLowerCase()}`, ref: { w: 'molitve', s: String(n) }, kind: 'prayer', ...(occasion ? { occasion } : {}) });
          }
        }
        cur = [];
        continue;
      }
      // directions, notes and footnotes are not part of a prayer
      const line = lines.join(' ');
      lines.length = 0;
      if (/^DNEVNE OBVEZATNE MOLITVE/.test(line)) {
        h3 = 'DUGAČKA OBVEZATNA MOLITVA'; // the obligatory prayers follow, up to the next heading
        cur = [];
      } else if (!/^(\*|\(izdane|DA SE IZGOVARA|Naw-Rúz \(doslovno)/.test(line)) cur.push(tidy(line)); // footnotes, notes, directions, and the explanation printed before the Naw-Rúz prayer
    }
  }
  return { prayers: out, left };
}

/* ------------------------------------------------- Ulomci, to fill too */

/**
 * A paragraph that carries on the one before it does not stand alone as a
 * quote: it opens with a word that joins it to what came before ("Jer…",
 * "Stoga…", "Na primjer…", "U još jednom odlomku…"), or its first words
 * point back with a demonstrative ("ovih riječi", "te stvari", "takva…") or
 * a joining word ("međutim", "zato"). A paragraph that opens with a
 * quotation mark is another text quoted. Many more paragraphs stand
 * alone than the year needs, so the rule errs on the side of leaving out.
 */
const CARRIES_ON =
  /^(A |A,|Ali |Jer |I |Ni |Niti |No |Pa |Te |Da, |Dakle|Stoga|Zato|Tako |Tako,|Naime|Međutim|Štoviše|Nadalje|Isto|Istome|Slično|Također|Unatoč|Usprkos|Ipak|Osim toga|Uz to|K tome|Zbog |Iz |On |Oni |One |Ona |Njihov|Njegov|Među |Na isti način|Na primjer|Na to|Jednako tako|Prema tome|U još |U jedno[mj] |U drugo[mj] |U tom|U ovom|Tada |Potom|Zatim|Kasnije|Poslije|Nakon |Kao što|Kako je|Kako čudno|Rekao je|Još jedn|Drugi |Druga |Drugo |S obzirom|Budući da|Ma kako|Ma koliko|Premda|Upravo|Bez obzira|Jasno je|Sam |Pojam|Jako |Mi smo već|Naš je cilj|Naše dokazivanje|Neka se zna|Možemo, tako|Dolikuje nam, zato|Nemoj misliti, zato|Ponovno|Promatrano|Iako |Uz nj|Što ih |Oni,|Njih |Njima |Njoj |Njemu |Kad su ga |Čim je |Znaj, nadalje|Nekolicina ih )/;
const POINTS_BACK = /(^|[\s“„"(])(ov(aj|a|o|i|e|u|og|oga|om|ome|oj|im|ima|ih)|t(aj|a|o|i|e|u|og|oga|om|ome|oj|im|ima|ih)|(ov|t)ak(av|va|vo|vi|ve|vu|vog|voga|vom|vih|vim|vima)|međutim|zato|stoga|dakle|također|rečen\p{L}*|spomenut\p{L}*)(?![\p{L}])/iu;
/** A paragraph's first fourteen words. */
const opening = (t) => t.split(' ').slice(0, 14).join(' ');
const standsAlone = (t) => !CARRIES_ON.test(t) && !/^[“„"«]/.test(t) && !/^\p{Ll}/u.test(t) && /[.!?”"’]$/.test(t) && !POINTS_BACK.test(opening(t));

const words = (paras) => paras.join(' ').split(/\s+/).filter(Boolean).length;
/** How many Croatian words run to an English one: the median over the Hidden Words. */
function scaleOf(english, hw) {
  const en = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t]));
  const r = hw.filter((t) => en.has(`${t.ref.w}/${t.ref.s}`)).map((t) => words(t.paras) / words(en.get(`${t.ref.w}/${t.ref.s}`).paras)).sort((a, b) => a - b);
  return r[Math.floor(r.length / 2)];
}

/**
 * To fill the year: each further paragraph of a section of the Ulomci that
 * English quotes from but that runs too long to be a quote (the build may
 * show its opening paragraph), where the paragraph stands alone
 * (standsAlone above). Named as the edition's own ("ulomci"), not as
 * English's sections.
 */
function fillFromGleanings(sections, english, max) {
  const role = new Map(english.corpus.map((t) => [`${t.ref.w}/${t.ref.s}`, t.role]));
  const out = [];
  for (const t of sections) {
    if (role.get(`${t.ref.w}/${t.ref.s}`) !== 'quote' || words(t.paras) <= max || t.paras.length < 2) continue;
    t.paras.forEach((p, i) => {
      if (i === 0 || !standsAlone(p)) return;
      out.push({ paras: [p], author: t.author, source: t.source, ref: { w: 'ulomci', s: `${t.ref.s}.${i + 1}` }, kind: 'quote', fill: true });
    });
  }
  return out;
}

/* ---------------------------------------------------------------- load */

export async function load({ english }) {
  const hw = await hiddenWords();
  const gl = await gleanings();
  const pr = await prayers();
  const more = fillFromGleanings(gl, english, MAX_QUOTE_WORDS * scaleOf(english, hw));
  const texts = [...hw, ...gl, ...pr.prayers, ...more];
  sourced(texts, { 'hidden-words': PAGES.hiddenWords[0], gleanings: PAGES.gleanings[0], ulomci: PAGES.gleanings[0], molitve: PAGES.prayers[0] });
  const notes = [
    `prayers: ${pr.prayers.length} kept; left out ${pr.left.topic} (marriage, the departed, obligatory prayers, special tablets, long healing prayer, quotations), ${pr.left.revision} unrevised translations ("nerev."), ${pr.left.author} not by a Central Figure, ${pr.left.notPrayer} not prayers (quotations in quotation marks, directions, explanations)`,
    `fill: ${more.length} further paragraphs of the Ulomci's sections too long to be quotes, that stand alone`,
  ];
  return { texts, notes };
}
