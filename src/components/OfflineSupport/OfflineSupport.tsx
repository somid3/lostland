'use client';

/**
 * OfflineSupport — registers the service worker (public/sw.js) so the
 * installed app opens without a connection, and quietly warms the cache
 * with this month's Daily texts in the visitor's reading language.
 * Production only; renders nothing.
 */
import { useEffect } from 'react';
import { usePathname } from 'next/navigation';
import { bahaiDayForDate } from '@/lib/bahai-calendar.mjs';
import { dailyFileUrl, readingLanguage } from '@/lib/daily-reading';

export const OfflineSupport = () => {
  // the site's language, for the reading language's last fallback
  const locale = usePathname()?.split('/')[1] ?? 'en';
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        const day = bahaiDayForDate(new Date());
        if (!day) return;
        // this month's texts in the language Daily is read in on this device
        void fetch(dailyFileUrl(readingLanguage(locale), day.month)).catch(() => undefined);
      })
      .catch(() => undefined); // offline support is a bonus, never an error
  }, [locale]);
  return null;
};
