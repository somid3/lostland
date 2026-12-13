/**
 * Route "/[locale]/music" — every recording of the writings set to music
 * that the song catalog holds, with filters (genre, voices, instruments,
 * tempo, mood, length, language, text sung) kept in the address so a
 * filtered view can be shared. Prerendered in all 7 locales; the client
 * <Music> reads the address after load.
 */
import type { Metadata } from 'next';
import { Music } from '@/components/Music';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import '@/components/Music/Music.styles.css';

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
      <Music locale={locale} />
    </div>
  );
}
