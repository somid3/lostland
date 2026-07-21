'use client';

/**
 * PracticeHistory logic — a compact month calendar over the daily
 * practice records (lib/meditation-history). Localstorage is read only after
 * mount; a 'ff:practice-updated' window event (dispatched by the counter on
 * every count) refreshes today's cell live. Dates/weekday names/month names
 * are localized via Intl.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { dayKey, recordsForMonth } from '@/lib/meditation-history';
import type { PracticeHistoryCell, PracticeHistoryLogic } from './PracticeHistory.types';

export function usePracticeHistoryLogic(locale: string): PracticeHistoryLogic {
  const now = new Date();
  const [mounted, setMounted] = useState(false);
  const [year, setYear] = useState(now.getFullYear());
  const [month, setMonth] = useState(now.getMonth()); // 0-based
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [tick, setTick] = useState(0); // bump to reload after a practice update

  useEffect(() => {
    setMounted(true);
    const onUpdate = () => setTick((t) => t + 1);
    window.addEventListener('ff:practice-updated', onUpdate);
    return () => window.removeEventListener('ff:practice-updated', onUpdate);
  }, []);

  const todayKey = dayKey(now);

  const records = useMemo(
    () => (mounted ? recordsForMonth(year, month) : {}),
    // tick forces a re-read after the counter writes
    [mounted, year, month, tick],
  );

  const monthLabel = useMemo(
    () =>
      new Intl.DateTimeFormat(locale, { month: 'long', year: 'numeric' }).format(
        new Date(year, month, 1),
      ),
    [locale, year, month],
  );

  const weekdayLabels = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(locale, { weekday: 'narrow' });
    // 2023-01-01 was a Sunday → Sun..Sat narrow labels in the active locale
    return Array.from({ length: 7 }, (_, i) => fmt.format(new Date(2023, 0, 1 + i)));
  }, [locale]);

  const cells = useMemo<PracticeHistoryCell[]>(() => {
    const startDay = new Date(year, month, 1).getDay(); // 0=Sun
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const mm = String(month + 1).padStart(2, '0');
    const out: PracticeHistoryCell[] = [];
    for (let i = 0; i < startDay; i++) out.push({ day: null });
    for (let d = 1; d <= daysInMonth; d++) {
      const key = `${year}-${mm}-${String(d).padStart(2, '0')}`;
      out.push({ day: d, key, record: records[key], isToday: key === todayKey });
    }
    return out;
  }, [year, month, records, todayKey]);

  const resolvedKey = selectedKey ?? (records[todayKey] ? todayKey : null);
  const selected = useMemo(() => {
    if (!resolvedKey) return undefined;
    return { key: resolvedKey, record: records[resolvedKey], day: Number(resolvedKey.slice(-2)) };
  }, [resolvedKey, records]);

  const selectedLabel = useMemo(() => {
    if (!selected) return '';
    return new Intl.DateTimeFormat(locale, { month: 'long', day: 'numeric' }).format(
      new Date(year, month, selected.day),
    );
  }, [selected, locale, year, month]);

  const shiftMonth = useCallback(
    (delta: number) => {
      setSelectedKey(null);
      const base = new Date(year, month + delta, 1);
      setYear(base.getFullYear());
      setMonth(base.getMonth());
    },
    [year, month],
  );

  const prevMonth = useCallback(() => shiftMonth(-1), [shiftMonth]);
  const nextMonth = useCallback(() => shiftMonth(1), [shiftMonth]);
  const prevYear = useCallback(() => {
    setSelectedKey(null);
    setYear((y) => y - 1);
  }, []);
  const nextYear = useCallback(() => {
    setSelectedKey(null);
    setYear((y) => y + 1);
  }, []);
  const select = useCallback((key: string) => setSelectedKey(key), []);

  return {
    mounted,
    year,
    month,
    monthLabel,
    weekdayLabels,
    cells,
    selected,
    selectedLabel,
    prevMonth,
    nextMonth,
    prevYear,
    nextYear,
    select,
  };
}
