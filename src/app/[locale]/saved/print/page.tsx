/**
 * Route "/[locale]/saved/print?list=…" — a saved list printed as a
 * devotional: white pages, one passage a page, numbered in the list's order.
 * Server shell + the client-side <SavedPrint> (bookmarks live in
 * localStorage); no menu, so only the passages reach the paper.
 */
import type { Metadata } from 'next';
import { SavedPrint } from '@/components/SavedPrint';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface SavedPrintPageProps {
  params: Promise<{ locale: string }>;
}

export async function generateMetadata({ params }: SavedPrintPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).daily.printDevotional, robots: { index: false } };
}

export default async function SavedPrintPage({ params }: SavedPrintPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return <SavedPrint locale={locale} />;
}
