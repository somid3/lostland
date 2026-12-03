/**
 * Feast Cards — Persian card-prompt registry (FR-17.4/17.8, RTL locale).
 *
 * One file per deck (deckId → { cardId → translated prompt }), keeping the
 * literal "(Answer: …)" machine marker on trivia cards (FR-16.4) — only the
 * answer TEXT inside is translated; facts are locale-invariant. Any missing
 * cardId falls back to the English prompt for that card (FR-17.4). Sacred
 * quotations follow localization-plan §4 (never machine-invented). cardIds/
 * scores/deckIds never translate. Mirrors src/data/cards/index.ts.
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsFa } from './welcome-circle';
import { whatWouldYouDoCardsFa } from './what-would-you-do';
import { wouldYouRatherCardsFa } from './would-you-rather';
import { hotSeatCardsFa } from './hot-seat';
import { storyHarvestCardsFa } from './story-harvest';
import { gratitudeGardenCardsFa } from './gratitude-garden';
import { virtueCharadesCardsFa } from './virtue-charades';
import { drawThatCardsFa } from './draw-that';
import { twoTruthsOneTaleCardsFa } from './two-truths-one-tale';
import { singOrSayCardsFa } from './sing-or-say';
import { kidsCornerCardsFa } from './kids-corner';
import { quoteQuestCardsFa } from './quote-quest';
import { dawnBreakersCardsFa } from './dawn-breakers';
import { exileTrailsCardsFa } from './exile-trails';
import { nineteenDaysCardsFa } from './nineteen-days';
import { aroundTheWorldCardsFa } from './around-the-world';
import { huququllahCardsFa } from './huququllah';
import { memoryLaneCardsFa } from './memory-lane';
import { consultationCornerCardsFa } from './consultation-corner';
import { serviceSprintsCardsFa } from './service-sprints';
import { futureVisionsCardsFa } from './future-visions';

/** deckId → that deck's Persian card prompts. */
export const faCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsFa,
  'what-would-you-do': whatWouldYouDoCardsFa,
  'would-you-rather': wouldYouRatherCardsFa,
  'hot-seat': hotSeatCardsFa,
  'story-harvest': storyHarvestCardsFa,
  'gratitude-garden': gratitudeGardenCardsFa,
  'virtue-charades': virtueCharadesCardsFa,
  'draw-that': drawThatCardsFa,
  'two-truths-one-tale': twoTruthsOneTaleCardsFa,
  'sing-or-say': singOrSayCardsFa,
  'kids-corner': kidsCornerCardsFa,
  'quote-quest': quoteQuestCardsFa,
  'dawn-breakers': dawnBreakersCardsFa,
  'exile-trails': exileTrailsCardsFa,
  'nineteen-days': nineteenDaysCardsFa,
  'around-the-world': aroundTheWorldCardsFa,
  'huququllah': huququllahCardsFa,
  'memory-lane': memoryLaneCardsFa,
  'consultation-corner': consultationCornerCardsFa,
  'service-sprints': serviceSprintsCardsFa,
  'future-visions': futureVisionsCardsFa,
};
