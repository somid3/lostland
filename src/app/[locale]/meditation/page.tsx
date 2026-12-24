/**
 * Route "/[locale]/meditation" — the v4 devotional counter section
 * (FR-42.1, Decision D1: renamed from `transcendental`; old URLs 308 here via proxy.ts).
 *
 * Server component: renders the dark "sanctuary" shell, the most
 * restrained (--min) cross-section nav (FR-41.3 — a single home
 * affordance + the locale switcher; nothing competes with the circle),
 * and the fully client-side TranscendentalCounter. The server render is
 * a stable default shell (target 95, sliders at defaults, no audio);
 * storage/Web Audio/matchMedia resolve after mount (FR-47.4 — the
 * FeastBand static-export discipline). Pre-rendered in all 7 locales via
 * the [locale] layout's generateStaticParams.
 *
 * NOTE: the `.counter-screen` field class is owned by
 * TranscendentalCounter.styles.css (documented there); this page just
 * composes the shell — a deliberate, commented seam.
 */
import type { Metadata } from 'next';
import { MeditationRecordings } from '@/components/MeditationRecordings';
import { PracticeHistory } from '@/components/PracticeHistory';
import { SectionNav } from '@/components/SectionNav';
import { TranscendentalCounter } from '@/components/TranscendentalCounter';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';

interface TranscendentalPageProps {
  params: Promise<{ locale: string }>;
}

/** Localized browser title, e.g. "Transcendental — Feast Cards". */
export async function generateMetadata({ params }: TranscendentalPageProps): Promise<Metadata> {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';
  return { title: getDictionary(locale).meta.transcendentalTitle };
}

export default async function TranscendentalPage({ params }: TranscendentalPageProps) {
  const p = await params;
  const locale: Locale = isLocale(p.locale) ? p.locale : 'en';

  return (
    <div className="counter-screen">
      {/* the STANDARD cross-section bar (same on both sub-apps) */}
      <SectionNav locale={locale} active="meditation" variant="full" />
      <TranscendentalCounter locale={locale} />
      {/* daily practice history — compact calendar under the circle */}
      <PracticeHistory locale={locale} />
      {/* Music's Alláh-u-Abhá recordings, all in one list */}
      <MeditationRecordings locale={locale} />
    </div>
  );
}
