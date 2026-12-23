/**
 * Music on the server — the whole catalog, answered a page at a time.
 *
 * Two sources make one list: the hand-made songs (catalog.json, 161, each
 * fact with its source) and the songs found on YouTube (youtube.json, about
 * 20,000, built by scripts/build-music-youtube.mjs). Neither is ever sent
 * to the browser whole: /api/music asks musicAnswer() for one page of the
 * songs that match the address, and for every filter's choices counted for
 * it; the Music page asks popularSongs() for the songs its songbirds pick
 * from when it is built (popular.json, by scripts/build-music-popular.mjs);
 * Saved asks songsByIds() for the songs a visitor kept.
 *
 * Everything is worked out once per server instance, on first use: each
 * song's values in every filter group, its search words (title, artist,
 * channel, the text sung; lowercase, without accents) and the orders.
 *
 * Counting follows the page's rule: a group's choices are counted with
 * every other group applied, but not its own, so each says how many songs
 * it would add. Unknown is a real choice (a song with no length matches
 * `unknown`), so a filter never hides a song silently.
 */
import 'server-only';
import { MUSIC_TEXTS, SONGS } from './index';
import youtube from './youtube.json';
import popular from './popular.json';
import { authorId } from './people';
import type { CardSong, Song, SongKind, SoundField } from './types';
import type { AnswerGroup, FilterField, FilterOption, FilterSuggestion, MusicAnswer, SortKey, TopSong } from '@/components/Music/Music.types';
import type { Locale } from '@/i18n/config';
import { intlLocale } from '@/i18n/format';
import {
  FIELDS,
  KINDS,
  LENGTHS,
  PAGE_SIZE,
  UNKNOWN,
  choiceLabel,
  fieldLabel,
  fold,
  lengthBucket,
  parseQuery,
  wordsOf,
} from '@/lib/music-query';

/** Lists ordered by how many songs each choice has, most first (the rest
 *  keep their fixed order, or the alphabet). */
const BY_COUNT: FilterField[] = ['text', 'author', 'artist', 'channel', 'platform'];
/** Groups whose zero-count choices stay visible (greyed): short fixed lists. */
const SMALL: FilterField[] = ['kind', 'length'];
/** The most choices a group sends; the rest are found by typing. The text
 *  sung is never listed with checkboxes, so it sends only a few. */
const LIST_MAX = 200;
const TEXT_MAX = 12;
/** How many suggestions the box offers for what is typed. */
const MAX_SUGGESTIONS = 6;
/** The most songs Saved may ask for at once. */
const MAX_IDS = 300;

/* ---------- one song, whichever source ---------- */

interface Entry {
  id: string;
  title: string;
  /** Views and plays; -1 when no page shows a count. */
  pop: number;
  seconds: number | null;
  /** Its values in each group, in FIELDS order. */
  values: string[][];
  /** Its search words, folded. */
  hay: string;
  card: () => CardSong;
}

/* ---------- the hand-made songs ---------- */

/** Prayer books: a song setting a passage of one is a sung prayer. */
const PRAYER_BOOKS = /^[a-z-]+:(bahai-prayers|prayers-meditations|oraciones-bahais)\//;

/**
 * What a hand-made song is, from the books its texts come from: every one
 * of them sings (none is instrumental), so a Hidden Word is sung as one, a
 * passage of a prayer book is a sung prayer, and anything else a sung
 * quotation.
 */
function handKind(s: Song): SongKind {
  const keys = s.texts.map((t) => t.key);
  if (keys.length && keys.every((k) => k.includes(':hidden-words/'))) return 'hidden_word';
  if (keys.length && keys.every((k) => PRAYER_BOOKS.test(k))) return 'sung_prayer';
  return 'sung_quote';
}

const shown = (f: SoundField): SoundField | undefined => (f.basis === 'unknown' || !f.values.length ? undefined : f);

function handCard(s: Song): CardSong {
  return {
    id: s.id,
    title: s.title,
    artist: s.artist,
    ...(s.year ? { year: s.year } : {}),
    langs: s.lang ? [s.lang] : [],
    links: s.links,
    popularity: s.popularity,
    seconds: s.seconds,
    ...(s.secondsFrom ? { secondsFrom: s.secondsFrom } : {}),
    /* the words in the language sung, and the official page they were
       compared with (the filter groups them under the English text); a
       passage can appear twice, so the address is part of the key */
    texts: s.texts.map((t) => {
      const key = t.own ?? t.key;
      return { key: `${key}|${t.url}`, label: MUSIC_TEXTS[key]?.label ?? key, url: t.url };
    }),
    kind: handKind(s),
    genres: shown(s.genres),
    voices: shown(s.voices),
    instruments: shown(s.instruments),
    mood: shown(s.mood),
    ...(s.inDaily ? { inDaily: true as const } : {}),
    sources: s.sources,
  };
}

function handEntry(s: Song): Entry {
  const authors = [
    ...new Set(s.texts.flatMap((t) => (MUSIC_TEXTS[t.key]?.author ? [authorId(MUSIC_TEXTS[t.key].author as string)] : []))),
  ];
  const channels = [...new Set(s.links.flatMap((l) => (l.by ? [l.by] : [])))];
  const values: Record<FilterField, string[]> = {
    kind: [handKind(s)],
    length: [lengthBucket(s.seconds)],
    lang: [s.lang || UNKNOWN],
    text: s.texts.map((t) => t.key),
    author: authors.length ? authors : [UNKNOWN],
    artist: s.artist ? [s.artist] : [UNKNOWN],
    channel: channels.length ? channels : [UNKNOWN],
    platform: [...new Set(s.links.map((l) => l.platform))],
  };
  const hay = searchable(
    [
      s.title,
      s.artist,
      ...channels,
      ...s.texts
        .flatMap((t) => (t.own ? [t.key, t.own] : [t.key]))
        .flatMap((k) => [MUSIC_TEXTS[k]?.label ?? '', MUSIC_TEXTS[k]?.opening ?? '', MUSIC_TEXTS[k]?.source ?? '']),
    ].join(' '),
  );
  let card: CardSong | null = null;
  return {
    id: s.id,
    title: s.title,
    pop: s.popularity ?? -1,
    seconds: s.seconds,
    values: FIELDS.map((f) => values[f]),
    hay,
    card: () => (card ??= handCard(s)),
  };
}

/* ---------- the songs found on YouTube ---------- */

/** youtube.json: one array per video, shared strings pointed at by index. */
interface YouTubeFile {
  kinds: SongKind[];
  channels: string[];
  texts: string[];
  days: string[];
  /** id, title, artist, channel, langs ("fa+ar"), seconds (0: unknown),
   *  views (-1: unknown), kind, text (-1: none), year (0: unknown), captured */
  rows: [string, string, string, number, string, number, number, number, number, number, number][];
}

/** The three whose words the YouTube catalog names, as its text says them
 *  (folded, apostrophes and hyphens dropped). */
const AUTHOR_WORDS: [string, RegExp][] = [
  ['abdulbaha', /^abdulbaha$/],
  ['bahaullah', /^bahaullah$/],
  ['bab', /^(the )?bab$/],
];
/** Words that may stand beside a name in brackets: "(prayer of 'Abdu'l-Bahá)". */
const BESIDE = new Set(['a', 'the', 'prayer', 'prayers', 'of', 'by', 'tablet', 'gleanings', 'writings', 'quote', 'quotation', 'paris', 'talks']);
const NAMED = /\b(?:prayers?|tablets?|words|writings|quotations?|quotes?|passages?|verses?)\s+(?:of|by|from)\s+(the bab|bahaullah|abdulbaha)\b/g;

/** What search looks in: the folded words, then the same with every space
 *  and mark taken out, so "allahuabha", "Allah-u-Abha" and "Alláh'u'Abhá"
 *  all find each other (see `searchWords`). */
const searchable = (s: string) => {
  const f = fold(s);
  return `${f} ${f.replace(/[^\p{L}\p{N}]+/gu, '')}`;
};
/** The typed words, each without marks ("ya bahaul-abha" → ya, bahaulabha). */
const searchWords = (q: string) => wordsOf(q).map((w) => w.replace(/[^\p{L}\p{N}]+/gu, '')).filter(Boolean);

const plain = (s: string) =>
  fold(s)
    .replace(/[\u2018\u2019'`ʼ]/g, '')
    .replace(/[-\u2011]/g, '')
    .replace(/\s+/g, ' ')
    .trim();

/**
 * Who wrote the words a YouTube song sets, only where its text says so
 * plainly: a name alone in brackets at the end ("Remover of Difficulties
 * (the Báb)"), or "a prayer of", "a tablet of", "words of" … a name. A
 * Hidden Word is Bahá'u'lláh's. Two names, or none, leave it unknown.
 */
function youtubeAuthor(text: string, kind: SongKind): string | null {
  const found = new Set<string>();
  const p = plain(text);
  const bracket = text.match(/\(([^()]*)\)\s*$/);
  if (bracket) {
    const inner = plain(bracket[1]);
    for (const [id, mark] of AUTHOR_WORDS) {
      const rest = inner
        .split(' ')
        .filter((w) => !BESIDE.has(w))
        .join(' ');
      if (mark.test(rest) || mark.test(inner)) found.add(id);
    }
  }
  for (const m of p.matchAll(NAMED)) found.add(m[1] === 'the bab' ? 'bab' : m[1]);
  if (kind === 'hidden_word' || /\bhidden words?\b/.test(p)) found.add('bahaullah');
  return found.size === 1 ? [...found][0] : null;
}

const watchUrl = (id: string) => `https://www.youtube.com/watch?v=${id}`;

function youtubeEntries(file: YouTubeFile): Entry[] {
  /* the same text, many videos: work its author out once */
  const authorOf = new Map<string, string | null>();
  return file.rows.map(([vid, title, artist, ch, langList, secs, views, k, t, year, day]) => {
    const kind = file.kinds[k] ?? 'other';
    const channel = file.channels[ch] ?? '';
    const text = t >= 0 ? file.texts[t] : '';
    const langs = langList ? langList.split('+') : [];
    const seconds = secs > 0 ? secs : null;
    const read = file.days[day] ?? '';
    const authorKey = `${kind}|${text}`;
    if (!authorOf.has(authorKey)) authorOf.set(authorKey, text ? youtubeAuthor(text, kind) : null);
    const author = authorOf.get(authorKey);
    const values: Record<FilterField, string[]> = {
      kind: [kind],
      length: [lengthBucket(seconds)],
      lang: langs.length ? langs : [UNKNOWN],
      /* the catalog's own words: identical ones are one choice */
      text: text ? [text] : [UNKNOWN],
      author: author ? [author] : [UNKNOWN],
      artist: artist ? [artist] : [UNKNOWN],
      channel: channel ? [channel] : [UNKNOWN],
      platform: ['youtube'],
    };
    const id = `yt-${vid}`;
    let card: CardSong | null = null;
    const make = (): CardSong => {
      const url = watchUrl(vid);
      return {
        id,
        title,
        artist,
        ...(channel ? { channel } : {}),
        ...(year ? { year } : {}),
        langs,
        links: [
          {
            platform: 'youtube',
            url,
            ...(channel ? { by: channel } : {}),
            ...(views >= 0 ? { count: { metric: 'views' as const, n: views, read } } : {}),
          },
        ],
        popularity: views >= 0 ? views : null,
        seconds,
        ...(seconds ? { secondsFrom: { url, read } } : {}),
        texts: text ? [{ key: text, label: text }] : [],
        kind,
        /* everything on the card was read from the video's own page */
        sources: [{ for: ['found-in', 'recording'], url, read }],
      };
    };
    return {
      id,
      title,
      pop: views,
      seconds,
      values: FIELDS.map((f) => values[f]),
      hay: searchable([title, artist, channel, text].join(' ')),
      card: () => (card ??= make()),
    };
  });
}

/* ---------- built once ---------- */

interface Built {
  entries: Entry[];
  byId: Map<string, Entry>;
  /** How many songs have each value, per group (FIELDS order). */
  totals: Map<string, number>[];
  /** Entry indexes, most heard first. */
  popular: number[];
  length: number[];
}

let built: Built | null = null;

function build(): Built {
  if (built) return built;
  const entries = [...SONGS.map(handEntry), ...youtubeEntries(youtube as unknown as YouTubeFile)];
  const byId = new Map(entries.map((e) => [e.id, e]));
  const totals = FIELDS.map((_, f) => {
    const m = new Map<string, number>();
    for (const e of entries) for (const v of e.values[f]) m.set(v, (m.get(v) ?? 0) + 1);
    return m;
  });
  const idx = entries.map((_, i) => i);
  const byPop = (a: number, b: number) => entries[b].pop - entries[a].pop || (entries[a].id < entries[b].id ? -1 : 1);
  const popular = [...idx].sort(byPop);
  const length = [...idx].sort((a, b) => (entries[a].seconds ?? Infinity) - (entries[b].seconds ?? Infinity) || byPop(a, b));
  built = { entries, byId, totals, popular, length };
  return built;
}

/** By title, per site language (its own alphabet), made when first asked. */
const titleOrders = new Map<Locale, number[]>();
function order(sort: SortKey, locale: Locale): number[] {
  const b = build();
  if (sort === 'popular') return b.popular;
  if (sort === 'length') return b.length;
  let o = titleOrders.get(locale);
  if (!o) {
    const coll = new Intl.Collator(intlLocale(locale), { sensitivity: 'base' });
    const rank = new Map(b.popular.map((i, at) => [i, at]));
    /* a title is sorted from its first letter or digit: invisible marks,
       spaces, emoji and punctuation in front ("🔸 …", "‍ ‍ هوالابهی") no
       longer put it ahead of every other title */
    const key = b.entries.map((e) => e.title.replace(/^[^\p{L}\p{N}]+/u, '') || e.title);
    o = b.entries
      .map((_, i) => i)
      .sort((x, y) => coll.compare(key[x], key[y]) || (rank.get(x) ?? 0) - (rank.get(y) ?? 0));
    titleOrders.set(locale, o);
  }
  return o;
}

/* ---------- names ---------- */

const textName = (key: string) => MUSIC_TEXTS[key]?.label;
const optionLabel = (locale: Locale, field: FilterField, value: string) => choiceLabel(locale, field, value, textName);

interface Choice {
  value: string;
  label: string;
  /** The name, folded, for matching typed words. */
  name: string;
}

/** Every value of each group, named and in its fixed order, per site language. */
const universes = new Map<Locale, Choice[][]>();
function universe(locale: Locale): Choice[][] {
  let u = universes.get(locale);
  if (u) return u;
  const { totals } = build();
  const coll = new Intl.Collator(intlLocale(locale));
  u = FIELDS.map((field, f) => {
    const named = (value: string): Choice => {
      const label = optionLabel(locale, field, value);
      return { value, label, name: fold(label) };
    };
    if (field === 'kind') return [...KINDS, UNKNOWN].map(named);
    if (field === 'length') return [...LENGTHS, UNKNOWN].map(named);
    const seen = totals[f];
    const values = [...seen.keys()].filter((v) => v !== UNKNOWN).map(named);
    const byName = (a: Choice, b: Choice) => coll.compare(a.label, b.label);
    values.sort(
      BY_COUNT.includes(field) ? (a, b) => (seen.get(b.value) ?? 0) - (seen.get(a.value) ?? 0) || byName(a, b) : byName,
    );
    /* Unknown goes last, as in the fixed lists */
    return seen.has(UNKNOWN) ? [...values, named(UNKNOWN)] : values;
  });
  universes.set(locale, u);
  return u;
}

/* ---------- answering ---------- */

/** One page of the songs that match the address, and every group's
 *  choices. `song` (an id) puts that song first. */
export function musicAnswer(params: URLSearchParams, locale: Locale): MusicAnswer {
  const { entries } = build();
  const query = parseQuery(params);
  const words = searchWords(query.q);
  const offset = Math.max(0, Math.min(Number.parseInt(params.get('offset') ?? '0', 10) || 0, entries.length));
  const chosen = FIELDS.map((f) => (query.filters[f].length ? new Set(query.filters[f]) : null));

  /* each song: which groups it fails (one bit each), and the search */
  const fails = new Uint16Array(entries.length);
  const found = new Uint8Array(entries.length);
  entries.forEach((e, i) => {
    let mask = 0;
    chosen.forEach((set, f) => {
      if (set && !e.values[f].some((v) => set.has(v))) mask |= 1 << f;
    });
    fails[i] = mask;
    found[i] = words.every((w) => e.hay.includes(w)) ? 1 : 0;
  });

  let matches = order(query.sort, locale).filter((i) => fails[i] === 0 && found[i]);
  /* opened for one song (?song=, from Daily or a songbird): it comes
     first, on every page of this query, so it is shown at once */
  const pinned = build().byId.get(params.get('song') ?? '');
  if (pinned) {
    const at = entries.indexOf(pinned);
    matches = [at, ...matches.filter((i) => i !== at)];
  }

  /* a group's counts ignore its own choice; suggestions also ignore the
     typed words (they narrow the list as a plain search until one of
     them is picked) */
  const typed = words.join('').length >= 2;
  const counts = FIELDS.map(() => new Map<string, number>());
  const bare = FIELDS.map(() => new Map<string, number>());
  entries.forEach((e, i) => {
    FIELDS.forEach((_, f) => {
      if ((fails[i] & ~(1 << f)) !== 0) return;
      for (const v of e.values[f]) {
        if (found[i]) counts[f].set(v, (counts[f].get(v) ?? 0) + 1);
        if (typed) bare[f].set(v, (bare[f].get(v) ?? 0) + 1);
      }
    });
  });

  const named = universe(locale);
  const groups: AnswerGroup[] = FIELDS.map((field, f) => {
    const picked = chosen[f];
    let options: FilterOption[] = named[f]
      .map(({ value, label }) => {
        const count = counts[f].get(value) ?? 0;
        const selected = picked?.has(value) ?? false;
        return { value, label, count, selected, disabled: count === 0 && !selected, unknown: value === UNKNOWN };
      })
      /* big groups hide empty choices; small ones grey them, except an
         Unknown nothing has */
      .filter((o) => !o.disabled || (SMALL.includes(field) && !o.unknown));
    /* a chosen value that no song has any more still shows, so it can be removed */
    for (const value of query.filters[field]) {
      if (!options.some((o) => o.value === value)) {
        options.push({ value, label: optionLabel(locale, field, value), count: 0, selected: true, disabled: false, unknown: value === UNKNOWN });
      }
    }
    /* long lists follow the counts of this query, most first (a stable
       sort: ties keep the catalog-wide order, Unknown last) */
    if (BY_COUNT.includes(field)) options.sort((a, b) => Number(a.unknown) - Number(b.unknown) || b.count - a.count);
    const max = field === 'text' ? TEXT_MAX : LIST_MAX;
    let more = 0;
    if (options.length > max) {
      /* the most common choices (and every chosen one), kept in their order */
      const keep = new Set(
        [...options]
          .sort((a, b) => b.count - a.count)
          .slice(0, max)
          .map((o) => o.value),
      );
      const kept = options.filter((o) => o.selected || keep.has(o.value));
      more = options.length - kept.length;
      options = kept;
    }
    return { field, options, more };
  });

  const suggestions: FilterSuggestion[] = [];
  if (typed) {
    const hits: (FilterSuggestion & { rank: number })[] = [];
    FIELDS.forEach((field, f) => {
      for (const { value, label, name } of named[f]) {
        if (value === UNKNOWN || chosen[f]?.has(value)) continue;
        if (!words.every((w) => name.includes(w))) continue;
        const count = bare[f].get(value) ?? 0;
        if (!count) continue;
        hits.push({ field, value, label, fieldLabel: fieldLabel(locale, field), count, rank: name.startsWith(words[0]) ? 0 : 1 });
      }
    });
    hits.sort((a, b) => a.rank - b.rank || b.count - a.count);
    for (const { rank: _rank, ...s } of hits.slice(0, MAX_SUGGESTIONS)) {
      void _rank;
      suggestions.push(s);
    }
  }

  return {
    songs: matches.slice(offset, offset + PAGE_SIZE).map((i) => entries[i].card()),
    offset,
    matched: matches.length,
    total: entries.length,
    groups,
    suggestions,
  };
}

/** The songs with these ids, in the order asked (an id no longer held is left out). */
export function songsByIds(ids: string[]): CardSong[] {
  const { byId } = build();
  return ids.slice(0, MAX_IDS).flatMap((id) => {
    const e = byId.get(id);
    return e ? [e.card()] : [];
  });
}

/** The songs with the most views, likes and comments, for the songbirds to
 *  pick from (one no longer in the catalog is left out). */
export function popularSongs(): TopSong[] {
  const { byId } = build();
  return popular.songs.flatMap(([id]) => {
    const c = byId.get(String(id))?.card();
    return c?.popularity == null ? [] : [{ id: c.id, title: c.title, artist: c.artist || c.links[0]?.by || '', popularity: c.popularity }];
  });
}

/** How many songs the catalog holds. */
export function catalogTotal(): number {
  return build().entries.length;
}
