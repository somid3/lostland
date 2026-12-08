'use client';

/**
 * OfflineSupport — registers the service worker (public/sw.js) so the
 * installed app opens without a connection, and quietly warms the cache
 * with this month's Daily texts. Production only; renders nothing.
 */
import { useEffect } from 'react';
import { bahaiDayForDate } from '@/lib/bahai-calendar.mjs';

export const OfflineSupport = () => {
  useEffect(() => {
    if (process.env.NODE_ENV !== 'production' || !('serviceWorker' in navigator)) return;
    navigator.serviceWorker
      .register('/sw.js')
      .then(() => navigator.serviceWorker.ready)
      .then(() => {
        const day = bahaiDayForDate(new Date());
        if (!day) return;
        const file = day.month === null ? 'ayyam-i-ha' : `month-${String(day.month).padStart(2, '0')}`;
        void fetch(`/data/daily/${file}.json`).catch(() => undefined);
      })
      .catch(() => undefined); // offline support is a bonus, never an error
  }, []);
  return null;
};
