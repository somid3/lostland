/**
 * Feast of Jalál (Glory) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastJalalCards: SeedCard[] = [
  { cardId: 'feast-jalal-001', prompt: 'Name something in nature that feels glorious to you — big or tiny.', score: 1 },
  { cardId: 'feast-jalal-002', prompt: 'What piece of music makes your heart swell? Tell us why (or hum a bar!).', score: 2 },
  { cardId: 'feast-jalal-003', prompt: 'Describe a moment when you felt proud of this community.', score: 3 },
  { cardId: 'feast-jalal-004', prompt: 'When did you last stop mid-step because something was simply magnificent?', score: 4 },
  { cardId: 'feast-jalal-005', prompt: 'Whose quiet, everyday faithfulness seems glorious to you once you notice it?', score: 4 },
  { cardId: 'feast-jalal-006', prompt: 'Share a time you saw ordinary people do something quietly heroic.', score: 5 },
  { cardId: 'feast-jalal-007', prompt: 'What is the difference between glory and glamour? Where have you seen each?', score: 6 },
  { cardId: 'feast-jalal-008', prompt: 'Tell us about an achievement you witnessed that belonged to a whole group, not one person.', score: 6 },
  { cardId: 'feast-jalal-009', prompt: 'When has serving someone else left you feeling unexpectedly uplifted?', score: 7 },
  { cardId: 'feast-jalal-010', prompt: 'What would it look like for our neighbourhood to have a "glorious" year?', score: 7 },
  { cardId: 'feast-jalal-011', prompt: 'Share a hard chapter of your life that you can now see a certain glory in.', score: 8 },
  { cardId: 'feast-jalal-012', prompt: 'What do you hope people feel when they leave your home? How do you invite that?', score: 9 },
];
