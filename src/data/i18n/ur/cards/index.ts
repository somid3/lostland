/**
 * Lostland — Urdu card-prompt registry: one file per game deck
 * (deckId → { cardId → translated prompt }), mirroring the Spanish registry.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsUr } from './welcome-circle';
import { whatWouldYouDoCardsUr } from './what-would-you-do';
import { wouldYouRatherCardsUr } from './would-you-rather';
import { hotSeatCardsUr } from './hot-seat';
import { storyHarvestCardsUr } from './story-harvest';
import { gratitudeGardenCardsUr } from './gratitude-garden';
import { virtueCharadesCardsUr } from './virtue-charades';
import { drawThatCardsUr } from './draw-that';
import { twoTruthsOneTaleCardsUr } from './two-truths-one-tale';
import { singOrSayCardsUr } from './sing-or-say';
import { kidsCornerCardsUr } from './kids-corner';
import { quoteQuestCardsUr } from './quote-quest';
import { dawnBreakersCardsUr } from './dawn-breakers';
import { exileTrailsCardsUr } from './exile-trails';
import { nineteenDaysCardsUr } from './nineteen-days';
import { aroundTheWorldCardsUr } from './around-the-world';
import { huququllahCardsUr } from './huququllah';
import { memoryLaneCardsUr } from './memory-lane';
import { consultationCornerCardsUr } from './consultation-corner';
import { serviceSprintsCardsUr } from './service-sprints';
import { futureVisionsCardsUr } from './future-visions';

/** deckId → that deck's Urdu card prompts. */
export const urCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsUr,
  'what-would-you-do': whatWouldYouDoCardsUr,
  'would-you-rather': wouldYouRatherCardsUr,
  'hot-seat': hotSeatCardsUr,
  'story-harvest': storyHarvestCardsUr,
  'gratitude-garden': gratitudeGardenCardsUr,
  'virtue-charades': virtueCharadesCardsUr,
  'draw-that': drawThatCardsUr,
  'two-truths-one-tale': twoTruthsOneTaleCardsUr,
  'sing-or-say': singOrSayCardsUr,
  'kids-corner': kidsCornerCardsUr,
  'quote-quest': quoteQuestCardsUr,
  'dawn-breakers': dawnBreakersCardsUr,
  'exile-trails': exileTrailsCardsUr,
  'nineteen-days': nineteenDaysCardsUr,
  'around-the-world': aroundTheWorldCardsUr,
  'huququllah': huququllahCardsUr,
  'memory-lane': memoryLaneCardsUr,
  'consultation-corner': consultationCornerCardsUr,
  'service-sprints': serviceSprintsCardsUr,
  'future-visions': futureVisionsCardsUr,
};
