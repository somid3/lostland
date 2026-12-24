'use client';

/**
 * Music logic — the address, and the songs and filter counts that
 * /api/music answers for it.
 *
 * The address is the state: every choice is written to it with
 * history.replaceState (Next keeps useSearchParams in step), so a filtered
 * view can be shared or reloaded. Writers read window.location at the
 * moment of the click, never a value captured at render, so quick clicks
 * never undo each other. What the address means is in lib/music-query.
 *
 * The catalog stays on the server. Each change of the address asks the
 * API for the first 50 matching songs and every filter's choices counted
 * for it, a moment after the last keystroke; a request that a newer one
 * replaces is cancelled, so a slow answer never overwrites a newer one.
 * While the next answer is on its way the last one stays on screen. More
 * songs are asked for when the end of the list comes near (an
 * IntersectionObserver on the element after it), so only what has been
 * scrolled to is in the page.
 *
 * Unknown is a real choice: a song with no length, or no language known,
 * matches the value `unknown`, so it is never silently dropped by a filter.
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { markSongCard } from '@/lib/song-card-mark';
import { getLocaleInfo } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import {
  FIELDS,
  SECTION,
  choiceLabel,
  emptyFilters,
  fieldLabel,
  fold,
  parseQuery,
  queryString,
  wordsOf,
} from '@/lib/music-query';
import type { FilterChip, FilterField, FilterGroup, MusicAnswer, MusicLogic, MusicQuery, SortKey } from './Music.types';

/* the helpers other components (MusicSearch, MusicSong, SavedPrint) use */
export { fold, languageName } from '@/lib/music-query';

/** Typing settles for this long before the API is asked. */
const SETTLE_MS = 150;
/** More songs are asked for when the end of the list is this near. */
const AHEAD = '1200px 0px';

/* ---------- the address ---------- */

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

function write(query: MusicQuery, song?: string): void {
  const s = queryString(query) + (song ? `${queryString(query) ? '&' : ''}song=${encodeURIComponent(song)}` : '');
  window.history.replaceState(null, '', s ? `?${s}` : window.location.pathname);
}

/** The API's address for a query (its canonical string), from `offset`,
 *  with one song asked for first when the page was opened for it. */
const apiUrl = (key: string, locale: Locale, offset: number, pin: string | null) =>
  `/api/music?${key ? `${key}&` : ''}locale=${locale}${offset ? `&offset=${offset}` : ''}${
    pin ? `&song=${encodeURIComponent(pin)}` : ''
  }`;

/** Drop ?song= from the address, keeping everything else. */
function dropSong(): void {
  const params = new URLSearchParams(window.location.search);
  if (!params.has('song')) return;
  params.delete('song');
  const rest = params.toString().replace(/%2C/g, ',');
  window.history.replaceState(null, '', rest ? `?${rest}` : window.location.pathname);
}

/** The answer shown, and the address it answers. */
type Shown = MusicAnswer & { key: string };

/* ---------- the hook ---------- */

export function useMusicLogic(locale: Locale, search: string, initialTotal: number): MusicLogic {
  /* opened for one song (?song=: Daily's Listen card, or a songbird): the
     API is asked to put it first, and once it has arrived its card is
     shown and ?song= dropped, so a reload or later search does not mark
     it again. The song stays first for every later page of the same
     query, so no song is shown twice or skipped. */
  const asked = useMemo(() => new URLSearchParams(search).get('song'), [search]);
  const askedRef = useRef(asked);
  useEffect(() => {
    askedRef.current = asked;
  }, [asked]);
  const pinRef = useRef<{ key: string; id: string } | null>(null);
  const query = useMemo(() => parseQuery(new URLSearchParams(search)), [search]);
  /* the canonical address: two ways of writing the same query ask once */
  const key = useMemo(() => queryString(query), [query]);
  const [searchText, setSearchText] = useState(query.q);

  const [shown, setShown] = useState<Shown | null>(null);
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  /* bumped by "Try again", to ask once more */
  const [attempt, setAttempt] = useState(0);

  /* the first page of each new query */
  useEffect(() => {
    const ctrl = new AbortController();
    setLoading(true);
    setFailed(false);
    const pin = askedRef.current ?? (pinRef.current?.key === key ? pinRef.current.id : null);
    pinRef.current = pin ? { key, id: pin } : null;
    const timer = window.setTimeout(() => {
      fetch(apiUrl(key, locale, 0, pin), { signal: ctrl.signal })
        .then((res) => {
          if (!res.ok) throw new Error(`music ${res.status}`);
          return res.json() as Promise<MusicAnswer>;
        })
        .then((answer) => {
          setShown({ ...answer, key });
          setLoading(false);
        })
        .catch(() => {
          if (ctrl.signal.aborted) return;
          setLoading(false);
          setFailed(true);
        });
    }, SETTLE_MS);
    return () => {
      window.clearTimeout(timer);
      ctrl.abort();
    };
  }, [key, locale, attempt]);

  /* the next pages, while the end of the list comes into reach */
  const more = useRef<{ key: string; offset: number; ctrl: AbortController } | null>(null);
  useEffect(
    () => () => {
      more.current?.ctrl.abort();
      more.current = null;
    },
    [key, locale],
  );
  const ready = shown?.key === key;
  /* the answer for the song asked for has arrived: show its card */
  useEffect(() => {
    if (!asked || !shown || shown.key !== key) return;
    dropSong();
    if (shown.songs.some((s) => s.id === asked)) markSongCard(asked);
  }, [asked, shown, key]);
  const hasMore = ready && !!shown && shown.songs.length < shown.matched;
  const loadMore = useCallback(() => {
    if (!shown || shown.key !== key || shown.songs.length >= shown.matched) return;
    const offset = shown.songs.length;
    if (more.current && more.current.key === key && more.current.offset === offset) return;
    more.current?.ctrl.abort();
    const ctrl = new AbortController();
    more.current = { key, offset, ctrl };
    const pin = pinRef.current?.key === key ? pinRef.current.id : null;
    fetch(apiUrl(key, locale, offset, pin), { signal: ctrl.signal })
      .then((res) => {
        if (!res.ok) throw new Error(`music ${res.status}`);
        return res.json() as Promise<MusicAnswer>;
      })
      .then((page) => {
        setShown((was) =>
          was && was.key === key && was.songs.length === offset ? { ...was, songs: [...was.songs, ...page.songs] } : was,
        );
      })
      .catch(() => {})
      .finally(() => {
        /* let the same page be asked again if this one failed */
        if (more.current?.ctrl === ctrl) more.current = null;
      });
  }, [shown, key, locale]);

  /* the observer is made once; it always calls the newest loadMore */
  const loadMoreRef = useRef(loadMore);
  useEffect(() => {
    loadMoreRef.current = loadMore;
  }, [loadMore]);
  const observer = useRef<IntersectionObserver | null>(null);
  const moreRef = useCallback((el: HTMLElement | null) => {
    observer.current?.disconnect();
    observer.current = null;
    if (!el || typeof IntersectionObserver === 'undefined') return;
    observer.current = new IntersectionObserver(
      (seen) => {
        if (seen.some((s) => s.isIntersecting)) loadMoreRef.current();
      },
      { rootMargin: AHEAD },
    );
    observer.current.observe(el);
  }, []);
  /* a page that arrived while the end was already in view: ask again */
  useEffect(() => {
    if (!hasMore || !observer.current) return;
    const el = document.querySelector('.music-more');
    if (!el) return;
    const r = el.getBoundingClientRect();
    if (r.top < window.innerHeight + 1200) loadMore();
  }, [hasMore, loadMore, shown?.songs.length]);

  /* the names of every value seen, so a chip keeps its name between answers */
  const names = useRef(new Map<string, string>());
  const nameOf = useCallback(
    (field: FilterField, value: string) => names.current.get(`${field}:${value}`) ?? choiceLabel(locale, field, value),
    [locale],
  );
  useEffect(() => {
    names.current = new Map();
  }, [locale]);
  if (shown) for (const g of shown.groups) for (const o of g.options) names.current.set(`${g.field}:${o.value}`, o.label);

  const groups = useMemo<FilterGroup[]>(() => {
    const byField = new Map(shown?.groups.map((g) => [g.field, g]) ?? []);
    return FIELDS.map((field) => {
      const got = byField.get(field);
      /* the choices answer the query they were counted for: tick marks
         follow the address as it is now */
      const options = (got?.options ?? []).map((o) => ({ ...o, selected: query.filters[field].includes(o.value) }));
      const chosen = query.filters[field].map((v) => nameOf(field, v));
      return {
        field,
        section: SECTION[field],
        label: fieldLabel(locale, field),
        options,
        more: got?.more ?? 0,
        /* Persian and Arabic separate with the Arabic comma */
        summary: chosen.join(getLocaleInfo(locale).dir === 'rtl' ? '، ' : ', '),
      };
    });
  }, [shown, query, locale, nameOf]);

  /* every chosen value, in the order its group was first used */
  const chips = useMemo<FilterChip[]>(
    () =>
      query.order.flatMap((field) =>
        query.filters[field].map((value) => ({
          field,
          value,
          fieldLabel: fieldLabel(locale, field),
          label: nameOf(field, value),
        })),
      ),
    [query, locale, nameOf],
  );

  /* what is typed, offered as filters (the API finds them for `q`). An
     answer for fewer letters stays while the next is on its way, kept to
     the choices that still hold every typed word. */
  const suggestions = useMemo(() => {
    const typed = wordsOf(searchText);
    if (typed.join('').length < 2 || !shown) return [];
    return shown.suggestions.filter(
      (s) => !query.filters[s.field].includes(s.value) && typed.every((w) => fold(s.label).includes(w)),
    );
  }, [searchText, shown, query]);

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

  /* a songbird pressed: every filter goes, its title is searched, and the
     song itself is asked for first */
  const searchOnly = useCallback((text: string, song?: string) => {
    setSearchText(text);
    const q = current();
    write({ filters: emptyFilters(), order: [], q: text, sort: q.sort }, song);
  }, []);

  const clear = useCallback(() => {
    setSearchText('');
    const q = current();
    write({ filters: emptyFilters(), order: [], q: '', sort: q.sort });
  }, []);

  return {
    songs: shown?.songs ?? [],
    matched: shown?.matched ?? 0,
    total: shown?.total ?? initialTotal,
    ready,
    loading,
    failed,
    hasMore,
    moreRef,
    retry: useCallback(() => setAttempt((n) => n + 1), []),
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
