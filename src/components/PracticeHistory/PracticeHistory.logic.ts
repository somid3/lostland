'use client';

/**
 * PracticeHistory logic — a compact month calendar over the daily
 * practice records (lib/meditation-history). Localstorage is read only after
 * mount; a 'ff:practice-updated' window event (dispatched by the counter on
 * every count) refreshes today's cell live. Dates/weekday names/month names
 * are localized via Intl; counts and durations use the dictionary's
 * `history` templates, and every number is in the locale's digits.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { Locale } from '@/i18n/config';
import { fillTemplate, formatNumber, formatTenths, intlLocale } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Dictionary } from '@/i18n/types';
import { dayKey, recordsForMonth } from '@/lib/meditation-history';
import type { PracticeHistoryCell, PracticeHistoryLogic } from './PracticeHistory.types';

/**
 * A date named the way the grid counts it: always Gregorian (fa would
 * otherwise switch to the Persian calendar and name a different month),
 * Serbian in Latin script, and the day and year in formatNumber's digits.
 */
function formatDate(locale: Locale, date: Date, options: Intl.DateTimeFormatOptions): string {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    ...options,
    calendar: 'gregory',
    numberingSystem: 'latn',
  })
    .formatToParts(date)
    .map((part) =>
      part.type === 'day' || part.type === 'year' ? formatNumber(locale, Number(part.value)) : part.value,
    )
    .join('');
}

/** Seconds → "38s" or "4m 12s", in the locale's units and digits. */
function formatDuration(locale: Locale, dict: Dictionary, sec: number): string {
  const s = Math.round(sec);
  const m = Math.floor(s / 60);
  return m > 0
    ? fillTemplate(locale, dict.history.minutesSeconds, { m, s: s % 60 })
    : fillTemplate(locale, dict.history.seconds, { s });
}

export function usePracticeHistoryLogic(locale: Locale): PracticeHistoryLogic {
  const dict = getDictionary(locale);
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
    () => formatDate(locale, new Date(year, month, 1), { month: 'long', year: 'numeric' }),
    [locale, year, month],
  );

  const weekdayLabels = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'narrow' });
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
      out.push({
        day: d,
        label: formatNumber(locale, d),
        key,
        record: records[key],
        isToday: key === todayKey,
      });
    }
    return out;
  }, [locale, year, month, records, todayKey]);

  const resolvedKey = selectedKey ?? (records[todayKey] ? todayKey : null);
  const selected = useMemo(() => {
    if (!resolvedKey) return undefined;
    return { key: resolvedKey, record: records[resolvedKey], day: Number(resolvedKey.slice(-2)) };
  }, [resolvedKey, records]);

  const selectedLabel = useMemo(() => {
    if (!selected) return '';
    return formatDate(locale, new Date(year, month, selected.day), { month: 'long', day: 'numeric' });
  }, [selected, locale, year, month]);

  // the selected day's "20/20", and how long the sitting took (completed days only)
  const record = selected?.record;
  const selectedProgress = record
    ? fillTemplate(locale, dict.history.progress, { reps: record.reps, target: record.target })
    : '';
  const selectedDuration =
    record?.durationMs != null ? formatDuration(locale, dict, record.durationMs / 1000) : '—';

  const paceCaption = useCallback(
    (values: number[]) => {
      const total = values.reduce((a, b) => a + b, 0);
      const tenths = (sec: number) =>
        fillTemplate(locale, dict.history.seconds, { s: formatTenths(locale, sec) });
      return fillTemplate(locale, dict.history.paceCaption, {
        total: formatDuration(locale, dict, total),
        avg: tenths(total / values.length),
        max: tenths(Math.max(...values)),
      });
    },
    [locale, dict],
  );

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
    selectedProgress,
    selectedDuration,
    paceCaption,
    prevMonth,
    nextMonth,
    prevYear,
    nextYear,
    select,
  };
}
