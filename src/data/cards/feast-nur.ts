/**
 * Feast of Núr (Light) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastNurCards: SeedCard[] = [
  { cardId: 'feast-nur-001', prompt: 'What has recently brought light into your life? Share it simply.', score: 1 },
  { cardId: 'feast-nur-002', prompt: 'Candlelight, dawn, lamplight, noon sun — which light is most "you", and why?', score: 2 },
  { cardId: 'feast-nur-003', prompt: 'Who lit up your childhood? Tell us one bright memory of them.', score: 3 },
  { cardId: 'feast-nur-004', prompt: 'Share a book, talk, or conversation that switched a light on in your mind.', score: 4 },
  { cardId: 'feast-nur-005', prompt: 'When did a stranger’s small kindness brighten a dark day for you?', score: 4 },
  { cardId: 'feast-nur-006', prompt: 'What regularly dims your inner light — and what reliably rekindles it?', score: 5 },
  { cardId: 'feast-nur-007', prompt: 'Tell about a time you had to carry light into a tense or gloomy room. What did you do?', score: 6 },
  { cardId: 'feast-nur-008', prompt: 'Where in our town could this community bring more light this month? Name one spot.', score: 6 },
  { cardId: 'feast-nur-009', prompt: 'Share a truth you resisted at first that later illumined everything.', score: 7 },
  { cardId: 'feast-nur-010', prompt: 'How do you keep hope lit while reading heavy news? Trade strategies.', score: 7 },
  { cardId: 'feast-nur-011', prompt: 'Describe a dark season you walked through — and the first glimmer that led you out.', score: 8 },
  { cardId: 'feast-nur-012', prompt: 'If your life gave off light, who do you most hope it reaches? You may answer silently.', score: 9 },
];
