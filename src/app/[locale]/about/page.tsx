/**
 * Route "/[locale]/about" — About: a short letter of love from the family
 * behind Lostland to the rest of the world, framed by growing branches.
 * Reached only from the "About" link at the bottom of every page
 * (SourceFooter, placed by the root layout).
 */
import type { Metadata } from 'next';
import { AboutLetter } from '@/components/AboutLetter';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface AboutPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: AboutPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const t = getDictionary(locale).about;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function AboutPage({ params }: AboutPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return <AboutLetter locale={locale} />;
}
