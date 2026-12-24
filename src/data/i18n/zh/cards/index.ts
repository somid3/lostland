/**
 * Lostland 灵宴会卡片：卡片提示语注册表（简体中文）。
 * 结构与 src/data/cards/index.ts 一致。
 */
import type { DeckCardTranslations } from '@/lib/types';

import { welcomeCircleCardsZh } from './welcome-circle';
import { whatWouldYouDoCardsZh } from './what-would-you-do';
import { wouldYouRatherCardsZh } from './would-you-rather';
import { hotSeatCardsZh } from './hot-seat';
import { storyHarvestCardsZh } from './story-harvest';
import { gratitudeGardenCardsZh } from './gratitude-garden';
import { virtueCharadesCardsZh } from './virtue-charades';
import { drawThatCardsZh } from './draw-that';
import { twoTruthsOneTaleCardsZh } from './two-truths-one-tale';
import { singOrSayCardsZh } from './sing-or-say';
import { kidsCornerCardsZh } from './kids-corner';
import { quoteQuestCardsZh } from './quote-quest';
import { dawnBreakersCardsZh } from './dawn-breakers';
import { exileTrailsCardsZh } from './exile-trails';
import { nineteenDaysCardsZh } from './nineteen-days';
import { aroundTheWorldCardsZh } from './around-the-world';
import { huququllahCardsZh } from './huququllah';
import { memoryLaneCardsZh } from './memory-lane';
import { consultationCornerCardsZh } from './consultation-corner';
import { serviceSprintsCardsZh } from './service-sprints';
import { futureVisionsCardsZh } from './future-visions';

/** deckId → 该卡组的中文提示语。 */
export const zhCards: Record<string, DeckCardTranslations> = {
  'welcome-circle': welcomeCircleCardsZh,
  'what-would-you-do': whatWouldYouDoCardsZh,
  'would-you-rather': wouldYouRatherCardsZh,
  'hot-seat': hotSeatCardsZh,
  'story-harvest': storyHarvestCardsZh,
  'gratitude-garden': gratitudeGardenCardsZh,
  'virtue-charades': virtueCharadesCardsZh,
  'draw-that': drawThatCardsZh,
  'two-truths-one-tale': twoTruthsOneTaleCardsZh,
  'sing-or-say': singOrSayCardsZh,
  'kids-corner': kidsCornerCardsZh,
  'quote-quest': quoteQuestCardsZh,
  'dawn-breakers': dawnBreakersCardsZh,
  'exile-trails': exileTrailsCardsZh,
  'nineteen-days': nineteenDaysCardsZh,
  'around-the-world': aroundTheWorldCardsZh,
  'huququllah': huququllahCardsZh,
  'memory-lane': memoryLaneCardsZh,
  'consultation-corner': consultationCornerCardsZh,
  'service-sprints': serviceSprintsCardsZh,
  'future-visions': futureVisionsCardsZh,
};
