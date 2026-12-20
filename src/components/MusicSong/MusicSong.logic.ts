'use client';

/**
 * MusicSong logic — what one song card shows: its length, language and
 * plays; its sound chips (inferred ones marked); the text it sings; where
 * to hear it; and, behind the (i), every page each fact came from.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { MUSIC_TEXTS } from '@/data/music';
import type { Song, SoundField } from '@/data/music';
import { soundName } from '@/data/music/names';
import { languageName } from '@/components/Music/Music.logic';
import type { Locale } from '@/i18n/config';
import { formatNumber, intlLocale } from '@/i18n/format';
import { PLATFORM_NAMES } from '@/data/music/people';
import { getDictionary } from '@/i18n/get-dictionary';
import { useSaveCorner } from '@/lib/save-corner';
import { songBookmark } from '@/lib/song-bookmark';
import type { ListenLink, MusicSongView, SongChip, SourceRow, SungTextView } from './MusicSong.types';

const numberTag = (locale: Locale) => (locale === 'ar' ? 'ar-u-nu-arab' : locale === 'fa' ? 'fa-IR' : intlLocale(locale));

/** "3:47", in the locale's digits. */
export function formatLength(locale: Locale, seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${formatNumber(locale, m)}:${s < 10 ? formatNumber(locale, 0) : ''}${formatNumber(locale, s)}`;
}

/** "12K", "1.2M": short for a list. */
export function compact(locale: Locale, n: number): string {
  return new Intl.NumberFormat(numberTag(locale), { notation: 'compact', maximumFractionDigits: 1 }).format(n);
}

function exact(locale: Locale, n: number): string {
  return new Intl.NumberFormat(numberTag(locale)).format(n);
}

/** A day read from a page (YYYY-MM-DD), in the locale's words. */
function formatDay(locale: Locale, day: string): string {
  const d = new Date(`${day}T00:00:00Z`);
  if (Number.isNaN(d.getTime())) return day;
  return new Intl.DateTimeFormat(intlLocale(locale), { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(d);
}

/** host + path, without the scheme and "www.", for reading in the list. */
function shorten(url: string): string {
  try {
    const u = new URL(url);
    const shown = `${u.hostname.replace(/^www\./, '')}${u.pathname === '/' ? '' : u.pathname}${u.search}`;
    return shown.length > 64 ? `${shown.slice(0, 62)}…` : shown;
  } catch {
    return url;
  }
}

/** A source given in words (the catalog's own English): without the file
 *  and branch names that only matter to the people who keep it. */
function cleanRef(ref: string): string {
  return ref
    .replace(/:\s*src\/\S+/g, '')
    .replace(/\s*\(branch [^)]*\)/g, '')
    .trim();
}

function chipsOf(song: Song, locale: Locale): SongChip[] {
  const dict = getDictionary(locale).music;
  const fields: [string, SoundField][] = [
    ['genres', song.genres],
    ['voices', song.voices],
    ['instruments', song.instruments],
    ['mood', song.mood],
  ];
  return fields.flatMap(([name, f]) =>
    f.basis === 'unknown'
      ? []
      : f.values.map((v) => ({
          key: `${name}-${v}`,
          label: soundName(locale, v),
          /* only what a page states is drawn solid */
          inferred: f.basis !== 'stated',
          title: (f.basis === 'measured' ? dict.measured : f.basis === 'inferred' ? dict.inferred : dict.stated).replace(
            '{why}',
            f.shows ?? '',
          ),
        })),
  );
}

function sourcesOf(song: Song, locale: Locale): SourceRow[] {
  const dict = getDictionary(locale).music;
  const useName: Record<string, string> = {
    'found-in': dict.srcFoundIn,
    recording: dict.srcRecording,
    lyrics: dict.srcLyrics,
    sound: dict.srcSound,
  };
  const rows: SourceRow[] = song.sources.map((s, i) => ({
    key: `s${i}`,
    uses: s.for.map((u) => useName[u] ?? u).join(' · '),
    ...(s.url ? { url: s.url, shown: shorten(s.url) } : {}),
    note: [
      s.unknown ? dict.srcUnknown : '',
      s.ref ? cleanRef(s.ref) : '',
      s.at ?? '',
      s.unread ? dict.srcUnread : s.read ? dict.srcRead.replace('{date}', formatDay(locale, s.read)) : '',
    ]
      .filter(Boolean)
      .join(' · '),
  }));
  song.texts.forEach((t, i) =>
    rows.push({ key: `t${i}`, uses: dict.srcText, url: t.url, shown: shorten(t.url), note: '' }),
  );
  if (song.secondsFrom) {
    rows.push({
      key: 'len',
      uses: dict.srcLength,
      url: song.secondsFrom.url,
      shown: shorten(song.secondsFrom.url),
      note: dict.srcRead.replace('{date}', formatDay(locale, song.secondsFrom.read)),
    });
  }
  return rows;
}

/** The song's main link, as its main button: YouTube when it is there. */
export const mainLinkOf = (song: Song): string | null =>
  (song.links.find((l) => l.platform === 'youtube') ?? song.links[0])?.url ?? null;

export function useMusicSongLogic(song: Song, locale: Locale, scope?: string, onUnsaved?: (listId: string) => void): MusicSongView {
  const [sourcesOpen, setSourcesOpen] = useState(false);
  // the link was just copied: the share button says so for a moment
  const [copied, setCopied] = useState(false);
  useEffect(() => {
    if (!copied) return;
    const t = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(t);
  }, [copied]);
  const entry = useMemo(() => songBookmark(song), [song]);
  const save = useSaveCorner(entry, { locale, scope, onUnsaved });
  const view = useMemo(() => {
    const dict = getDictionary(locale).music;
    const meta = [
      song.seconds != null ? formatLength(locale, song.seconds) : '',
      languageName(locale, song.lang),
      song.year ? formatNumber(locale, song.year) : '',
    ].filter(Boolean);
    /* the words in the language sung, and the official page they were
       compared with (the filter groups them under the English text) */
    // A passage can appear twice (the sung language's page and bahai.org's),
    // so the URL is part of the key.
    const texts: SungTextView[] = song.texts.map((t) => ({
      key: `${t.own ?? t.key}|${t.url}`,
      label: MUSIC_TEXTS[t.own ?? t.key]?.label ?? t.key,
      url: t.url,
    }));
    const links: ListenLink[] = song.links.map((l) => {
      const platform = PLATFORM_NAMES[l.platform] ?? new URL(l.url).hostname.replace(/^www\./, '');
      return { url: l.url, key: l.platform, platform, label: dict.listenOn.replace('{platform}', platform) };
    });
    /* the main button: YouTube when the song is there, else its first site */
    const primary = links.find((l) => l.key === 'youtube') ?? links[0] ?? null;
    const listen = links.filter((l) => l !== primary);
    return {
      meta,
      heard: song.popularity != null ? dict.heard.replace('{n}', compact(locale, song.popularity)) : null,
      heardExact: song.popularity != null ? dict.heard.replace('{n}', exact(locale, song.popularity)) : null,
      chips: chipsOf(song, locale),
      texts,
      primary,
      listen,
      sources: sourcesOf(song, locale),
    };
  }, [song, locale]);

  return {
    ...view,
    save,
    sourcesOpen,
    toggleSources: useCallback(() => setSourcesOpen((o) => !o), []),
    copied,
    share: () => {
      const url = mainLinkOf(song);
      if (!url) return;
      if (typeof navigator.share === 'function') {
        // closing the sheet without sharing rejects: nothing to do then
        navigator.share({ title: `${song.title} — ${song.artist}`, url }).catch(() => {});
        return;
      }
      navigator.clipboard?.writeText(url).then(
        () => setCopied(true),
        () => {},
      );
    },
  };
}
