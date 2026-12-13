import { FREE_INITIALS } from '@/data/free-initials';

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

/**
 * Which initial Daily draws: the painted tile, or the "free" letter — no
 * tile, three lines tall, written stroke by stroke with a broad pen as the
 * page opens (src/components/FreeInitial). An experiment for comparison:
 * the tile stays the default; ?initial=free (or ?initial=tile) in the
 * address overrides this for that visit.
 */
export type InitialStyle = 'tile' | 'free';
export const INITIAL_STYLE: InitialStyle = 'tile';

/** The style asked for by a page address's query (?initial=free), else the default. */
export function initialStyleFrom(search: string): InitialStyle {
  const asked = new URLSearchParams(search).get('initial');
  return asked === 'free' || asked === 'tile' ? asked : INITIAL_STYLE;
}

/** Signs that open a paragraph before its first letter, kept with it. */
const OPENERS = '¡¿‘“«„’「『（';

/** Scripts the free letter writes with the visitor's own fonts. */
const SCRIPT_LETTER = /^[\p{Script=Arabic}\p{Script=Devanagari}\p{Script=Thai}\p{Script=Ethiopic}\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/u;

const graphemes = (text: string): string[] =>
  typeof Intl !== 'undefined' && 'Segmenter' in Intl
    ? Array.from(new Intl.Segmenter(undefined, { granularity: 'grapheme' }).segment(text), (s) => s.segment)
    : (text.match(/\P{M}\p{M}*/gu) ?? []);

/**
 * The free letter of a paragraph: its opening signs (Spanish ¡ and ¿,
 * quotation marks, 「) and its first letter, the unit each script enlarges:
 * a Latin, Greek or Cyrillic capital with its accents ("¡oh" → "¡O"); an
 * Arabic or Persian letter on its own; a Devanagari syllable with its vowel
 * signs; a Thai consonant with its marks (and a vowel written before it);
 * an Ethiopic syllable; a Chinese or Japanese character. Null when the
 * paragraph opens with anything else; then it is set as it is.
 */
export function freeLetterOf(para: string): string | null {
  return splitFree(para)?.[0].trimEnd() ?? null;
}

/**
 * A paragraph split around its free letter: the signs and letter the
 * drawing replaces (with any space after them), then the words that
 * follow. Null when it has none. An Arabic or Persian letter stands alone
 * in its square, and the rest of its word begins afresh, as in printed
 * books with dropped initials (browsers cannot reliably show the word's
 * joined shape without the letter before it).
 */
export function splitFree(para: string): [string, string] | null {
  let at = 0;
  while (at < para.length && OPENERS.includes(para[at])) at++;
  const signs = para.slice(0, at);
  const parts = graphemes(para.slice(at, at + 12));
  let letter = parts[0] ?? '';
  if (/^[เแโใไ]$/u.test(letter)) letter += parts[1] ?? ''; // Thai vowel written first
  if (!letter) return null;
  if (/^[\p{Script=Latin}\p{Script=Greek}\p{Script=Cyrillic}]/u.test(letter)) {
    letter = letter.normalize('NFC');
    const upper = letter.toUpperCase();
    const { letters, alias, extra } = FREE_INITIALS;
    const base = upper in extra ? upper : upper.normalize('NFD')[0];
    if (!(base in letters || base in alias || base in extra)) return null;
    const rest = para.slice(at + letter.length);
    const space = /^\s*/.exec(rest)?.[0] ?? '';
    return [signs + upper + space, rest.slice(space.length)];
  }
  if (!SCRIPT_LETTER.test(letter)) return null;
  const rest = para.slice(at + letter.length);
  const space = /^\s*/.exec(rest)?.[0] ?? '';
  return [signs + letter + space, rest.slice(space.length)];
}
