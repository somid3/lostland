/**
 * Feast of 'Izzat (Might) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastIzzatCards: SeedCard[] = [
  { cardId: 'feast-izzat-001', prompt: 'Name the strongest person you know — by any definition of strong.', score: 1 },
  { cardId: 'feast-izzat-002', prompt: 'What small thing takes you real strength that others might not notice?', score: 2 },
  { cardId: 'feast-izzat-003', prompt: 'Tell us about a time you kept going when quitting would have been easier.', score: 3 },
  { cardId: 'feast-izzat-004', prompt: 'Share an example of gentle strength you have witnessed — power used softly.', score: 4 },
  { cardId: 'feast-izzat-005', prompt: 'When has saying "no" been your bravest word?', score: 5 },
  { cardId: 'feast-izzat-006', prompt: 'Who lends you strength when yours runs low? How do they do it?', score: 5 },
  { cardId: 'feast-izzat-007', prompt: 'Tell about a moment you stood up for someone else. What did it cost you?', score: 6 },
  { cardId: 'feast-izzat-008', prompt: 'Where does dignity come from, if not from wealth or position? Answer from life, not theory.', score: 7 },
  { cardId: 'feast-izzat-009', prompt: 'Share a weakness that, over the years, turned into a kind of strength.', score: 7 },
  { cardId: 'feast-izzat-010', prompt: 'When have you seen a community be strong together in a way no one could be alone?', score: 8 },
  { cardId: 'feast-izzat-011', prompt: 'What fear are you quietly outgrowing? Mark the progress out loud.', score: 8 },
  { cardId: 'feast-izzat-012', prompt: 'Might held with humility: who models this for you, and what will you borrow from them?', score: 9 },
];
