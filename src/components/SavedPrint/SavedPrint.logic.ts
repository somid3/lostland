'use client';

/**
 * SavedPrint logic — one saved list as a devotional to print: its quotes,
 * prayers and stories (songs are left out) in the order the visitor gave
 * them on Saved, numbered from 1. The list comes from ?list= after mount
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
  const passages = inListOrder(
    bookmarks.items.filter((b) => b.kind !== 'song' && listsOf(b).includes(list.id)),
    bookmarks.order[list.id],
  );

  return {
    ready: listId !== null,
    listName: list.name ?? dict.saved,
    pages: passages.map((b, i) => toPage(b, digits.format(i + 1))),
    backHref: savedHref(locale),
    print: () => window.print(),
  };
}
