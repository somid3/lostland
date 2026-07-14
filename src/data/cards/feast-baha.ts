/**
 * Feast of Bahá (Splendour) — 12 reflection cards (v3, FR-33.2).
 * Reverent, invitational prompts evoking the month's attribute; anyone may
 * pass (content rule 5). No quotations, no depiction of the Figures.
 * Score noun: Depth (1 = light, 10 = searching).
 */
import type { SeedCard } from '@/lib/types';

export const feastBahaCards: SeedCard[] = [
  { cardId: 'feast-baha-001', prompt: 'What is the most splendid sunrise or sky you can remember? Paint it for us in words.', score: 1 },
  { cardId: 'feast-baha-002', prompt: 'Share one small thing that felt radiant this week — a moment that quietly shone.', score: 2 },
  { cardId: 'feast-baha-003', prompt: 'The new year opens with Splendour. What would you love to begin freshly this year?', score: 3 },
  { cardId: 'feast-baha-004', prompt: 'Describe a place — anywhere on earth — where creation felt splendid to you.', score: 3 },
  { cardId: 'feast-baha-005', prompt: 'Who in your life seems to carry an inner light? What do they do that shines?', score: 4 },
  { cardId: 'feast-baha-006', prompt: 'When has an ordinary day suddenly turned luminous for you? What changed?', score: 5 },
  { cardId: 'feast-baha-007', prompt: 'What helps you notice splendour when life feels gray or hurried?', score: 5 },
  { cardId: 'feast-baha-008', prompt: 'Tell us about a celebration — any culture, any year — whose joy still glows in your memory.', score: 6 },
  { cardId: 'feast-baha-009', prompt: 'What quality would you like to polish in yourself this year so it shines a little brighter?', score: 7 },
  { cardId: 'feast-baha-010', prompt: 'Where does our community already shine? Where could we let in more light together?', score: 7 },
  { cardId: 'feast-baha-011', prompt: 'Share a season of your life that began in darkness and slowly grew bright.', score: 8 },
  { cardId: 'feast-baha-012', prompt: 'If a child asked you what "splendour of the spirit" means, what would you say?', score: 9 },
];
