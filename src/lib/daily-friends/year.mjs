/**
 * Which scene a day gets. Every day of the Bahá'í year has its own, dealt
 * once by scripts/deal-daily-friends.mjs into src/data/daily-friends.json,
 * so a date alone is enough and everyone sees the same friends. A Holy Day,
 * a day of the Fast and Ayyám-i-Há hold scenes about that day. The Twin Holy
 * Days move with the moon: they take the place of the day they fall on.
 */
import DAYS from '../../data/daily-friends.json' with { type: 'json' };
import { holyDayFor } from '../holy-days.mjs';

/**
 * @param {{ bahaiYear: number, month: number | null, day: number }} date
 * @returns {{ from: string, scene: string, kinds: string[], day: number } | null}
 *   from: 'all' (scenes.mjs), 'fast' or 'holy' (sacred-scenes.mjs); kinds: one animal or two;
 *   day: the day of the month, which the Fast's scenes count
 */
export function friendsFor(date) {
  const holy = holyDayFor(date);
  const entry = (holy && DAYS.twins[holy]) || (date.month === null ? DAYS.ayyamiha : DAYS.months[date.month - 1])[date.day - 1];
  if (!entry) return null;
  const [from, scene, ...kinds] = entry.split(' ');
  return { from, scene, kinds, day: date.day };
}
