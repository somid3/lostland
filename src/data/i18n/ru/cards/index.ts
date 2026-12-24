/**
 * Feast Cards — Russian card-prompt registry: deckId → { cardId → prompt }.
 * Mirrors src/data/cards/index.ts for the game decks.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsRu } from './welcome-circle';
import { whatWouldYouDoCardsRu } from './what-would-you-do';
import { wouldYouRatherCardsRu } from './would-you-rather';
import { hotSeatCardsRu } from './hot-seat';
import { storyHarvestCardsRu } from './story-harvest';
import { gratitudeGardenCardsRu } from './gratitude-garden';
import { virtueCharadesCardsRu } from './virtue-charades';
import { drawThatCardsRu } from './draw-that';
import { twoTruthsOneTaleCardsRu } from './two-truths-one-tale';
import { singOrSayCardsRu } from './sing-or-say';
import { kidsCornerCardsRu } from './kids-corner';
import { quoteQuestCardsRu } from './quote-quest';
import { dawnBreakersCardsRu } from './dawn-breakers';
import { exileTrailsCardsRu } from './exile-trails';
import { nineteenDaysCardsRu } from './nineteen-days';
import { aroundTheWorldCardsRu } from './around-the-world';
import { huququllahCardsRu } from './huququllah';
import { memoryLaneCardsRu } from './memory-lane';
import { consultationCornerCardsRu } from './consultation-corner';
import { serviceSprintsCardsRu } from './service-sprints';
import { futureVisionsCardsRu } from './future-visions';

/** deckId → that deck's Russian card prompts. */
export const ruCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsRu,
  'what-would-you-do': whatWouldYouDoCardsRu,
  'would-you-rather': wouldYouRatherCardsRu,
  'hot-seat': hotSeatCardsRu,
  'story-harvest': storyHarvestCardsRu,
  'gratitude-garden': gratitudeGardenCardsRu,
  'virtue-charades': virtueCharadesCardsRu,
  'draw-that': drawThatCardsRu,
  'two-truths-one-tale': twoTruthsOneTaleCardsRu,
  'sing-or-say': singOrSayCardsRu,
  'kids-corner': kidsCornerCardsRu,
  'quote-quest': quoteQuestCardsRu,
  'dawn-breakers': dawnBreakersCardsRu,
  'exile-trails': exileTrailsCardsRu,
  'nineteen-days': nineteenDaysCardsRu,
  'around-the-world': aroundTheWorldCardsRu,
  'huququllah': huququllahCardsRu,
  'memory-lane': memoryLaneCardsRu,
  'consultation-corner': consultationCornerCardsRu,
  'service-sprints': serviceSprintsCardsRu,
  'future-visions': futureVisionsCardsRu,
};
