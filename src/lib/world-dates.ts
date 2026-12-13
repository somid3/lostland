/**
 * World dates, written the locale's way: always Gregorian (fa would
 * otherwise switch to the Persian calendar and name another year), Serbian
 * in Latin script, and the day and year in the locale's digits — the same
 * rules as the meditation calendar. Pure; runs where the page is built.
 */
import type { Locale } from '@/i18n/config';
import { fillTemplate, formatNumber, intlLocale } from '@/i18n/format';
import type { Dictionary } from '@/i18n/types';

type Precision = 'year' | 'month' | 'day';
const RANK: Record<Precision, number> = { year: 0, month: 1, day: 2 };

const OPTIONS: Record<Precision, Intl.DateTimeFormatOptions> = {
  year: { year: 'numeric' },
  month: { year: 'numeric', month: 'long' },
  day: { year: 'numeric', month: 'long', day: 'numeric' },
};

/** "2022-02-24" → that day; "2026-03" → March 2026; "1979" → the year. */
function parse(value: string): { date: Date; precision: Precision } {
  const [y, m, d] = value.split('-').map(Number);
  return {
    date: new Date(Date.UTC(y, (m || 1) - 1, d || 1)),
    precision: d ? 'day' : m ? 'month' : 'year',
  };
}

function formatter(locale: Locale, precision: Precision): Intl.DateTimeFormat {
  return new Intl.DateTimeFormat(intlLocale(locale), {
    ...OPTIONS[precision],
    calendar: 'gregory',
    numberingSystem: 'latn',
    timeZone: 'UTC',
  });
}

/** Join the parts, the day and year in formatNumber's digits (fa ۲۴, ar ٢٤). */
function join(locale: Locale, parts: Intl.DateTimeFormatPart[]): string {
  return parts
    .map((part) => (part.type === 'day' || part.type === 'year' ? formatNumber(locale, Number(part.value)) : part.value))
    .join('');
}

/** An event's dates: "Since February 24, 2022", "Since 1979", or a range
 *  such as "March – December 2026". */
export function formatEventDates(locale: Locale, dict: Dictionary, event: { from: string; to?: string }): string {
  const from = parse(event.from);
  if (!event.to) {
    const date = join(locale, formatter(locale, from.precision).formatToParts(from.date));
    return fillTemplate(locale, from.precision === 'day' ? dict.world.sinceDay : dict.world.since, { date });
  }
  const to = parse(event.to);
  // a range is written at the coarser of its two ends
  const precision = RANK[from.precision] <= RANK[to.precision] ? from.precision : to.precision;
  return join(locale, formatter(locale, precision).formatRangeToParts(from.date, to.date));
}

