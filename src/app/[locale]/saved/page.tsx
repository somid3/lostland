/**
 * Route "/[locale]/saved" — the visitor's saved passages (from Daily and
 * Themes), in their lists: a section of its own in the top menu.
 * Server shell + the client-side <Saved> (bookmarks live in localStorage).
 */
import type { Metadata } from 'next';
import { Saved } from '@/components/Saved';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface SavedPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SavedPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).meta.savedTitle, robots: { index: false } };
}

export default async function SavedPage({ params }: SavedPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="saved" variant="full" />
      <Saved locale={locale} />
    </div>
  );
}
