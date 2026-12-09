/**
 * Route "/[locale]/daily" — Daily's first address. Daily is now the
 * landing page at "/[locale]", so this only forwards old links and
 * bookmarks there ("/daily" reaches it through proxy.ts).
 */
import { redirect } from 'next/navigation';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { dailyHref } from '@/lib/routes';

interface DailyPageProps {
  params: Promise<{ locale: string }>;
}

export default async function DailyPage({ params }: DailyPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  redirect(dailyHref(locale));
}
