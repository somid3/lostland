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
  /** The official page of the passage the words were compared with, as Daily recorded it (scripts/daily/sources). */
  url: string;
  /** The day that page was downloaded (YYYY-MM-DD). */
  fetched: string;
  /**
   * Where in that page the passage starts. For a text read from the library: the library's id of its first
   * paragraph; `https://www.bahai.org/r/<at>` opens that paragraph.
   */
  at?: string;
  /**
   * Only on a text that is not held (flag `text-not-held`): the held text of the same passage, `lang:work/section`,
   * that the page's words were compared with. `url` is then that text's page.
   */
  via?: string;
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

/**
 * Where a fact about a recording was learned from. One entry per page (a page used twice lists both uses). Every address
 * used anywhere in the record is listed, so that everything that came from one website can be found and removed:
 * `python3 scripts/song-catalog/by-source.py <domain>`.
 */
export interface Source {
  /** found-in: where the recording was found; recording: its own page; lyrics: where the words were read; sound: where a genre, voice, instrument, tempo or mood was read. */
  for: ('found-in' | 'recording' | 'lyrics' | 'sound')[];
  /** The page. Missing for something the owner supplied that has no page (see `ref`) and for a source that is `unknown`. */
  url?: string;
  /** The day the page was read (YYYY-MM-DD). */
  read?: string;
  /** A link that was never opened (its page could not be read): there is no `read` date. */
  unread?: true;
  /** Where in the page (a playlist position). */
  at?: string;
  /** A list or shortlist the owner or Daily supplied, in words; or, for an unknown source, what is known of it. */
  ref?: string;
  /** The source could not be recovered. Never left out: it is counted and reported. */
  unknown?: true;
}

export type Basis = 'stated' | 'inferred' | 'measured' | 'unknown';

/**
 * One thing measured from the audio of the recording by scripts/music-analyzer. The audio file is never kept or committed: only its
 * SHA-256 is, with the tool that listened, its version, the model, the date, and the recording's own page (one of its `links`).
 */
interface MeasurementBase {
  /** 'librosa' (tempo) or 'essentia' (genres, instruments, mood, voices). */
  tool: string;
  version: string;
  /** The trained model (Essentia) or the method (librosa). */
  model?: string;
  /** YYYY-MM-DD. */
  date: string;
  /** SHA-256 of the audio file that was listened to, 64 hex digits. */
  sha256: string;
  /** The recording's own page. */
  url: string;
  /** Only on `suggested`: why the measurement was not adopted (below the minimum confidence, or it differs from a stated value). */
  why?: string;
}

/** A measurement of genres, voices, instruments or mood: each word (of vocabulary.json) with its confidence from 0 to 1. */
export interface WordMeasurement extends MeasurementBase {
  confidences: Record<string, number>;
}

/** A measurement of the tempo: beats per minute (one decimal), its confidence from 0 to 1, and the class by measurement-rules.json. */
export interface TempoMeasurement extends MeasurementBase {
  bpm: number;
  confidence: number;
  value: 'slow' | 'medium' | 'fast';
}

/**
 * One kind of sound fact about a recording (genres, voices, instruments, mood). The words are those of vocabulary.json.
 * `stated`: a page says it. `inferred`: judged from what a page says (an artist field naming three people is a group); `shows` says how.
 * `measured`: every value was heard in the audio by `scripts/music-analyzer` at or above the minimum confidence of the field
 * (src/data/song-catalog/measurement-rules.json); `measured` lists the measurements. `unknown`: nothing written or measured says it,
 * `values` is empty. A stated field is never overwritten by a measurement: a measurement that differs is listed in `suggested`.
 */
export interface SoundField {
  values: string[];
  basis: Basis;
  /** The page the value was read from, or for `measured` the recording's own page (when basis is not unknown). */
  url?: string;
  /** The words of that page it rests on, or what was measured. */
  shows?: string;
  /**
   * What was heard in the audio and adopted. With basis `measured` every value rests on it; with basis `inferred` it adds words
   * (for example who sings) to the inferred ones, which `was` keeps.
   */
  measured?: WordMeasurement[];
  /** Measured but not adopted: below the minimum confidence, or beside a stated value that is kept. Each says why. */
  suggested?: WordMeasurement[];
  /** The field as it was before a measurement replaced or extended it (inferred or unknown, never stated). */
  was?: SoundField;
}

export interface TempoField {
  value?: 'slow' | 'medium' | 'fast';
  /** Beats per minute: stated by a page (basis stated), or the measured tempo rounded (basis measured); never guessed. */
  bpm?: number;
  basis: Basis;
  url?: string;
  shows?: string;
  measured?: TempoMeasurement[];
  suggested?: TempoMeasurement[];
  was?: TempoField;
}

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
  /** Style of music: a cappella, chant, folk, pop, r&b, rap/hip-hop ... (the vocabulary file has the list). */
  genres: SoundField;
  /** One of solo, duet, group, choir, instrumental; then male, female or mixed, and children where written. */
  voices: SoundField;
  /** What is played; `none` means a cappella. */
  instruments: SoundField;
  tempo: TempoField;
  /** Optional: meditative, joyful or solemn, where a page says it. */
  mood?: SoundField;
  flags?: Flag[];
  /** Live in Daily's song list at the time of the catalog. */
  inDaily?: true;
  /** Where the recording was found, in a few words (the pages are in `sources`). */
  origin: string;
  /** Every page this record was learned from. At least one entry; see `Source`. */
  sources: Source[];
  notes?: string;
  /** The owner's decision. */
  review: { status: ReviewStatus; note?: string };
}

/**
 * An official text, as held: a snapshot of what Daily shows, or, for a passage Daily does not show, of the official
 * library's own page. Key in texts.json: `lang:work/section`.
 */
export interface CatalogText {
  lang: string;
  /** work/section, the passage's one name. */
  passage: string;
  /** The names Daily gives this text in this language, when it holds it. */
  daily?: string[];
  /**
   * Set when paragraphs were read from the official library (bahai.org/library) because Daily does not show them:
   * the index of the first such paragraph. 0 = the whole text is from the library (`daily` is then empty);
   * more than 0 = Daily holds the first paragraphs of a long section and the library completes it. Absent = all of
   * the text is Daily's.
   */
  libraryFrom?: number;
  /** The same passage under another name in another language: `lang:work/section`. */
  sameAs?: string[];
  author?: string;
  source?: string;
  /** The exact page this text was downloaded from (the one Daily records for it), and the day. */
  url: string;
  fetched: string;
  /**
   * Where in that page the passage starts. For a text read from the library: the library's id of its first
   * paragraph; `https://www.bahai.org/r/<at>` opens that paragraph.
   */
  at?: string;
  credit?: string;
  /** Why a text numbered differently is taken as this passage. */
  equivalence?: string;
  /** The paragraphs, 0-based as the passage has them; null = not held. */
  paras: (string | null)[];
}
