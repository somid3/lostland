/**
 * Daily texts across languages — which passage a text shows (by its place
 * in its source: work, section, paragraphs), and the songs that sing it.
 *
 * Every text carries a `ref` into its source. A passage is known by one
 * name: English prints some passages twice (a prayer of the prayer book
 * that is also a section of Prayers and Meditations, or whole paragraphs of
 * one), as other languages' prayer books do, and
 * src/data/daily-alignment.json — built from the sources by
 * scripts/build-daily.mjs — maps each copy to that name. The same file
 * lists, per language, the passages whose paragraphs do not match English
 * one to one: a song's paragraphs are marked in another language only where
 * both languages' paragraphs correspond.
 */
import ALIGNMENT from '@/data/daily-alignment.json';
import { DAILY_SONGS } from '@/data/daily-songs';
import type { Song } from '@/data/daily-songs';

/** A text's place in its source; `p`: the paragraphs shown, when not all. */
export interface TextRef {
  w: string;
  s: string;
  p?: number[];
}

type Parts = Record<string, { id: string; p: number[] }>;
interface Alignment {
  differ: Record<string, string[]>;
  same: Record<string, string>;
  /** English's prayer-book copies of paragraphs of a numbered passage. */
  parts: Parts;
  /** Other languages' copies of the kind, per language. */
  partsIn?: Record<string, Parts>;
}
const ALIGN = ALIGNMENT as Alignment;

/**
 * The passage a text shows, by its one name, and which of its paragraphs
 * (all when unset). `lang`: the language whose names the ref uses (the
 * year it is from, or the song's language).
 */
export function passageOf(ref: TextRef, lang = 'en'): { id: string; p?: number[] } {
  const own = `${ref.w}/${ref.s}`;
  const part = ALIGN.partsIn?.[lang]?.[own] ?? ALIGN.parts[own];
  if (part) return { id: part.id, p: ref.p ? ref.p.map((i) => part.p[i]) : part.p };
  return { id: ALIGN.same[own] ?? own, p: ref.p };
}

/** A language's paragraphs of the passage match English one to one. */
const corresponds = (lang: string, id: string) => lang === 'en' || !(ALIGN.differ[lang] ?? []).includes(id);

/** Which part of the shown text a song sings. */
export type SongPart =
  | { kind: 'whole' } // all of the text shown
  | { kind: 'more' } // the text shown is part of the passage the song sings
  | { kind: 'paras'; paras: number[] } // these paragraphs of the text shown (0-based)
  | { kind: 'part' }; // part of the passage; its paragraphs cannot be placed here

export interface SongMatch {
  song: Song;
  part: SongPart;
  /** Paragraphs of the shown text the song sings (0-based): they get a music mark. */
  marks: number[];
  /** Sung in another language than the text's. */
  other: boolean;
}

/**
 * The songs of a shown text: those in its own language first, then those
 * of the same passage in other languages.
 *
 * @param text      the text as shown (its paragraphs, ref and own lang)
 * @param yearLang  the language whose year it belongs to (its data folder)
 */
export function songsFor(text: { paras: string[]; ref?: TextRef; lang?: string }, yearLang: string): SongMatch[] {
  if (!text.ref) return [];
  const lang = text.lang ?? yearLang;
  const shown = passageOf(text.ref, yearLang);
  const all = text.paras.map((_, i) => i);
  const mine: SongMatch[] = [];
  const others: SongMatch[] = [];
  for (const song of DAILY_SONGS) {
    const sung = passageOf({ w: song.work, s: song.section, p: song.paras }, song.lang);
    if (sung.id !== shown.id) continue;
    const other = song.lang !== lang;
    let part: SongPart;
    let marks: number[];
    if (!sung.p) {
      // the whole passage is sung, in whatever language
      part = shown.p ? { kind: 'more' } : { kind: 'whole' };
      marks = all;
    } else if (!other || (corresponds(song.lang, sung.id) && corresponds(yearLang, sung.id))) {
      const at = shown.p ?? all; // the shown paragraphs' places in the passage
      marks = all.filter((i) => sung.p!.includes(at[i]));
      if (!marks.length) continue; // it sings none of what is shown
      const coversSong = sung.p.every((i) => at.includes(i));
      part = marks.length < all.length ? { kind: 'paras', paras: marks } : coversSong ? { kind: 'whole' } : { kind: 'more' };
    } else {
      part = { kind: 'part' };
      marks = [];
    }
    (other ? others : mine).push({ song, part, marks, other });
  }
  return [...mine, ...others];
}
