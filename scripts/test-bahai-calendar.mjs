/**
 * Feast Cards — unit test for the Gregorian → Bahá'í feast resolver (FR-34.4).
 *
 * Runs the REAL production module (src/lib/bahai-calendar.mjs — the very file
 * the app bundles), asserting the five strategist anchors from
 * feast-decks-and-calendar.md §4.4 plus table-integrity and edge checks.
 *
 * Usage:  npm run test:calendar     (exits non-zero on any failure)
 */
import { NAWRUZ_TABLE, feastForDate,
  bahaiDayForDate, feastStartDate } from '../src/lib/bahai-calendar.mjs';

let failures = 0;
/** Tiny assert helper: prints ✓/✗ and tracks the exit code. */
function check(label, actual, expected) {
  const ok = actual === expected;
  if (!ok) failures++;
  console.log(`${ok ? '✓' : '✗'} ${label}${ok ? '' : ` — expected ${expected}, got ${actual}`}`);
}

/** Resolve a local-noon Date for an ISO day (noon avoids DST edge cases). */
const at = (iso) => {
  const [y, m, d] = iso.split('-').map(Number);
  return new Date(y, m - 1, d, 12, 0, 0);
};

console.log('— FR-34.4 anchors (feast-decks-and-calendar.md §4.4) —');

// 1) Today’s anchor: 2026-07-11 → current Raḥmat (6), next Kalimát (7).
let r = feastForDate(at('2026-07-11'));
check('2026-07-11 current = Raḥmat (6)', r?.current.feastMonth, 6);
check('2026-07-11 current began 2026-06-24', r?.current.startsOn, '2026-06-24');
check('2026-07-11 next = Kalimát (7)', r?.next.feastMonth, 7);
check('2026-07-11 next starts 2026-07-13', r?.next.startsOn, '2026-07-13');

// 2) Naw-Rúz day itself: 2026-03-21 → Bahá (1), next Jalál (2).
r = feastForDate(at('2026-03-21'));
check('2026-03-21 current = Bahá (1)', r?.current.feastMonth, 1);
check('2026-03-21 next = Jalál (2)', r?.next.feastMonth, 2);

// 3) Year-end: 2026-12-31 → Sharaf (16), next Sulṭán (17) on 19 Jan 2027.
r = feastForDate(at('2026-12-31'));
check('2026-12-31 current = Sharaf (16)', r?.current.feastMonth, 16);
check('2026-12-31 next = Sulṭán (17)', r?.next.feastMonth, 17);
check('2026-12-31 next starts 2027-01-19', r?.next.startsOn, '2027-01-19');

// 4) Ayyám-i-Há gap: 2027-02-27 → current Mulk (18), next ʼAláʼ (19) 2 Mar.
r = feastForDate(at('2027-02-27'));
check('2027-02-27 current = Mulk (18)', r?.current.feastMonth, 18);
check('2027-02-27 next = ʼAláʼ (19)', r?.next.feastMonth, 19);
check('2027-02-27 next starts 2027-03-02', r?.next.startsOn, '2027-03-02');

// 5) The Fast + rollover: 2027-03-15 → ʼAláʼ (19), next Bahá (1) of 184 B.E.
r = feastForDate(at('2027-03-15'));
check('2027-03-15 current = ʼAláʼ (19)', r?.current.feastMonth, 19);
check('2027-03-15 next = Bahá (1)', r?.next.feastMonth, 1);
check('2027-03-15 next year = 184 B.E.', r?.next.bahaiYear, 184);
check('2027-03-15 next starts 2027-03-21 (Naw-Rúz 184)', r?.next.startsOn, '2027-03-21');

console.log('— table integrity + edges —');

// The table must span the full official range and only contain 20/21 March
// (the BWC 172–221 B.E. table has no 19 March Naw-Rúz).
check('table spans 172–221 B.E. (50 years)', Object.keys(NAWRUZ_TABLE).length, 50);
check(
  'every Naw-Rúz is 20 or 21 March',
  Object.values(NAWRUZ_TABLE).every((d) => /^\d{4}-03-2[01]$/.test(d)),
  true,
);
// Strategist §4.2 self-check row: the drift years.
check('181 B.E. Naw-Rúz = 2024-03-20', NAWRUZ_TABLE[181], '2024-03-20');
check('183 B.E. Naw-Rúz = 2026-03-21', NAWRUZ_TABLE[183], '2026-03-21');
check('188 B.E. Naw-Rúz = 2031-03-21', NAWRUZ_TABLE[188], '2031-03-21');

// ʼAláʼ start = next Naw-Rúz − 19 days (the §4.1 second invariant).
check("ʼAláʼ 183 B.E. starts 2027-03-02 (Naw-Rúz 184 − 19d)", feastStartDate(183, 19), '2027-03-02');

// Day BEFORE a feast starts still reports the previous feast (boundary).
r = feastForDate(at('2026-07-12'));
check('2026-07-12 (eve) still Raḥmat (6)', r?.current.feastMonth, 6);
r = feastForDate(at('2026-07-13'));
check('2026-07-13 flips to Kalimát (7)', r?.current.feastMonth, 7);

// Out-of-range dates resolve to null → the UI hides the band (FR-35.5).
check('1999-01-01 → null (before table)', feastForDate(at('1999-01-01')), null);
check('2070-01-01 → null (after table)', feastForDate(at('2070-01-01')), null);

console.log('— day of the year (Daily) —');
const dayOf = (iso) => { const x = bahaiDayForDate(at(iso)); return x ? `${x.month ?? 'ha'}/${x.day}/${x.bahaiYear}` : null; };
check('Naw-Rúz 183 = 1 Bahá', dayOf('2026-03-21'), '1/1/183');
check('2026-12-03 = 11 Qawl 183', dayOf('2026-12-03'), '14/11/183');
check('last day of Mulk 183', dayOf('2027-02-25'), '18/19/183');
check('first day of Ayyám-i-Há 183', dayOf('2027-02-26'), 'ha/1/183');
check('last day of Ayyám-i-Há 183 (4 days)', dayOf('2027-03-01'), 'ha/4/183');
check('first day of the Fast 183', dayOf('2027-03-02'), '19/1/183');
check('last day of 183', dayOf('2027-03-20'), '19/19/183');
check('Naw-Rúz 184 = 1 Bahá', dayOf('2027-03-21'), '1/1/184');
check('out of range → null', dayOf('1999-01-01'), null);

console.log(`\n${failures === 0 ? '✓ all calendar anchors pass' : `✗ ${failures} failure(s)`}`);
process.exit(failures === 0 ? 0 : 1);
