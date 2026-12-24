/**
 * Feast Cards — Telugu card-prompt registry (deckId → { cardId → prompt }).
 * Trivia cards keep the literal "(Answer: …)" marker; sacred quotations stay in English.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsTe } from './welcome-circle';
import { whatWouldYouDoCardsTe } from './what-would-you-do';
import { wouldYouRatherCardsTe } from './would-you-rather';
import { hotSeatCardsTe } from './hot-seat';
import { storyHarvestCardsTe } from './story-harvest';
import { gratitudeGardenCardsTe } from './gratitude-garden';
import { virtueCharadesCardsTe } from './virtue-charades';
import { drawThatCardsTe } from './draw-that';
import { twoTruthsOneTaleCardsTe } from './two-truths-one-tale';
import { singOrSayCardsTe } from './sing-or-say';
import { kidsCornerCardsTe } from './kids-corner';
import { quoteQuestCardsTe } from './quote-quest';
import { dawnBreakersCardsTe } from './dawn-breakers';
import { exileTrailsCardsTe } from './exile-trails';
import { nineteenDaysCardsTe } from './nineteen-days';
import { aroundTheWorldCardsTe } from './around-the-world';
import { huququllahCardsTe } from './huququllah';
import { memoryLaneCardsTe } from './memory-lane';
import { consultationCornerCardsTe } from './consultation-corner';
import { serviceSprintsCardsTe } from './service-sprints';
import { futureVisionsCardsTe } from './future-visions';

/** deckId → that deck's Telugu card prompts. */
export const teCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsTe,
  'what-would-you-do': whatWouldYouDoCardsTe,
  'would-you-rather': wouldYouRatherCardsTe,
  'hot-seat': hotSeatCardsTe,
  'story-harvest': storyHarvestCardsTe,
  'gratitude-garden': gratitudeGardenCardsTe,
  'virtue-charades': virtueCharadesCardsTe,
  'draw-that': drawThatCardsTe,
  'two-truths-one-tale': twoTruthsOneTaleCardsTe,
  'sing-or-say': singOrSayCardsTe,
  'kids-corner': kidsCornerCardsTe,
  'quote-quest': quoteQuestCardsTe,
  'dawn-breakers': dawnBreakersCardsTe,
  'exile-trails': exileTrailsCardsTe,
  'nineteen-days': nineteenDaysCardsTe,
  'around-the-world': aroundTheWorldCardsTe,
  'huququllah': huququllahCardsTe,
  'memory-lane': memoryLaneCardsTe,
  'consultation-corner': consultationCornerCardsTe,
  'service-sprints': serviceSprintsCardsTe,
  'future-visions': futureVisionsCardsTe,
};
