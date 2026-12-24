/**
 * Feast Cards — Hausa card-prompt registry: one file per game deck.
 * Trivia cards keep the literal "(Answer: …)" marker.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsHa } from './welcome-circle';
import { whatWouldYouDoCardsHa } from './what-would-you-do';
import { wouldYouRatherCardsHa } from './would-you-rather';
import { hotSeatCardsHa } from './hot-seat';
import { storyHarvestCardsHa } from './story-harvest';
import { gratitudeGardenCardsHa } from './gratitude-garden';
import { virtueCharadesCardsHa } from './virtue-charades';
import { drawThatCardsHa } from './draw-that';
import { twoTruthsOneTaleCardsHa } from './two-truths-one-tale';
import { singOrSayCardsHa } from './sing-or-say';
import { kidsCornerCardsHa } from './kids-corner';
import { quoteQuestCardsHa } from './quote-quest';
import { dawnBreakersCardsHa } from './dawn-breakers';
import { exileTrailsCardsHa } from './exile-trails';
import { nineteenDaysCardsHa } from './nineteen-days';
import { aroundTheWorldCardsHa } from './around-the-world';
import { huququllahCardsHa } from './huququllah';
import { memoryLaneCardsHa } from './memory-lane';
import { consultationCornerCardsHa } from './consultation-corner';
import { serviceSprintsCardsHa } from './service-sprints';
import { futureVisionsCardsHa } from './future-visions';

export const haCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsHa,
  'what-would-you-do': whatWouldYouDoCardsHa,
  'would-you-rather': wouldYouRatherCardsHa,
  'hot-seat': hotSeatCardsHa,
  'story-harvest': storyHarvestCardsHa,
  'gratitude-garden': gratitudeGardenCardsHa,
  'virtue-charades': virtueCharadesCardsHa,
  'draw-that': drawThatCardsHa,
  'two-truths-one-tale': twoTruthsOneTaleCardsHa,
  'sing-or-say': singOrSayCardsHa,
  'kids-corner': kidsCornerCardsHa,
  'quote-quest': quoteQuestCardsHa,
  'dawn-breakers': dawnBreakersCardsHa,
  'exile-trails': exileTrailsCardsHa,
  'nineteen-days': nineteenDaysCardsHa,
  'around-the-world': aroundTheWorldCardsHa,
  'huququllah': huququllahCardsHa,
  'memory-lane': memoryLaneCardsHa,
  'consultation-corner': consultationCornerCardsHa,
  'service-sprints': serviceSprintsCardsHa,
  'future-visions': futureVisionsCardsHa,
};
