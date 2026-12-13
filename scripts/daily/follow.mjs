/**
 * Another language's year, following the English one.
 *
 * Where the language has the passage English shows that day — the same
 * work and section, established by the sources' shared numbering or by a
 * verified match — it shows it on the same day. Its other days are filled
 * from its own texts by the English rules: one quote a day, unique in the
 * year; a short, a medium and a long prayer, each length cycling through
 * its own list so a prayer returns only after the others have had their
 * day. Lengths are measured against the language's own word counts
 * (scaled by how long its translations of shared passages run) — or, in a
 * script written without spaces between words, its letter counts.
 */
import { DAYS, HA, LENGTHS, MAX_PRAYER_WORDS, MAX_QUOTE_WORDS, MEDIUM_MAX, MIN_QUOTE_WORDS, SHORT_MAX, slot } from './en.mjs';
import { shuffle, words } from './lib.mjs';

export const refId = (ref) => `${ref.w}/${ref.s}`;

/** Scripts written without spaces between words. */
const UNSPACED = /[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Thai}\p{Script=Lao}\p{Script=Khmer}\p{Script=Myanmar}\p{Script=Tibetan}]/gu;
const letterCount = (paras) => (paras.join('').match(/\p{L}/gu) ?? []).length;
/**
 * How a language's texts are measured: in words, or — when most of its
 * letters are in a script without spaces between words — in letters (the
 * scale against English then converts either to English words).
 */
function measureFor(texts) {
  const sample = texts.slice(0, 400).map((t) => t.paras.join(''));
  const unspaced = sample.reduce((n, s) => n + (s.match(UNSPACED) ?? []).length, 0);
  const all = sample.reduce((n, s) => n + letterCount([s]), 0);
  return all && unspaced / all > 0.5 ? letterCount : words;
}
const median = (a) => {
  const s = [...a].sort((x, y) => x - y);
  return s.length ? s[Math.floor(s.length / 2)] : 1;
};
/**
 * An opening paragraph can stand alone when it ends a sentence — or, in a
 * text set without sentence stops (Arabic and Persian originals), where
 * the paragraph itself is the unit.
 */
const ENDS = /[.!?؟।॥”’»"…)。！？」』）։።፧။]$/u;
/** Greek asks with ";" (its question mark, the same character once normalised). */
const ends = (p) => ENDS.test(p) || (/;$/.test(p) && /\p{Script=Greek}/u.test(p));
const standsAlone = (t) => ends(t.paras[0]) || !/[.!?؟।॥。！？։።፧။]/u.test(t.paras.join(' '));

/**
 * @param english  { year, corpus } from buildEnglish
 * @param texts    the language's texts (see scripts/daily/README.md)
 * @param seed     makes the language's own shuffles differ from English
 */
export function followEnglish(english, texts, { seed = 1 } = {}) {
  const en = new Map(english.corpus.map((t) => [refId(t.ref), t]));
  const byRef = new Map();
  // a section English leaves out (set with directions or notes) is left out here too
  const dropped = new Set(english.dropped ?? []);
  for (const t of texts) if (!byRef.has(refId(t.ref)) && !dropped.has(refId(t.ref))) byRef.set(refId(t.ref), t);
  // a passage the language prints word for word under two names (Gleanings XLII
  // is Hidden Word Persian 77) is used once: under the name English shows, if any
  const inEnglish = new Set(english.year.flatMap((d) => [d.quote, ...Object.values(d.prayers)]).map((t) => refId(t.ref)));
  const byLetters = new Map();
  for (const [id, t] of [...byRef]) {
    const k = t.paras.join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, '');
    const kept = byLetters.get(k);
    if (!kept) byLetters.set(k, id);
    else if (inEnglish.has(id) && !inEnglish.has(kept)) {
      byRef.delete(kept);
      byLetters.set(k, id);
    } else byRef.delete(id);
  }
  // a passage English publishes in two works may be in the language under either name
  const names = new Map();
  for (const [copy, name] of Object.entries(english.same ?? {})) {
    for (const id of [copy, name]) if (!names.has(id)) names.set(id, [name]);
    names.get(name).push(copy);
    names.set(copy, names.get(name));
  }
  const find = (ref) => byRef.get(refId(ref)) ?? (names.get(refId(ref)) ?? []).map((id) => byRef.get(id)).find(Boolean);

  // how long this language runs against English, over the shared passages
  const size = measureFor(texts);
  const ratios = [];
  for (const [id, t] of byRef) if (en.has(id)) ratios.push(size(t.paras) / words(en.get(id).paras));
  const scale = Math.round(median(ratios) * 100) / 100;

  /**
   * Paragraphs correspond one to one when both have the same count and each
   * runs about as long as English's (against the passage as a whole): a
   * translation that moves a paragraph break, and joins two others, keeps
   * the count but not the parts. Short paragraphs (an invocation, a closing
   * line) are not judged: a few words swing their length.
   */
  const aligned = (t) => {
    const e = en.get(refId(t.ref));
    if (!e || e.paras.length !== t.paras.length) return false;
    const r = size(t.paras) / words(e.paras);
    return e.paras.every((p, i) => {
      const w = words([p]);
      const ratio = size([t.paras[i]]) / (r * w);
      return w < 25 || (ratio >= 0.5 && ratio <= 2);
    });
  };
  const role = (t) => en.get(refId(t.ref))?.role ?? t.kind;
  const lengthOf = (t) => {
    const w = size(t.paras);
    return w <= SHORT_MAX * scale ? 'short' : w <= MEDIUM_MAX * scale ? 'medium' : 'long';
  };

  /** The language's version of an English text shown on a day, if it has one. */
  const counterpart = (e) => {
    let t = find(e.ref);
    let p = e.ref.p;
    if (!t) {
      // a prayer the prayer book prints from whole paragraphs of a numbered passage
      const part = english.parts?.[refId(e.ref)];
      if (!part) return null;
      const cut = part.id.indexOf('/');
      t = find({ w: part.id.slice(0, cut), s: part.id.slice(cut + 1) });
      if (!t) return null;
      p = p ? p.map((i) => part.p[i]) : part.p;
    }
    if (!p) return { ...t };
    // an excerpt: the same paragraphs, where the paragraphs correspond
    if (!aligned(t)) return null;
    return { ...t, paras: p.map((i) => t.paras[i]), excerpt: true, ref: { ...t.ref, p } };
  };

  /* ---- quotes ---- */
  const days = english.year.map(() => ({ quote: null, prayers: {} }));
  const usedQuotes = new Set();
  english.year.forEach((d, i) => {
    const q = counterpart(d.quote);
    if (q) {
      days[i].quote = { ...q, shared: true };
      usedQuotes.add(refId(q.ref));
    }
  });
  const fits = (t) => size(t.paras) >= MIN_QUOTE_WORDS * scale && size(t.paras) <= MAX_QUOTE_WORDS * scale;
  const fitsPrayer = (t) => size(t.paras) <= MAX_PRAYER_WORDS * scale;
  const free = [...byRef.values()].filter((t) => !usedQuotes.has(refId(t.ref)));
  const wholeQuotes = free.filter((t) => role(t) === 'quote' && fits(t) && !t.fill);
  // openings: of Gleanings first, as in English; of the other works if needed
  const openingsOf = (list) =>
    list
      .filter((t) => role(t) === 'quote' && !t.fill && !fits(t) && t.paras.length > 1 && standsAlone(t))
      .map((t) => ({ ...t, paras: [t.paras[0]], excerpt: true, ref: { ...t.ref, p: [0] } }))
      .filter(fits);
  const openings = [
    ...shuffle(openingsOf(free.filter((t) => t.ref.w === 'gleanings')), 7 + seed),
    ...shuffle(openingsOf(free.filter((t) => t.ref.w !== 'gleanings')), 11 + seed),
  ];
  const needQuotes = days.filter((d) => !d.quote).length;
  // works the language uses only to fill its year come last
  const fill = shuffle(free.filter((t) => t.fill && role(t) === 'quote' && fits(t)), 3 + seed);
  const quotePool = [...shuffle(wholeQuotes, 95 + seed), ...openings, ...fill].slice(0, needQuotes);
  let next = 0;
  for (const d of days) if (!d.quote && next < quotePool.length) d.quote = quotePool[next++];

  /* ---- prayers ---- */
  const prayerPool = [...byRef.values()].filter((t) => role(t) === 'prayer' && fitsPrayer(t));
  const sharedPrayers = new Set();
  english.year.forEach((d, i) => {
    for (const len of LENGTHS) {
      const p = counterpart(d.prayers[len]);
      if (p && role(p) === 'prayer') {
        days[i].prayers[len] = { ...p, shared: true };
        sharedPrayers.add(refId(p.ref));
      }
    }
    // a prayer revealed for the day keeps its place at the front
    if (d.first && days[i].prayers[d.first]?.shared) days[i].first = d.first;
  });

  // prayers for an occasion the language has but English does not share
  // Fast prayers spread over the 19 days of the Fast (every fourth day first)
  const FAST_DAYS = [1, 5, 9, 13, 17, 3, 7, 11, 15, 19, 2, 6, 10, 14, 18, 4, 8, 12, 16];
  const occasions = { 'naw-ruz': [slot(1, 1)], intercalary: [HA, HA + 1, HA + 2, HA + 3, HA + 4], fast: FAST_DAYS.map((d) => slot(19, d)) };
  const pinnedSet = new Set();
  for (const [occasion, slots] of Object.entries(occasions)) {
    const own = prayerPool.filter((p) => p.occasion === occasion && !sharedPrayers.has(refId(p.ref)));
    own.forEach((p, n) => {
      const at = slots[occasion === 'naw-ruz' ? 0 : n];
      if (at === undefined) return;
      const len = lengthOf(p);
      if (days[at].prayers[len]) return; // the English day already shares one
      days[at].prayers[len] = p;
      pinnedSet.add(p);
      if (len !== 'medium') days[at].first = len;
    });
  }

  // each length cycles through the prayers no English day brings in; if
  // the language has none of its own at a length, through all of them
  const cycles = Object.fromEntries(
    LENGTHS.map((len, n) => {
      const ofLength = prayerPool.filter((p) => !pinnedSet.has(p) && lengthOf(p) === len);
      const own = ofLength.filter((p) => !sharedPrayers.has(refId(p.ref)));
      return [len, shuffle(own.length ? own : ofLength, 19 + n + seed)];
    }),
  );
  // a length with no prayers at all borrows from its neighbour
  const fallback = { short: ['medium', 'long'], medium: ['short', 'long'], long: ['medium', 'short'] };
  const used = { short: 0, medium: 0, long: 0 };
  for (const d of days) {
    for (const len of LENGTHS) {
      if (d.prayers[len]) continue;
      const from = [len, ...fallback[len]].find((l) => cycles[l].length);
      if (!from) continue;
      const taken = new Set(Object.values(d.prayers).map((p) => refId(p.ref)));
      // never the same prayer twice on one day
      for (let tries = 0; tries < cycles[from].length; tries++) {
        const p = cycles[from][used[from]++ % cycles[from].length];
        if (!taken.has(refId(p.ref))) {
          d.prayers[len] = p;
          break;
        }
      }
    }
  }

  /* ---- what the language could not fill, and how much it shares ---- */
  const missing = [];
  days.forEach((d, i) => {
    if (!d.quote) missing.push(`day ${i + 1}: no quote`);
    for (const len of LENGTHS) if (!d.prayers[len]) missing.push(`day ${i + 1}: no ${len} prayer`);
  });
  const quoteIds = days.filter((d) => d.quote).map((d) => refId(d.quote.ref) + (d.quote.ref.p ? `#${d.quote.ref.p}` : ''));
  const stats = {
    scale,
    quotes: new Set(quoteIds).size,
    prayers: new Set(days.flatMap((d) => Object.values(d.prayers).map((p) => refId(p.ref)))).size,
    sharedQuoteDays: days.filter((d) => d.quote?.shared).length,
    sharedPrayerSlots: days.reduce((n, d) => n + Object.values(d.prayers).filter((p) => p.shared).length, 0),
    sharedWholeDays: days.filter((d) => d.quote?.shared && LENGTHS.every((l) => d.prayers[l]?.shared)).length,
    missing,
  };
  if (days.length !== DAYS) throw new Error('year length');
  return { year: days, stats, aligned, scale };
}
