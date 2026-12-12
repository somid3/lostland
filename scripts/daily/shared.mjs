/**
 * Small rules several languages' readers share.
 */

/**
 * Selections from the Writings of the Báb have no numbers: an excerpt is
 * named by its chapter and its place in it ("7.12"). That place names the
 * same excerpt in another edition only when the chapter holds the same
 * number of excerpts in both; otherwise the chapter's excerpts keep a name
 * of the edition's own ("fa:3.12": not shared with English). Chapter 7
 * holds the prayers; chapters 3–6 the excerpts English quotes from; 1–2
 * are unused, as in English.
 */
export function shareBabChapters(texts, english, edition) {
  const count = (list) => list.reduce((o, s) => ((o[s.split('.')[0]] = (o[s.split('.')[0]] || 0) + 1), o), {});
  const en = count(english.corpus.filter((t) => t.ref.w === 'selections-bab').map((t) => t.ref.s));
  const own = count(texts.filter((t) => t.ref.w === 'selections-bab').map((t) => t.ref.s));
  const notes = [];
  for (const t of texts) {
    if (t.ref.w !== 'selections-bab') continue;
    const ch = t.ref.s.split('.')[0];
    t.kind = ch === '7' ? 'prayer' : Number(ch) >= 3 ? 'quote' : undefined;
    if (en[ch] !== own[ch]) t.ref = { w: t.ref.w, s: `${edition}:${t.ref.s}` };
  }
  const kept = Object.keys(own).filter((ch) => en[ch] && en[ch] === own[ch]);
  notes.push(`Báb: chapters shared with English ${kept.join(', ') || 'none'} (excerpts per chapter ${JSON.stringify(own)}, English ${JSON.stringify(en)})`);
  return notes;
}

/** A text's letters alone, for comparing two copies of a passage. */
const letters = (t) => t.paras.join(' ').toLowerCase().replace(/[^\p{L}\p{M}]+/gu, ' ').trim();

/**
 * A prayer of the language's prayer book that is word for word a passage
 * of a numbered work in the same language (a section of Prayers and
 * Meditations, a prayer of the Báb's Selections…) is that passage — the
 * publisher printed one text in both. The book's copy is dropped, so the
 * passage keeps its numbered name (and is shared wherever English shows
 * it); it takes the book's occasion, if any. Returns how many were found.
 */
export function sameAsNumbered(texts, inBook) {
  const numbered = new Map();
  for (const t of texts) if (!inBook(t)) numbered.set(letters(t), t);
  let found = 0;
  for (let i = texts.length - 1; i >= 0; i--) {
    const twin = inBook(texts[i]) && numbered.get(letters(texts[i]));
    if (!twin) continue;
    twin.occasion ??= texts[i].occasion;
    twin.kind ??= texts[i].kind;
    texts.splice(i, 1);
    found++;
  }
  return found;
}
