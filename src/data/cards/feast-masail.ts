/**
 * Feast of Masá'il (Questions) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastMasailCards: SeedCard[] = [
  { cardId: 'feast-masail-001', prompt: 'What were you endlessly curious about as a child?', score: 1 },
  { cardId: 'feast-masail-002', prompt: 'Share the best question anyone has ever asked you.', score: 2 },
  { cardId: 'feast-masail-003', prompt: 'What question would you ask a wise ancestor if you had ten minutes together?', score: 3 },
  { cardId: 'feast-masail-004', prompt: 'What mystery of everyday life still delights you — sleep, laughter, birdsong, memory?', score: 4 },
  { cardId: 'feast-masail-005', prompt: 'Tell about a time a question opened a friendship.', score: 5 },
  { cardId: 'feast-masail-006', prompt: 'Which is harder for you: asking for help, or asking for the truth? Why?', score: 6 },
  { cardId: 'feast-masail-007', prompt: 'What question are you living inside right now — one that has no quick answer?', score: 7 },
  { cardId: 'feast-masail-008', prompt: 'When has NOT knowing been good for you?', score: 7 },
  { cardId: 'feast-masail-009', prompt: 'Share a question about God or the soul you hold gently rather than urgently.', score: 8 },
  { cardId: 'feast-masail-010', prompt: 'What should our community be asking itself this year? Put the question on the table.', score: 8 },
  { cardId: 'feast-masail-011', prompt: 'Tell about an answer you once had that dissolved into a better question.', score: 8 },
  { cardId: 'feast-masail-012', prompt: 'Ask the group one sincere question you’d love to hear everyone answer briefly.', score: 9 },
];
