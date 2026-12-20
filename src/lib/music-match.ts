'use client';

/**
 * Which Music catalog song is a given Daily recording?
 *
 * Daily's Listen card (data/daily-songs) and the Music catalog
 * (data/music/catalog.json) are kept apart; a recording is the same song
 * when they share a link (YouTube by video id, others by address) or,
 * failing that, the same title and artist. Many of Daily's recordings are
 * not in the catalog yet; those have no match.
 *
 * The catalog is loaded only when asked (when a Listen card opens), so
 * Daily's page never carries it.
 */
import type { Recording } from '@/data/daily-songs';

type Index = { byLink: Map<string, string>; byName: Map<string, string> };
let index: Promise<Index> | null = null;

const linkKey = (url: string) => {
  const yt = url.match(/(?:[?&]v=|youtu\.be\/|\/shorts\/)([\w-]{11})/);
  if (yt) return `yt:${yt[1]}`;
  return url
    .replace(/^https?:\/\/(www\.|m\.|open\.)?/, '')
    .split('?')[0]
    .replace(/\/$/, '')
    .toLowerCase();
};
const nameKey = (title: string, artist: string) =>
  `${title}|${artist}`
    .normalize('NFKD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .replace(/[^\p{L}\p{N}|]+/gu, '');

function load(): Promise<Index> {
  index ??= import('@/data/music').then(({ SONGS }) => {
    const byLink = new Map<string, string>();
    const byName = new Map<string, string>();
    for (const s of SONGS) {
      for (const l of s.links) byLink.set(linkKey(l.url), s.id);
      byName.set(nameKey(s.title, s.artist), s.id);
    }
    return { byLink, byName };
  });
  return index;
}

/** The catalog song id for each recording, or null where there is none. */
export async function musicSongIds(recs: Recording[]): Promise<(string | null)[]> {
  const { byLink, byName } = await load();
  return recs.map((r) => {
    for (const url of [r.youtube, r.spotify, r.soundcloud]) {
      const id = url && byLink.get(linkKey(url));
      if (id) return id;
    }
    return byName.get(nameKey(r.title, r.artist)) ?? null;
  });
}
