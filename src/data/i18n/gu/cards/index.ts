/**
 * Feast Cards — Gujarati card-prompt registry (deckId → cardId → prompt).
 * Mirrors src/data/cards/index.ts for the 21 game decks.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsGu } from './welcome-circle';
import { whatWouldYouDoCardsGu } from './what-would-you-do';
import { wouldYouRatherCardsGu } from './would-you-rather';
import { hotSeatCardsGu } from './hot-seat';
import { storyHarvestCardsGu } from './story-harvest';
import { gratitudeGardenCardsGu } from './gratitude-garden';
import { virtueCharadesCardsGu } from './virtue-charades';
import { drawThatCardsGu } from './draw-that';
import { twoTruthsOneTaleCardsGu } from './two-truths-one-tale';
import { singOrSayCardsGu } from './sing-or-say';
import { kidsCornerCardsGu } from './kids-corner';
import { quoteQuestCardsGu } from './quote-quest';
import { dawnBreakersCardsGu } from './dawn-breakers';
import { exileTrailsCardsGu } from './exile-trails';
import { nineteenDaysCardsGu } from './nineteen-days';
import { aroundTheWorldCardsGu } from './around-the-world';
import { huququllahCardsGu } from './huququllah';
import { memoryLaneCardsGu } from './memory-lane';
import { consultationCornerCardsGu } from './consultation-corner';
import { serviceSprintsCardsGu } from './service-sprints';
import { futureVisionsCardsGu } from './future-visions';

/** deckId → that deck’s Gujarati card prompts. */
export const guCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsGu,
  'what-would-you-do': whatWouldYouDoCardsGu,
  'would-you-rather': wouldYouRatherCardsGu,
  'hot-seat': hotSeatCardsGu,
  'story-harvest': storyHarvestCardsGu,
  'gratitude-garden': gratitudeGardenCardsGu,
  'virtue-charades': virtueCharadesCardsGu,
  'draw-that': drawThatCardsGu,
  'two-truths-one-tale': twoTruthsOneTaleCardsGu,
  'sing-or-say': singOrSayCardsGu,
  'kids-corner': kidsCornerCardsGu,
  'quote-quest': quoteQuestCardsGu,
  'dawn-breakers': dawnBreakersCardsGu,
  'exile-trails': exileTrailsCardsGu,
  'nineteen-days': nineteenDaysCardsGu,
  'around-the-world': aroundTheWorldCardsGu,
  'huququllah': huququllahCardsGu,
  'memory-lane': memoryLaneCardsGu,
  'consultation-corner': consultationCornerCardsGu,
  'service-sprints': serviceSprintsCardsGu,
  'future-visions': futureVisionsCardsGu,
};
