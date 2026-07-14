/**
 * Feast of Asmá' (Names) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastAsmaCards: SeedCard[] = [
  { cardId: 'feast-asma-001', prompt: 'What does your name mean — and who chose it for you?', score: 1 },
  { cardId: 'feast-asma-002', prompt: 'Share a nickname you have loved (or endured!). Where did it come from?', score: 2 },
  { cardId: 'feast-asma-003', prompt: 'Tell us about someone you are named after, or someone named after you.', score: 3 },
  { cardId: 'feast-asma-004', prompt: 'What quality — kindness, courage, patience — do you hope people attach to your name?', score: 4 },
  { cardId: 'feast-asma-005', prompt: 'How does it feel when someone remembers your name after one meeting? Tell of a time.', score: 4 },
  { cardId: 'feast-asma-006', prompt: 'Names for God differ across languages and faiths. Which one you have heard moves you most?', score: 5 },
  { cardId: 'feast-asma-007', prompt: 'Share a moment you felt truly KNOWN — seen past your surface.', score: 6 },
  { cardId: 'feast-asma-008', prompt: 'Which attribute — light, mercy, might, beauty — do you see most clearly in the natural world?', score: 6 },
  { cardId: 'feast-asma-009', prompt: 'Whose name do you say with the most tenderness? You may simply say it.', score: 7 },
  { cardId: 'feast-asma-010', prompt: 'If your neighbours gave our community a name based on its deeds, what might it be today? And in five years?', score: 7 },
  { cardId: 'feast-asma-011', prompt: 'Tell about a label you outgrew — and the truer name you grew into.', score: 8 },
  { cardId: 'feast-asma-012', prompt: 'Name one quality in the friend beside you that deserves to be spoken aloud. Speak it.', score: 9 },
];
