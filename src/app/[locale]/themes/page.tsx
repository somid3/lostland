/**
 * Route "/[locale]/themes" — The World Today: quotes, prayers and stories from the
 * Bahá’í writings for the events of our time, in two columns: forces of
 * disintegration and forces of integration, each by theme and event.
 * Server shell around <WorldIndex> (src/data/world holds the passages).
 */
import type { Metadata } from 'next';
import { WorldIndex } from '@/components/WorldIndex';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface WorldPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: WorldPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const dict = getDictionary(locale).world;
  return { title: dict.metaTitle, description: dict.metaDescription };
}

export default async function WorldPage({ params }: WorldPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="world" variant="full" />
      <WorldIndex locale={locale} />
    </div>
  );
}
