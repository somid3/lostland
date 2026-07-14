/**
 * Feast of Sharaf (Honour) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastSharafCards: SeedCard[] = [
  { cardId: 'feast-sharaf-001', prompt: 'Who deserves a round of applause tonight for something nobody clapped for? Start us off.', score: 1 },
  { cardId: 'feast-sharaf-002', prompt: 'Share a tradition of hospitality from your culture that honours a guest.', score: 2 },
  { cardId: 'feast-sharaf-003', prompt: 'Tell us about a person you address with extra respect — and why they earned it.', score: 3 },
  { cardId: 'feast-sharaf-004', prompt: 'When did someone treat you with more dignity than the situation required?', score: 4 },
  { cardId: 'feast-sharaf-005', prompt: 'What does it mean to honour your parents or elders once you are grown? Give a real example.', score: 5 },
  { cardId: 'feast-sharaf-006', prompt: 'Share a time keeping your word cost you something — and was still worth it.', score: 6 },
  { cardId: 'feast-sharaf-007', prompt: 'How do you honour people who are not in the room — in how you speak about them?', score: 7 },
  { cardId: 'feast-sharaf-008', prompt: 'Tell about a moment your integrity was quietly tested. What tipped the balance?', score: 7 },
  { cardId: 'feast-sharaf-009', prompt: 'Which unnoticed workers in our town deserve more honour? How might we actually give it?', score: 7 },
  { cardId: 'feast-sharaf-010', prompt: 'When have you had to restore honour after a mistake — yours or someone else’s?', score: 8 },
  { cardId: 'feast-sharaf-011', prompt: 'What inheritance of character — not money — did you receive, and from whom?', score: 8 },
  { cardId: 'feast-sharaf-012', prompt: 'Turn to a neighbour and honour them with one true sentence about their character.', score: 9 },
];
