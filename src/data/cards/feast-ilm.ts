/**
 * Feast of 'Ilm (Knowledge) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastIlmCards: SeedCard[] = [
  { cardId: 'feast-ilm-001', prompt: 'Share one delightful fact you learned recently — any topic at all.', score: 1 },
  { cardId: 'feast-ilm-002', prompt: 'What could you teach this group in five minutes, right now?', score: 2 },
  { cardId: 'feast-ilm-003', prompt: 'Tell us about a teacher who changed your direction. What did they see in you?', score: 3 },
  { cardId: 'feast-ilm-004', prompt: 'What subject bored you at school but fascinates you now?', score: 4 },
  { cardId: 'feast-ilm-005', prompt: 'Share something a child or a newcomer taught you.', score: 4 },
  { cardId: 'feast-ilm-006', prompt: 'What do your hands know that your head cannot explain — a craft, a recipe, an instrument?', score: 5 },
  { cardId: 'feast-ilm-007', prompt: 'When did learning something painful turn out to be a gift?', score: 6 },
  { cardId: 'feast-ilm-008', prompt: 'How do you tell knowledge from wisdom? Give one example of each from your life.', score: 7 },
  { cardId: 'feast-ilm-009', prompt: 'What question are you currently studying — in books, in prayer, or in life?', score: 7 },
  { cardId: 'feast-ilm-010', prompt: 'Share a belief you revised after honestly examining it. What made that possible?', score: 8 },
  { cardId: 'feast-ilm-011', prompt: 'What does our community need to LEARN next — and who might we learn it from?', score: 8 },
  { cardId: 'feast-ilm-012', prompt: 'If understanding grows by sharing, what insight will you pass on this month, and to whom?', score: 9 },
];
