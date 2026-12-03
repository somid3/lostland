/**
 * Feast Cards — Portuguese card-prompt registry (FR-21.2).
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside it is translated; facts are locale-invariant. Any
 * missing cardId falls back to the English prompt for that card (FR-21.2).
 * cardIds/scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsPt } from './welcome-circle';
import { whatWouldYouDoCardsPt } from './what-would-you-do';
import { wouldYouRatherCardsPt } from './would-you-rather';
import { hotSeatCardsPt } from './hot-seat';
import { storyHarvestCardsPt } from './story-harvest';
import { gratitudeGardenCardsPt } from './gratitude-garden';
import { virtueCharadesCardsPt } from './virtue-charades';
import { drawThatCardsPt } from './draw-that';
import { twoTruthsOneTaleCardsPt } from './two-truths-one-tale';
import { singOrSayCardsPt } from './sing-or-say';
import { kidsCornerCardsPt } from './kids-corner';
import { quoteQuestCardsPt } from './quote-quest';
import { dawnBreakersCardsPt } from './dawn-breakers';
import { exileTrailsCardsPt } from './exile-trails';
import { nineteenDaysCardsPt } from './nineteen-days';
import { aroundTheWorldCardsPt } from './around-the-world';
import { huququllahCardsPt } from './huququllah';
import { memoryLaneCardsPt } from './memory-lane';
import { consultationCornerCardsPt } from './consultation-corner';
import { serviceSprintsCardsPt } from './service-sprints';
import { futureVisionsCardsPt } from './future-visions';

/** deckId → that deck's Portuguese card prompts. */
export const ptCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsPt,
  'what-would-you-do': whatWouldYouDoCardsPt,
  'would-you-rather': wouldYouRatherCardsPt,
  'hot-seat': hotSeatCardsPt,
  'story-harvest': storyHarvestCardsPt,
  'gratitude-garden': gratitudeGardenCardsPt,
  'virtue-charades': virtueCharadesCardsPt,
  'draw-that': drawThatCardsPt,
  'two-truths-one-tale': twoTruthsOneTaleCardsPt,
  'sing-or-say': singOrSayCardsPt,
  'kids-corner': kidsCornerCardsPt,
  'quote-quest': quoteQuestCardsPt,
  'dawn-breakers': dawnBreakersCardsPt,
  'exile-trails': exileTrailsCardsPt,
  'nineteen-days': nineteenDaysCardsPt,
  'around-the-world': aroundTheWorldCardsPt,
  'huququllah': huququllahCardsPt,
  'memory-lane': memoryLaneCardsPt,
  'consultation-corner': consultationCornerCardsPt,
  'service-sprints': serviceSprintsCardsPt,
  'future-visions': futureVisionsCardsPt,
};
