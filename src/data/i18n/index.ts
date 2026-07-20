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

/** Non-English locale → its content overlay. */
export const TRANSLATION_PACKS: Partial<Record<Locale, TranslationPack>> = {
  es: { decks: esDecks, cards: esCards },
  fa: { decks: faDecks, cards: faCards },
  pt: { decks: ptDecks, cards: ptCards },
  hi: { decks: hiDecks, cards: hiCards },
  ar: { decks: arDecks, cards: arCards },
  sr: { decks: srDecks, cards: srCards },
};
