/**
 * Feast Cards — Serbian (Latin) card-prompt registry (FR-21.2/21.5).
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside it is translated; facts are locale-invariant. Any
 * missing cardId falls back to the English prompt for that card (FR-21.2).
 * cardIds/scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsSr } from './welcome-circle';
import { whatWouldYouDoCardsSr } from './what-would-you-do';
import { wouldYouRatherCardsSr } from './would-you-rather';
import { hotSeatCardsSr } from './hot-seat';
import { storyHarvestCardsSr } from './story-harvest';
import { gratitudeGardenCardsSr } from './gratitude-garden';
import { virtueCharadesCardsSr } from './virtue-charades';
import { drawThatCardsSr } from './draw-that';
import { twoTruthsOneTaleCardsSr } from './two-truths-one-tale';
import { singOrSayCardsSr } from './sing-or-say';
import { kidsCornerCardsSr } from './kids-corner';
import { quoteQuestCardsSr } from './quote-quest';
import { dawnBreakersCardsSr } from './dawn-breakers';
import { exileTrailsCardsSr } from './exile-trails';
import { nineteenDaysCardsSr } from './nineteen-days';
import { aroundTheWorldCardsSr } from './around-the-world';
import { huququllahCardsSr } from './huququllah';
import { memoryLaneCardsSr } from './memory-lane';
import { consultationCornerCardsSr } from './consultation-corner';
import { serviceSprintsCardsSr } from './service-sprints';
import { futureVisionsCardsSr } from './future-visions';

/** deckId → that deck's Serbian (Latin) card prompts. */
export const srCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsSr,
  'what-would-you-do': whatWouldYouDoCardsSr,
  'would-you-rather': wouldYouRatherCardsSr,
  'hot-seat': hotSeatCardsSr,
  'story-harvest': storyHarvestCardsSr,
  'gratitude-garden': gratitudeGardenCardsSr,
  'virtue-charades': virtueCharadesCardsSr,
  'draw-that': drawThatCardsSr,
  'two-truths-one-tale': twoTruthsOneTaleCardsSr,
  'sing-or-say': singOrSayCardsSr,
  'kids-corner': kidsCornerCardsSr,
  'quote-quest': quoteQuestCardsSr,
  'dawn-breakers': dawnBreakersCardsSr,
  'exile-trails': exileTrailsCardsSr,
  'nineteen-days': nineteenDaysCardsSr,
  'around-the-world': aroundTheWorldCardsSr,
  'huququllah': huququllahCardsSr,
  'memory-lane': memoryLaneCardsSr,
  'consultation-corner': consultationCornerCardsSr,
  'service-sprints': serviceSprintsCardsSr,
  'future-visions': futureVisionsCardsSr,
};
