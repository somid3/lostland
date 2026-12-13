/**
 * Illuminated initials — the painted tile that stands in for the first
 * letter of a Daily passage, on the page and in shared pictures and videos
 * (public/images/initials, built by scripts/build-initials.py).
 */

/** Rose for a quote, blue for a prayer. */
export type InitialTint = 'rose' | 'blue';

export const tintFor = (kind: 'quote' | 'prayer'): InitialTint => (kind === 'quote' ? 'rose' : 'blue');

/**
 * The tile's letter for a paragraph: its first character, when it is a
 * plain A–Z letter (the tiles' alphabet). A paragraph that opens with
 * anything else — a letter with a mark ("Ḥ", "É", or "A" followed by a
 * separate combining mark), another script, a quotation mark — has no
 * tile drawn for it, so it is simply set as it is.
 */
export function initialOf(para: string): string | null {
  const m = /^([A-Za-z])(\p{M}?)/u.exec(para);
  return m && !m[2] ? m[1].toLowerCase() : null;
}

export const initialSrc = (letter: string, tint: InitialTint) => `/images/initials/${letter}-${tint}.svg`;

/**
 * A paragraph split around its initial: the letter the tile replaces, with
 * any space after it, then the words that follow. "O God, my God!" gives
 * ["O ", "God, my God!"], so a one-letter first word leaves no gap between
 * the tile and the next word.
 */
export function splitInitial(para: string): [string, string] {
  const lead = /^.\p{M}*\s*/u.exec(para)?.[0] ?? '';
  return [lead, para.slice(lead.length)];
}
