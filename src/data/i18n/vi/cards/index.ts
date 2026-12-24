/**
 * Feast Cards — Vietnamese card-prompt registry (deckId → prompts).
 * Mirrors src/data/cards/index.ts; feast decks have no card files.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsVi } from './welcome-circle';
import { whatWouldYouDoCardsVi } from './what-would-you-do';
import { wouldYouRatherCardsVi } from './would-you-rather';
import { hotSeatCardsVi } from './hot-seat';
import { storyHarvestCardsVi } from './story-harvest';
import { gratitudeGardenCardsVi } from './gratitude-garden';
import { virtueCharadesCardsVi } from './virtue-charades';
import { drawThatCardsVi } from './draw-that';
import { twoTruthsOneTaleCardsVi } from './two-truths-one-tale';
import { singOrSayCardsVi } from './sing-or-say';
import { kidsCornerCardsVi } from './kids-corner';
import { quoteQuestCardsVi } from './quote-quest';
import { dawnBreakersCardsVi } from './dawn-breakers';
import { exileTrailsCardsVi } from './exile-trails';
import { nineteenDaysCardsVi } from './nineteen-days';
import { aroundTheWorldCardsVi } from './around-the-world';
import { huququllahCardsVi } from './huququllah';
import { memoryLaneCardsVi } from './memory-lane';
import { consultationCornerCardsVi } from './consultation-corner';
import { serviceSprintsCardsVi } from './service-sprints';
import { futureVisionsCardsVi } from './future-visions';

export const viCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsVi,
  'what-would-you-do': whatWouldYouDoCardsVi,
  'would-you-rather': wouldYouRatherCardsVi,
  'hot-seat': hotSeatCardsVi,
  'story-harvest': storyHarvestCardsVi,
  'gratitude-garden': gratitudeGardenCardsVi,
  'virtue-charades': virtueCharadesCardsVi,
  'draw-that': drawThatCardsVi,
  'two-truths-one-tale': twoTruthsOneTaleCardsVi,
  'sing-or-say': singOrSayCardsVi,
  'kids-corner': kidsCornerCardsVi,
  'quote-quest': quoteQuestCardsVi,
  'dawn-breakers': dawnBreakersCardsVi,
  'exile-trails': exileTrailsCardsVi,
  'nineteen-days': nineteenDaysCardsVi,
  'around-the-world': aroundTheWorldCardsVi,
  'huququllah': huququllahCardsVi,
  'memory-lane': memoryLaneCardsVi,
  'consultation-corner': consultationCornerCardsVi,
  'service-sprints': serviceSprintsCardsVi,
  'future-visions': futureVisionsCardsVi,
};
