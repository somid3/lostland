/**
 * Feast Cards — translation-pack registry (FR-17.8, localization-plan.md §2).
 *
 * The repository seeds these overlays on top of the English base entities
 * (repository.ts). Adding a locale is: create src/data/i18n/<code>/decks.ts
 * + src/data/i18n/<code>/cards/<deckId>.ts for all 20 decks, then add ONE
 * import + one map entry here — no other code changes (localization §7).
 *
 * v2 (FR-21.1): the pt / hi / ar / sr packs complete the owner's six-language
 * list on exactly that promise — content files + these map entries only.
 *
 * `en` is the source language and needs NO pack (it IS the base data); only
 * non-English locales appear here.
 */
import type { Locale } from '@/i18n/config';
import type { TranslationPack } from './types';

import { esDecks } from './es/decks';
import { esCards } from './es/cards';
import { faDecks } from './fa/decks';
import { faCards } from './fa/cards';
import { ptDecks } from './pt/decks';
import { ptCards } from './pt/cards';
import { hiDecks } from './hi/decks';
import { hiCards } from './hi/cards';
import { arDecks } from './ar/decks';
import { arCards } from './ar/cards';
import { srDecks } from './sr/decks';
import { srCards } from './sr/cards';
import { zhDecks } from './zh/decks';
import { zhCards } from './zh/cards';
import { frDecks } from './fr/decks';
import { frCards } from './fr/cards';
import { urDecks } from './ur/decks';
import { urCards } from './ur/cards';
import { ruDecks } from './ru/decks';
import { ruCards } from './ru/cards';
import { bnDecks } from './bn/decks';
import { bnCards } from './bn/cards';
import { idDecks } from './id/decks';
import { idCards } from './id/cards';
import { deDecks } from './de/decks';
import { deCards } from './de/cards';
import { jaDecks } from './ja/decks';
import { jaCards } from './ja/cards';
import { mrDecks } from './mr/decks';
import { mrCards } from './mr/cards';
import { trDecks } from './tr/decks';
import { trCards } from './tr/cards';
import { teDecks } from './te/decks';
import { teCards } from './te/cards';
import { taDecks } from './ta/decks';
import { taCards } from './ta/cards';
import { viDecks } from './vi/decks';
import { viCards } from './vi/cards';
import { filDecks } from './fil/decks';
import { filCards } from './fil/cards';
import { koDecks } from './ko/decks';
import { koCards } from './ko/cards';
import { haDecks } from './ha/decks';
import { haCards } from './ha/cards';
import { swDecks } from './sw/decks';
import { swCards } from './sw/cards';
import { itDecks } from './it/decks';
import { itCards } from './it/cards';
import { guDecks } from './gu/decks';
import { guCards } from './gu/cards';
import { paDecks } from './pa/decks';
import { paCards } from './pa/cards';

/** Non-English locale → its content overlay. */
export const TRANSLATION_PACKS: Partial<Record<Locale, TranslationPack>> = {
  es: { decks: esDecks, cards: esCards },
  fa: { decks: faDecks, cards: faCards },
  pt: { decks: ptDecks, cards: ptCards },
  hi: { decks: hiDecks, cards: hiCards },
  ar: { decks: arDecks, cards: arCards },
  sr: { decks: srDecks, cards: srCards },
  zh: { decks: zhDecks, cards: zhCards },
  fr: { decks: frDecks, cards: frCards },
  ur: { decks: urDecks, cards: urCards },
  ru: { decks: ruDecks, cards: ruCards },
  bn: { decks: bnDecks, cards: bnCards },
  id: { decks: idDecks, cards: idCards },
  de: { decks: deDecks, cards: deCards },
  ja: { decks: jaDecks, cards: jaCards },
  mr: { decks: mrDecks, cards: mrCards },
  tr: { decks: trDecks, cards: trCards },
  te: { decks: teDecks, cards: teCards },
  ta: { decks: taDecks, cards: taCards },
  vi: { decks: viDecks, cards: viCards },
  fil: { decks: filDecks, cards: filCards },
  ko: { decks: koDecks, cards: koCards },
  ha: { decks: haDecks, cards: haCards },
  sw: { decks: swDecks, cards: swCards },
  it: { decks: itDecks, cards: itCards },
  gu: { decks: guDecks, cards: guCards },
  pa: { decks: paDecks, cards: paCards },
};
