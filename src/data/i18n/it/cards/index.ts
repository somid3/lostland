/**
 * Feast Cards — Italian card-prompt registry (deckId → { cardId → prompt }).
 * Mirrors src/data/cards/index.ts for the 21 game decks.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsIt } from './welcome-circle';
import { whatWouldYouDoCardsIt } from './what-would-you-do';
import { wouldYouRatherCardsIt } from './would-you-rather';
import { hotSeatCardsIt } from './hot-seat';
import { storyHarvestCardsIt } from './story-harvest';
import { gratitudeGardenCardsIt } from './gratitude-garden';
import { virtueCharadesCardsIt } from './virtue-charades';
import { drawThatCardsIt } from './draw-that';
import { twoTruthsOneTaleCardsIt } from './two-truths-one-tale';
import { singOrSayCardsIt } from './sing-or-say';
import { kidsCornerCardsIt } from './kids-corner';
import { quoteQuestCardsIt } from './quote-quest';
import { dawnBreakersCardsIt } from './dawn-breakers';
import { exileTrailsCardsIt } from './exile-trails';
import { nineteenDaysCardsIt } from './nineteen-days';
import { aroundTheWorldCardsIt } from './around-the-world';
import { huququllahCardsIt } from './huququllah';
import { memoryLaneCardsIt } from './memory-lane';
import { consultationCornerCardsIt } from './consultation-corner';
import { serviceSprintsCardsIt } from './service-sprints';
import { futureVisionsCardsIt } from './future-visions';

/** deckId → that deck's Italian card prompts. */
export const itCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsIt,
  'what-would-you-do': whatWouldYouDoCardsIt,
  'would-you-rather': wouldYouRatherCardsIt,
  'hot-seat': hotSeatCardsIt,
  'story-harvest': storyHarvestCardsIt,
  'gratitude-garden': gratitudeGardenCardsIt,
  'virtue-charades': virtueCharadesCardsIt,
  'draw-that': drawThatCardsIt,
  'two-truths-one-tale': twoTruthsOneTaleCardsIt,
  'sing-or-say': singOrSayCardsIt,
  'kids-corner': kidsCornerCardsIt,
  'quote-quest': quoteQuestCardsIt,
  'dawn-breakers': dawnBreakersCardsIt,
  'exile-trails': exileTrailsCardsIt,
  'nineteen-days': nineteenDaysCardsIt,
  'around-the-world': aroundTheWorldCardsIt,
  'huququllah': huququllahCardsIt,
  'memory-lane': memoryLaneCardsIt,
  'consultation-corner': consultationCornerCardsIt,
  'service-sprints': serviceSprintsCardsIt,
  'future-visions': futureVisionsCardsIt,
};
