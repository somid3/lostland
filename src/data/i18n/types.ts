/**
 * Feast Cards — translation-pack shapes (FR-17.8, localization-plan.md §2).
 *
 * A locale is "installed" purely by existing in TRANSLATION_PACKS (index.ts)
 * with a pack of this shape — no code changes needed to add pt/sr/ar/hi in
 * the v2 wave (localization-plan.md §7). deckIds/cardIds/scores/sortOrder/
 * imagery are locale-INVARIANT and live only on the base entities in
 * src/data — never here.
 *
 * Future DynamoDB shape (documented per v0 discipline): deck-meta
 * translations map to item SK "META#L#<locale>"; card translations to
 * SK "CARD#<cardId>#L#<locale>" (the in-memory store keys them under an
 * I18N# prefix so base begins_with("CARD#") stays filter-free — see
 * repository.ts). The mapping is a one-line constant at migration time.
 */
import type { DeckTranslation, DeckCardTranslations } from '@/lib/types';

/**
 * One locale's complete content overlay.
 *   decks : deckId → localized { name, description, scoreNoun, howToPlay? }
 *   cards : deckId → { cardId → localized prompt (keeps "(Answer: …)" marker) }
 * Any missing deck / card / field falls back to English at resolve time
 * (repository.ts, FR-17.4) — a render never crashes or shows a raw key.
 */
export interface TranslationPack {
  decks: Record<string, DeckTranslation>;
  cards: Record<string, DeckCardTranslations>;
}
