/**
 * Sing or Say — 12 cards (Party Games, score noun: Courage).
 * 1 = just speak, 10 = solo performance. Catalog examples included verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const singOrSayCards: SeedCard[] = [
  { cardId: 'sing-or-say-001', prompt: 'Say one word that describes tonight — with feeling.', score: 1 },
  { cardId: 'sing-or-say-002', prompt: 'Share a line from a song that lifts you.', score: 2 },
  { cardId: 'sing-or-say-003', prompt: 'Recite your favorite short prayer or verse.', score: 3 },
  { cardId: 'sing-or-say-004', prompt: 'Teach the group a greeting in another language.', score: 3 },
  { cardId: 'sing-or-say-005', prompt: 'Read the next card aloud in your best storyteller voice.', score: 4 },
  { cardId: 'sing-or-say-006', prompt: 'Recite a verse you know by heart — any language counts.', score: 5 },
  { cardId: 'sing-or-say-007', prompt: 'Hum a tune you love; the group guesses it.', score: 6 },
  { cardId: 'sing-or-say-008', prompt: "Invent a two-line rhyme about tonight's refreshments.", score: 7 },
  { cardId: 'sing-or-say-009', prompt: 'Lead the room in one round of a simple song everyone knows.', score: 8 },
  { cardId: 'sing-or-say-010', prompt: 'Sing a lullaby you remember from childhood.', score: 8 },
  { cardId: 'sing-or-say-011', prompt: 'Perform your favorite quote as if on a grand stage.', score: 9 },
  { cardId: 'sing-or-say-012', prompt: 'Sing, hum, or whistle your own theme music — full commitment!', score: 10 },
];
