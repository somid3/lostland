/**
 * MusicSong types — one recording in the Music list.
 */
import type { Locale } from '@/i18n/config';
import type { Song } from '@/data/music';
import type { SaveCorner } from '@/lib/save-corner';

export interface MusicSongProps {
  song: Song;
  locale: Locale;
  /** On Saved: the list shown. The corner is folded while the song is in
   *  it, and unsaving takes it out of that list. */
  scope?: string;
  /** The song was taken out of a list (Saved keeps it on the page). */
  onUnsaved?: (listId: string) => void;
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
  platform: string;
  label: string;
}

/** A text the song sings: its name and official page. */
export interface SungTextView {
  key: string;
  label: string;
  url: string;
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
  meta: string[];
  heard: string | null;
  heardExact: string | null;
  chips: SongChip[];
  texts: SungTextView[];
  listen: ListenLink[];
  sources: SourceRow[];
  sourcesOpen: boolean;
  toggleSources: () => void;
}
