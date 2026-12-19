/**
 * A Themes passage as Saved keeps it: the paragraphs joined by blank lines,
 * with the one-line citation, so a passage Daily also shows is saved only
 * once. Used by the passage's card and by the move of an old program into
 * a list (lib/program-to-list).
 */
import { FEAST_DECKS } from '@/data/feast-decks';
import type { WorldPassage } from '@/data/world';
import { bahaiDayForDate } from '@/lib/bahai-calendar.mjs';
import type { NewBookmark } from '@/lib/bookmarks';
import { shareNotice } from '@/lib/world-share';

/** This Bahá'í month's scene — the one Daily shows today — for the top of
 *  a shared picture (Ayyám-i-Há borrows Mulk's, as on Daily). */
export function monthArt(): string | null {
  const day = bahaiDayForDate(new Date());
  if (!day) return null;
  const month = day.month ?? 18;
  return FEAST_DECKS.find((deck) => deck.feastMonth === month)?.coverImage ?? null;
}

export function worldBookmark(passage: WorldPassage): NewBookmark {
  return {
    text: passage.paras.join('\n\n'),
    author: passage.short.author,
    source: passage.short.source,
    kind: passage.kind,
    partial: passage.excerpt,
    art: monthArt(),
    dateLabel: '',
    notice: shareNotice(passage.url),
    url: passage.url,
  };
}
