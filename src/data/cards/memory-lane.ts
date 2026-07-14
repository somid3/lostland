/**
 * Memory Lane — 14 cards (Reflection, score noun: Nostalgia).
 * 1 = last month, 10 = way back. Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const memoryLaneCards: SeedCard[] = [
  { cardId: 'memory-lane-001', prompt: 'What is your favorite memory from this past month?', score: 1 },
  { cardId: 'memory-lane-002', prompt: 'Which recent gathering would you happily relive tomorrow?', score: 2 },
  { cardId: 'memory-lane-003', prompt: 'What community moment still makes you laugh?', score: 4 },
  { cardId: 'memory-lane-004', prompt: 'What dish at a community potluck became legendary?', score: 4 },
  { cardId: 'memory-lane-005', prompt: 'What is the best road trip or picnic this community ever took?', score: 4 },
  { cardId: 'memory-lane-006', prompt: 'Describe your very first Feast — where, and with whom?', score: 5 },
  { cardId: 'memory-lane-007', prompt: 'Who welcomed you when you were new — and how?', score: 5 },
  { cardId: 'memory-lane-008', prompt: 'What song takes you straight back to your childhood?', score: 6 },
  { cardId: 'memory-lane-009', prompt: "Describe a holiday or holy day celebration you'll never forget.", score: 6 },
  { cardId: 'memory-lane-010', prompt: 'Describe the home you grew up in — one room, in detail.', score: 7 },
  { cardId: 'memory-lane-011', prompt: 'What did a perfect summer day look like when you were ten?', score: 7 },
  { cardId: 'memory-lane-012', prompt: "Which elder's stories do you wish you had written down?", score: 8 },
  { cardId: 'memory-lane-013', prompt: 'What is the oldest tradition your family still keeps?', score: 8 },
  { cardId: 'memory-lane-014', prompt: 'What is the very earliest memory you can reach?', score: 10 },
];
