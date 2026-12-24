/**
 * Lostland — Indonesian card prompts, one file per game deck.
 * Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsId } from './welcome-circle';
import { whatWouldYouDoCardsId } from './what-would-you-do';
import { wouldYouRatherCardsId } from './would-you-rather';
import { hotSeatCardsId } from './hot-seat';
import { storyHarvestCardsId } from './story-harvest';
import { gratitudeGardenCardsId } from './gratitude-garden';
import { virtueCharadesCardsId } from './virtue-charades';
import { drawThatCardsId } from './draw-that';
import { twoTruthsOneTaleCardsId } from './two-truths-one-tale';
import { singOrSayCardsId } from './sing-or-say';
import { kidsCornerCardsId } from './kids-corner';
import { quoteQuestCardsId } from './quote-quest';
import { dawnBreakersCardsId } from './dawn-breakers';
import { exileTrailsCardsId } from './exile-trails';
import { nineteenDaysCardsId } from './nineteen-days';
import { aroundTheWorldCardsId } from './around-the-world';
import { huququllahCardsId } from './huququllah';
import { memoryLaneCardsId } from './memory-lane';
import { consultationCornerCardsId } from './consultation-corner';
import { serviceSprintsCardsId } from './service-sprints';
import { futureVisionsCardsId } from './future-visions';

export const idCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsId,
  'what-would-you-do': whatWouldYouDoCardsId,
  'would-you-rather': wouldYouRatherCardsId,
  'hot-seat': hotSeatCardsId,
  'story-harvest': storyHarvestCardsId,
  'gratitude-garden': gratitudeGardenCardsId,
  'virtue-charades': virtueCharadesCardsId,
  'draw-that': drawThatCardsId,
  'two-truths-one-tale': twoTruthsOneTaleCardsId,
  'sing-or-say': singOrSayCardsId,
  'kids-corner': kidsCornerCardsId,
  'quote-quest': quoteQuestCardsId,
  'dawn-breakers': dawnBreakersCardsId,
  'exile-trails': exileTrailsCardsId,
  'nineteen-days': nineteenDaysCardsId,
  'around-the-world': aroundTheWorldCardsId,
  'huququllah': huququllahCardsId,
  'memory-lane': memoryLaneCardsId,
  'consultation-corner': consultationCornerCardsId,
  'service-sprints': serviceSprintsCardsId,
  'future-visions': futureVisionsCardsId,
};
