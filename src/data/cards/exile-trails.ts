/**
 * Exile Trails — 15 cards (Knowledge, score noun: Difficulty).
 * 1 = well-known, 10 = historian level. Trivia embeds answers per content
 * rule 4. Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const exileTrailsCards: SeedCard[] = [
  { cardId: 'exile-trails-001', prompt: 'How many days does the Festival of Ridván last? (Answer: 12)', score: 1 },
  { cardId: 'exile-trails-002', prompt: "In which garden did Bahá'u'lláh declare His mission in 1863? (Answer: the Garden of Ridván, Baghdad)", score: 2 },
  { cardId: 'exile-trails-003', prompt: "To which city was Bahá'u'lláh first exiled in 1853? (Answer: Baghdad)", score: 2 },
  { cardId: 'exile-trails-004', prompt: "What does 'Ridván' mean? (Answer: paradise)", score: 2 },
  { cardId: 'exile-trails-005', prompt: "To which prison-city was Bahá'u'lláh finally exiled? (Answer: 'Akká)", score: 3 },
  { cardId: 'exile-trails-006', prompt: "Where did Bahá'u'lláh pass away in 1892? (Answer: the Mansion of Bahjí, near 'Akká)", score: 3 },
  { cardId: 'exile-trails-007', prompt: "In which Tehran dungeon was Bahá'u'lláh imprisoned in 1852? (Answer: the Síyáh-Chál, 'the Black Pit')", score: 4 },
  { cardId: 'exile-trails-008', prompt: "Which city — today's Istanbul — received Bahá'u'lláh in 1863? (Answer: Constantinople)", score: 4 },
  { cardId: 'exile-trails-009', prompt: "What did Bahá'u'lláh call His prison city of 'Akká? (Answer: the Most Great Prison)", score: 5 },
  { cardId: 'exile-trails-010', prompt: "On the banks of which river were the Hidden Words revealed? (Answer: the Tigris, in Baghdad)", score: 6 },
  { cardId: 'exile-trails-011', prompt: "In which city — today's Edirne — did Bahá'u'lláh live from 1863 to 1868? (Answer: Adrianople)", score: 6 },
  { cardId: 'exile-trails-012', prompt: 'The Kitáb-i-Íqán was revealed in which city? (Answer: Baghdad, in 1862)', score: 7 },
  { cardId: 'exile-trails-013', prompt: "In which mountain region did Bahá'u'lláh spend two years in retreat? (Answer: Kurdistan, near Sulaymáníyyih)", score: 7 },
  { cardId: 'exile-trails-014', prompt: "Where was the Kitáb-i-Aqdas revealed around 1873? (Answer: in 'Akká, in the house of 'Údí Khammár)", score: 8 },
  { cardId: 'exile-trails-015', prompt: "On which mountain did Bahá'u'lláh reveal the Tablet of Carmel? (Answer: Mount Carmel)", score: 9 },
];
