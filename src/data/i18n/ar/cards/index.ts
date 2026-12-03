/**
 * Feast Cards — Arabic card-prompt registry (FR-21.2). RTL locale.
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside it is translated; facts are locale-invariant. Any
 * missing cardId falls back to the English prompt for that card (FR-21.2).
 * cardIds/scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsAr } from './welcome-circle';
import { whatWouldYouDoCardsAr } from './what-would-you-do';
import { wouldYouRatherCardsAr } from './would-you-rather';
import { hotSeatCardsAr } from './hot-seat';
import { storyHarvestCardsAr } from './story-harvest';
import { gratitudeGardenCardsAr } from './gratitude-garden';
import { virtueCharadesCardsAr } from './virtue-charades';
import { drawThatCardsAr } from './draw-that';
import { twoTruthsOneTaleCardsAr } from './two-truths-one-tale';
import { singOrSayCardsAr } from './sing-or-say';
import { kidsCornerCardsAr } from './kids-corner';
import { quoteQuestCardsAr } from './quote-quest';
import { dawnBreakersCardsAr } from './dawn-breakers';
import { exileTrailsCardsAr } from './exile-trails';
import { nineteenDaysCardsAr } from './nineteen-days';
import { aroundTheWorldCardsAr } from './around-the-world';
import { huququllahCardsAr } from './huququllah';
import { memoryLaneCardsAr } from './memory-lane';
import { consultationCornerCardsAr } from './consultation-corner';
import { serviceSprintsCardsAr } from './service-sprints';
import { futureVisionsCardsAr } from './future-visions';

/** deckId → that deck's Arabic card prompts. */
export const arCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsAr,
  'what-would-you-do': whatWouldYouDoCardsAr,
  'would-you-rather': wouldYouRatherCardsAr,
  'hot-seat': hotSeatCardsAr,
  'story-harvest': storyHarvestCardsAr,
  'gratitude-garden': gratitudeGardenCardsAr,
  'virtue-charades': virtueCharadesCardsAr,
  'draw-that': drawThatCardsAr,
  'two-truths-one-tale': twoTruthsOneTaleCardsAr,
  'sing-or-say': singOrSayCardsAr,
  'kids-corner': kidsCornerCardsAr,
  'quote-quest': quoteQuestCardsAr,
  'dawn-breakers': dawnBreakersCardsAr,
  'exile-trails': exileTrailsCardsAr,
  'nineteen-days': nineteenDaysCardsAr,
  'around-the-world': aroundTheWorldCardsAr,
  'huququllah': huququllahCardsAr,
  'memory-lane': memoryLaneCardsAr,
  'consultation-corner': consultationCornerCardsAr,
  'service-sprints': serviceSprintsCardsAr,
  'future-visions': futureVisionsCardsAr,
};
