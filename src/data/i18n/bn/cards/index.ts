/**
 * Feast Cards — Bengali card-prompt registry: one file per game deck.
 * The literal "(Answer: …)" marker is kept on trivia cards.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsBn } from './welcome-circle';
import { whatWouldYouDoCardsBn } from './what-would-you-do';
import { wouldYouRatherCardsBn } from './would-you-rather';
import { hotSeatCardsBn } from './hot-seat';
import { storyHarvestCardsBn } from './story-harvest';
import { gratitudeGardenCardsBn } from './gratitude-garden';
import { virtueCharadesCardsBn } from './virtue-charades';
import { drawThatCardsBn } from './draw-that';
import { twoTruthsOneTaleCardsBn } from './two-truths-one-tale';
import { singOrSayCardsBn } from './sing-or-say';
import { kidsCornerCardsBn } from './kids-corner';
import { quoteQuestCardsBn } from './quote-quest';
import { dawnBreakersCardsBn } from './dawn-breakers';
import { exileTrailsCardsBn } from './exile-trails';
import { nineteenDaysCardsBn } from './nineteen-days';
import { aroundTheWorldCardsBn } from './around-the-world';
import { huququllahCardsBn } from './huququllah';
import { memoryLaneCardsBn } from './memory-lane';
import { consultationCornerCardsBn } from './consultation-corner';
import { serviceSprintsCardsBn } from './service-sprints';
import { futureVisionsCardsBn } from './future-visions';

/** deckId → that deck's Bengali card prompts. */
export const bnCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsBn,
  'what-would-you-do': whatWouldYouDoCardsBn,
  'would-you-rather': wouldYouRatherCardsBn,
  'hot-seat': hotSeatCardsBn,
  'story-harvest': storyHarvestCardsBn,
  'gratitude-garden': gratitudeGardenCardsBn,
  'virtue-charades': virtueCharadesCardsBn,
  'draw-that': drawThatCardsBn,
  'two-truths-one-tale': twoTruthsOneTaleCardsBn,
  'sing-or-say': singOrSayCardsBn,
  'kids-corner': kidsCornerCardsBn,
  'quote-quest': quoteQuestCardsBn,
  'dawn-breakers': dawnBreakersCardsBn,
  'exile-trails': exileTrailsCardsBn,
  'nineteen-days': nineteenDaysCardsBn,
  'around-the-world': aroundTheWorldCardsBn,
  'huququllah': huququllahCardsBn,
  'memory-lane': memoryLaneCardsBn,
  'consultation-corner': consultationCornerCardsBn,
  'service-sprints': serviceSprintsCardsBn,
  'future-visions': futureVisionsCardsBn,
};
