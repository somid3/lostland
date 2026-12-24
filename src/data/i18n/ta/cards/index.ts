/**
 * Feast Cards — Tamil card-prompt registry.
 * One file per game deck; "(Answer: …)" stays literal on trivia cards.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsTa } from './welcome-circle';
import { whatWouldYouDoCardsTa } from './what-would-you-do';
import { wouldYouRatherCardsTa } from './would-you-rather';
import { hotSeatCardsTa } from './hot-seat';
import { storyHarvestCardsTa } from './story-harvest';
import { gratitudeGardenCardsTa } from './gratitude-garden';
import { virtueCharadesCardsTa } from './virtue-charades';
import { drawThatCardsTa } from './draw-that';
import { twoTruthsOneTaleCardsTa } from './two-truths-one-tale';
import { singOrSayCardsTa } from './sing-or-say';
import { kidsCornerCardsTa } from './kids-corner';
import { quoteQuestCardsTa } from './quote-quest';
import { dawnBreakersCardsTa } from './dawn-breakers';
import { exileTrailsCardsTa } from './exile-trails';
import { nineteenDaysCardsTa } from './nineteen-days';
import { aroundTheWorldCardsTa } from './around-the-world';
import { huququllahCardsTa } from './huququllah';
import { memoryLaneCardsTa } from './memory-lane';
import { consultationCornerCardsTa } from './consultation-corner';
import { serviceSprintsCardsTa } from './service-sprints';
import { futureVisionsCardsTa } from './future-visions';

/** deckId → that deck's Tamil card prompts. */
export const taCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsTa,
  'what-would-you-do': whatWouldYouDoCardsTa,
  'would-you-rather': wouldYouRatherCardsTa,
  'hot-seat': hotSeatCardsTa,
  'story-harvest': storyHarvestCardsTa,
  'gratitude-garden': gratitudeGardenCardsTa,
  'virtue-charades': virtueCharadesCardsTa,
  'draw-that': drawThatCardsTa,
  'two-truths-one-tale': twoTruthsOneTaleCardsTa,
  'sing-or-say': singOrSayCardsTa,
  'kids-corner': kidsCornerCardsTa,
  'quote-quest': quoteQuestCardsTa,
  'dawn-breakers': dawnBreakersCardsTa,
  'exile-trails': exileTrailsCardsTa,
  'nineteen-days': nineteenDaysCardsTa,
  'around-the-world': aroundTheWorldCardsTa,
  'huququllah': huququllahCardsTa,
  'memory-lane': memoryLaneCardsTa,
  'consultation-corner': consultationCornerCardsTa,
  'service-sprints': serviceSprintsCardsTa,
  'future-visions': futureVisionsCardsTa,
};
