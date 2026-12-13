/**
 * Route "/[locale]/world/program" — the devotional program built from World
 * passages. Kept on the visitor's device; a link with ?p=… carries a
 * program to someone else. Server shell around the client <WorldProgram>,
 * which receives every passage so a program link can name any of them.
 */
import type { Metadata } from 'next';
import { WorldProgram } from '@/components/WorldProgram';
import { SectionNav } from '@/components/SectionNav';
import { WORLD_PASSAGES } from '@/data/world';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

interface WorldProgramPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: WorldProgramPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).world.programMetaTitle, robots: { index: false } };
}

export default async function WorldProgramPage({ params }: WorldProgramPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="world" variant="full" />
      <WorldProgram locale={locale} passages={WORLD_PASSAGES} />
    </div>
  );
}
