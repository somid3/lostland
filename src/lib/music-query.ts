/**
 * Music — what the Music page's address means, shared by the page (which
 * writes it) and /api/music (which answers it).
 *
 * The address is the state: each filter is a parameter holding its chosen
 * values (?kind=sung_prayer&lang=es,fa), plus `q` (the typed words) and
 * `sort`. The order of the parameters is the order the groups were first
 * given a value, so the row shows them in that order for whoever opens a
 * shared link. A value that holds a comma (an artist's name) is written
 * with %2C in its place, so the comma between two values stays readable.
 *
 * No data is imported here: the catalog stays on the server.
 */
import type { SongKind } from '@/data/music/types';
import { PLATFORM_NAMES, authorName } from '@/data/music/people';
import type { FilterField, FilterSection, MusicQuery, SortKey } from '@/components/Music/Music.types';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Dictionary } from '@/i18n/types';
import languageNamesTable from '@/data/music/language-names.json';

/** The value of a song that nothing says (no length, no language …). */
export const UNKNOWN = 'unknown';

/** The filter groups, in the order the Filters list shows them. */
export const FIELDS: FilterField[] = ['kind', 'length', 'lang', 'text', 'author', 'artist', 'channel', 'platform'];

/** The three groups the Filters list shows them in. */
export const SECTION: Record<FilterField, FilterSection> = {
  kind: 'sound',
  length: 'sound',
  lang: 'words',
  text: 'words',
  author: 'words',
  artist: 'recording',
  channel: 'recording',
  platform: 'recording',
};

export const SORTS: SortKey[] = ['popular', 'title', 'length'];
export const LENGTHS = ['short', 'medium', 'long'] as const;

/** What a song is, in the order the Type filter lists them. */
export const KINDS: SongKind[] = [
  'sung_prayer',
  'sung_quote',
  'hidden_word',
  'recitation',
  'recited_with_music',
  'song',
  'performance',
  'compilation',
  'meditation',
  'other',
];

/** How many songs one answer of /api/music holds. */
export const PAGE_SIZE = 50;

/** Length bucket: under 3 minutes, 3 to 5, over 5. */
export function lengthBucket(seconds: number | null): string {
  if (seconds == null) return UNKNOWN;
  return seconds < 180 ? 'short' : seconds <= 300 ? 'medium' : 'long';
}

/** Lowercase, without accents: how typed words and names are compared. */
export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/** The typed words, folded, one per space. */
export const wordsOf = (q: string) => fold(q).split(/\s+/).filter(Boolean);

export const emptyFilters = (): Record<FilterField, string[]> =>
  Object.fromEntries(FIELDS.map((f) => [f, []])) as unknown as Record<FilterField, string[]>;

const escapeValue = (v: string) => v.replace(/%/g, '%25').replace(/,/g, '%2C');
const unescapeValue = (v: string) => v.replace(/%2C/gi, ',').replace(/%25/g, '%');

const isField = (k: string): k is FilterField => (FIELDS as string[]).includes(k);

export function parseQuery(params: URLSearchParams | null): MusicQuery {
  const filters = emptyFilters();
  if (!params) return { filters, order: [], q: '', sort: 'popular' };
  const order: FilterField[] = [];
  for (const [key, raw] of params) {
    if (!isField(key) || order.includes(key)) continue;
    const values = [...new Set(raw.split(',').map((v) => unescapeValue(v.trim())).filter(Boolean))];
    if (!values.length) continue;
    filters[key] = values;
    order.push(key);
  }
  const sort = params.get('sort') as SortKey | null;
  return { filters, order, q: params.get('q') ?? '', sort: sort && SORTS.includes(sort) ? sort : 'popular' };
}

export function queryString(query: MusicQuery): string {
  const out = new URLSearchParams();
  for (const f of query.order) if (query.filters[f].length) out.set(f, query.filters[f].map(escapeValue).join(','));
  if (query.q.trim()) out.set('q', query.q);
  if (query.sort !== 'popular') out.set('sort', query.sort);
  /* keep the commas between values readable in a shared link (a comma
     inside a value is %252C here, and stays so) */
  return out.toString().replace(/%2C/g, ',');
}

/**
 * A sung language's name in the site's language, from a table built once by
 * scripts/build-language-names.mjs. Never Intl.DisplayNames at render time:
 * Node and browsers name some languages differently ("Swati" / "siSwati"),
 * which broke hydration. A code missing from the table shows as itself.
 */
const LANGUAGE_NAMES = languageNamesTable as Record<string, Record<string, string>>;
export function languageName(locale: Locale, code: string): string {
  return LANGUAGE_NAMES[locale]?.[code] ?? LANGUAGE_NAMES.en?.[code] ?? code;
}

type MusicWords = Dictionary['music'];

const KIND_KEYS: Record<SongKind, keyof MusicWords> = {
  sung_prayer: 'kindSungPrayer',
  sung_quote: 'kindSungQuote',
  hidden_word: 'kindHiddenWord',
  recitation: 'kindRecitation',
  recited_with_music: 'kindRecitedWithMusic',
  song: 'kindSong',
  performance: 'kindPerformance',
  compilation: 'kindCompilation',
  meditation: 'kindMeditation',
  other: 'kindOther',
};

/** What a song is, in the site's language ("Sung prayer"). */
export function kindName(locale: Locale, kind: string): string {
  const key = KIND_KEYS[kind as SongKind];
  return key ? getDictionary(locale).music[key] : kind;
}

/**
 * A choice's name in the site's language. The text sung is the one group
 * whose names need the catalog (a hand-made song's text is a key into its
 * texts): `textName` gives them where the catalog is (the server); without
 * it the value shows as it is.
 */
export function choiceLabel(locale: Locale, field: FilterField, value: string, textName?: (key: string) => string | undefined): string {
  const dict = getDictionary(locale).music;
  if (value === UNKNOWN) return dict.unknown;
  if (field === 'kind') return kindName(locale, value);
  if (field === 'length') return (LENGTHS as readonly string[]).includes(value) ? dict[value as (typeof LENGTHS)[number]] : value;
  if (field === 'lang') return languageName(locale, value);
  if (field === 'text') return textName?.(value) ?? value;
  if (field === 'author') return authorName(locale, value);
  if (field === 'platform') return PLATFORM_NAMES[value] ?? dict.platformOther;
  return value;
}

/** A filter group's name in the site's language. */
export function fieldLabel(locale: Locale, field: FilterField): string {
  return getDictionary(locale).music[field === 'lang' ? 'language' : field];
}
