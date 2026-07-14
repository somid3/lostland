/**
 * Feast of Kalimát (Words) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastKalimatCards: SeedCard[] = [
  { cardId: 'feast-kalimat-001', prompt: 'What is your favourite word in any language? Teach it to us.', score: 1 },
  { cardId: 'feast-kalimat-002', prompt: 'Share a phrase your family repeats so often it has become an heirloom.', score: 2 },
  { cardId: 'feast-kalimat-003', prompt: 'Tell us about a compliment you never forgot.', score: 3 },
  { cardId: 'feast-kalimat-004', prompt: 'What is the kindest thing anyone has ever said to you?', score: 4 },
  { cardId: 'feast-kalimat-005', prompt: 'Share a sentence from a book or poem that stayed with you for years.', score: 4 },
  { cardId: 'feast-kalimat-006', prompt: 'When did a few well-chosen words calm a storm in your life?', score: 5 },
  { cardId: 'feast-kalimat-007', prompt: 'Words can build or bruise. Tell about a time you saw words change a room.', score: 6 },
  { cardId: 'feast-kalimat-008', prompt: 'Is there something kind you keep meaning to say to someone? What stops you?', score: 7 },
  { cardId: 'feast-kalimat-009', prompt: 'Share a promise someone kept to you — or one you are proud of keeping.', score: 7 },
  { cardId: 'feast-kalimat-010', prompt: 'When have you had to unsay something — to apologise for words? What did you learn?', score: 8 },
  { cardId: 'feast-kalimat-011', prompt: 'What word would you like this community to be known by? Make your case in one minute.', score: 8 },
  { cardId: 'feast-kalimat-012', prompt: 'Offer one sentence of encouragement to the whole table — right now, out loud.', score: 9 },
];
