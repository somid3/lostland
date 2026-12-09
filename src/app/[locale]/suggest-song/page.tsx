/**
 * Route "/[locale]/suggest-song" — where visitors will suggest a sung
 * version of a quote or prayer. PLACEHOLDER: the intake form has not been
 * designed yet, so this page only says so and links back to Daily.
 */
import type { Metadata } from 'next';
import Link from 'next/link';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { dailyHref } from '@/lib/routes';
import '@/components/Daily/Daily.styles.css';

interface SuggestSongPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SuggestSongPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).daily.songSuggest, robots: { index: false } };
}

export default async function SuggestSongPage({ params }: SuggestSongPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const dict = getDictionary(locale).daily;

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="daily" variant="full" />
      <main className="daily-body">
        <header className="daily-header">
          <h1 className="daily-wordmark">{dict.songSuggest}</h1>
          <p className="daily-tagline">{dict.songSuggestSoon}</p>
        </header>
        <p style={{ textAlign: 'center' }}>
          <Link className="daily-chip" href={dailyHref(locale)}>
            {dict.songSuggestBack}
          </Link>
        </p>
      </main>
    </div>
  );
}
