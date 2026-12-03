/**
 * Feast Cards — card seed registry (FR-9.4; v3 adds the 19 feast decks,
 * FR-32.2/FR-33.2 — registered exactly like the 20 game decks, so the
 * repository seeds and queries them with zero changes).
 *
 * One data file per deck keeps every file far below the 500-line cap and
 * lets decks be edited independently. This index maps deckId → seed cards;
 * the repository stitches deckId onto each card at seed time.
 */
import type { SeedCard } from '@/lib/types';

import { welcomeCircleCards } from '@/data/cards/welcome-circle';
import { whatWouldYouDoCards } from '@/data/cards/what-would-you-do';
import { wouldYouRatherCards } from '@/data/cards/would-you-rather';
import { hotSeatCards } from '@/data/cards/hot-seat';
import { storyHarvestCards } from '@/data/cards/story-harvest';
import { gratitudeGardenCards } from '@/data/cards/gratitude-garden';
import { virtueCharadesCards } from '@/data/cards/virtue-charades';
import { drawThatCards } from '@/data/cards/draw-that';
import { twoTruthsOneTaleCards } from '@/data/cards/two-truths-one-tale';
import { singOrSayCards } from '@/data/cards/sing-or-say';
import { kidsCornerCards } from '@/data/cards/kids-corner';
import { quoteQuestCards } from '@/data/cards/quote-quest';
import { dawnBreakersCards } from '@/data/cards/dawn-breakers';
import { exileTrailsCards } from '@/data/cards/exile-trails';
import { nineteenDaysCards } from '@/data/cards/nineteen-days';
import { aroundTheWorldCards } from '@/data/cards/around-the-world';
import { huququllahCards } from '@/data/cards/huququllah';
import { memoryLaneCards } from '@/data/cards/memory-lane';
import { consultationCornerCards } from '@/data/cards/consultation-corner';
import { serviceSprintsCards } from '@/data/cards/service-sprints';
import { futureVisionsCards } from '@/data/cards/future-visions';
/* v3 — the 19 Nineteen-Day-Feast decks (FR-32.2), month order 1–19 */
import { feastBahaCards } from '@/data/cards/feast-baha';
import { feastJalalCards } from '@/data/cards/feast-jalal';
import { feastJamalCards } from '@/data/cards/feast-jamal';
import { feastAzamatCards } from '@/data/cards/feast-azamat';
import { feastNurCards } from '@/data/cards/feast-nur';
import { feastRahmatCards } from '@/data/cards/feast-rahmat';
import { feastKalimatCards } from '@/data/cards/feast-kalimat';
import { feastKamalCards } from '@/data/cards/feast-kamal';
import { feastAsmaCards } from '@/data/cards/feast-asma';
import { feastIzzatCards } from '@/data/cards/feast-izzat';
import { feastMashiyyatCards } from '@/data/cards/feast-mashiyyat';
import { feastIlmCards } from '@/data/cards/feast-ilm';
import { feastQudratCards } from '@/data/cards/feast-qudrat';
import { feastQawlCards } from '@/data/cards/feast-qawl';
import { feastMasailCards } from '@/data/cards/feast-masail';
import { feastSharafCards } from '@/data/cards/feast-sharaf';
import { feastSultanCards } from '@/data/cards/feast-sultan';
import { feastMulkCards } from '@/data/cards/feast-mulk';
import { feastAlaCards } from '@/data/cards/feast-ala';

/** deckId → that deck's seed cards (order here mirrors the catalog order). */
export const CARD_SETS: Record<string, SeedCard[]> = {
  'welcome-circle': welcomeCircleCards,
  'what-would-you-do': whatWouldYouDoCards,
  'would-you-rather': wouldYouRatherCards,
  'hot-seat': hotSeatCards,
  'story-harvest': storyHarvestCards,
  'gratitude-garden': gratitudeGardenCards,
  'virtue-charades': virtueCharadesCards,
  'draw-that': drawThatCards,
  'two-truths-one-tale': twoTruthsOneTaleCards,
  'sing-or-say': singOrSayCards,
  'kids-corner': kidsCornerCards,
  'quote-quest': quoteQuestCards,
  'dawn-breakers': dawnBreakersCards,
  'exile-trails': exileTrailsCards,
  'nineteen-days': nineteenDaysCards,
  'around-the-world': aroundTheWorldCards,
  'huququllah': huququllahCards,
  'memory-lane': memoryLaneCards,
  'consultation-corner': consultationCornerCards,
  'service-sprints': serviceSprintsCards,
  'future-visions': futureVisionsCards,
  /* v3 feast decks (FR-32.2) — one per Bahá'í month, Ayyám-i-Há excluded */
  'feast-baha': feastBahaCards,
  'feast-jalal': feastJalalCards,
  'feast-jamal': feastJamalCards,
  'feast-azamat': feastAzamatCards,
  'feast-nur': feastNurCards,
  'feast-rahmat': feastRahmatCards,
  'feast-kalimat': feastKalimatCards,
  'feast-kamal': feastKamalCards,
  'feast-asma': feastAsmaCards,
  'feast-izzat': feastIzzatCards,
  'feast-mashiyyat': feastMashiyyatCards,
  'feast-ilm': feastIlmCards,
  'feast-qudrat': feastQudratCards,
  'feast-qawl': feastQawlCards,
  'feast-masail': feastMasailCards,
  'feast-sharaf': feastSharafCards,
  'feast-sultan': feastSultanCards,
  'feast-mulk': feastMulkCards,
  'feast-ala': feastAlaCards,
};
