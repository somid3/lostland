/**
 * Route "/[locale]/music" — every recording of the writings set to music
 * that the song catalog holds (the hand-made songs and those found on
 * YouTube), with filters (type, length, language, text sung, author,
 * artist, channel, site) kept in the address so a filtered view can be
 * shared. Prerendered in all 7 locales; the client <Music> reads the
 * address after load and asks /api/music for the songs, 50 at a time.
 * Only the catalog's size and the most heard songs (for the songbirds)
 * are put in the page; the catalog itself stays on the server.
 */
import type { Metadata } from 'next';
import { Music } from '@/components/Music';
import { catalogTotal, topSongs } from '@/data/music/server';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import '@/components/Music/Music.styles.css';

/** The songbirds: five birds, and the song the monkey holds. */
const BIRD_SONGS = 6;

interface MusicPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: MusicPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const dict = getDictionary(locale).music;
  return { title: dict.metaTitle, description: dict.tagline };
}

export default async function MusicPage({ params }: MusicPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="music-screen">
      <SectionNav locale={locale} active="music" variant="full" />
      <Music locale={locale} total={catalogTotal()} top={topSongs(BIRD_SONGS)} />
    </div>
  );
}
