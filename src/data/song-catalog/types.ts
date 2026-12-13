/**
 * The song catalog: one record per recording of Bahá'í writings set to music,
 * with the words it sings found in the official text. See README.md.
 */

export type Platform = 'youtube' | 'spotify' | 'soundcloud' | 'bahaiblog' | 'applemusic' | 'bandcamp' | 'other';

/**
 * How often a link has been heard, as the platform's own page shows it. youtube: `views`; soundcloud: `plays`.
 * `index` is a 0-100 score (Spotify's "popularity"), not a count: it is kept but never added into `popularity`.
 */
export interface LinkCount {
  metric: 'views' | 'plays' | 'index';
  /** The number the page shows. */
  n: number;
  /** The date the page was read (YYYY-MM-DD). */
  read: string;
}

export interface RecordingLink {
  platform: Platform;
  url: string;
  /** Who published it on that platform (channel, label), as the page shows. */
  by?: string;
  /** false: the page could not be read (the link is kept; nothing was checked on it). */
  read?: false;
  /**
   * What the platform's page shows. Left out when no count can be read (Spotify's pages carry none; some
   * SoundCloud tracks give none) and when the page could not be read: a count is never guessed.
   */
  count?: LinkCount;
}

/**
 * A passage a recording sings, named as Daily names it (the passage's one name, see
 * daily-alignment.json), in the language of the words sung. `paras`: which of the
 * passage's paragraphs (0-based) it sings; unset = the whole passage.
 */
export interface SungText {
  lang: string;
  work: string;
  section: string;
  paras?: number[];
}

/** Words sung that are in the text: a quoted stretch of one paragraph. */
export interface TextSpan {
  /** Index into the recording's `texts` (0 when unset). */
  t?: number;
  /** Paragraph of that text, 0-based. */
  para: number;
  /** The words, copied letter for letter from the paragraph. */
  q: string;
  /** Which occurrence of `q` in the paragraph, 1-based (1 when unset). */
  nth?: number;
  /** The words as the lyrics print them, only when they differ from `q`. */
  sung?: string;
  /** Section of the song (Verse 1, Chorus ...), when the lyrics name it. */
  part?: string;
}

/** Words sung that are not in the text. */
export interface ExtraSpan {
  extra: string;
  /**
   * refrain: sung more than once; addition: words added to the text; vocalise: syllables (la la, oh);
   * spoken: not sung; translation: the same words in another wording than the official text held.
   */
  kind: 'refrain' | 'addition' | 'vocalise' | 'spoken' | 'translation';
  part?: string;
}

export type Span = TextSpan | ExtraSpan;

/**
 * verified: lyrics are published and say what is sung, in order; `spans` is that order, repeats included.
 * text-only: the page prints the words of the text but not how they are sung; `spans` are the words printed, in
 *   text order (the singing order and repeats are not known).
 * not-verified: no usable lyrics found; `spans` is empty. Nothing is guessed.
 */
export type Verification = 'verified' | 'text-only' | 'not-verified';

/** How sure we are that the recording is of this text (not how well the words were checked). */
export type Confidence = 'high' | 'medium' | 'low';

export interface Evidence {
  /**
   * chart: lyrics under chords; lyrics: lyrics without chords; quoted-text: the page prints the text;
   * artist-site: the artist's own page gives the lyrics; listened: checked by ear (needs the owner's go-ahead);
   * no-lyrics: a page was read and has no words.
   */
  kind: 'chart' | 'lyrics' | 'quoted-text' | 'artist-site' | 'listened' | 'no-lyrics';
  url: string;
  /** What the page shows, in a sentence. */
  shows: string;
  /** The date the page was read (YYYY-MM-DD). */
  retrieved: string;
}

export type Flag =
  | 'repeat-marks' // the chart has repeat marks (||: :||, x2) that are not expanded
  | 'match-from-title' // the text was identified from the title only
  | 'link-unread' // a link whose page could not be read
  | 'text-not-held' // the official text in this language is not held yet
  | 'ai-suspected' // the recording may be AI generated
  | 'match-less-certain' // the match to the text needs a second look
  | 'lyrics-unlabelled'; // the lyrics were taken from unlabelled lines of the description

export type ReviewStatus = 'pending' | 'approved' | 'fix' | 'rejected';

export interface Recording {
  /** Unique, lowercase words joined by hyphens: artist-title. */
  id: string;
  title: string;
  /** Performer and/or composer as the page credits them. */
  artist: string;
  year?: number;
  /** Where `year` comes from. */
  yearBasis?: string;
  /** Language sung (the language of the first text). */
  lang: string;
  form?: 'song' | 'chant';
  links: RecordingLink[];
  /**
   * The number to sort recordings by (most heard first): the `views` and `plays` of all its links added together,
   * since the same performance heard on YouTube and on SoundCloud was heard on both. null when no link has a public
   * count; such a recording sorts last. Derived from `links`: the check script fails if it drifts from the counts.
   */
  popularity: number | null;
  texts: SungText[];
  /** News passage ids this recording sings (News is in the owner's working folder). */
  news?: string[];
  verification: Verification;
  confidence: Confidence;
  spans: Span[];
  evidence: Evidence[];
  flags?: Flag[];
  /** Live in Daily's song list at the time of the catalog. */
  inDaily?: true;
  /** Where the recording was found. */
  origin: string;
  notes?: string;
  /** The owner's decision. */
  review: { status: ReviewStatus; note?: string };
}

/** An official text, as held (a snapshot of what Daily shows). Key in texts.json: `lang:work/section`. */
export interface CatalogText {
  lang: string;
  /** work/section, the passage's one name. */
  passage: string;
  /** The names Daily gives this text in this language, when it holds it. */
  daily?: string[];
  /** The same passage under another name in another language: `lang:work/section`. */
  sameAs?: string[];
  author?: string;
  source?: string;
  credit?: string;
  /** Why a text numbered differently is taken as this passage. */
  equivalence?: string;
  /** The paragraphs, 0-based as the passage has them; null = not held. */
  paras: (string | null)[];
}
