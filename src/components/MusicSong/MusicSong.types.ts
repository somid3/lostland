/**
 * MusicSong types — one recording in the Music list.
 */
import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import type { CardSong } from '@/data/music/types';
import type { SaveCorner } from '@/lib/save-corner';

export interface MusicSongProps {
  /** The song as /api/music sends it (no catalog needed to show it). */
  song: CardSong;
  locale: Locale;
  /** On Saved: the list shown. The corner is folded while the song is in
   *  it, and unsaving takes it out of that list. */
  scope?: string;
  /** The song was taken out of a list (Saved keeps it on the page). */
  onUnsaved?: (listId: string) => void;
  /** Buttons at the start of the bottom row, before share (Saved's up and down). */
  tools?: ReactNode;
}

/** A genre / voice / instrument / mood chip. */
export interface SongChip {
  key: string;
  label: string;
  /** Judged from what a page says, not stated by it: drawn paler. */
  inferred: boolean;
  /** Tooltip: what the page says, and that it is stated or inferred. */
  title: string;
}

/** A link to hear the song on its own site. */
export interface ListenLink {
  url: string;
  /** The site's own key ('youtube', 'spotify', …). */
  key: string;
  platform: string;
  label: string;
}

/** A text the song sings: its name, and its official page when one is
 *  known (a YouTube song's text is named in words only, with no link). */
export interface SungTextView {
  key: string;
  label: string;
  url?: string;
}

/** One line of the (i) source list. */
export interface SourceRow {
  key: string;
  uses: string;
  url?: string;
  /** The address shortened for reading (host and path). */
  shown?: string;
  /** "read 12 Dec 2026", "not opened", or what is known of an unknown source. */
  note: string;
}

export interface MusicSongView {
  /** The top right corner: Save, as on Daily's passages. */
  save: SaveCorner;
  /** Who: the artist, and the channel the video is on when it differs. */
  byline: string;
  meta: string[];
  heard: string | null;
  heardExact: string | null;
  chips: SongChip[];
  texts: SungTextView[];
  /** The main way to hear it (YouTube when there is one), beside the title. */
  primary: ListenLink | null;
  /** Any other sites it is on, in the row under the card. */
  listen: ListenLink[];
  sources: SourceRow[];
  sourcesOpen: boolean;
  toggleSources: () => void;
  /** Shares the song's main link (YouTube when it has one, else its first
   *  site) with the device's share sheet, or copies it where there is none. */
  share: () => void;
  /** The link was just copied (for a moment). */
  copied: boolean;
}
