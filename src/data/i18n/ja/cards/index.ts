/**
 * Feast Cards — Japanese card-prompt registry (日本語).
 * One file per game deck; feast decks fall back to English.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsJa } from './welcome-circle';
import { whatWouldYouDoCardsJa } from './what-would-you-do';
import { wouldYouRatherCardsJa } from './would-you-rather';
import { hotSeatCardsJa } from './hot-seat';
import { storyHarvestCardsJa } from './story-harvest';
import { gratitudeGardenCardsJa } from './gratitude-garden';
import { virtueCharadesCardsJa } from './virtue-charades';
import { drawThatCardsJa } from './draw-that';
import { twoTruthsOneTaleCardsJa } from './two-truths-one-tale';
import { singOrSayCardsJa } from './sing-or-say';
import { kidsCornerCardsJa } from './kids-corner';
import { quoteQuestCardsJa } from './quote-quest';
import { dawnBreakersCardsJa } from './dawn-breakers';
import { exileTrailsCardsJa } from './exile-trails';
import { nineteenDaysCardsJa } from './nineteen-days';
import { aroundTheWorldCardsJa } from './around-the-world';
import { huququllahCardsJa } from './huququllah';
import { memoryLaneCardsJa } from './memory-lane';
import { consultationCornerCardsJa } from './consultation-corner';
import { serviceSprintsCardsJa } from './service-sprints';
import { futureVisionsCardsJa } from './future-visions';

/** deckId → that deck's Japanese card prompts. */
export const jaCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsJa,
  'what-would-you-do': whatWouldYouDoCardsJa,
  'would-you-rather': wouldYouRatherCardsJa,
  'hot-seat': hotSeatCardsJa,
  'story-harvest': storyHarvestCardsJa,
  'gratitude-garden': gratitudeGardenCardsJa,
  'virtue-charades': virtueCharadesCardsJa,
  'draw-that': drawThatCardsJa,
  'two-truths-one-tale': twoTruthsOneTaleCardsJa,
  'sing-or-say': singOrSayCardsJa,
  'kids-corner': kidsCornerCardsJa,
  'quote-quest': quoteQuestCardsJa,
  'dawn-breakers': dawnBreakersCardsJa,
  'exile-trails': exileTrailsCardsJa,
  'nineteen-days': nineteenDaysCardsJa,
  'around-the-world': aroundTheWorldCardsJa,
  'huququllah': huququllahCardsJa,
  'memory-lane': memoryLaneCardsJa,
  'consultation-corner': consultationCornerCardsJa,
  'service-sprints': serviceSprintsCardsJa,
  'future-visions': futureVisionsCardsJa,
};
