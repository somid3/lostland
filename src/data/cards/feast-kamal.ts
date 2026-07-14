/**
 * Feast of Kamál (Perfection) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastKamalCards: SeedCard[] = [
  { cardId: 'feast-kamal-001', prompt: 'Name one thing you have seen done perfectly — a stitch, a pass, a loaf of bread.', score: 1 },
  { cardId: 'feast-kamal-002', prompt: 'What skill are you slowly getting better at? Show us your progress bar.', score: 2 },
  { cardId: 'feast-kamal-003', prompt: 'Tell us about a craftsperson you admire. What makes their work whole?', score: 3 },
  { cardId: 'feast-kamal-004', prompt: 'Share a time practice actually paid off for you.', score: 4 },
  { cardId: 'feast-kamal-005', prompt: 'What is the difference between excellence and perfectionism, in your experience?', score: 5 },
  { cardId: 'feast-kamal-006', prompt: 'When has an imperfect attempt — yours or another’s — been more moving than a flawless one?', score: 6 },
  { cardId: 'feast-kamal-007', prompt: 'What unfinished thing in your life deserves to be lovingly completed this year?', score: 6 },
  { cardId: 'feast-kamal-008', prompt: 'Who has been patient with your rough edges? What did their patience make possible?', score: 7 },
  { cardId: 'feast-kamal-009', prompt: 'Which of your qualities feels most "in progress" right now? How are you tending it?', score: 7 },
  { cardId: 'feast-kamal-010', prompt: 'Describe a community that works like a good orchestra. What is our community’s next rehearsal?', score: 8 },
  { cardId: 'feast-kamal-011', prompt: 'Share a flaw you have made peace with — and one you are still working on.', score: 8 },
  { cardId: 'feast-kamal-012', prompt: 'If growth never ends, what does "maturity" mean to you? Answer for your own life.', score: 9 },
];
