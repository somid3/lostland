/**
 * Route "/[locale]/transcendental" — the v4 devotional counter section
 * (FR-42.1, Decision D1: the folder/route name is `transcendental`).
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
import { PracticeHistory } from '@/components/PracticeHistory';
import { SectionNav } from '@/components/SectionNav';
import { TranscendentalCounter } from '@/components/TranscendentalCounter';
import { isLocale } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';

interface TranscendentalPageProps {
  params: { locale: string };
}

/** Localized browser title, e.g. "Transcendental — Feast Cards". */
export function generateMetadata({ params }: TranscendentalPageProps): Metadata {
  const locale: Locale = isLocale(params.locale) ? params.locale : 'en';
  return { title: getDictionary(locale).meta.transcendentalTitle };
}

export default function TranscendentalPage({ params }: TranscendentalPageProps) {
  const locale: Locale = isLocale(params.locale) ? params.locale : 'en';

  return (
    <div className="counter-screen">
      {/* seam: SectionNav inverts to white on this dark field (see
          TranscendentalCounter.styles.css §1) */}
      {/* the STANDARD cross-section bar (same on both sub-apps) */}
      <SectionNav locale={locale} active="transcendental" variant="full" />
      <TranscendentalCounter locale={locale} />
      {/* daily practice history — compact calendar under the circle */}
      <PracticeHistory locale={locale} />
    </div>
  );
}
