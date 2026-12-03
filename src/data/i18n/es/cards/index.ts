/**
 * Feast Cards — Spanish card-prompt registry (FR-17.4/17.8).
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside it is translated; facts are locale-invariant. Any
 * missing cardId falls back to the English prompt for that card (FR-17.4).
 * cardIds/scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsEs } from './welcome-circle';
import { whatWouldYouDoCardsEs } from './what-would-you-do';
import { wouldYouRatherCardsEs } from './would-you-rather';
import { hotSeatCardsEs } from './hot-seat';
import { storyHarvestCardsEs } from './story-harvest';
import { gratitudeGardenCardsEs } from './gratitude-garden';
import { virtueCharadesCardsEs } from './virtue-charades';
import { drawThatCardsEs } from './draw-that';
import { twoTruthsOneTaleCardsEs } from './two-truths-one-tale';
import { singOrSayCardsEs } from './sing-or-say';
import { kidsCornerCardsEs } from './kids-corner';
import { quoteQuestCardsEs } from './quote-quest';
import { dawnBreakersCardsEs } from './dawn-breakers';
import { exileTrailsCardsEs } from './exile-trails';
import { nineteenDaysCardsEs } from './nineteen-days';
import { aroundTheWorldCardsEs } from './around-the-world';
import { huququllahCardsEs } from './huququllah';
import { memoryLaneCardsEs } from './memory-lane';
import { consultationCornerCardsEs } from './consultation-corner';
import { serviceSprintsCardsEs } from './service-sprints';
import { futureVisionsCardsEs } from './future-visions';

/** deckId → that deck's Spanish card prompts. */
export const esCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsEs,
  'what-would-you-do': whatWouldYouDoCardsEs,
  'would-you-rather': wouldYouRatherCardsEs,
  'hot-seat': hotSeatCardsEs,
  'story-harvest': storyHarvestCardsEs,
  'gratitude-garden': gratitudeGardenCardsEs,
  'virtue-charades': virtueCharadesCardsEs,
  'draw-that': drawThatCardsEs,
  'two-truths-one-tale': twoTruthsOneTaleCardsEs,
  'sing-or-say': singOrSayCardsEs,
  'kids-corner': kidsCornerCardsEs,
  'quote-quest': quoteQuestCardsEs,
  'dawn-breakers': dawnBreakersCardsEs,
  'exile-trails': exileTrailsCardsEs,
  'nineteen-days': nineteenDaysCardsEs,
  'around-the-world': aroundTheWorldCardsEs,
  'huququllah': huququllahCardsEs,
  'memory-lane': memoryLaneCardsEs,
  'consultation-corner': consultationCornerCardsEs,
  'service-sprints': serviceSprintsCardsEs,
  'future-visions': futureVisionsCardsEs,
};
