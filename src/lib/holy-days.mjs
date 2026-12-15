/**
 * Bahá'í Holy Days on the Badí' calendar: which one (if any) a Bahá'í day is.
 *
 * Plain ESM, like bahai-calendar.mjs, so a script can check it directly.
 *
 * Fixed days are given as Badí' month/day. The Twin Holy Days move each year
 * with the moon; their dates are transcribed from "Badí' dates 172 to 221 BE",
 * prepared at the Bahá'í World Centre (reference/uhj_bahai_dates_172-221.pdf,
 * table A). Outside 172–221 B.E. the Twin Holy Days are simply not shown.
 *
 * Also listed: the Day of the Covenant and the Ascension of 'Abdu'l-Bahá,
 * which are commemorated though work is not suspended on them.
 */

/** @typedef {'nawruz'|'ridvan1'|'ridvan9'|'ridvan12'|'declarationBab'|'ascensionBahaullah'|'martyrdomBab'|'birthBab'|'birthBahaullah'|'dayCovenant'|'ascensionAbdulBaha'} HolyDayKey */

/** Fixed Holy Days: 'month/day' → key (months 1 Bahá … 19 'Alá). */
const FIXED = {
  '1/1': 'nawruz',
  '2/13': 'ridvan1',
  '3/2': 'ridvan9',
  '3/5': 'ridvan12',
  '4/8': 'declarationBab',
  '4/13': 'ascensionBahaullah',
  '6/17': 'martyrdomBab',
  '14/4': 'dayCovenant',
  '14/6': 'ascensionAbdulBaha',
};

/**
 * The Birth of the Báb, as [month, day], for each year 172–221 B.E.
 * (11 Mashíyyat, 12 'Ilm, 13 Qudrat). The Birth of Bahá'u'lláh is the next day.
 * @type {Record<number, [number, number]>}
 */
export const BIRTH_OF_THE_BAB = {
  172: [13, 10], 173: [12, 18], 174: [12, 7], 175: [13, 6], 176: [12, 14],
  177: [12, 4], 178: [13, 4], 179: [12, 11], 180: [12, 1], 181: [12, 19],
  182: [12, 8], 183: [13, 7], 184: [12, 15], 185: [12, 5], 186: [13, 5],
  187: [12, 14], 188: [12, 2], 189: [13, 2], 190: [12, 10], 191: [13, 10],
  192: [12, 17], 193: [12, 6], 194: [13, 6], 195: [12, 15], 196: [12, 4],
  197: [13, 4], 198: [12, 12], 199: [12, 1], 200: [12, 19], 201: [12, 8],
  202: [13, 8], 203: [12, 16], 204: [12, 5], 205: [13, 5], 206: [12, 14],
  207: [12, 3], 208: [13, 2], 209: [12, 10], 210: [13, 9], 211: [12, 18],
  212: [12, 6], 213: [13, 6], 214: [12, 15], 215: [12, 4], 216: [13, 4],
  217: [12, 11], 218: [11, 19], 219: [12, 19], 220: [12, 9], 221: [13, 8],
};

/**
 * @param {{ bahaiYear: number, month: number | null, day: number }} date
 * @returns {HolyDayKey | null}
 */
export function holyDayFor(date) {
  if (date.month === null) return null; // Ayyám-i-Há holds no Holy Day
  const fixed = FIXED[`${date.month}/${date.day}`];
  if (fixed) return fixed;
  const bab = BIRTH_OF_THE_BAB[date.bahaiYear];
  if (!bab) return null;
  if (date.month === bab[0] && date.day === bab[1]) return 'birthBab';
  const [m, d] = bab[1] === 19 ? [bab[0] + 1, 1] : [bab[0], bab[1] + 1];
  if (date.month === m && date.day === d) return 'birthBahaullah';
  return null;
}
