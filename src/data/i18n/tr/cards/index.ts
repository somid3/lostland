/**
 * Turkish card-prompt registry (deckId → { cardId → prompt }).
 * Mirrors src/data/cards/index.ts for the game decks.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsTr } from './welcome-circle';
import { whatWouldYouDoCardsTr } from './what-would-you-do';
import { wouldYouRatherCardsTr } from './would-you-rather';
import { hotSeatCardsTr } from './hot-seat';
import { storyHarvestCardsTr } from './story-harvest';
import { gratitudeGardenCardsTr } from './gratitude-garden';
import { virtueCharadesCardsTr } from './virtue-charades';
import { drawThatCardsTr } from './draw-that';
import { twoTruthsOneTaleCardsTr } from './two-truths-one-tale';
import { singOrSayCardsTr } from './sing-or-say';
import { kidsCornerCardsTr } from './kids-corner';
import { quoteQuestCardsTr } from './quote-quest';
import { dawnBreakersCardsTr } from './dawn-breakers';
import { exileTrailsCardsTr } from './exile-trails';
import { nineteenDaysCardsTr } from './nineteen-days';
import { aroundTheWorldCardsTr } from './around-the-world';
import { huququllahCardsTr } from './huququllah';
import { memoryLaneCardsTr } from './memory-lane';
import { consultationCornerCardsTr } from './consultation-corner';
import { serviceSprintsCardsTr } from './service-sprints';
import { futureVisionsCardsTr } from './future-visions';

/** deckId → that deck's Turkish card prompts. */
export const trCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsTr,
  'what-would-you-do': whatWouldYouDoCardsTr,
  'would-you-rather': wouldYouRatherCardsTr,
  'hot-seat': hotSeatCardsTr,
  'story-harvest': storyHarvestCardsTr,
  'gratitude-garden': gratitudeGardenCardsTr,
  'virtue-charades': virtueCharadesCardsTr,
  'draw-that': drawThatCardsTr,
  'two-truths-one-tale': twoTruthsOneTaleCardsTr,
  'sing-or-say': singOrSayCardsTr,
  'kids-corner': kidsCornerCardsTr,
  'quote-quest': quoteQuestCardsTr,
  'dawn-breakers': dawnBreakersCardsTr,
  'exile-trails': exileTrailsCardsTr,
  'nineteen-days': nineteenDaysCardsTr,
  'around-the-world': aroundTheWorldCardsTr,
  'huququllah': huququllahCardsTr,
  'memory-lane': memoryLaneCardsTr,
  'consultation-corner': consultationCornerCardsTr,
  'service-sprints': serviceSprintsCardsTr,
  'future-visions': futureVisionsCardsTr,
};
