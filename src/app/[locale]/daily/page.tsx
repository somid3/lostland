/**
 * Route "/[locale]/daily" — the Daily section: today's quote, then
 * today's prayer, chosen by the Bahá'í date (one unique pair per day of
 * the year). Server shell + the client-side <Daily> (the date is the
 * visitor's, so nothing date-dependent is prerendered). "/daily" itself
 * is redirected here by proxy.ts like every other un-prefixed path.
 */
import type { Metadata } from 'next';
import { Daily } from '@/components/Daily';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

interface DailyPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: DailyPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).meta.dailyTitle };
}

export default async function DailyPage({ params }: DailyPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="daily" variant="full" />
      <Daily locale={locale} />
    </div>
  );
}
