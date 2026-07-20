/**
 * Feast Cards — core entity types (FR-8). v1 revision (cleaner H-2 + FR-17.8).
 *
 * These shapes map 1:1 onto the planned DynamoDB single-table design:
 *   Deck item        : PK "DECK#<deckId>", SK "META"
 *   Card item        : PK "DECK#<deckId>", SK "CARD#<cardId>"
 *   Deck translation : PK "DECK#<deckId>", SK "META#L#<locale>"      (FR-17.8)
 *   Card translation : PK "DECK#<deckId>", SK "CARD#<cardId>#L#<locale>"
 * (The in-memory store keys translations under an I18N# prefix so base-card
 * begins_with("CARD#") queries stay filter-free — see repository.ts; the
 * mapping to the documented SKs above is mechanical.)
 *
 * v1 changes:
 *   - Card gains derived `question` / `answer`, split from the authored
 *     `prompt` at seed time (lib/card-content.ts) for two-tap trivia (FR-16).
 *   - Translation overlay types (FR-17.8). deckIds/cardIds/scores/sortOrder/
 *     imagery are locale-INVARIANT and exist only on base items.
 */

/** The five curated categories from deck-catalog.md. */
export type DeckCategory =
  | 'Icebreakers'
  | 'Discussion'
  | 'Party Games'
  | 'Knowledge'
  | 'Reflection';

/**
 * v3 (FR-32.1): the two top-level landing-page collections. 'game' = the 20
 * original decks; 'feast' = the 19 Nineteen-Day-Feast decks. In DynamoDB this
 * is a plain item attribute (optionally its own GSI partition, e.g.
 * GSI1PK "DECKLIST#<collection>") — the query stays a simple key lookup.
 */
export type DeckCollection = 'game' | 'feast';

/** One deck of prompt cards (metadata only — cards live in Card items). */
export interface Deck {
  /** Kebab-case slug; primary-key material ("DECK#<deckId>"). */
  deckId: string;
  /** Top-level landing-page collection (FR-32.1). Locale-invariant. */
  collection: DeckCollection;
  /**
   * Bahá'í month number 1–19 — set ONLY on feast decks (FR-32.2). Drives
   * feast ordering and the FR-34 date math. Locale-invariant; never a
   * Gregorian date (those are derived live from the Naw-Rúz table).
   */
  feastMonth?: number;
  /**
   * Reverent abstract cover motif key (feast decks only, FR-32.5): selects
   * the white line-mark SVG from data/feast-motifs.ts drawn over the
   * gradient. Symbolic scenes only — never sacred symbols, never a depiction
   * of the central Figures, never baked-in text (content rule 10).
   */
  motif?: string;
  /** Display name (locale-resolved by the repository, FR-17.4). */
  name: string;
  /** 5–10 word description (locale-resolved). */
  description: string;
  /** Per-deck score noun, e.g. "Spiciness" — playful brand (FR-17.6). */
  scoreNoun: string;
  /** Curated category (gallery tile eyebrow). Locale-invariant in v1. */
  category: DeckCategory;
  /** Static cover asset path: /images/decks/<deckId>.png (FR-7.3). */
  coverImage: string;
  /** Optional one-line game instructions (game decks only, FR-2.2). */
  howToPlay?: string;
  /** Curated gallery position (FR-1.6); also GSI1 sort key material. */
  sortOrder: number;
  /** FR-7.5 fallback: CSS gradient shown until/unless the PNG exists. */
  coverGradient: string;
  /** Two-letter serif initials on the fallback cover medallion. */
  medallion: string;
}

/** One playing card. Content is revealed only after a flip (FR-3.3). */
export interface Card {
  /** e.g. "hot-seat-007"; sort-key material ("CARD#<cardId>"). */
  cardId: string;
  /** Owning deck's slug (partition key material). */
  deckId: string;
  /**
   * Verbatim authored text, ≤160 chars en / soft 180 translated (FR-17.9).
   * Trivia cards embed their answer as "… (Answer: …)" — the literal
   * "(Answer:" marker is the machine format in EVERY language (FR-16.4);
   * only the answer text inside it is translated.
   */
  prompt: string;
  /** `prompt` with any embedded answer removed (= `prompt` when none). */
  question: string;
  /** Extracted answer — present on trivia cards only (FR-16). */
  answer?: string;
  /** Integer 1–10; locale-invariant (FR-17.8). */
  score: number;
}

/** Card seed shape used by the per-deck data files (deckId added on seed). */
export interface SeedCard {
  cardId: string;
  prompt: string;
  score: number;
}

/* ------------------------------------------------------------------ */
/* Translation overlays (FR-17.8) — one file per deck per locale.       */
/* ------------------------------------------------------------------ */

/** Localized deck metadata (DynamoDB item SK "META#L#<locale>"). */
export interface DeckTranslation {
  name: string;
  description: string;
  scoreNoun: string;
  howToPlay?: string;
}

/**
 * Localized card prompts for one deck: cardId → translated prompt
 * (keeping the "(Answer: …)" machine marker, FR-16.4). A missing cardId
 * falls back to English for that card only (FR-17.4).
 */
export type DeckCardTranslations = Record<string, string>;
