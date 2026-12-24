/**
 * Lostland — Korean (한국어) card-prompt registry.
 * deckId → { cardId → translated prompt }. Feast decks fall back to English.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsKo } from './welcome-circle';
import { whatWouldYouDoCardsKo } from './what-would-you-do';
import { wouldYouRatherCardsKo } from './would-you-rather';
import { hotSeatCardsKo } from './hot-seat';
import { storyHarvestCardsKo } from './story-harvest';
import { gratitudeGardenCardsKo } from './gratitude-garden';
import { virtueCharadesCardsKo } from './virtue-charades';
import { drawThatCardsKo } from './draw-that';
import { twoTruthsOneTaleCardsKo } from './two-truths-one-tale';
import { singOrSayCardsKo } from './sing-or-say';
import { kidsCornerCardsKo } from './kids-corner';
import { quoteQuestCardsKo } from './quote-quest';
import { dawnBreakersCardsKo } from './dawn-breakers';
import { exileTrailsCardsKo } from './exile-trails';
import { nineteenDaysCardsKo } from './nineteen-days';
import { aroundTheWorldCardsKo } from './around-the-world';
import { huququllahCardsKo } from './huququllah';
import { memoryLaneCardsKo } from './memory-lane';
import { consultationCornerCardsKo } from './consultation-corner';
import { serviceSprintsCardsKo } from './service-sprints';
import { futureVisionsCardsKo } from './future-visions';

/** deckId → that deck's Korean card prompts. */
export const koCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsKo,
  'what-would-you-do': whatWouldYouDoCardsKo,
  'would-you-rather': wouldYouRatherCardsKo,
  'hot-seat': hotSeatCardsKo,
  'story-harvest': storyHarvestCardsKo,
  'gratitude-garden': gratitudeGardenCardsKo,
  'virtue-charades': virtueCharadesCardsKo,
  'draw-that': drawThatCardsKo,
  'two-truths-one-tale': twoTruthsOneTaleCardsKo,
  'sing-or-say': singOrSayCardsKo,
  'kids-corner': kidsCornerCardsKo,
  'quote-quest': quoteQuestCardsKo,
  'dawn-breakers': dawnBreakersCardsKo,
  'exile-trails': exileTrailsCardsKo,
  'nineteen-days': nineteenDaysCardsKo,
  'around-the-world': aroundTheWorldCardsKo,
  'huququllah': huququllahCardsKo,
  'memory-lane': memoryLaneCardsKo,
  'consultation-corner': consultationCornerCardsKo,
  'service-sprints': serviceSprintsCardsKo,
  'future-visions': futureVisionsCardsKo,
};
