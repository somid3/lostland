/**
 * Hot Seat — 16 cards (Discussion, score noun: Spiciness).
 * 1 = mild, 10 = five-alarm. Catalog example cards included verbatim; the set
 * follows the designer's verified sample copy (interaction-spec §7.4).
 */
import type { SeedCard } from '@/lib/types';

export const hotSeatCards: SeedCard[] = [
  { cardId: 'hot-seat-001', prompt: "What's a food opinion you'll defend to the end?", score: 1 },
  { cardId: 'hot-seat-002', prompt: 'What habit are you secretly proud of?', score: 2 },
  { cardId: 'hot-seat-003', prompt: 'What song do you play when nobody else is listening?', score: 2 },
  { cardId: 'hot-seat-004', prompt: 'What small talent do you wish you could show off more often?', score: 3 },
  { cardId: 'hot-seat-005', prompt: "What's the last thing you happily gave up sleep for?", score: 3 },
  { cardId: 'hot-seat-006', prompt: "What's a compliment you received that you still think about?", score: 4 },
  { cardId: 'hot-seat-007', prompt: 'What would your family say is your most mysterious habit?', score: 4 },
  { cardId: 'hot-seat-008', prompt: "What do you always say you'll do 'someday'? What's the holdup?", score: 5 },
  { cardId: 'hot-seat-009', prompt: "What's the silliest thing you've done to avoid small talk?", score: 5 },
  { cardId: 'hot-seat-010', prompt: "What's the most embarrassing thing that happened to you at a gathering?", score: 6 },
  { cardId: 'hot-seat-011', prompt: "What's one thing you changed your mind about this year?", score: 6 },
  { cardId: 'hot-seat-012', prompt: "What's the bravest question you've ever been asked — and did you answer it?", score: 7 },
  { cardId: 'hot-seat-013', prompt: 'What truth about you do people usually get wrong?', score: 8 },
  { cardId: 'hot-seat-014', prompt: 'When did you last step out of your comfort zone on purpose?', score: 8 },
  { cardId: 'hot-seat-015', prompt: 'What are you still learning to forgive yourself for? (Pass freely!)', score: 9 },
  { cardId: 'hot-seat-016', prompt: 'What conversation have you been putting off — and what would it take to have it?', score: 10 },
];
