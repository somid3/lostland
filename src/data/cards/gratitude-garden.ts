/**
 * Gratitude Garden — 14 cards (Reflection, score noun: Warmth).
 * 1 = pleasant, 10 = glowing. Catalog example cards included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const gratitudeGardenCards: SeedCard[] = [
  { cardId: 'gratitude-garden-001', prompt: 'What smell instantly fills you with gratitude?', score: 1 },
  { cardId: 'gratitude-garden-002', prompt: 'Which everyday object would you miss most if it vanished tomorrow?', score: 1 },
  { cardId: 'gratitude-garden-003', prompt: "Name three tiny things you're grateful for today.", score: 2 },
  { cardId: 'gratitude-garden-004', prompt: 'Name a place you are grateful exists, even if you rarely go there.', score: 2 },
  { cardId: 'gratitude-garden-005', prompt: 'What is the kindest thing anyone has done for you this month?', score: 3 },
  { cardId: 'gratitude-garden-006', prompt: 'Name something about your neighborhood that deserves more love.', score: 3 },
  { cardId: 'gratitude-garden-007', prompt: 'Who taught you something this year without knowing it?', score: 4 },
  { cardId: 'gratitude-garden-008', prompt: 'Which ability of your own do you most often take for granted?', score: 5 },
  { cardId: 'gratitude-garden-009', prompt: 'Who deserves a thank-you note from you this week? Commit to sending it.', score: 6 },
  { cardId: 'gratitude-garden-010', prompt: 'What memory do you return to when you need warmth?', score: 6 },
  { cardId: 'gratitude-garden-011', prompt: 'What challenge from your past are you now quietly thankful for?', score: 7 },
  { cardId: 'gratitude-garden-012', prompt: 'What blessing arrived in your life disguised as an interruption?', score: 7 },
  { cardId: 'gratitude-garden-013', prompt: 'Thank someone in this room — out loud, right now.', score: 8 },
  { cardId: 'gratitude-garden-014', prompt: 'Tell someone here one specific thing you appreciate about them.', score: 9 },
];
