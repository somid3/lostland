/**
 * Feast Cards — Gregorian → Bahá'í feast mapping (v3, FR-34).
 *
 * Plain ESM on purpose (not .ts): the SAME module is imported by the Next.js
 * app (tsconfig `allowJs` + bundler resolution) AND executed directly by the
 * FR-34.4 unit test (`npm run test:calendar`, scripts/test-bahai-calendar.mjs)
 * — one implementation, really tested, no drift. Pure functions only.
 *
 * THE ONE ROBUST INVARIANT (feast-decks-and-calendar.md §4.1):
 *   Feast N start (N = 1..18) = Naw-Rúz(Y) + (N − 1) × 19 days
 *   Feast 19 ('Alá') start    = Naw-Rúz(Y + 1) − 19 days
 * The 4-or-5-day Ayyám-i-Há gap between Mulk (18) and 'Alá' (19) falls out
 * automatically — it is never stored or computed.
 *
 * The ONLY per-year datum is the Gregorian date of Naw-Rúz, encoded VERBATIM
 * from the authoritative table (never "always 21 March", never an equinox
 * computation — FR-34.1). "Today" is the visitor's local civil date; sunset
 * precision is a documented out-of-scope simplification (FR-34.5). Dates
 * outside the table resolve to null → the UI hides the feature gracefully.
 */

/**
 * Naw-Rúz (1 Bahá) Gregorian dates, Bahá'í years 172–221 B.E. (2015–2064),
 * transcribed from "Bahá'í Dates 172 to 221 B.E. — prepared by the Bahá'í
 * World Centre" (10 July 2014 provisions; Tehran equinox, HM Nautical
 * Almanac Office data). Source PDF kept at reference/uhj_bahai_dates_172-221.pdf.
 * Note the drift the strategist flagged: 2024/25 = 20 Mar, 2026/27 = 21 Mar.
 * @type {Record<number, string>} bahaiYear → 'YYYY-MM-DD'
 */
export const NAWRUZ_TABLE = {
  172: '2015-03-21', 173: '2016-03-20', 174: '2017-03-20', 175: '2018-03-21',
  176: '2019-03-21', 177: '2020-03-20', 178: '2021-03-20', 179: '2022-03-21',
  180: '2023-03-21', 181: '2024-03-20', 182: '2025-03-20', 183: '2026-03-21',
  184: '2027-03-21', 185: '2028-03-20', 186: '2029-03-20', 187: '2030-03-20',
  188: '2031-03-21', 189: '2032-03-20', 190: '2033-03-20', 191: '2034-03-20',
  192: '2035-03-21', 193: '2036-03-20', 194: '2037-03-20', 195: '2038-03-20',
  196: '2039-03-21', 197: '2040-03-20', 198: '2041-03-20', 199: '2042-03-20',
  200: '2043-03-21', 201: '2044-03-20', 202: '2045-03-20', 203: '2046-03-20',
  204: '2047-03-21', 205: '2048-03-20', 206: '2049-03-20', 207: '2050-03-20',
  208: '2051-03-21', 209: '2052-03-20', 210: '2053-03-20', 211: '2054-03-20',
  212: '2055-03-21', 213: '2056-03-20', 214: '2057-03-20', 215: '2058-03-20',
  216: '2059-03-20', 217: '2060-03-20', 218: '2061-03-20', 219: '2062-03-20',
  220: '2063-03-20', 221: '2064-03-20',
};

/** Milliseconds per civil day (all math is done on local-midnight stamps). */
const DAY_MS = 24 * 60 * 60 * 1000;

/**
 * A local-midnight timestamp for a calendar day — timezone-stable because
 * both "today" and the table dates go through the SAME constructor, so
 * differences are exact multiples of DAY_MS (DST shifts cancel in compare).
 * @param {number} y @param {number} m 1-based month @param {number} d
 * @returns {number} epoch ms at local midnight
 */
function dayStamp(y, m, d) {
  return new Date(y, m - 1, d).getTime();
}

/** @param {string} iso 'YYYY-MM-DD' @returns {number} local-midnight stamp */
function stampOf(iso) {
  const [y, m, d] = iso.split('-').map(Number);
  return dayStamp(y, m, d);
}

/** Add N civil days to an ISO date, returning 'YYYY-MM-DD' (local math). */
function addDays(iso, days) {
  const [y, m, d] = iso.split('-').map(Number);
  const t = new Date(y, m - 1, d + days); // Date normalizes overflow safely
  const mm = String(t.getMonth() + 1).padStart(2, '0');
  const dd = String(t.getDate()).padStart(2, '0');
  return `${t.getFullYear()}-${mm}-${dd}`;
}

/**
 * Gregorian start date of feast N in Bahá'í year Y (§4.1 invariant).
 * @param {number} bahaiYear @param {number} feastMonth 1..19
 * @returns {string|null} 'YYYY-MM-DD', or null when the table lacks the year
 */
export function feastStartDate(bahaiYear, feastMonth) {
  if (feastMonth >= 1 && feastMonth <= 18) {
    const nawruz = NAWRUZ_TABLE[bahaiYear];
    return nawruz ? addDays(nawruz, (feastMonth - 1) * 19) : null;
  }
  if (feastMonth === 19) {
    const nextNawruz = NAWRUZ_TABLE[bahaiYear + 1]; // 'Alá' hangs off Y+1
    return nextNawruz ? addDays(nextNawruz, -19) : null;
  }
  return null;
}

/**
 * Resolve the CURRENT and NEXT Nineteen-Day Feast for a Gregorian date
 * (§4.3). current = feast with the greatest start ≤ D (so Ayyám-i-Há shows
 * current = Mulk, next = 'Alá' with no special case); next rolls over to
 * Bahá of Y+1 after 'Alá' begins.
 *
 * @param {Date} date any Date; only its LOCAL calendar day is used (FR-34.5)
 * @returns {{ current: { bahaiYear: number, feastMonth: number, startsOn: string },
 *             next:    { bahaiYear: number, feastMonth: number, startsOn: string } } | null}
 *          null when the date falls outside the encoded table (hide, FR-35.5)
 */
export function feastForDate(date) {
  const d = dayStamp(date.getFullYear(), date.getMonth() + 1, date.getDate());

  // Find the Bahá'í year Y with Naw-Rúz(Y) ≤ D < Naw-Rúz(Y+1). Linear scan
  // over ≤50 entries is instant and keeps the code obvious.
  for (const key of Object.keys(NAWRUZ_TABLE)) {
    const year = Number(key);
    const start = NAWRUZ_TABLE[year];
    const end = NAWRUZ_TABLE[year + 1];
    if (!end || d < stampOf(start) || d >= stampOf(end)) continue;

    // Build the 19 start dates for Y and take the greatest start ≤ D.
    let currentMonth = 1;
    for (let n = 2; n <= 19; n++) {
      const s = feastStartDate(year, n);
      if (s && stampOf(s) <= d) currentMonth = n;
    }
    const current = {
      bahaiYear: year,
      feastMonth: currentMonth,
      startsOn: /** @type {string} */ (feastStartDate(year, currentMonth)),
    };
    // Year rollover: after 'Alá' (19) the next feast is Bahá of Y+1.
    const next =
      currentMonth === 19
        ? { bahaiYear: year + 1, feastMonth: 1, startsOn: end }
        : {
            bahaiYear: year,
            feastMonth: currentMonth + 1,
            startsOn: /** @type {string} */ (feastStartDate(year, currentMonth + 1)),
          };
    return { current, next };
  }
  return null; // out of table range — never guess (FR-34.5)
}

/**
 * Which day of the Bahá'í year a date is: month 1–19 and day 1–19, or
 * month null during Ayyám-i-Há (the 4–5 intercalary days that follow Mulk,
 * month 18, and precede the Fast). Local civil date, like feastForDate.
 *
 * @param {Date} date
 * @returns {{ bahaiYear: number, month: number | null, day: number } | null}
 */
export function bahaiDayForDate(date) {
  const resolved = feastForDate(date);
  if (!resolved) return null;
  const { bahaiYear, feastMonth, startsOn } = resolved.current;
  const [y, m, d] = startsOn.split('-').map(Number);
  // UTC stamps so a daylight-saving change never shifts the day count
  const dayNo =
    Math.round(
      (Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) - Date.UTC(y, m - 1, d)) / 86_400_000,
    ) + 1;
  if (feastMonth === 18 && dayNo > 19) return { bahaiYear, month: null, day: dayNo - 19 };
  return { bahaiYear, month: feastMonth, day: dayNo };
}
