/**
 * Feast Cards — Hindi card-prompt registry (FR-21.2).
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside it is translated; facts are locale-invariant. Any
 * missing cardId falls back to the English prompt for that card (FR-21.2).
 * cardIds/scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsHi } from './welcome-circle';
import { whatWouldYouDoCardsHi } from './what-would-you-do';
import { wouldYouRatherCardsHi } from './would-you-rather';
import { hotSeatCardsHi } from './hot-seat';
import { storyHarvestCardsHi } from './story-harvest';
import { gratitudeGardenCardsHi } from './gratitude-garden';
import { virtueCharadesCardsHi } from './virtue-charades';
import { drawThatCardsHi } from './draw-that';
import { twoTruthsOneTaleCardsHi } from './two-truths-one-tale';
import { singOrSayCardsHi } from './sing-or-say';
import { kidsCornerCardsHi } from './kids-corner';
import { quoteQuestCardsHi } from './quote-quest';
import { dawnBreakersCardsHi } from './dawn-breakers';
import { exileTrailsCardsHi } from './exile-trails';
import { nineteenDaysCardsHi } from './nineteen-days';
import { aroundTheWorldCardsHi } from './around-the-world';
import { huququllahCardsHi } from './huququllah';
import { memoryLaneCardsHi } from './memory-lane';
import { consultationCornerCardsHi } from './consultation-corner';
import { serviceSprintsCardsHi } from './service-sprints';
import { futureVisionsCardsHi } from './future-visions';

/** deckId → that deck's Hindi card prompts. */
export const hiCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsHi,
  'what-would-you-do': whatWouldYouDoCardsHi,
  'would-you-rather': wouldYouRatherCardsHi,
  'hot-seat': hotSeatCardsHi,
  'story-harvest': storyHarvestCardsHi,
  'gratitude-garden': gratitudeGardenCardsHi,
  'virtue-charades': virtueCharadesCardsHi,
  'draw-that': drawThatCardsHi,
  'two-truths-one-tale': twoTruthsOneTaleCardsHi,
  'sing-or-say': singOrSayCardsHi,
  'kids-corner': kidsCornerCardsHi,
  'quote-quest': quoteQuestCardsHi,
  'dawn-breakers': dawnBreakersCardsHi,
  'exile-trails': exileTrailsCardsHi,
  'nineteen-days': nineteenDaysCardsHi,
  'around-the-world': aroundTheWorldCardsHi,
  'huququllah': huququllahCardsHi,
  'memory-lane': memoryLaneCardsHi,
  'consultation-corner': consultationCornerCardsHi,
  'service-sprints': serviceSprintsCardsHi,
  'future-visions': futureVisionsCardsHi,
};
