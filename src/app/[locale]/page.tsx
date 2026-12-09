/**
 * Route "/[locale]" — the LANDING PAGE, which is Daily: today's quote,
 * then today's prayer, chosen by the Bahá'í date, then the next-Feast
 * card. Daily's own header carries the small buttons that send visitors
 * on to Meditation and Feast Cards, so the bar above stays minimal
 * (wordmark, theme, language). Server shell + the client-side <Daily>
 * (the date is the visitor's, so nothing date-dependent is prerendered).
 */
import { Daily } from '@/components/Daily';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';

interface HomePageProps {
  params: Promise<{ locale: string }>;
}

export default async function HomePage({ params }: HomePageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="daily" variant="min" />
      <Daily locale={locale} />
    </div>
  );
}
