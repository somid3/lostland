/**
 * AboutLetter logic — pure and server-safe: the letter in the page's
 * language, with the family's names put in as written, and the four
 * corners' branches. The branches grow by CSS alone, so the page needs no
 * 'use client'.
 */
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { BRANCH_SEEDS, branchCorner } from '@/lib/about-branches';
import type { AboutLetterView, CornerPlace, LetterPart } from './AboutLetter.types';

/**
 * The names, as the family writes them, the same in every language. The
 * dictionaries place them with {couple}, {sadeghpour}, {rezai}, {jovetic}
 * and {perovic}.
 */
export const FAMILY_NAMES: Record<string, string> = {
  couple: 'Omid & Marina',
  sadeghpour: 'Sadeghpour',
  rezai: 'Rezai',
  jovetic: 'Jovetić',
  perovic: 'Perović',
};

/**
 * Split the letter's "{name}" template into words and names. An unknown
 * placeholder stays visible, so a typo shows on the page instead of
 * vanishing.
 */
export function letterParts(template: string, names: Record<string, string> = FAMILY_NAMES): LetterPart[] {
  return template
    .split(/(\{\w+\})/)
    .filter((piece) => piece !== '')
    .map((piece) => {
      const key = /^\{(\w+)\}$/.exec(piece)?.[1];
      const value = key === undefined ? undefined : names[key];
      return value === undefined ? { text: piece, name: false } : { text: value, name: true };
    });
}

const PLACES: CornerPlace[] = ['tl', 'tr', 'bl', 'br'];
/** The corners start a moment apart, so the frame seems to grow round. */
const CORNER_START = [0.15, 0.35, 0.55, 0.75];

/** Everything the About page draws. */
export function aboutLetterView(locale: Locale): AboutLetterView {
  const t = getDictionary(locale).about;
  const corners = PLACES.map((place, i) => ({ place, branches: branchCorner(BRANCH_SEEDS[i], CORNER_START[i]) }));
  return {
    title: t.title,
    letter: letterParts(t.familyLetter),
    hope: t.hope,
    corners,
    perches: corners.flatMap(({ place, branches }) => branches.perches.map((p) => ({ corner: place, ...p }))),
    grownAt: +Math.max(...corners.map(({ branches }, i) => CORNER_START[i] + branches.end)).toFixed(2),
  };
}
