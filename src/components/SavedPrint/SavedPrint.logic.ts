'use client';

/**
 * SavedPrint logic — one saved list as a devotional to print: its quotes,
 * prayers, stories and songs in the order the visitor gave them on Saved,
 * numbered from 1. A song's page names it (title, artist, length, language,
 * year, the texts it sings) and, at its foot like a passage's source, the
 * artist and where to hear it, each address written out as paper has no
 * links (the main one first, as on its card). Its words are not printed.
 * Songs are fetched by id from /api/music (lib/kept-songs), so the page
 * waits for them before it is ready. The list comes from ?list= after mount
 * (static-export safe); a list that is gone falls back to the default.
 *
 * Each page: its number, the text with its first letter illuminated (still,
 * as there is no scrolling on paper), and at the foot the author, source
 * and copyright notice (without lostland.com).
 *
 * While the view is open, <html> carries .devotional-print, so the page is
 * white whatever the theme, and the site's footers stay out of the way.
 */
import { useEffect, useState } from 'react';
import type { CardSong } from '@/data/music/types';
import { PLATFORM_NAMES } from '@/data/music/people';
import { kindName, languageName } from '@/lib/music-query';
import { bylineOf, formatLength } from '@/components/MusicSong/MusicSong.logic';
import { useKeptSongs } from '@/lib/kept-songs';
import type { Locale } from '@/i18n/config';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { DEFAULT_LIST, inListOrder, listsOf, useBookmarks } from '@/lib/bookmarks';
import type { Bookmark } from '@/lib/bookmarks';
import { freeLetterOf, splitFree, tintFor } from '@/lib/initials';
import type { InitialTint } from '@/lib/initials';
import { savedHref } from '@/lib/routes';
import { savedLang } from '@/components/Saved/Saved.logic';
import type { SavedPrintProps } from './SavedPrint.types';

/** The notice of passages saved before it was kept with them (all English). */
const NOTICE = '© Bahá’í International Community · bahai.org/library · lostland.com';

export interface PrintPage {
  key: string;
  /** Its place in the list, in the site's digits. */
  number: string;
  paras: string[];
  /** The first letter, illuminated as on the cards (null if the text
   *  starts mid-sentence), and the first paragraph split around it. */
  initial: { letter: string; lead: string; rest: string; tint: InitialTint } | null;
  author: string;
  source: string;
  partial: boolean;
  notice: string;
  lang: string;
  dir: 'ltr' | 'rtl';
  /** Set on a song's page, in place of a passage's text. */
  song?: PrintSong;
}

/** A song on paper: what it is, what it sings, where to hear it. */
export interface PrintSong {
  title: string;
  artist: string;
  /** Length, language sung, year: those known. */
  meta: string[];
  /** The texts it sings, by the names Music gives them. */
  sings: string[];
  /** Each site it is on, with its address written out; the main one
   *  (YouTube when it is there, as on the card) first. */
  listen: { platform: string; address: string }[];
}

export interface SavedPrintLogic {
  /** False until the list has been read on this device. */
  ready: boolean;
  listName: string;
  pages: PrintPage[];
  backHref: string;
  print: () => void;
}

/** The notice without the site's own address: the paper carries only the
 *  passage's source. */
const noticeOf = (b: Bookmark) =>
  (b.notice ?? NOTICE)
    .split(' · ')
    .filter((part) => !/lostland\.com/i.test(part))
    .join(' · ');

/** As PassageCard draws it: only a capital opening the text gets a letter. */
function initialOf(b: Bookmark, first: string): PrintPage['initial'] {
  if (!/^[\p{P}\s]*\p{Lu}/u.test(first)) return null;
  const letter = freeLetterOf(first);
  const split = splitFree(first);
  if (!letter || !split) return null;
  return { letter, lead: split[0], rest: split[1], tint: tintFor(b.kind === 'prayer' ? 'prayer' : 'quote') };
}

const toPage = (b: Bookmark, n: string): PrintPage => ({
  key: b.id,
  number: n,
  paras: b.text.split(/\n+/),
  initial: initialOf(b, b.text.split(/\n+/)[0] ?? ''),
  author: b.author,
  source: b.source,
  partial: b.partial,
  notice: noticeOf(b),
  ...savedLang(b),
});

/** An address to type: without the scheme and "www.". */
const addressOf = (url: string) => url.replace(/^https?:\/\//, '').replace(/^www\./, '');

/** A saved song's page, or null if the song has left the catalog. */
function songPage(b: Bookmark, n: string, locale: Locale, song: CardSong | null | undefined): PrintPage | null {
  if (!song) return null;
  const sings = [...new Set(song.texts.map((t) => t.label))];
  const artist = bylineOf(song);
  return {
    key: b.id,
    number: n,
    paras: [],
    initial: null,
    author: artist,
    source: '',
    partial: false,
    notice: '',
    lang: song.langs[0] ?? 'en',
    dir: 'ltr',
    song: {
      title: song.title,
      artist,
      meta: [
        song.kind ? kindName(locale, song.kind) : '',
        song.seconds != null ? formatLength(locale, song.seconds) : '',
        song.langs.map((l) => languageName(locale, l)).join(', '),
        song.year ? formatNumber(locale, song.year) : '',
      ].filter(Boolean),
      sings,
      listen: [...song.links]
        .sort((a, b) => Number(b.platform === 'youtube') - Number(a.platform === 'youtube'))
        .map((l) => ({
          platform: PLATFORM_NAMES[l.platform] ?? addressOf(l.url).split('/')[0],
          address: addressOf(l.url),
        })),
    },
  };
}

export function useSavedPrintLogic({ locale }: SavedPrintProps): SavedPrintLogic {
  const dict = getDictionary(locale).daily;
  const bookmarks = useBookmarks();
  const [listId, setListId] = useState<string | null>(null);

  useEffect(() => {
    setListId(new URLSearchParams(window.location.search).get('list') || DEFAULT_LIST);
    const root = document.documentElement;
    root.classList.add('devotional-print');
    return () => root.classList.remove('devotional-print');
  }, []);

  const list = bookmarks.lists.find((l) => l.id === listId) ?? bookmarks.lists[0];
  const digits = new Intl.NumberFormat(locale);
  const saved = inListOrder(
    bookmarks.items.filter((b) => listsOf(b).includes(list.id)),
    bookmarks.order[list.id],
  );
  /* the songs, fetched by id (the catalog stays on the server) */
  const songs = useKeptSongs(saved.flatMap((b) => (b.kind === 'song' && b.songId ? [b.songId] : [])));
  // numbered after songs no longer in the catalog are left out
  const pages: PrintPage[] = [];
  for (const b of saved) {
    const n = digits.format(pages.length + 1);
    const page = b.kind === 'song' ? songPage(b, n, locale, b.songId ? songs?.get(b.songId) : null) : toPage(b, n);
    if (page) pages.push(page);
  }

  return {
    ready: listId !== null && songs !== null,
    listName: list.name ?? dict.saved,
    pages,
    backHref: savedHref(locale),
    print: () => window.print(),
  };
}
