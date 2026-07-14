/**
 * Feast of Mulk (Dominion) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastMulkCards: SeedCard[] = [
  { cardId: 'feast-mulk-001', prompt: 'What corner of the earth feels most yours to care for — a sill, a garden, a street?', score: 1 },
  { cardId: 'feast-mulk-002', prompt: 'Share a landscape you love. What does caring for it look like?', score: 2 },
  { cardId: 'feast-mulk-003', prompt: 'Tell us about something you repaired instead of replacing. How did it feel?', score: 3 },
  { cardId: 'feast-mulk-004', prompt: 'Who taught you to leave a place better than you found it? Give one scene.', score: 4 },
  { cardId: 'feast-mulk-005', prompt: 'What in your home is borrowed from the future — something you keep for the next generation?', score: 5 },
  { cardId: 'feast-mulk-006', prompt: 'Share a way your family stretches resources without stretching joy.', score: 5 },
  { cardId: 'feast-mulk-007', prompt: 'When has tending something small — a plant, a pet, a routine — steadied your whole life?', score: 6 },
  { cardId: 'feast-mulk-008', prompt: 'What does "enough" mean to you these days? Has the answer moved over the years?', score: 7 },
  { cardId: 'feast-mulk-009', prompt: 'If our community adopted one patch of this town to care for, which patch and why?', score: 7 },
  { cardId: 'feast-mulk-010', prompt: 'Tell about a responsibility you once resented that became a privilege.', score: 8 },
  { cardId: 'feast-mulk-011', prompt: 'What earthly thing will you gladly hand on one day — and to whom?', score: 8 },
  { cardId: 'feast-mulk-012', prompt: 'We hold the material world in trust. What would change tomorrow if we all believed that today?', score: 9 },
];
