/**
 * Feast of Qudrat (Power) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass. No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastQudratCards: SeedCard[] = [
  { cardId: 'feast-qudrat-001', prompt: 'What in nature best shows quiet power — a seed, a river, a root through stone?', score: 1 },
  { cardId: 'feast-qudrat-002', prompt: 'Share a moment you surprised yourself with what you could do.', score: 2 },
  { cardId: 'feast-qudrat-003', prompt: 'Who empowered you early — handed you the tool, the pen, the wheel? Tell the scene.', score: 3 },
  { cardId: 'feast-qudrat-004', prompt: 'What ability of yours grew strongest through repetition nobody saw?', score: 4 },
  { cardId: 'feast-qudrat-005', prompt: 'Tell about a time encouragement unlocked more in you than criticism ever did.', score: 5 },
  { cardId: 'feast-qudrat-006', prompt: 'Where does a small group of committed people get its outsized power? Share an example you saw.', score: 6 },
  { cardId: 'feast-qudrat-007', prompt: 'When have you deliberately chosen NOT to use power you had? Why?', score: 7 },
  { cardId: 'feast-qudrat-008', prompt: 'What capacity is our community still discovering in itself? Name the evidence.', score: 7 },
  { cardId: 'feast-qudrat-009', prompt: 'Share a time prayer, reflection, or stillness gave you strength action couldn’t.', score: 7 },
  { cardId: 'feast-qudrat-010', prompt: 'Who taught you that service is a form of strength? What did they carry?', score: 8 },
  { cardId: 'feast-qudrat-011', prompt: 'What good work feels beyond your power today — and what is the first small act inside your power?', score: 8 },
  { cardId: 'feast-qudrat-012', prompt: 'If this group pooled its abilities for one weekend, what could we accomplish? Dream concretely.', score: 9 },
];
