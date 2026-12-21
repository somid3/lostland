/**
 * GET /api/music — the Music catalog, a page at a time
 * (src/data/music/server.ts). The catalog (the hand-made songs and the
 * ~20,000 found on YouTube) stays on the server; the page asks for what it
 * shows.
 *
 *   /api/music?locale=en&kind=sung_prayer&lang=es,fa&q=healing&sort=title&offset=50
 *     The same parameters as the Music page's address (each filter, `q`,
 *     `sort`), plus `offset` (50 songs a page) and `locale` (the site
 *     language the choices are named in). Answers MusicAnswer: the page of
 *     songs, how many match, how many the catalog holds, every filter's
 *     choices with counts, and the choices whose names hold the typed words.
 *
 *   /api/music?ids=id1,id2
 *     The songs with these ids (Saved shows the songs a visitor kept).
 *
 * The same address always gets the same answer until the next deploy, so
 * it may be kept: an hour fresh by a shared cache (and five minutes by the
 * browser), then served stale for a day while it is made again.
 */
import { NextResponse } from 'next/server';
import { musicAnswer, songsByIds } from '@/data/music/server';
import { DEFAULT_LOCALE, isLocale } from '@/i18n/config';

const CACHE = 'public, max-age=300, s-maxage=3600, stale-while-revalidate=86400';

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const headers = { 'Cache-Control': CACHE };
  const ids = params.get('ids');
  if (ids != null) {
    return NextResponse.json({ songs: songsByIds(ids.split(',').filter(Boolean)) }, { headers });
  }
  const asked = params.get('locale') ?? '';
  const locale = isLocale(asked) ? asked : DEFAULT_LOCALE;
  return NextResponse.json(musicAnswer(params, locale), { headers });
}
