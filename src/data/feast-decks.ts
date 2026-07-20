/**
 * Feast Cards — the 19 Nineteen-Day-Feast decks (v3, FR-32 / FR-33).
 *
 * Names (transliterations WITH diacritics) and English meanings are VERBATIM
 * from the strategist's authoritative calendar note
 * (v3/strategist/feast-decks-and-calendar.md §2 — sourced from bahai.org and
 * the Bahá'í World Centre table; content rule 9: never transliterate sacred
 * names ad hoc). Exactly 19 decks, one per numbered month — Ayyám-i-Há is
 * NOT a Feast and gets NO deck. Descriptions are the designer's reverent,
 * factual one-liners (ff-v3-data.js §1; flagged for the Customer's
 * reverence+warmth pass). The Gregorian dates are NEVER stored here — they
 * are derived live from lib/bahai-calendar.mjs (FR-34).
 *
 * scoreNoun: uniform, reverent "Depth" (designer recommendation; the edgy
 * game nouns never apply to feast decks — FR-33.4).
 * coverGradient + motif: the designer's per-attribute sub-palette and
 * abstract motif key (data/feast-motifs.ts) — reverence rule 10 holds: no
 * sacred symbols, no Figures, no baked-in text on any cover.
 * sortOrder 21–39 keeps feast decks after the 20 game decks in GSI1;
 * feastMonth (1–19) is the feast-collection order AND the date-math key.
 */

import type { Deck } from '@/lib/types';

/** Cover asset convention (FR-7.3) — no PNGs exist yet; the layered
 *  gradient+motif cover renders until/unless generated art lands. */
const cover = (deckId: string): string => `/images/decks/${deckId}.png`;

/** Build one feast deck; keeps the 19 literals below short and uniform. */
function feastDeck(
  feastMonth: number,
  deckId: string,
  name: string,
  meaning: string,
  description: string,
  medallion: string,
  motif: string,
  coverGradient: string,
): Deck {
  return {
    deckId,
    collection: 'feast',
    feastMonth,
    sortOrder: 20 + feastMonth, // 21–39, after the 20 game decks
    category: 'Reflection', // gameplay category (repertoire: reflective); chips stay game-only
    name,
    description: `${meaning} — ${description}`,
    scoreNoun: 'Depth',
    medallion,
    motif,
    coverImage: cover(deckId),
    coverGradient,
  };
}

/** The 19 feasts, in month order (names/meanings verbatim — FR-33.1). */
export const FEAST_DECKS: Deck[] = [
  feastDeck(1, 'feast-baha', 'Bahá', 'Splendour', 'the radiant dawn of the year', 'BA', 'dawn',
    'linear-gradient(180deg,#fff3d6,#ffd27a 45%,#e8913f)'),
  feastDeck(2, 'feast-jalal', 'Jalál', 'Glory', 'light gathering into fullness', 'JL', 'rays',
    'linear-gradient(180deg,#ffe9a8,#f5b038 55%,#c9781f)'),
  feastDeck(3, 'feast-jamal', 'Jamál', 'Beauty', 'grace seen in one another', 'JM', 'bloom',
    'linear-gradient(180deg,#ffe3ec,#f4a6c0 55%,#c76d94)'),
  feastDeck(4, 'feast-azamat', "'Aẓamat", 'Grandeur', 'the vastness that holds us', 'AZ', 'peaks',
    'linear-gradient(180deg,#d9d4f2,#8f86c9 55%,#4a3f86)'),
  feastDeck(5, 'feast-nur', 'Núr', 'Light', 'what quietly illumines the way', 'NU', 'light',
    'linear-gradient(180deg,#fffbe9,#ffe9a0 55%,#e6c25a)'),
  feastDeck(6, 'feast-rahmat', 'Raḥmat', 'Mercy', 'gentleness freely given', 'RA', 'rain',
    'linear-gradient(180deg,#dff0e6,#9fd0b4 52%,#4f947a)'),
  feastDeck(7, 'feast-kalimat', 'Kalimát', 'Words', 'the power of what we say', 'KL', 'ripple',
    'linear-gradient(180deg,#dfe6f7,#8fa3dd 52%,#41508f)'),
  feastDeck(8, 'feast-kamal', 'Kamál', 'Perfection', 'the wholeness we grow toward', 'KM', 'ring',
    'linear-gradient(180deg,#e6f2e4,#a9cf9e 50%,#5f8f6b)'),
  feastDeck(9, 'feast-asma', "Asmá'", 'Names', 'the many ways we know the divine', 'AS', 'dots',
    'linear-gradient(180deg,#e9edf7,#8b9bc4 50%,#2f3d63)'),
  feastDeck(10, 'feast-izzat', "'Izzat", 'Might', 'strength held with humility', 'IZ', 'stone',
    'linear-gradient(180deg,#efe6d8,#c9a877 52%,#7c5f3c)'),
  feastDeck(11, 'feast-mashiyyat', 'Mashíyyat', 'Will', 'intention that moves us to act', 'MA', 'wind',
    'linear-gradient(180deg,#e6ebef,#9fb1c0 52%,#556575)'),
  feastDeck(12, 'feast-ilm', "'Ilm", 'Knowledge', 'understanding shared in fellowship', 'IL', 'depth',
    'linear-gradient(180deg,#dff0f1,#83c2c4 50%,#2f6d73)'),
  feastDeck(13, 'feast-qudrat', 'Qudrat', 'Power', 'capacity awakened for good', 'QU', 'surge',
    'linear-gradient(180deg,#f3ddd0,#d98f6b 52%,#7d3f2f)'),
  feastDeck(14, 'feast-qawl', 'Qawl', 'Speech', 'words offered with care', 'QA', 'ripple',
    'linear-gradient(180deg,#ffe6dd,#f2a48c 52%,#c4604a)'),
  feastDeck(15, 'feast-masail', "Masá'il", 'Questions', 'wondering together, unhurried', 'MS', 'mist',
    'linear-gradient(180deg,#eee9f4,#bcaed6 52%,#6f5f95)'),
  feastDeck(16, 'feast-sharaf', 'Sharaf', 'Honour', 'the dignity we extend to all', 'SH', 'crest',
    'linear-gradient(180deg,#e3e8f2,#8f9fc6 45%,#33406b)'),
  feastDeck(17, 'feast-sultan', 'Sulṭán', 'Sovereignty', 'a greatness beyond the worldly', 'SU', 'summit',
    'linear-gradient(180deg,#efe0f0,#b07fc0 48%,#5b2f72)'),
  feastDeck(18, 'feast-mulk', 'Mulk', 'Dominion', 'the earthly realm entrusted to us', 'MU', 'horizon',
    'linear-gradient(180deg,#dfeaf0,#a9c2a0 55%,#6f6a44)'),
  feastDeck(19, 'feast-ala', "'Alá'", 'Loftiness', 'the still heights of the Fast', 'AL', 'peaks',
    'linear-gradient(180deg,#e6e9f5,#9aa6cf 50%,#3f4a78)'),
];
