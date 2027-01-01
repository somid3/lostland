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
import { Analytics } from '@vercel/analytics/next';
import { LOCALES, getLocaleInfo, isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/server-dictionary';
import { DictionaryProvider } from '@/components/DictionaryProvider';
import { OfflineSupport } from '@/components/OfflineSupport';
import { SiteFooter } from '@/components/SiteFooter';
import { HIDDEN_TAGLINES_INIT } from '@/lib/hidden-taglines';
import { THEME_INIT } from '@/lib/theme-auto';
import '../globals.css';

interface LocaleLayoutProps {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}

/** Pre-render every site language (FR-17.1/FR-21.1). */
export function generateStaticParams(): { locale: string }[] {
  return LOCALES.map((l) => ({ locale: l.code }));
}

/** Localized <title> / description (FR-17.4). */
export async function generateMetadata({ params }: LocaleLayoutProps): Promise<Metadata> {
  const { locale } = await params;
  const code = isLocale(locale) ? locale : 'en';
  const dict = getDictionary(code);
  return {
    title: dict.meta.title,
    description: dict.meta.description,
    manifest: '/manifest.webmanifest',
    appleWebApp: { capable: true, title: 'Lostland', statusBarStyle: 'black-translucent' },
    icons: { apple: '/pwa-icon.png' },
  };
}

export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  themeColor: '#0b0b0f',
};

export default async function LocaleLayout({ children, params }: LocaleLayoutProps) {
  const { code, dir } = getLocaleInfo((await params).locale);
  return (
    /* lang: the site's Chinese is in simplified characters, and saying so
       lets the browser pick a Chinese font over a Japanese one.
       suppressHydrationWarning: data-theme and data-theme-choice are written by THEME_INIT
       (lib/theme-auto: the visitor's choice, else light by day and dark by
       night), and
       data-hidden-taglines by HIDDEN_TAGLINES_INIT */
    <html lang={code === ('zh' as string) ? 'zh-Hans' : code} dir={dir} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT }} />
        {/* the section descriptions this visitor closed stay closed, with no flash */}
        <script dangerouslySetInnerHTML={{ __html: HIDDEN_TAGLINES_INIT }} />
      </head>
      <body>
        {/* this page's language, ready for every client component below */}
        <DictionaryProvider locale={code} dictionary={getDictionary(code)}>
          {children}
          {/* the one footer: the sections (the top bar's four, then Music and Themes), install buttons, About and code */}
          <SiteFooter locale={code} />
        </DictionaryProvider>
        <OfflineSupport />
        {/* counts visits without cookies (Vercel Web Analytics); only in
            builds made on Vercel, so a copy hosted elsewhere loads nothing */}
        {process.env.VERCEL ? <Analytics /> : null}
      </body>
    </html>
  );
}
