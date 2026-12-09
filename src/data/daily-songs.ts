/**
 * Daily — sung versions of the texts.
 *
 * Maps a text to recordings in which that passage is sung, one link per
 * music service. A card whose text is listed here shows a small music
 * button that opens the recording in the visitor's preferred player
 * (chosen in the tips dialog); cards without an entry show none.
 *
 * THE KEY is the first 80 characters of the text exactly as it appears in
 * public/data/daily/*.json (its paragraphs joined by single spaces) — many
 * texts share a source name or an opening line ("O Son of Man!"), but
 * these 80 characters are unique across all 732. `songKey` builds it.
 *
 * Only recordings that sing the same words respectfully. Never guess a
 * link: every one is checked to resolve before it is added.
 */
export const PLAYERS = ['youtube', 'spotify', 'soundcloud'] as const;
export type Player = (typeof PLAYERS)[number];
/** Brand names — never translated. */
export const PLAYER_NAMES: Record<Player, string> = {
  youtube: 'YouTube',
  spotify: 'Spotify',
  soundcloud: 'SoundCloud',
};

export interface SongLinks {
  /** Shown as the button's tooltip: "Title — Artist". */
  title: string;
  youtube?: string;
  spotify?: string;
  soundcloud?: string;
}

export const DAILY_SONGS: Record<string, SongLinks> = {};

/** The lookup key for a text's paragraphs. */
export const songKey = (paras: string[]): string => paras.join(' ').slice(0, 80);

/**
 * The recording to offer: on the preferred player when the text has one
 * there, otherwise on whichever service does have it.
 */
export function pickSong(paras: string[], preferred: Player): { url: string; player: Player; title: string } | null {
  const links = DAILY_SONGS[songKey(paras)];
  if (!links) return null;
  const player = [preferred, ...PLAYERS].find((p) => links[p]);
  return player ? { url: links[player] as string, player, title: links.title } : null;
}
