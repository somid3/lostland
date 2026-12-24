/**
 * Feast Cards — Marathi card-prompt registry.
 * One file per game deck; trivia cards keep the literal "(Answer: …)" marker.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsMr } from './welcome-circle';
import { whatWouldYouDoCardsMr } from './what-would-you-do';
import { wouldYouRatherCardsMr } from './would-you-rather';
import { hotSeatCardsMr } from './hot-seat';
import { storyHarvestCardsMr } from './story-harvest';
import { gratitudeGardenCardsMr } from './gratitude-garden';
import { virtueCharadesCardsMr } from './virtue-charades';
import { drawThatCardsMr } from './draw-that';
import { twoTruthsOneTaleCardsMr } from './two-truths-one-tale';
import { singOrSayCardsMr } from './sing-or-say';
import { kidsCornerCardsMr } from './kids-corner';
import { quoteQuestCardsMr } from './quote-quest';
import { dawnBreakersCardsMr } from './dawn-breakers';
import { exileTrailsCardsMr } from './exile-trails';
import { nineteenDaysCardsMr } from './nineteen-days';
import { aroundTheWorldCardsMr } from './around-the-world';
import { huququllahCardsMr } from './huququllah';
import { memoryLaneCardsMr } from './memory-lane';
import { consultationCornerCardsMr } from './consultation-corner';
import { serviceSprintsCardsMr } from './service-sprints';
import { futureVisionsCardsMr } from './future-visions';

/** deckId → that deck’s Marathi card prompts. */
export const mrCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsMr,
  'what-would-you-do': whatWouldYouDoCardsMr,
  'would-you-rather': wouldYouRatherCardsMr,
  'hot-seat': hotSeatCardsMr,
  'story-harvest': storyHarvestCardsMr,
  'gratitude-garden': gratitudeGardenCardsMr,
  'virtue-charades': virtueCharadesCardsMr,
  'draw-that': drawThatCardsMr,
  'two-truths-one-tale': twoTruthsOneTaleCardsMr,
  'sing-or-say': singOrSayCardsMr,
  'kids-corner': kidsCornerCardsMr,
  'quote-quest': quoteQuestCardsMr,
  'dawn-breakers': dawnBreakersCardsMr,
  'exile-trails': exileTrailsCardsMr,
  'nineteen-days': nineteenDaysCardsMr,
  'around-the-world': aroundTheWorldCardsMr,
  'huququllah': huququllahCardsMr,
  'memory-lane': memoryLaneCardsMr,
  'consultation-corner': consultationCornerCardsMr,
  'service-sprints': serviceSprintsCardsMr,
  'future-visions': futureVisionsCardsMr,
};
