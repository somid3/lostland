/**
 * Around the World — 15 cards (Knowledge, score noun: Wanderlust).
 * 1 = close to home, 10 = far-flung. Trivia embeds answers per content
 * rule 4. Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const aroundTheWorldCards: SeedCard[] = [
  { cardId: 'around-the-world-001', prompt: "Where is the Bahá'í World Centre? (Answer: Haifa, in the Holy Land)", score: 1 },
  { cardId: 'around-the-world-002', prompt: 'The Mother Temple of the West stands by Lake Michigan in which town? (Answer: Wilmette, Illinois, USA)', score: 2 },
  { cardId: 'around-the-world-003', prompt: "How many sides does every Bahá'í House of Worship have? (Answer: nine)", score: 2 },
  { cardId: 'around-the-world-004', prompt: 'The Lotus Temple welcomes millions yearly — which city? (Answer: New Delhi, India)', score: 3 },
  { cardId: 'around-the-world-005', prompt: 'The terraced gardens on Mount Carmel surround whose shrine? (Answer: the Shrine of the Báb)', score: 3 },
  { cardId: 'around-the-world-006', prompt: "Which continent's first temple stands in Kampala, Uganda? (Answer: Africa)", score: 4 },
  { cardId: 'around-the-world-007', prompt: 'Which body, elected every five years, sits on Mount Carmel? (Answer: the Universal House of Justice)', score: 4 },
  { cardId: 'around-the-world-008', prompt: "South America's continental temple opened in 2016 near which capital? (Answer: Santiago, Chile)", score: 5 },
  { cardId: 'around-the-world-009', prompt: 'The Mother Temple of the Antipodes rises near which harbor city? (Answer: Sydney, Australia)', score: 5 },
  { cardId: 'around-the-world-010', prompt: 'Which Pacific island nation hosts the House of Worship in Apia? (Answer: Samoa)', score: 6 },
  { cardId: 'around-the-world-011', prompt: 'The European continental temple stands near which German city? (Answer: Frankfurt)', score: 6 },
  { cardId: 'around-the-world-012', prompt: 'A continental temple crowns a hill above which canal-famous capital? (Answer: Panama City, Panama)', score: 7 },
  { cardId: 'around-the-world-013', prompt: "The very first Bahá'í House of Worship was built in which city? (Answer: 'Ishqábád, today Ashgabat, Turkmenistan)", score: 8 },
  { cardId: 'around-the-world-014', prompt: 'One of the first local Houses of Worship opened in 2017 in Battambang — which country? (Answer: Cambodia)', score: 9 },
  { cardId: 'around-the-world-015', prompt: 'In 2021 a local temple opened on Tanna island — in which nation? (Answer: Vanuatu)', score: 10 },
];
