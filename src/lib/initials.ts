/**
 * Illuminated initials — the painted tile that stands in for the first
 * letter of a Daily passage, on the page and in shared pictures and videos
 * (public/images/initials, built by scripts/build-initials.py).
 */

/** Rose for a quote, blue for a prayer. */
export type InitialTint = 'rose' | 'blue';

export const tintFor = (kind: 'quote' | 'prayer'): InitialTint => (kind === 'quote' ? 'rose' : 'blue');

/**
 * The tile's letter for a paragraph: its first character as a plain a–z
 * letter ("Ḥ" → "h"), or null when it opens with anything else (a quotation
 * mark, say) — then the paragraph is simply set as it is.
 */
export function initialOf(para: string): string | null {
  const letter = (para[0] ?? '').normalize('NFD')[0]?.toLowerCase() ?? '';
  return /^[a-z]$/.test(letter) ? letter : null;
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
