/**
 * Route "/[locale]/flag" — the form the tiny flag beside a passage, song
 * or card opens, where a visitor says what is wrong with it. What is
 * flagged is in the query string (src/lib/flag.ts), read after mount; the
 * report goes to /api/flag. Kept out of search engines.
 */
import type { Metadata } from 'next';
import { FlagForm } from '@/components/FlagForm';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface FlagPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: FlagPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).flag.metaTitle, robots: { index: false, follow: false } };
}

export default async function FlagPage({ params }: FlagPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return <FlagForm locale={locale} />;
}
