/**
 * Feast Cards — German card-prompt registry: deckId → { cardId → prompt }.
 * Mirrors src/data/cards/index.ts (game decks only).
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsDe } from './welcome-circle';
import { whatWouldYouDoCardsDe } from './what-would-you-do';
import { wouldYouRatherCardsDe } from './would-you-rather';
import { hotSeatCardsDe } from './hot-seat';
import { storyHarvestCardsDe } from './story-harvest';
import { gratitudeGardenCardsDe } from './gratitude-garden';
import { virtueCharadesCardsDe } from './virtue-charades';
import { drawThatCardsDe } from './draw-that';
import { twoTruthsOneTaleCardsDe } from './two-truths-one-tale';
import { singOrSayCardsDe } from './sing-or-say';
import { kidsCornerCardsDe } from './kids-corner';
import { quoteQuestCardsDe } from './quote-quest';
import { dawnBreakersCardsDe } from './dawn-breakers';
import { exileTrailsCardsDe } from './exile-trails';
import { nineteenDaysCardsDe } from './nineteen-days';
import { aroundTheWorldCardsDe } from './around-the-world';
import { huququllahCardsDe } from './huququllah';
import { memoryLaneCardsDe } from './memory-lane';
import { consultationCornerCardsDe } from './consultation-corner';
import { serviceSprintsCardsDe } from './service-sprints';
import { futureVisionsCardsDe } from './future-visions';

/** deckId → that deck's German card prompts. */
export const deCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsDe,
  'what-would-you-do': whatWouldYouDoCardsDe,
  'would-you-rather': wouldYouRatherCardsDe,
  'hot-seat': hotSeatCardsDe,
  'story-harvest': storyHarvestCardsDe,
  'gratitude-garden': gratitudeGardenCardsDe,
  'virtue-charades': virtueCharadesCardsDe,
  'draw-that': drawThatCardsDe,
  'two-truths-one-tale': twoTruthsOneTaleCardsDe,
  'sing-or-say': singOrSayCardsDe,
  'kids-corner': kidsCornerCardsDe,
  'quote-quest': quoteQuestCardsDe,
  'dawn-breakers': dawnBreakersCardsDe,
  'exile-trails': exileTrailsCardsDe,
  'nineteen-days': nineteenDaysCardsDe,
  'around-the-world': aroundTheWorldCardsDe,
  'huququllah': huququllahCardsDe,
  'memory-lane': memoryLaneCardsDe,
  'consultation-corner': consultationCornerCardsDe,
  'service-sprints': serviceSprintsCardsDe,
  'future-visions': futureVisionsCardsDe,
};
