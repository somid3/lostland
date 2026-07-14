/**
 * Feast of Qawl (Speech) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastQawlCards: SeedCard[] = [
  { cardId: 'feast-qawl-001', prompt: 'Who is the best storyteller you know? What makes you lean in when they speak?', score: 1 },
  { cardId: 'feast-qawl-002', prompt: 'Share a saying from your childhood home — in its original language if you can.', score: 2 },
  { cardId: 'feast-qawl-003', prompt: 'When has listening — real listening — mattered more than anything you could say?', score: 3 },
  { cardId: 'feast-qawl-004', prompt: 'Tell us about a conversation you didn’t want to end.', score: 4 },
  { cardId: 'feast-qawl-005', prompt: 'What tone of voice instantly softens you? Whose voice carries it?', score: 4 },
  { cardId: 'feast-qawl-006', prompt: 'Share a time you spoke up though your voice shook.', score: 5 },
  { cardId: 'feast-qawl-007', prompt: 'How do you keep truthfulness and kindness in the same sentence? Give a real example.', score: 6 },
  { cardId: 'feast-qawl-008', prompt: 'Tell about a hard conversation that went better than you feared. What made it work?', score: 7 },
  { cardId: 'feast-qawl-009', prompt: 'What do you wish people asked you about more often? Consider this your invitation.', score: 7 },
  { cardId: 'feast-qawl-010', prompt: 'When has silence been the wisest thing you ever said?', score: 8 },
  { cardId: 'feast-qawl-011', prompt: 'Is there a conversation you are postponing? What would make you ready? (Share only what you wish.)', score: 8 },
  { cardId: 'feast-qawl-012', prompt: 'In consultation, ideas belong to the group once spoken. When have you seen that free people?', score: 9 },
];
