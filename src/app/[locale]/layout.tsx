/**
 * Feast Cards — root layout, locale-scoped (FR-17.2/17.7).
 *
 * ALL routes live under /[locale]/…, so this IS the app's root layout (the
 * official Next.js i18n-routing shape): it owns <html lang dir> per locale —
 * Persian and Arabic get dir="rtl" and every logical CSS property mirrors
 * from here (FR-21.4: Arabic reuses the groundwork Persian proved).
 *
 * v3 (FR-30.1): the v2 pre-hydration "calm restore" script is GONE with the
 * calm toggle itself — calm is the permanent default (pure CSS), and the OS
 * prefers-reduced-motion preference is honored by CSS + matchMedia alone, so
 * nothing needs to run before first paint anymore.
 *
 * Unknown locales never reach this layout from a browser (middleware.ts
 * prepends a valid locale to every non-locale path); if one ever does, we
 * degrade to English rather than crash — the [...missing] catch-all is the
 * designated 404 path (FR-17.2).
 */
import type { Metadata, Viewport } from 'next';
import type { ReactNode } from 'react';
import { LOCALES, getLocaleInfo, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { InstallHint } from '@/components/InstallHint';
import '../globals.css';

interface LocaleLayoutProps {
  children: ReactNode;
  params: { locale: string };
}

/** Pre-render all seven shipped locales (FR-17.1/FR-21.1). */
export function generateStaticParams(): { locale: string }[] {
  return LOCALES.map((l) => ({ locale: l.code }));
}

/** Localized <title> / description (FR-17.4). */
export function generateMetadata({ params }: LocaleLayoutProps): Metadata {
  const code = isLocale(params.locale) ? params.locale : 'en';
  const dict = getDictionary(code);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    manifest: '/manifest.webmanifest',
    appleWebApp: { capable: true, title: 'Feast Cards', statusBarStyle: 'black-translucent' },
    icons: { apple: '/pwa-icon.png' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0b0f',
};

export default function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { code, dir } = getLocaleInfo(params.locale);
  return (
    <html lang={code} dir={dir}>
      <body>
        {children}
        <InstallHint />
      </body>
    </html>
  );
}
