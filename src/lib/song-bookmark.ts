/**
 * A song as Saved keeps it: its title and artist, and its id, by which
 * Saved finds it in the catalog again and shows its card. The source is
 * the song's own key, so the same song is saved only once.
 */
import type { Song } from '@/data/music';
import type { NewBookmark } from '@/lib/bookmarks';

export const songBookmark = (song: Song): NewBookmark => ({
  text: song.title,
  author: song.artist,
  source: `music:${song.id}`,
  kind: 'song',
  partial: false,
  art: null,
  dateLabel: '',
  lang: song.lang,
  songId: song.id,
});
