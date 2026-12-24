/**
 * Feast Cards — Swahili card-prompt registry (deckId → { cardId → prompt }).
 * Mirrors src/data/cards/index.ts; missing cardIds fall back to English.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsSw } from './welcome-circle';
import { whatWouldYouDoCardsSw } from './what-would-you-do';
import { wouldYouRatherCardsSw } from './would-you-rather';
import { hotSeatCardsSw } from './hot-seat';
import { storyHarvestCardsSw } from './story-harvest';
import { gratitudeGardenCardsSw } from './gratitude-garden';
import { virtueCharadesCardsSw } from './virtue-charades';
import { drawThatCardsSw } from './draw-that';
import { twoTruthsOneTaleCardsSw } from './two-truths-one-tale';
import { singOrSayCardsSw } from './sing-or-say';
import { kidsCornerCardsSw } from './kids-corner';
import { quoteQuestCardsSw } from './quote-quest';
import { dawnBreakersCardsSw } from './dawn-breakers';
import { exileTrailsCardsSw } from './exile-trails';
import { nineteenDaysCardsSw } from './nineteen-days';
import { aroundTheWorldCardsSw } from './around-the-world';
import { huququllahCardsSw } from './huququllah';
import { memoryLaneCardsSw } from './memory-lane';
import { consultationCornerCardsSw } from './consultation-corner';
import { serviceSprintsCardsSw } from './service-sprints';
import { futureVisionsCardsSw } from './future-visions';

/** deckId → that deck's Swahili card prompts. */
export const swCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsSw,
  'what-would-you-do': whatWouldYouDoCardsSw,
  'would-you-rather': wouldYouRatherCardsSw,
  'hot-seat': hotSeatCardsSw,
  'story-harvest': storyHarvestCardsSw,
  'gratitude-garden': gratitudeGardenCardsSw,
  'virtue-charades': virtueCharadesCardsSw,
  'draw-that': drawThatCardsSw,
  'two-truths-one-tale': twoTruthsOneTaleCardsSw,
  'sing-or-say': singOrSayCardsSw,
  'kids-corner': kidsCornerCardsSw,
  'quote-quest': quoteQuestCardsSw,
  'dawn-breakers': dawnBreakersCardsSw,
  'exile-trails': exileTrailsCardsSw,
  'nineteen-days': nineteenDaysCardsSw,
  'around-the-world': aroundTheWorldCardsSw,
  'huququllah': huququllahCardsSw,
  'memory-lane': memoryLaneCardsSw,
  'consultation-corner': consultationCornerCardsSw,
  'service-sprints': serviceSprintsCardsSw,
  'future-visions': futureVisionsCardsSw,
};
