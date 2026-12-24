/**
 * Lostland — Punjabi card-prompt registry (one file per game deck).
 * Mirrors src/data/cards/index.ts; cardIds and deckIds never translate.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsPa } from './welcome-circle';
import { whatWouldYouDoCardsPa } from './what-would-you-do';
import { wouldYouRatherCardsPa } from './would-you-rather';
import { hotSeatCardsPa } from './hot-seat';
import { storyHarvestCardsPa } from './story-harvest';
import { gratitudeGardenCardsPa } from './gratitude-garden';
import { virtueCharadesCardsPa } from './virtue-charades';
import { drawThatCardsPa } from './draw-that';
import { twoTruthsOneTaleCardsPa } from './two-truths-one-tale';
import { singOrSayCardsPa } from './sing-or-say';
import { kidsCornerCardsPa } from './kids-corner';
import { quoteQuestCardsPa } from './quote-quest';
import { dawnBreakersCardsPa } from './dawn-breakers';
import { exileTrailsCardsPa } from './exile-trails';
import { nineteenDaysCardsPa } from './nineteen-days';
import { aroundTheWorldCardsPa } from './around-the-world';
import { huququllahCardsPa } from './huququllah';
import { memoryLaneCardsPa } from './memory-lane';
import { consultationCornerCardsPa } from './consultation-corner';
import { serviceSprintsCardsPa } from './service-sprints';
import { futureVisionsCardsPa } from './future-visions';

/** deckId → that deck's Punjabi card prompts. */
export const paCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsPa,
  'what-would-you-do': whatWouldYouDoCardsPa,
  'would-you-rather': wouldYouRatherCardsPa,
  'hot-seat': hotSeatCardsPa,
  'story-harvest': storyHarvestCardsPa,
  'gratitude-garden': gratitudeGardenCardsPa,
  'virtue-charades': virtueCharadesCardsPa,
  'draw-that': drawThatCardsPa,
  'two-truths-one-tale': twoTruthsOneTaleCardsPa,
  'sing-or-say': singOrSayCardsPa,
  'kids-corner': kidsCornerCardsPa,
  'quote-quest': quoteQuestCardsPa,
  'dawn-breakers': dawnBreakersCardsPa,
  'exile-trails': exileTrailsCardsPa,
  'nineteen-days': nineteenDaysCardsPa,
  'around-the-world': aroundTheWorldCardsPa,
  'huququllah': huququllahCardsPa,
  'memory-lane': memoryLaneCardsPa,
  'consultation-corner': consultationCornerCardsPa,
  'service-sprints': serviceSprintsCardsPa,
  'future-visions': futureVisionsCardsPa,
};
