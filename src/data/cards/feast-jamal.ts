/**
 * Feast of Jamál (Beauty) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastJamalCards: SeedCard[] = [
  { cardId: 'feast-jamal-001', prompt: 'What is the most beautiful thing you saw today, however small?', score: 1 },
  { cardId: 'feast-jamal-002', prompt: 'Share a colour, texture, or sound you find quietly beautiful — and why.', score: 2 },
  { cardId: 'feast-jamal-003', prompt: 'Tell us about a handmade thing you treasure. Who made it?', score: 3 },
  { cardId: 'feast-jamal-004', prompt: 'Describe a face you love describing — a grandparent, a friend, a child.', score: 4 },
  { cardId: 'feast-jamal-005', prompt: 'When has someone’s kindness struck you as genuinely beautiful?', score: 4 },
  { cardId: 'feast-jamal-006', prompt: 'What beauty do you see in a person very different from you?', score: 5 },
  { cardId: 'feast-jamal-007', prompt: 'Share a time beauty stopped an argument, softened a mood, or opened a door.', score: 6 },
  { cardId: 'feast-jamal-008', prompt: 'What is beautiful about growing older? Answer from what you’ve seen or lived.', score: 6 },
  { cardId: 'feast-jamal-009', prompt: 'Tell about a moment you felt beautiful — not looked, felt.', score: 7 },
  { cardId: 'feast-jamal-010', prompt: 'How could our gatherings be more beautiful — sights, sounds, welcome? Dream a little.', score: 7 },
  { cardId: 'feast-jamal-011', prompt: 'Describe something broken that became more beautiful after it was mended.', score: 8 },
  { cardId: 'feast-jamal-012', prompt: 'Point out (kindly!) one beautiful quality in the person sitting nearest you.', score: 9 },
];
