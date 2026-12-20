'use client';

/**
 * Music logic — filters, counts, search and order for the song catalog.
 *
 * The address is the state: every choice is written to it with
 * history.replaceState (Next keeps useSearchParams in step), so a filtered
 * view can be shared or reloaded. Writers read window.location at the
 * moment of the click, never a value captured at render, so quick clicks
 * never undo each other.
 *
 * The address also keeps the order in which the groups were first given a
 * value (the order of its parameters), so the row shows those groups first
 * in that order, for whoever opens the link.
 *
 * A value that holds a comma (an artist's name) is written with %2C in
 * its place, so the comma between two values stays readable in a link.
 *
 * Unknown is a real choice: a song whose field nothing written states
 * (basis "unknown", or no length) matches the value `unknown`, so it is
 * never silently dropped by a filter.
 */
import { useCallback, useMemo, useState, useEffect } from 'react';
import { MUSIC_TEXTS, SONGS, VOCABULARY } from '@/data/music';
import { markSongCard } from '@/lib/song-card-mark';
import type { Song } from '@/data/music';
import { soundName } from '@/data/music/names';
import { PLATFORM_NAMES, authorId, authorName } from '@/data/music/people';
import type { Locale } from '@/i18n/config';
import { intlLocale } from '@/i18n/format';
import languageNamesTable from '@/data/music/language-names.json';
import { getDictionary } from '@/i18n/get-dictionary';
import type {
  FilterChip,
  FilterField,
  FilterGroup,
  FilterOption,
  FilterSection,
  FilterSuggestion,
  MusicLogic,
  MusicQuery,
  SortKey,
} from './Music.types';

export const UNKNOWN = 'unknown';
const FIELDS: FilterField[] = [
  'genre', 'voices', 'instruments', 'tempo', 'mood', 'length',
  'lang', 'text', 'author',
  'artist', 'channel', 'platform',
];
/** The three groups the Filters list shows them in. */
const SECTION: Record<FilterField, FilterSection> = {
  genre: 'sound', voices: 'sound', instruments: 'sound', tempo: 'sound', mood: 'sound', length: 'sound',
  lang: 'words', text: 'words', author: 'words',
  artist: 'recording', channel: 'recording', platform: 'recording',
};
/** Lists ordered by how many songs each choice has, most first (the rest
 *  keep the vocabulary's order, or the alphabet). */
const BY_COUNT: FilterField[] = ['author', 'artist', 'channel', 'platform'];
/** How many suggestions the box offers for what is typed. */
const MAX_SUGGESTIONS = 6;
const SORTS: SortKey[] = ['popular', 'title', 'length'];
const LENGTHS = ['short', 'medium', 'long'] as const;
/** Groups whose zero-count choices stay visible (greyed): short fixed lists. */
const SMALL: FilterField[] = ['tempo', 'mood', 'length'];

const SOUND: Partial<Record<FilterField, keyof Pick<Song, 'genres' | 'voices' | 'instruments' | 'tempo' | 'mood'>>> = {
  genre: 'genres',
  voices: 'voices',
  instruments: 'instruments',
  tempo: 'tempo',
  mood: 'mood',
};

/** Length bucket: under 3 minutes, 3 to 5, over 5. */
export function lengthBucket(seconds: number | null): string {
  if (seconds == null) return UNKNOWN;
  return seconds < 180 ? 'short' : seconds <= 300 ? 'medium' : 'long';
}

/** The values a song has in one group (`unknown` when nothing says). */
export function valuesOf(song: Song, field: FilterField): string[] {
  const sound = SOUND[field];
  if (sound) {
    const f = song[sound];
    return f.basis === 'unknown' || f.values.length === 0 ? [UNKNOWN] : f.values;
  }
  if (field === 'length') return [lengthBucket(song.seconds)];
  if (field === 'lang') return [song.lang];
  if (field === 'text') return song.texts.map((t) => t.key);
  if (field === 'artist') return [song.artist];
  if (field === 'platform') return [...new Set(song.links.map((l) => l.platform))];
  if (field === 'channel') {
    const by = [...new Set(song.links.flatMap((l) => (l.by ? [l.by] : [])))];
    return by.length ? by : [UNKNOWN];
  }
  /* author: who wrote the words sung */
  const authors = [...new Set(song.texts.flatMap((t) => (MUSIC_TEXTS[t.key]?.author ? [authorId(MUSIC_TEXTS[t.key].author as string)] : [])))];
  return authors.length ? authors : [UNKNOWN];
}

/* ---------- the address ---------- */

const EMPTY_FILTERS = (): Record<FilterField, string[]> =>
  Object.fromEntries(FIELDS.map((f) => [f, []])) as unknown as Record<FilterField, string[]>;

const escapeValue = (v: string) => v.replace(/%/g, '%25').replace(/,/g, '%2C');
const unescapeValue = (v: string) => v.replace(/%2C/gi, ',').replace(/%25/g, '%');

const isField = (k: string): k is FilterField => (FIELDS as string[]).includes(k);

export function parseQuery(params: URLSearchParams | null): MusicQuery {
  const filters = EMPTY_FILTERS();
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

/** A group joins the order when it gets its first value, and leaves it when
 *  it has none. */
function withOrder(q: MusicQuery, field: FilterField): MusicQuery {
  const has = q.filters[field].length > 0;
  const order = q.order.filter((f) => f !== field || has);
  if (has && !order.includes(field)) order.push(field);
  return { ...q, order };
}

function current(): MusicQuery {
  return parseQuery(new URLSearchParams(window.location.search));
}

function write(query: MusicQuery): void {
  const s = queryString(query);
  window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
}

/* ---------- matching ---------- */

export const fold = (s: string) =>
  s
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase();

/** Each song's searchable words: title, artist, channel, the text it sings. */
const HAYSTACK = new Map(
  SONGS.map((s) => [
    s.id,
    fold(
      [
        s.title,
        s.artist,
        ...s.links.map((l) => l.by ?? ''),
        ...s.texts
          .flatMap((t) => (t.own ? [t.key, t.own] : [t.key]))
          .flatMap((k) => [MUSIC_TEXTS[k]?.label ?? '', MUSIC_TEXTS[k]?.opening ?? '', MUSIC_TEXTS[k]?.source ?? '']),
      ].join(' '),
    ),
  ]),
);

function matchesSearch(song: Song, words: string[]): boolean {
  const hay = HAYSTACK.get(song.id) ?? '';
  return words.every((w) => hay.includes(w));
}

/** Does the song pass every group (but `skip`) and the search? */
function passes(song: Song, query: MusicQuery, words: string[], skip?: FilterField): boolean {
  for (const f of FIELDS) {
    if (f === skip) continue;
    const chosen = query.filters[f];
    if (chosen.length && !valuesOf(song, f).some((v) => chosen.includes(v))) return false;
  }
  return matchesSearch(song, words);
}

/* ---------- names ---------- */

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

function optionLabel(locale: Locale, field: FilterField, value: string): string {
  const dict = getDictionary(locale).music;
  if (value === UNKNOWN) return dict.unknown;
  if (field === 'length') return dict[value as (typeof LENGTHS)[number]];
  if (field === 'lang') return languageName(locale, value);
  if (field === 'text') return MUSIC_TEXTS[value]?.label ?? value;
  if (field === 'author') return authorName(locale, value);
  if (field === 'artist' || field === 'channel') return value;
  if (field === 'platform') return PLATFORM_NAMES[value] ?? dict.platformOther;
  return soundName(locale, value);
}

/** Every value a group can offer, in its fixed order (vocabulary first). */
function universe(field: FilterField, locale: Locale): string[] {
  const sound = SOUND[field];
  if (sound) return [...VOCABULARY[sound], UNKNOWN];
  if (field === 'length') return [...LENGTHS, UNKNOWN];
  const seen = new Map<string, number>();
  for (const s of SONGS) for (const v of valuesOf(s, field)) seen.set(v, (seen.get(v) ?? 0) + 1);
  const coll = new Intl.Collator(intlLocale(locale));
  const byName = (a: string, b: string) => coll.compare(optionLabel(locale, field, a), optionLabel(locale, field, b));
  const values = [...seen.keys()].filter((v) => v !== UNKNOWN);
  values.sort(BY_COUNT.includes(field) ? (a, b) => (seen.get(b) ?? 0) - (seen.get(a) ?? 0) || byName(a, b) : byName);
  /* Unknown goes last, as in the fixed lists */
  return seen.has(UNKNOWN) ? [...values, UNKNOWN] : values;
}

/** The dictionary's name of a group. */
function fieldLabel(locale: Locale, field: FilterField): string {
  return getDictionary(locale).music[field === 'lang' ? 'language' : field];
}

/* ---------- order ---------- */

function sorter(sort: SortKey, locale: Locale): (a: Song, b: Song) => number {
  const byPop = (a: Song, b: Song) => (b.popularity ?? -1) - (a.popularity ?? -1) || a.id.localeCompare(b.id);
  if (sort === 'title') {
    const coll = new Intl.Collator(intlLocale(locale), { sensitivity: 'base' });
    return (a, b) => coll.compare(a.title, b.title) || byPop(a, b);
  }
  if (sort === 'length') {
    return (a, b) => (a.seconds ?? Infinity) - (b.seconds ?? Infinity) || byPop(a, b);
  }
  return byPop;
}

/* ---------- the hook ---------- */

export function useMusicLogic(locale: Locale, search: string): MusicLogic {
  /* opened for one song (Daily's Listen card): show its card, then drop
     ?song= so a reload or later search does not mark it again */
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('song');
    if (!id) return;
    params.delete('song');
    const rest = params.toString();
    window.history.replaceState(null, '', rest ? `?${rest}` : window.location.pathname);
    markSongCard(id);
  }, []);
  const query = useMemo(() => parseQuery(new URLSearchParams(search)), [search]);
  const [searchText, setSearchText] = useState(query.q);

  const words = useMemo(() => fold(query.q).split(/\s+/).filter(Boolean), [query.q]);

  const songs = useMemo(
    () => SONGS.filter((s) => passes(s, query, words)).sort(sorter(query.sort, locale)),
    [query, words, locale],
  );

  const groups = useMemo<FilterGroup[]>(
    () =>
      FIELDS.map((field) => {
        /* counts of a group ignore its own choice, so the other choices
           say how many songs they would add */
        const pool = SONGS.filter((s) => passes(s, query, words, field));
        const options: FilterOption[] = universe(field, locale)
          .map((value) => {
            const count = pool.filter((s) => valuesOf(s, field).includes(value)).length;
            const selected = query.filters[field].includes(value);
            return {
              value,
              label: optionLabel(locale, field, value),
              count,
              selected,
              disabled: count === 0 && !selected,
              unknown: value === UNKNOWN,
            };
          })
          /* big groups hide empty choices; small ones grey them, except an
             Unknown nothing has */
          .filter((o) => !o.disabled || (SMALL.includes(field) && !o.unknown));
        const chosen = query.filters[field].map((v) => optionLabel(locale, field, v));
        return {
          field,
          section: SECTION[field],
          label: fieldLabel(locale, field),
          options,
          /* Persian and Arabic separate with the Arabic comma */
          summary: chosen.join(locale === 'fa' || locale === 'ar' ? '، ' : ', '),
        };
      }),
    [query, words, locale],
  );

  /* every chosen value, in the order its group was first used */
  const chips = useMemo<FilterChip[]>(
    () =>
      query.order.flatMap((field) =>
        query.filters[field].map((value) => ({
          field,
          value,
          fieldLabel: fieldLabel(locale, field),
          label: optionLabel(locale, field, value),
        })),
      ),
    [query, locale],
  );

  /* what is typed, offered as filters: any choice whose name holds every
     typed word. Counted without the typed words themselves (they narrow
     the list as a plain search until one of these is picked). */
  const suggestions = useMemo<FilterSuggestion[]>(() => {
    const typed = fold(searchText).split(/\s+/).filter(Boolean);
    if (typed.join('').length < 2) return [];
    const bare = { ...query, q: '' };
    const found: (FilterSuggestion & { rank: number })[] = [];
    for (const field of FIELDS) {
      const pool = SONGS.filter((s) => passes(s, bare, [], field));
      for (const value of universe(field, locale)) {
        if (value === UNKNOWN || query.filters[field].includes(value)) continue;
        const label = optionLabel(locale, field, value);
        const name = fold(label);
        if (!typed.every((w) => name.includes(w))) continue;
        const count = pool.filter((s) => valuesOf(s, field).includes(value)).length;
        if (!count) continue;
        found.push({ field, value, fieldLabel: fieldLabel(locale, field), label, count, rank: name.startsWith(typed[0]) ? 0 : 1 });
      }
    }
    return found
      .sort((a, b) => a.rank - b.rank || b.count - a.count)
      .slice(0, MAX_SUGGESTIONS)
      .map(({ field, value, fieldLabel: name, label, count }) => ({ field, value, fieldLabel: name, label, count }));
  }, [searchText, query, locale]);

  const activeCount = chips.length + (query.q.trim() ? 1 : 0);

  const toggle = useCallback((field: FilterField, value: string) => {
    const q = current();
    const list = q.filters[field];
    q.filters[field] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
    write(withOrder(q, field));
  }, []);

  /* a suggestion picked: it becomes a filter, and the typed words go */
  const pick = useCallback((field: FilterField, value: string) => {
    setSearchText('');
    const q = current();
    if (!q.filters[field].includes(value)) q.filters[field] = [...q.filters[field], value];
    q.q = '';
    write(withOrder(q, field));
  }, []);

  const clearField = useCallback((field: FilterField) => {
    const q = current();
    q.filters[field] = [];
    write(withOrder(q, field));
  }, []);

  const setSort = useCallback((sort: SortKey) => {
    const q = current();
    q.sort = sort;
    write(q);
  }, []);

  const setSearch = useCallback((text: string) => {
    setSearchText(text);
    const q = current();
    q.q = text;
    write(q);
  }, []);

  /* a songbird pressed: every filter goes, and its title is searched */
  const searchOnly = useCallback((text: string) => {
    setSearchText(text);
    const q = current();
    write({ filters: EMPTY_FILTERS(), order: [], q: text, sort: q.sort });
  }, []);

  const clear = useCallback(() => {
    setSearchText('');
    const q = current();
    write({ filters: EMPTY_FILTERS(), order: [], q: '', sort: q.sort });
  }, []);

  return {
    songs,
    total: SONGS.length,
    groups,
    chips,
    suggestions,
    query,
    activeCount,
    searchText,
    setSearch,
    toggle,
    pick,
    clearField,
    setSort,
    searchOnly,
    clear,
  };
}
