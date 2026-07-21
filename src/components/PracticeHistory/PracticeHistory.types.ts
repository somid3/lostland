import type { DayRecord } from '@/lib/meditation-history';

export interface PracticeHistoryProps {
  locale: string;
}

export interface PracticeHistoryCell {
  /** Day-of-month, or null for a leading blank before the 1st. */
  day: number | null;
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
  prevMonth: () => void;
  nextMonth: () => void;
  prevYear: () => void;
  nextYear: () => void;
  select: (key: string) => void;
}
