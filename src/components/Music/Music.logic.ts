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
 * Unknown is a real choice: a song whose field nothing written states
 * (basis "unknown", or no length) matches the value `unknown`, so it is
 * never silently dropped by a filter.
 */
import { useCallback, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { MUSIC_TEXTS, SONGS, VOCABULARY } from '@/data/music';
import type { Song } from '@/data/music';
import { soundName } from '@/data/music/names';
import type { Locale } from '@/i18n/config';
import { intlLocale } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import type { FilterField, FilterGroup, FilterOption, MusicLogic, MusicQuery, SortKey } from './Music.types';

export const UNKNOWN = 'unknown';
const FIELDS: FilterField[] = ['genre', 'voices', 'instruments', 'tempo', 'mood', 'length', 'lang', 'text'];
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
  return song.texts.map((t) => t.key);
}

/* ---------- the address ---------- */

const EMPTY_FILTERS = (): Record<FilterField, string[]> =>
  Object.fromEntries(FIELDS.map((f) => [f, []])) as unknown as Record<FilterField, string[]>;

const isField = (k: string): k is FilterField => (FIELDS as string[]).includes(k);

export function parseQuery(params: URLSearchParams | null): MusicQuery {
  const filters = EMPTY_FILTERS();
  if (!params) return { filters, order: [], q: '', sort: 'popular' };
  const order: FilterField[] = [];
  for (const [key, raw] of params) {
    if (!isField(key) || order.includes(key)) continue;
    const values = [...new Set(raw.split(',').map((v) => v.trim()).filter(Boolean))];
    if (!values.length) continue;
    filters[key] = values;
    order.push(key);
  }
  const sort = params.get('sort') as SortKey | null;
  return { filters, order, q: params.get('q') ?? '', sort: sort && SORTS.includes(sort) ? sort : 'popular' };
}

export function queryString(query: MusicQuery): string {
  const out = new URLSearchParams();
  for (const f of query.order) if (query.filters[f].length) out.set(f, query.filters[f].join(','));
  if (query.q.trim()) out.set('q', query.q);
  if (query.sort !== 'popular') out.set('sort', query.sort);
  /* keep commas readable in a shared link */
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

const fold = (s: string) =>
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

/** Each language's own name, for the few a browser may not name. */
const AUTONYMS: Record<string, string> = {
  bi: 'Bislama',
  ss: 'siSwati',
  xh: 'isiXhosa',
  lo: 'ລາວ',
  cy: 'Cymraeg',
  ne: 'नेपाली',
  sw: 'Kiswahili',
  zu: 'isiZulu',
};

const languageNames = new Map<Locale, Intl.DisplayNames | null>();
export function languageName(locale: Locale, code: string): string {
  if (!languageNames.has(locale)) {
    try {
      languageNames.set(locale, new Intl.DisplayNames([intlLocale(locale)], { type: 'language' }));
    } catch {
      languageNames.set(locale, null);
    }
  }
  let name: string | undefined;
  try {
    name = languageNames.get(locale)?.of(code);
  } catch {
    name = undefined;
  }
  if (!name || name === code) return AUTONYMS[code] ?? code;
  return name.charAt(0).toLocaleUpperCase(intlLocale(locale)) + name.slice(1);
}

function optionLabel(locale: Locale, field: FilterField, value: string): string {
  const dict = getDictionary(locale).music;
  if (value === UNKNOWN) return dict.unknown;
  if (field === 'length') return dict[value as (typeof LENGTHS)[number]];
  if (field === 'lang') return languageName(locale, value);
  if (field === 'text') return MUSIC_TEXTS[value]?.label ?? value;
  return soundName(locale, value);
}

/** Every value a group can offer, in its fixed order (vocabulary first). */
function universe(field: FilterField, locale: Locale): string[] {
  const sound = SOUND[field];
  if (sound) return [...VOCABULARY[sound], UNKNOWN];
  if (field === 'length') return [...LENGTHS, UNKNOWN];
  const seen = new Set(SONGS.flatMap((s) => valuesOf(s, field)));
  const coll = new Intl.Collator(intlLocale(locale));
  return [...seen].sort((a, b) => coll.compare(optionLabel(locale, field, a), optionLabel(locale, field, b)));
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

/* ---------- the row ---------- */

/**
 * When the filters change places, each slides from where it was to where
 * it is (a FLIP animation); nothing moves with reduced motion.
 */
function useRowFlip(orderKey: string) {
  const rowRef = useRef<HTMLDivElement | null>(null);
  const last = useRef(new Map<string, DOMRect>());
  useLayoutEffect(() => {
    const row = rowRef.current;
    if (!row) return;
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const next = new Map<string, DOMRect>();
    for (const el of row.querySelectorAll<HTMLElement>('[data-field]')) {
      const rect = el.getBoundingClientRect();
      next.set(el.dataset.field ?? '', rect);
      const was = last.current.get(el.dataset.field ?? '');
      if (!still && was && el.animate) {
        const dx = was.left - rect.left;
        const dy = was.top - rect.top;
        if (dx || dy) {
          el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], {
            duration: 240,
            easing: 'cubic-bezier(0.22, 0.61, 0.36, 1)',
          });
        }
      }
    }
    last.current = next;
  }, [orderKey]);
  return rowRef;
}

/* ---------- the hook ---------- */

export function useMusicLogic(locale: Locale, search: string): MusicLogic {
  const dict = getDictionary(locale).music;
  const query = useMemo(() => parseQuery(new URLSearchParams(search)), [search]);
  const [searchText, setSearchText] = useState(query.q);

  const words = useMemo(() => fold(query.q).split(/\s+/).filter(Boolean), [query.q]);

  const songs = useMemo(
    () => SONGS.filter((s) => passes(s, query, words)).sort(sorter(query.sort, locale)),
    [query, words, locale],
  );

  /* groups with a value first, in the order they got one; the rest keep
     their usual place. While a drop-down is open the row holds still. */
  const [held, setHeld] = useState<FilterField[] | null>(null);
  const liveOrder = useMemo(() => [...query.order, ...FIELDS.filter((f) => !query.order.includes(f))], [query.order]);
  const rowOrder = held ?? liveOrder;
  const liveKey = liveOrder.join();
  const holdRow = useCallback(
    (open: boolean) => setHeld(open ? (liveKey.split(',') as FilterField[]) : null),
    [liveKey],
  );

  const groups = useMemo<FilterGroup[]>(
    () =>
      rowOrder.map((field) => {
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
          label: dict[field === 'lang' ? 'language' : field],
          options,
          /* Persian and Arabic separate with the Arabic comma */
          summary: chosen.join(locale === 'fa' || locale === 'ar' ? '، ' : ', '),
        };
      }),
    [query, words, locale, dict, rowOrder],
  );

  const rowRef = useRowFlip(groups.map((g) => g.field).join());

  const activeCount = FIELDS.filter((f) => query.filters[f].length).length + (query.q.trim() ? 1 : 0);

  const toggle = useCallback((field: FilterField, value: string) => {
    const q = current();
    const list = q.filters[field];
    q.filters[field] = list.includes(value) ? list.filter((v) => v !== value) : [...list, value];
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

  const clear = useCallback(() => {
    setSearchText('');
    const q = current();
    write({ filters: EMPTY_FILTERS(), order: [], q: '', sort: q.sort });
  }, []);

  return {
    songs,
    total: SONGS.length,
    groups,
    rowRef,
    query,
    activeCount,
    searchText,
    setSearch,
    toggle,
    clearField,
    holdRow,
    setSort,
    clear,
  };
}
