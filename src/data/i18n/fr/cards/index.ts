/**
 * Feast Cards — French card-prompt registry.
 * One file per game deck; trivia cards keep the literal "(Answer: …)" marker.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsFr } from './welcome-circle';
import { whatWouldYouDoCardsFr } from './what-would-you-do';
import { wouldYouRatherCardsFr } from './would-you-rather';
import { hotSeatCardsFr } from './hot-seat';
import { storyHarvestCardsFr } from './story-harvest';
import { gratitudeGardenCardsFr } from './gratitude-garden';
import { virtueCharadesCardsFr } from './virtue-charades';
import { drawThatCardsFr } from './draw-that';
import { twoTruthsOneTaleCardsFr } from './two-truths-one-tale';
import { singOrSayCardsFr } from './sing-or-say';
import { kidsCornerCardsFr } from './kids-corner';
import { quoteQuestCardsFr } from './quote-quest';
import { dawnBreakersCardsFr } from './dawn-breakers';
import { exileTrailsCardsFr } from './exile-trails';
import { nineteenDaysCardsFr } from './nineteen-days';
import { aroundTheWorldCardsFr } from './around-the-world';
import { huququllahCardsFr } from './huququllah';
import { memoryLaneCardsFr } from './memory-lane';
import { consultationCornerCardsFr } from './consultation-corner';
import { serviceSprintsCardsFr } from './service-sprints';
import { futureVisionsCardsFr } from './future-visions';

/** deckId → that deck's French card prompts. */
export const frCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsFr,
  'what-would-you-do': whatWouldYouDoCardsFr,
  'would-you-rather': wouldYouRatherCardsFr,
  'hot-seat': hotSeatCardsFr,
  'story-harvest': storyHarvestCardsFr,
  'gratitude-garden': gratitudeGardenCardsFr,
  'virtue-charades': virtueCharadesCardsFr,
  'draw-that': drawThatCardsFr,
  'two-truths-one-tale': twoTruthsOneTaleCardsFr,
  'sing-or-say': singOrSayCardsFr,
  'kids-corner': kidsCornerCardsFr,
  'quote-quest': quoteQuestCardsFr,
  'dawn-breakers': dawnBreakersCardsFr,
  'exile-trails': exileTrailsCardsFr,
  'nineteen-days': nineteenDaysCardsFr,
  'around-the-world': aroundTheWorldCardsFr,
  'huququllah': huququllahCardsFr,
  'memory-lane': memoryLaneCardsFr,
  'consultation-corner': consultationCornerCardsFr,
  'service-sprints': serviceSprintsCardsFr,
  'future-visions': futureVisionsCardsFr,
};
