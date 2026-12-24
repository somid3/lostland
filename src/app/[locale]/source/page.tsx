/**
 * Route "/[locale]/source" — "Download source code": how to get Lostland's
 * code from GitHub and host a copy. Linked from the line at the bottom of
 * every page (SourceFooter, placed by the root layout).
 */
import type { Metadata } from 'next';
import { SourceCode } from '@/components/SourceCode';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface SourcePageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SourcePageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const t = getDictionary(locale).source;
  return { title: t.metaTitle, description: t.metaDescription };
}

export default async function SourcePage({ params }: SourcePageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return <SourceCode locale={locale} />;
}
