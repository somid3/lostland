import type { Locale } from '@/i18n/config';
import type { DayRecord } from '@/lib/meditation-history';

export interface PracticeHistoryProps {
  locale: Locale;
}

export interface PracticeHistoryCell {
  /** Day-of-month, or null for a leading blank before the 1st. */
  day: number | null;
  /** The day-of-month in locale digits ("12", "۱۲", "١٢"). */
  label?: string;
  key?: string; // 'YYYY-MM-DD'
  record?: DayRecord;
  isToday?: boolean;
}

export interface PracticeHistoryLogic {
  /** True only after client mount (localStorage read is client-only). */
  mounted: boolean;
  year: number;
  month: number; // 0-based
  monthLabel: string; // localized "July 2026"
  weekdayLabels: string[]; // localized narrow labels, Sun..Sat
  cells: PracticeHistoryCell[];
  selected?: { key: string; record?: DayRecord; day: number };
  selectedLabel: string; // localized "July 12"
  /** The selected day's "20/20" and its sitting time ("4m 12s", or "—"). */
  selectedProgress: string;
  selectedDuration: string;
  /** "total 4m 12s · avg 2.6s · max 4.1s" for a pace chart's values. */
  paceCaption: (values: number[]) => string;
  prevMonth: () => void;
  nextMonth: () => void;
  prevYear: () => void;
  nextYear: () => void;
  select: (key: string) => void;
}
