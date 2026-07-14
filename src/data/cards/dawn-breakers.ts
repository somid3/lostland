/**
 * Dawn-Breakers — 19 cards (Knowledge, score noun: Difficulty).
 * 1 = well-known, 10 = historian level. Trivia embeds answers per content
 * rule 4; facts verified against standard histories (Nabíl's Narrative).
 * Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const dawnBreakersCards: SeedCard[] = [
  { cardId: 'dawn-breakers-001', prompt: 'In what year did the Báb declare His mission? (Answer: 1844)', score: 1 },
  { cardId: 'dawn-breakers-002', prompt: "What does the title 'the Báb' mean? (Answer: the Gate)", score: 1 },
  { cardId: 'dawn-breakers-003', prompt: 'Who was the first to believe in the Báb? (Answer: Mullá Husayn)', score: 2 },
  { cardId: 'dawn-breakers-004', prompt: 'In which Persian city did the Báb declare His mission? (Answer: Shiraz)', score: 2 },
  { cardId: 'dawn-breakers-005', prompt: 'Which heroine of Badasht was a famed poetess? (Answer: Táhirih)', score: 3 },
  { cardId: 'dawn-breakers-006', prompt: 'How many Letters of the Living were there? (Answer: 18)', score: 3 },
  { cardId: 'dawn-breakers-007', prompt: 'In which city was the Báb martyred in 1850? (Answer: Tabriz)', score: 3 },
  { cardId: 'dawn-breakers-008', prompt: "Where do the Báb's remains rest today? (Answer: the Shrine of the Báb on Mount Carmel, Haifa)", score: 3 },
  { cardId: 'dawn-breakers-009', prompt: "What does Táhirih's name mean? (Answer: the Pure One)", score: 4 },
  { cardId: 'dawn-breakers-010', prompt: 'What happened after the first volley fired at the Báb? (Answer: the smoke cleared and He was gone — found finishing His dictation)', score: 4 },
  { cardId: 'dawn-breakers-011', prompt: "What was the Báb's given name? (Answer: Siyyid 'Alí-Muhammad)", score: 5 },
  { cardId: 'dawn-breakers-012', prompt: "Which 1848 conference marked the new Faith's break with the past? (Answer: the conference of Badasht)", score: 5 },
  { cardId: 'dawn-breakers-013', prompt: 'At which fort in Mázindarán did Mullá Husayn and Quddús make their stand? (Answer: Fort Shaykh Tabarsí)', score: 5 },
  { cardId: 'dawn-breakers-014', prompt: "Who was called Bábu'l-Báb, 'the Gate of the Gate'? (Answer: Mullá Husayn)", score: 6 },
  { cardId: 'dawn-breakers-015', prompt: 'Who was suspended beside the Báb at His martyrdom? (Answer: His young disciple Anís)', score: 6 },
  { cardId: 'dawn-breakers-016', prompt: 'Who was the last and highest-ranking Letter of the Living? (Answer: Quddús)', score: 7 },
  { cardId: 'dawn-breakers-017', prompt: "Who wrote the chronicle 'The Dawn-Breakers'? (Answer: Nabíl-i-A'zam; Shoghi Effendi translated it)", score: 8 },
  { cardId: 'dawn-breakers-018', prompt: 'Which two heroes led the defenses at Nayríz and Zanján? (Answer: Vahíd at Nayríz, Hujjat at Zanján)', score: 9 },
  { cardId: 'dawn-breakers-019', prompt: "What world event on May 24, 1844 coincided with the Faith's dawn? (Answer: Morse's first telegraph message, 'What hath God wrought')", score: 10 },
];
