/**
 * A song as Saved keeps it: its title and artist, and its id, by which
 * Saved asks /api/music for it again and shows its card. The source is
 * the song's own key, so the same song is saved only once. (The format is
 * unchanged since songs were first saved; a YouTube song with no artist
 * named keeps its channel as the artist.)
 */
import type { CardSong } from '@/data/music/types';
import type { NewBookmark } from '@/lib/bookmarks';

export const songBookmark = (song: CardSong): NewBookmark => ({
  text: song.title,
  author: song.artist || song.channel || '',
  source: `music:${song.id}`,
  kind: 'song',
  partial: false,
  art: null,
  dateLabel: '',
  ...(song.langs[0] ? { lang: song.langs[0] } : {}),
  songId: song.id,
});
