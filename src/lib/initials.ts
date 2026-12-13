/**
 * Illuminated initials — the painted tile that stands in for the first
 * letter of a Daily passage, on the page and in shared pictures and videos
 * (public/images/initials, built by scripts/build-initials.py).
 */

/** Rose for a quote, blue for a prayer. */
export type InitialTint = 'rose' | 'blue';

export const tintFor = (kind: 'quote' | 'prayer'): InitialTint => (kind === 'quote' ? 'rose' : 'blue');

/**
 * The accented capitals that have a tile of their own, by precomposed
 * character -> file stem (public/images/initials/<stem>-<tint>.svg). Keep in
 * step with ACCENTED in scripts/build-initials.py.
 */
const ACCENTED: Record<string, string> = {
  Á: 'a-acute', É: 'e-acute', Í: 'i-acute', Ó: 'o-acute', Ú: 'u-acute', Ñ: 'n-tilde', Ü: 'u-diaeresis',
  À: 'a-grave', È: 'e-grave', Ò: 'o-grave', Ç: 'c-cedilla',
  Â: 'a-circumflex', Ê: 'e-circumflex', Ô: 'o-circumflex',
  Ã: 'a-tilde', Õ: 'o-tilde', Ä: 'a-diaeresis', Ö: 'o-diaeresis', Å: 'a-ring', Ø: 'o-stroke',
};

/**
 * The tile's name for a paragraph: its first character, when there is a tile
 * for it — a plain A–Z letter ("a") or one of the accented capitals above
 * ("É" → "e-acute"). A paragraph that opens with anything else — a letter
 * with no tile ("Ḥ"), a letter followed by a separate combining mark,
 * another script, a quotation mark, or Spanish "¡" / "¿" — has no tile, so
 * it is simply set as it is and the opening mark stays in the text.
 */
export function initialOf(para: string): string | null {
  const m = /^(\P{M})(\p{M}?)/u.exec(para);
  if (!m || m[2]) return null;
  if (/^[A-Za-z]$/.test(m[1])) return m[1].toLowerCase();
  return ACCENTED[m[1]] ?? null;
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
