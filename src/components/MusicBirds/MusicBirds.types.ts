/**
 * MusicBirds types — popular songs as songbirds on a branch, in
 * place of the list while nothing is chosen, and in the empty list when
 * nothing matches; pressing one flies it off and shows that song.
 */
import type { CSSProperties } from 'react';
import type { Locale } from '@/i18n/config';
import type { TopSong } from '@/components/Music/Music.types';

export interface MusicBirdsProps {
  locale: Locale;
  /** The line above them: "Most heard", or "Or start with one of the most heard:" when nothing matched. */
  title: string;
  /** Name them for screen readers only (with nothing chosen yet). */
  hideTitle?: boolean;
  /** The most popular songs, to pick from (made on the server). */
  top: TopSong[];
  /** Show this song: every filter goes, and its title is searched. */
  onShow: (title: string, id: string) => void;
}

export interface Bird {
  id: string;
  title: string;
  artist: string;
  /** How often it was heard, short: "1.2M" (shown after a play mark). */
  heard: string;
  /** "Show UNITE by Ali Youssefi" */
  label: string;
  /** Its size, colour and rhythm, as CSS custom properties. */
  style: CSSProperties;
  /** Its stretch of the branch (an SVG path). */
  branch: string;
  /** It looks back against the reading direction (toward the middle). */
  facesBack: boolean;
}

/** The monkey's stretch of branch, among the birds; where it hangs; the
 *  song on the card it holds (the least heard of the six), if there is one. */
export interface Monkey {
  /** How many birds come before it along the branch (3: after the third). */
  at: number;
  branch: string;
  style: CSSProperties;
  song: Pick<Bird, 'id' | 'title' | 'artist' | 'heard' | 'label'> | null;
}

export interface MusicBirdsLogic {
  birds: Bird[];
  monkey: Monkey | null;
  /** The songs are not picked yet (before the page wakes): only the branch shows. */
  waiting: boolean;
  /** The bird flying off, after a press. */
  flying: string | null;
  pick: (id: string) => void;
}
