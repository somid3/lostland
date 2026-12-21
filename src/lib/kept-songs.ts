'use client';

/**
 * The songs a visitor kept on Saved, fetched by id from /api/music?ids=,
 * so Saved and its printed list never carry the catalog.
 *
 * Each song is asked for once per visit: answers are kept in memory, and a
 * song the catalog no longer holds is remembered as gone (null). The hook
 * gives null until the songs it was asked for have arrived (or failed:
 * then the ones still unknown count as gone, as offline Saved did before
 * there was a catalog to look in).
 */
import { useEffect, useMemo, useState } from 'react';
import type { CardSong } from '@/data/music/types';

/** The most ids one request carries (the API's own limit is higher). */
const BATCH = 200;

const known = new Map<string, CardSong | null>();

async function fetchSongs(ids: string[]): Promise<void> {
  const wanted = [...new Set(ids)].filter((id) => !known.has(id));
  for (let i = 0; i < wanted.length; i += BATCH) {
    const part = wanted.slice(i, i + BATCH);
    try {
      const res = await fetch(`/api/music?ids=${part.map(encodeURIComponent).join(',')}`);
      if (!res.ok) throw new Error(`music ${res.status}`);
      const { songs } = (await res.json()) as { songs: CardSong[] };
      for (const s of songs) known.set(s.id, s);
      for (const id of part) if (!known.has(id)) known.set(id, null);
    } catch {
      /* offline: leave them unknown, so the next visit asks again */
    }
  }
}

/** The kept songs by id (null: no longer in the catalog), or null while loading. */
export function useKeptSongs(ids: string[]): Map<string, CardSong | null> | null {
  /* one stable key for the same set of ids, whatever their order */
  const key = useMemo(() => [...new Set(ids)].sort().join(','), [ids]);
  const [got, setGot] = useState<{ key: string; songs: Map<string, CardSong | null> } | null>(null);

  useEffect(() => {
    let live = true;
    const list = key ? key.split(',') : [];
    fetchSongs(list).then(() => {
      if (!live) return;
      setGot({ key, songs: new Map(list.map((id) => [id, known.get(id) ?? null])) });
    });
    return () => {
      live = false;
    };
  }, [key]);

  return got && got.key === key ? got.songs : key ? null : new Map();
}
