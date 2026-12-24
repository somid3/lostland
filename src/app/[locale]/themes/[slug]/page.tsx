/**
 * Route "/[locale]/themes/[slug]" — a World theme or event: an event shows
 * its theme's passages under its own title and dates. Every theme and
 * event is built ahead of time in every locale; an unknown slug is the
 * localized Not Found.
 */
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { WorldTopicView } from '@/components/WorldTopicView';
import { SectionNav } from '@/components/SectionNav';
import { findTopic, localTitle, topicSlugs } from '@/data/world';
import { LOCALES, isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface WorldTopicPageProps {
  params: Promise<{ locale: string; slug: string }>;
}

/** Every locale × theme and event (7 × 9 = 63 pages). */
export function generateStaticParams(): { locale: string; slug: string }[] {
  return LOCALES.flatMap((l) => topicSlugs().map((slug) => ({ locale: l.code, slug })));
}

/** "War in Ukraine — World — Lostland". */
export async function generateMetadata({ params }: WorldTopicPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const dict = getDictionary(locale);
  const topic = findTopic(p.slug);
  if (!topic) return { title: dict.world.metaTitle }; // the page itself is the Not Found
  const title = localTitle(topic.kind === 'event' ? topic.event.title : topic.theme.title, locale);
  return { title: `${title} — ${dict.world.metaTitle}`, description: dict.world.metaDescription };
}

export default async function WorldTopicPage({ params }: WorldTopicPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  const topic = findTopic(p.slug);
  if (!topic) {
    notFound(); // unknown theme or event → [locale]/not-found.tsx
  }

  return (
    <div className="daily-screen">
      <SectionNav locale={locale} active="world" variant="full" />
      <WorldTopicView locale={locale} topic={topic} />
    </div>
  );
}
