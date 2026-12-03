/**
 * Route "/[locale]" — the v4 SECTION HUB (FR-41.1, architecture-routing §1).
 *
 * v3's gallery moved verbatim to /[locale]/feast-cards (FR-40.1); the bare
 * locale root is now a calm, purely static landing with the slim
 * cross-section nav and two entry cards — Feast Cards (the deck experience)
 * and Transcendental (the devotional counter). No runtime data, no client
 * state (FR-41.6) — trivially static-export-safe. Locales are pre-rendered
 * by the [locale] layout's generateStaticParams (7 pages).
 */
import { Hub } from '@/components/Hub';
import { SectionNav } from '@/components/SectionNav';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';

interface HubPageProps {
  params: Promise<{ locale: string }>;
}

export default async function HubPage({ params }: HubPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <>
      {/* full nav: wordmark → hub, both section links, locale switcher
          (on the hub itself neither section pill is active) */}
      <SectionNav locale={locale} active="hub" variant="full" />
      <Hub locale={locale} />
    </>
  );
}
