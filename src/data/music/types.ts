/**
 * Music — the shapes of the song data: the hand-made catalog's songs as
 * catalog.json holds them, and a song as a card shows it (CardSong), which
 * is what /api/music sends. Types only, so any page may import them
 * without carrying the catalog.
 */

/** How a sound value is known: a page says it, it is judged from what a
 *  page says, it was measured from the audio (scripts/music-analyzer in the
 *  catalog), or nothing says it. */
export type Basis = 'stated' | 'inferred' | 'measured' | 'unknown';

/** One sound field of a song (genres, voices, instruments, tempo, mood). */
export interface SoundField {
  values: string[];
  basis: Basis;
  /** The page the value was read from, and the words it rests on. */
  url?: string;
  shows?: string;
  /** Tempo only: beats per minute, when a page states it. */
  bpm?: number;
}

export interface SongLink {
  platform: 'youtube' | 'spotify' | 'soundcloud' | 'bahaiblog' | 'applemusic' | 'bandcamp' | 'other';
  url: string;
  by?: string;
  count?: { metric: 'views' | 'plays' | 'index'; n: number; read: string };
}

/** Where a fact about a song was learned (the catalog's `sources`). */
export interface SongSource {
  for: ('found-in' | 'recording' | 'lyrics' | 'sound')[];
  url?: string;
  read?: string;
  unread?: true;
  at?: string;
  ref?: string;
  unknown?: true;
}

export interface SongText {
  /** Key into MUSIC_TEXTS: `lang:work/section`, the English text when one holds the passage. */
  key: string;
  /** The same passage in the language sung, when the filter lists it under another (English) key. */
  own?: string;
  /** A text not held in the language sung: the held text it was compared with. */
  via?: string;
  /** The official page of the words. */
  url: string;
}

export interface Song {
  id: string;
  title: string;
  artist: string;
  year?: number;
  /** Language sung (a BCP 47 code). */
  lang: string;
  links: SongLink[];
  /** Views and plays of all links added together; null when no page shows a count. */
  popularity: number | null;
  /** Length in seconds, as the recording's page states it; null when unknown. */
  seconds: number | null;
  secondsFrom?: { url: string; read: string };
  texts: SongText[];
  genres: SoundField;
  voices: SoundField;
  instruments: SoundField;
  tempo: SoundField;
  mood: SoundField;
  /** Also in Daily's song list. */
  inDaily?: true;
  flags?: string[];
  sources: SongSource[];
}

export interface MusicText {
  lang: string;
  passage: string;
  author?: string;
  source?: string;
  opening: string;
  /** What the page calls it: its source when that names it alone, else its opening words. */
  label: string;
  url: string;
}

/** What a video found on YouTube is, as the YouTube catalog sorts it. */
export type SongKind =
  | 'sung_prayer'
  | 'sung_quote'
  | 'hidden_word'
  | 'recitation'
  | 'recited_with_music'
  | 'song'
  | 'performance'
  | 'compilation'
  | 'meditation'
  | 'other';

/** A text a card names: its name, and its official page when one is known
 *  (a YouTube song's text is the catalog's own words, with no page). */
export interface CardText {
  key: string;
  label: string;
  url?: string;
}

/**
 * One song as its card shows it, from the hand-made catalog or from
 * YouTube. The server fills in the names of the texts, so a card needs no
 * catalog of its own. The sound fields are set only where a hand-made song
 * has a value to show.
 */
export interface CardSong {
  id: string;
  title: string;
  /** The performer; '' when the page names none (the channel then stands in). */
  artist: string;
  /** YouTube songs: the channel the video is on, shown beside the artist. */
  channel?: string;
  /** The year recorded, or for a YouTube song the year it was uploaded. */
  year?: number;
  /** Languages sung (BCP 47 codes), the main one first; empty when unknown. */
  langs: string[];
  links: SongLink[];
  popularity: number | null;
  seconds: number | null;
  secondsFrom?: { url: string; read: string };
  texts: CardText[];
  /** YouTube songs: what the video is (a sung prayer, a recitation …). */
  kind?: SongKind;
  genres?: SoundField;
  voices?: SoundField;
  instruments?: SoundField;
  mood?: SoundField;
  inDaily?: true;
  sources: SongSource[];
}
