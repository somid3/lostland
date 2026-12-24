/**
 * Feast Cards — Filipino card-prompt registry (deckId → cardId → prompt).
 * Mirrors src/data/cards/index.ts for the game decks.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsFil } from './welcome-circle';
import { whatWouldYouDoCardsFil } from './what-would-you-do';
import { wouldYouRatherCardsFil } from './would-you-rather';
import { hotSeatCardsFil } from './hot-seat';
import { storyHarvestCardsFil } from './story-harvest';
import { gratitudeGardenCardsFil } from './gratitude-garden';
import { virtueCharadesCardsFil } from './virtue-charades';
import { drawThatCardsFil } from './draw-that';
import { twoTruthsOneTaleCardsFil } from './two-truths-one-tale';
import { singOrSayCardsFil } from './sing-or-say';
import { kidsCornerCardsFil } from './kids-corner';
import { quoteQuestCardsFil } from './quote-quest';
import { dawnBreakersCardsFil } from './dawn-breakers';
import { exileTrailsCardsFil } from './exile-trails';
import { nineteenDaysCardsFil } from './nineteen-days';
import { aroundTheWorldCardsFil } from './around-the-world';
import { huququllahCardsFil } from './huququllah';
import { memoryLaneCardsFil } from './memory-lane';
import { consultationCornerCardsFil } from './consultation-corner';
import { serviceSprintsCardsFil } from './service-sprints';
import { futureVisionsCardsFil } from './future-visions';

export const filCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsFil,
  'what-would-you-do': whatWouldYouDoCardsFil,
  'would-you-rather': wouldYouRatherCardsFil,
  'hot-seat': hotSeatCardsFil,
  'story-harvest': storyHarvestCardsFil,
  'gratitude-garden': gratitudeGardenCardsFil,
  'virtue-charades': virtueCharadesCardsFil,
  'draw-that': drawThatCardsFil,
  'two-truths-one-tale': twoTruthsOneTaleCardsFil,
  'sing-or-say': singOrSayCardsFil,
  'kids-corner': kidsCornerCardsFil,
  'quote-quest': quoteQuestCardsFil,
  'dawn-breakers': dawnBreakersCardsFil,
  'exile-trails': exileTrailsCardsFil,
  'nineteen-days': nineteenDaysCardsFil,
  'around-the-world': aroundTheWorldCardsFil,
  'huququllah': huququllahCardsFil,
  'memory-lane': memoryLaneCardsFil,
  'consultation-corner': consultationCornerCardsFil,
  'service-sprints': serviceSprintsCardsFil,
  'future-visions': futureVisionsCardsFil,
};
