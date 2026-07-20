/**
 * Feast Cards — data repository (FR-8). v1 revision (cleaner H-2/M-5 + FR-17.8).
 *
 * The ONLY data source of the app. Seeds the in-memory table once per server
 * process from src/data and exposes exactly the DynamoDB-ready access
 * patterns of FR-8.1 — each function is commented with its future DynamoDB
 * equivalent so the migration is mechanical.
 *
 * v1 changes versus v0:
 *   1. Each card's authored prompt is split ONCE here into question/answer
 *      (lib/card-content.ts) so trivia answers hide behind a second tap.
 *   2. A deck with no registered cards FAILS THE SEED loudly (cleaner M-5).
 *   3. Every read takes a `locale`; results are base entity + per-locale
 *      overlay with per-field / per-card English fallback (FR-17.4/17.8).
 *
 * Single-table key design:
 *   Deck  → PK "DECK#<deckId>", SK "META"
 *           GSI1: GSI1PK "DECKLIST", GSI1SK "<sortOrder, zero-padded>"
 *   Card  → PK "DECK#<deckId>", SK "CARD#<cardId>"
 *           GSI2: GSI2PK "DECK#<deckId>", GSI2SK "SCORE#<score, 2-digit>#<cardId>"
 *   Deck translation → PK "DECK#<deckId>", SK "I18N#<locale>#META"
 *   Card translation → PK "DECK#<deckId>", SK "I18N#<locale>#CARD#<cardId>"
 *
 * DynamoDB mapping note (FR-17.8): the strategist documents translations as
 * SK "META#L#<locale>" / "CARD#<cardId>#L#<locale>". We key them under an
 * I18N# prefix instead so the hot base query begins_with(SK, "CARD#") stays
 * filter-free; the rename at migration time is a one-line constant. Ids,
 * scores, sortOrder, category and imagery live ONLY on base items.
 *
 * Random draws and drawn-card tracking are CLIENT concerns (FR-8.3) — the
 * repository never holds play state. It also NEVER calls OpenAI (FR-7.4).
 */

import { splitPromptAnswer } from '@/lib/card-content';
import { MemoryTable } from '@/lib/memory-db';
import type { Card, Deck, DeckCollection, DeckTranslation } from '@/lib/types';
import type { Locale } from '@/i18n/config';
import { DEFAULT_LOCALE } from '@/i18n/config';
import { DECKS } from '@/data/decks';
import { CARD_SETS } from '@/data/cards';
import { TRANSLATION_PACKS } from '@/data/i18n';

/** Left-pad a number with zeros so string sorting equals numeric sorting. */
function zeroPad(n: number, width: number): string {
  return String(n).padStart(width, '0');
}

/** Sort keys for translation items (see mapping note above). */
const i18nMetaSk = (locale: string): string => `I18N#${locale}#META`;
const i18nCardSk = (locale: string, cardId: string): string =>
  `I18N#${locale}#CARD#${cardId}`;

/** Build and seed the table once at module load (build/boot time). */
function seed(): MemoryTable {
  const table = new MemoryTable();

  for (const deck of DECKS) {
    // Deck metadata item + GSI1 entry for the curated gallery list.
    table.put({
      pk: `DECK#${deck.deckId}`,
      sk: 'META',
      gsi: { gsi1: { pk: 'DECKLIST', sk: zeroPad(deck.sortOrder, 3) } },
      data: deck,
    });

    // Fail LOUDLY at seed time (cleaner M-5): a catalog deck with zero cards
    // is always a wiring mistake (data file not registered), never valid.
    const seedCards = CARD_SETS[deck.deckId];
    if (!seedCards || seedCards.length === 0) {
      throw new Error(
        `Deck "${deck.deckId}" has no cards — is its data file registered in src/data/cards/index.ts?`,
      );
    }

    // Card items + GSI2 entries for the score-ascending ordering (FR-2.4).
    for (const seedCard of seedCards) {
      // Split the authored prompt once (cleaner H-2): `question`/`answer`
      // feed the UI; `prompt` stays verbatim (FR-5.4 read-aloud format).
      const { question, answer } = splitPromptAnswer(seedCard.prompt);
      const card: Card = { ...seedCard, deckId: deck.deckId, question, answer };
      table.put({
        pk: `DECK#${deck.deckId}`,
        sk: `CARD#${card.cardId}`,
        gsi: {
          gsi2: {
            pk: `DECK#${deck.deckId}`,
            // Zero-padded score first, cardId second → ascending score with
            // stable cardId tie-break, straight from the index (FR-2.4).
            sk: `SCORE#${zeroPad(card.score, 2)}#${card.cardId}`,
          },
        },
        data: card,
      });
    }
  }

  // Translation overlay items (FR-17.8) — locale packs are pure data files;
  // a locale is "installed" by existing in TRANSLATION_PACKS, nothing more.
  for (const [locale, pack] of Object.entries(TRANSLATION_PACKS)) {
    for (const [deckId, meta] of Object.entries(pack.decks)) {
      table.put({ pk: `DECK#${deckId}`, sk: i18nMetaSk(locale), data: meta });
    }
    for (const [deckId, prompts] of Object.entries(pack.cards)) {
      for (const [cardId, prompt] of Object.entries(prompts)) {
        table.put({
          pk: `DECK#${deckId}`,
          sk: i18nCardSk(locale, cardId),
          data: { cardId, prompt },
        });
      }
    }
  }

  return table;
}

/** Process-wide singleton — the "local memory database". */
const table = seed();

/* ------------------------------------------------------------------ */
/* Locale overlay resolution (FR-17.4): base + translation, per-field.  */
/* ------------------------------------------------------------------ */

/** Deck with its <locale> overlay applied; missing fields stay English. */
function localizeDeck(deck: Deck, locale: Locale): Deck {
  if (locale === DEFAULT_LOCALE) return deck;
  // DynamoDB: GetItem PK="DECK#<id>", SK=<translation meta SK>.
  const t = table.get<DeckTranslation>(`DECK#${deck.deckId}`, i18nMetaSk(locale))?.data;
  if (!t) return deck;
  return {
    ...deck,
    name: t.name || deck.name,
    description: t.description || deck.description,
    scoreNoun: t.scoreNoun || deck.scoreNoun,
    howToPlay: deck.howToPlay ? t.howToPlay || deck.howToPlay : undefined,
  };
}

/** Card with its <locale> prompt applied (re-split); else English card. */
function localizeCard(card: Card, locale: Locale): Card {
  if (locale === DEFAULT_LOCALE) return card;
  // DynamoDB: GetItem PK="DECK#<id>", SK=<translation card SK>.
  const t = table.get<{ prompt: string }>(
    `DECK#${card.deckId}`,
    i18nCardSk(locale, card.cardId),
  )?.data;
  if (!t?.prompt) return card; // per-card English fallback (FR-17.4)
  const { question, answer } = splitPromptAnswer(t.prompt);
  // A trivia translation missing its "(Answer: …)" marker keeps the English
  // answer (facts are locale-invariant, localization-plan §4.3).
  return { ...card, prompt: t.prompt, question, answer: answer ?? card.answer };
}

/* ------------------------------------------------------------------ */
/* Public access patterns (FR-8.1) — all locale-aware (FR-17.8).        */
/* ------------------------------------------------------------------ */

/**
 * All decks in curated gallery order (FR-1.6).
 * DynamoDB: Query GSI1 where GSI1PK = "DECKLIST", ascending GSI1SK
 * (+ BatchGetItem of the locale's META translations).
 */
export function listDecks(locale: Locale = DEFAULT_LOCALE): Deck[] {
  return table
    .queryGsi<Deck>('gsi1', 'DECKLIST')
    .map((i) => localizeDeck(i.data, locale));
}

/**
 * Decks of ONE top-level collection, curated order (v3, FR-32.1/32.3):
 * 'game' → the 20 game decks (sortOrder 1–20), 'feast' → the 19 feast
 * decks (sortOrder 21–39 = feastMonth order).
 * DynamoDB: same GSI1 query with a `collection` filter — or, at scale, a
 * dedicated partition per collection (GSI1PK "DECKLIST#<collection>");
 * either way a simple keyed query, no scan.
 */
export function listDecksByCollection(
  collection: DeckCollection,
  locale: Locale = DEFAULT_LOCALE,
): Deck[] {
  return listDecks(locale).filter((deck) => deck.collection === collection);
}

/**
 * One deck's metadata, or undefined for unknown ids (drives FR-10.1).
 * DynamoDB: GetItem PK = "DECK#<deckId>", SK = "META".
 */
export function getDeck(deckId: string, locale: Locale = DEFAULT_LOCALE): Deck | undefined {
  const deck = table.get<Deck>(`DECK#${deckId}`, 'META')?.data;
  return deck ? localizeDeck(deck, locale) : undefined;
}

/**
 * All cards of a deck, in stable cardId order.
 * DynamoDB: Query PK = "DECK#<deckId>" AND begins_with(SK, "CARD#").
 */
export function listCards(deckId: string, locale: Locale = DEFAULT_LOCALE): Card[] {
  return table
    .queryByPk<Card>(`DECK#${deckId}`, 'CARD#')
    .map((i) => localizeCard(i.data, locale));
}

/**
 * All cards of a deck ordered by score ascending, ties broken by cardId —
 * the exact order sorted mode and the score slider step through (FR-2.4,
 * FR-13.2). Order is locale-INVARIANT (scores/ids never translate).
 * DynamoDB: Query GSI2 where GSI2PK = "DECK#<deckId>", ascending GSI2SK.
 */
export function listCardsByScore(
  deckId: string,
  locale: Locale = DEFAULT_LOCALE,
): Card[] {
  return table
    .queryGsi<Card>('gsi2', `DECK#${deckId}`)
    .map((i) => localizeCard(i.data, locale));
}

/**
 * Number of playable cards in a deck — always derived from the seed data,
 * never hard-coded (FR-1.4). Locale-invariant by definition.
 * DynamoDB: same Query as listCards with Select = COUNT.
 */
export function getCardCount(deckId: string): number {
  return table.queryByPk<Card>(`DECK#${deckId}`, 'CARD#').length;
}
