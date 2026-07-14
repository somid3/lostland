/**
 * Nineteen Days — 19 cards (Knowledge, score noun: Difficulty).
 * 1 = well-known, 10 = historian level. Badí' calendar trivia; answers
 * embedded per content rule 4. Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const nineteenDaysCards: SeedCard[] = [
  { cardId: 'nineteen-days-001', prompt: 'How many months are in the Badí\' calendar? (Answer: 19, each 19 days long)', score: 1 },
  { cardId: 'nineteen-days-002', prompt: 'When does the Bahá\'í new year, Naw-Rúz, fall? (Answer: at the spring equinox, around March 20–21)', score: 1 },
  { cardId: 'nineteen-days-003', prompt: 'How many days are in each Badí\' month? (Answer: 19)', score: 1 },
  { cardId: 'nineteen-days-004', prompt: 'What are the intercalary days called? (Answer: Ayyám-i-Há)', score: 2 },
  { cardId: 'nineteen-days-005', prompt: 'When does each Bahá\'í day begin? (Answer: at sunset)', score: 2 },
  { cardId: 'nineteen-days-006', prompt: 'During the Fast, believers abstain from food and drink between which hours? (Answer: sunrise and sunset)', score: 2 },
  { cardId: 'nineteen-days-007', prompt: 'Which month is the month of fasting? (Answer: \'Alá\', the last month of the year)', score: 3 },
  { cardId: 'nineteen-days-008', prompt: 'The Nineteen Day Feast traditionally has which three parts? (Answer: devotional, consultative, and social)', score: 3 },
  { cardId: 'nineteen-days-009', prompt: 'From which year does the Badí\' era count? (Answer: 1844, the year of the Báb\'s declaration)', score: 3 },
  { cardId: 'nineteen-days-010', prompt: 'What are the months of the Badí\' calendar named after? (Answer: attributes of God)', score: 4 },
  { cardId: 'nineteen-days-011', prompt: 'What is the first month of the Badí\' year called? (Answer: Bahá — Splendour)', score: 4 },
  { cardId: 'nineteen-days-012', prompt: 'What do Bahá\'ís traditionally do during Ayyám-i-Há? (Answer: hospitality, gift-giving, and charity)', score: 4 },
  { cardId: 'nineteen-days-013', prompt: 'What does \'Badí\'\' mean? (Answer: wondrous, or new)', score: 5 },
  { cardId: 'nineteen-days-014', prompt: 'How many days does Ayyám-i-Há last? (Answer: 4 — or 5 in leap years)', score: 5 },
  { cardId: 'nineteen-days-015', prompt: 'Between which ages are believers asked to keep the Fast? (Answer: 15 to 70)', score: 5 },
  { cardId: 'nineteen-days-016', prompt: 'Who founded the Badí\' calendar? (Answer: the Báb)', score: 6 },
  { cardId: 'nineteen-days-017', prompt: 'Where does Ayyám-i-Há sit in the year? (Answer: just before the month of fasting)', score: 6 },
  { cardId: 'nineteen-days-018', prompt: 'The number 19 matches the numerical value of which word? (Answer: váhid — \'unity\')', score: 9 },
  { cardId: 'nineteen-days-019', prompt: 'Since 2015, Naw-Rúz is fixed by the equinox as seen from which city? (Answer: Tehran)', score: 10 },
];
