/**
 * The song catalog as typed data. Nothing in the site imports this yet.
 * Add each new file of recordings/ to the list below.
 */
import ownerPicks from './recordings/owner-picks.json';
import playlist from './recordings/playlist.json';
import sample from './recordings/sample.json';
import texts from './texts.json';
import type { CatalogText, Recording, SungText, TextSpan } from './types';

export type * from './types';

export const RECORDINGS = [...sample, ...playlist, ...ownerPicks] as unknown as Recording[];
export const TEXTS = texts as unknown as Record<string, CatalogText>;

/** The key of a text in TEXTS. */
export const textKey = (t: Pick<SungText, 'lang' | 'work' | 'section'>) => `${t.lang}:${t.work}/${t.section}`;

/** Most heard first; a recording with no public count last; ties by id so the order never shuffles. */
export const byPopularity = (a: Recording, b: Recording): number =>
  (b.popularity ?? -1) - (a.popularity ?? -1) || a.id.localeCompare(b.id);

/**
 * Recordings that sing a passage (in any language), those in `lang` first; each group most heard first
 * (see `popularity`).
 */
export function recordingsOf(work: string, section: string, lang?: string): Recording[] {
  const hit = RECORDINGS.filter((r) => r.texts.some((t) => t.work === work && t.section === section)).sort(byPopularity);
  return lang ? [...hit.filter((r) => r.lang === lang), ...hit.filter((r) => r.lang !== lang)] : hit;
}

/**
 * Where a span sits in its paragraph: [start, end) in characters, to highlight it.
 * The span's words are looked for letter for letter (the `nth` occurrence); if the paragraph you hold
 * spells or punctuates them differently, null: fall back to matching by words.
 */
export function locateSpan(paragraph: string, span: Pick<TextSpan, 'q' | 'nth'>): [number, number] | null {
  let at = -1;
  for (let k = 0; k < (span.nth ?? 1); k++) {
    at = paragraph.indexOf(span.q, at + 1);
    if (at < 0) return null;
  }
  return [at, at + span.q.length];
}
