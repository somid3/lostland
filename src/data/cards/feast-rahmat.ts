/**
 * Feast of Raḥmat (Mercy) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastRahmatCards: SeedCard[] = [
  { cardId: 'feast-rahmat-001', prompt: 'Gentle rain, a warm meal, a second chance — what does mercy look like to you today?', score: 1 },
  { cardId: 'feast-rahmat-002', prompt: 'Share a small mercy someone showed you this week.', score: 2 },
  { cardId: 'feast-rahmat-003', prompt: 'Tell us about a teacher or elder who was patient with you when they didn’t have to be.', score: 3 },
  { cardId: 'feast-rahmat-004', prompt: 'When has an animal, a garden, or the land itself taught you gentleness?', score: 4 },
  { cardId: 'feast-rahmat-005', prompt: 'Share a time someone showed you unexpected mercy. What did it change?', score: 5 },
  { cardId: 'feast-rahmat-006', prompt: 'Is there a habit of harsh self-talk you could soften? What would a merciful inner voice say?', score: 6 },
  { cardId: 'feast-rahmat-007', prompt: 'Tell about a moment you chose to let something go instead of keeping score.', score: 6 },
  { cardId: 'feast-rahmat-008', prompt: 'Who in our wider community most needs gentleness right now? How could we offer it?', score: 7 },
  { cardId: 'feast-rahmat-009', prompt: 'When is mercy hard for you — and what helps you reach for it anyway?', score: 7 },
  { cardId: 'feast-rahmat-010', prompt: 'Share a time you were forgiven when you expected anger. How did it feel?', score: 8 },
  { cardId: 'feast-rahmat-011', prompt: 'Is there someone you are still learning to forgive? You may share as much or as little as you like.', score: 9 },
  { cardId: 'feast-rahmat-012', prompt: 'What would our neighbourhood feel like if mercy were its weather? Describe one scene.', score: 8 },
];
