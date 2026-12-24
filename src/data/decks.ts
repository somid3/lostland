/**
 * Feast Cards — the deck catalog (FR-5.1 + v3 FR-32).
 *
 * GAME decks: ids, names, descriptions, score nouns, categories, howToPlay
 * lines and the curated order are VERBATIM from v0/strategist/deck-catalog.md
 * (normative). coverGradient/medallion are the FR-7.5 fallback covers from
 * the designer's token sheet — the only color in the product until the
 * generated PNGs land.
 *
 * v3 (FR-32.1): decks now belong to a top-level `collection`. The 20 game
 * decks default to 'game' (applied structurally below, one place); the 19
 * Nineteen-Day-Feast decks live in data/feast-decks.ts and are concatenated
 * into the same DECKS array — the repository seeds both identically.
 */

import type { Deck } from '@/lib/types';
import { FEAST_DECKS } from '@/data/feast-decks';

/** Cover asset convention: /public/images/decks/<deckId>.svg — the animated,
    painted set (npm run covers:svg; the scenes are in scripts/game-painted.mjs). */
const cover = (deckId: string): string => `/images/decks/${deckId}.svg`;

/** The 21 game decks (collection applied in DECKS below). */
const GAME_DECKS: Omit<Deck, 'collection'>[] = [
  {
    deckId: 'welcome-circle', sortOrder: 1, category: 'Icebreakers',
    name: 'Welcome Circle',
    description: 'Easy openers for newcomers and old friends',
    scoreNoun: 'Depth', medallion: 'WC',
    coverImage: cover('welcome-circle'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'what-would-you-do', sortOrder: 2, category: 'Discussion',
    name: 'What Would You Do?',
    description: 'Hypothetical dilemmas to spark lively discussion',
    scoreNoun: 'Boldness', medallion: 'WW',
    coverImage: cover('what-would-you-do'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'would-you-rather', sortOrder: 3, category: 'Icebreakers',
    name: 'Would You Rather',
    description: 'Two options, one choice, endless friendly debate',
    scoreNoun: 'Toughness', medallion: 'WR',
    coverImage: cover('would-you-rather'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'hot-seat', sortOrder: 4, category: 'Discussion',
    name: 'Hot Seat',
    description: 'Personal questions that turn up the heat',
    scoreNoun: 'Spiciness', medallion: 'HS',
    coverImage: cover('hot-seat'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'story-harvest', sortOrder: 5, category: 'Discussion',
    name: 'Story Harvest',
    description: 'Share memories and stories from your life',
    scoreNoun: 'Openness', medallion: 'SH',
    coverImage: cover('story-harvest'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'gratitude-garden', sortOrder: 6, category: 'Reflection',
    name: 'Gratitude Garden',
    description: 'Prompts to notice and share daily blessings',
    scoreNoun: 'Warmth', medallion: 'GG',
    coverImage: cover('gratitude-garden'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'virtue-charades', sortOrder: 7, category: 'Party Games',
    name: 'Virtue Charades',
    description: 'Act out virtues while friends guess quickly',
    scoreNoun: 'Challenge', medallion: 'VC',
    coverImage: cover('virtue-charades'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
    howToPlay:
      'Flip a card, then act the virtue silently for 60 seconds while everyone guesses.',
  },
  {
    deckId: 'draw-that', sortOrder: 8, category: 'Party Games',
    name: 'Draw That!',
    description: 'Sketch the clue while your team guesses',
    scoreNoun: 'Hardness', medallion: 'DT',
    coverImage: cover('draw-that'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
    howToPlay: 'Sketch the clue in 90 seconds — no letters, numbers, or talking.',
  },
  {
    deckId: 'two-truths-one-tale', sortOrder: 9, category: 'Party Games',
    name: 'Two Truths, One Tale',
    description: 'Spot the invented story among true ones',
    scoreNoun: 'Trickiness', medallion: 'TT',
    coverImage: cover('two-truths-one-tale'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
    howToPlay:
      "Tell three short stories on the card's theme; the group votes for the invented one.",
  },
  {
    deckId: 'sing-or-say', sortOrder: 10, category: 'Party Games',
    name: 'Sing or Say',
    description: 'Share songs, prayers, and favorite uplifting verses',
    scoreNoun: 'Courage', medallion: 'SS',
    coverImage: cover('sing-or-say'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
    howToPlay: 'Do what the card asks — or gracefully pass it to a brave friend.',
  },
  {
    deckId: 'kids-corner', sortOrder: 11, category: 'Icebreakers',
    name: "Kids' Corner",
    description: 'Playful questions made especially for young friends',
    scoreNoun: 'Silliness', medallion: 'KC',
    coverImage: cover('kids-corner'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'quote-quest', sortOrder: 12, category: 'Knowledge',
    name: 'Quote Quest',
    description: 'Guess the source of famous sacred words',
    scoreNoun: 'Obscurity', medallion: 'QQ',
    coverImage: cover('quote-quest'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'dawn-breakers', sortOrder: 13, category: 'Knowledge',
    name: 'Dawn-Breakers',
    description: 'Trivia from the heroic dawn of the Faith',
    scoreNoun: 'Difficulty', medallion: 'DB',
    coverImage: cover('dawn-breakers'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'exile-trails', sortOrder: 14, category: 'Knowledge',
    name: 'Exile Trails',
    description: "Follow Bahá'u'lláh's journeys through trivia questions",
    scoreNoun: 'Difficulty', medallion: 'ET',
    coverImage: cover('exile-trails'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'nineteen-days', sortOrder: 15, category: 'Knowledge',
    name: 'Nineteen Days',
    description: "Test your knowledge of the Badí' calendar",
    scoreNoun: 'Difficulty', medallion: '19',
    coverImage: cover('nineteen-days'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'around-the-world', sortOrder: 16, category: 'Knowledge',
    name: 'Around the World',
    description: "Explore the worldwide Bahá'í community together",
    scoreNoun: 'Wanderlust', medallion: 'AW',
    coverImage: cover('around-the-world'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'huququllah', sortOrder: 17, category: 'Knowledge',
    name: "Huqúqu'lláh",
    description: 'Learn about the Right of God through trivia questions',
    scoreNoun: 'Difficulty', medallion: 'HQ',
    coverImage: cover('huququllah'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'memory-lane', sortOrder: 18, category: 'Reflection',
    name: 'Memory Lane',
    description: 'Relive favorite moments from our community life',
    scoreNoun: 'Nostalgia', medallion: 'ML',
    coverImage: cover('memory-lane'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'consultation-corner', sortOrder: 19, category: 'Discussion',
    name: 'Consultation Corner',
    description: 'Big questions for thoughtful group conversation',
    scoreNoun: 'Depth', medallion: 'CC',
    coverImage: cover('consultation-corner'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
  {
    deckId: 'service-sprints', sortOrder: 20, category: 'Reflection',
    name: 'Service Sprints',
    description: 'Small acts of service to try this month',
    scoreNoun: 'Effort', medallion: 'SV',
    coverImage: cover('service-sprints'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
    howToPlay: 'Draw one card and commit to it before the next Feast.',
  },
  {
    deckId: 'future-visions', sortOrder: 21, category: 'Discussion',
    name: 'Future Visions',
    description: 'Imagine tomorrow and dream out loud together',
    scoreNoun: 'Imagination', medallion: 'FV',
    coverImage: cover('future-visions'),
    coverGradient: 'linear-gradient(168deg,#eaf6ff,#b4d8f8)',
  },
];

/**
 * The full catalog the repository seeds (FR-32.1): the 21 game decks
 * (collection 'game', applied here in ONE place so the v0 literals stay
 * verbatim) followed by the 19 feast decks (sortOrder 22–40). GSI1 ordering
 * and every existing access pattern are unchanged.
 */
export const DECKS: Deck[] = [
  ...GAME_DECKS.map((deck): Deck => ({ ...deck, collection: 'game' })),
  ...FEAST_DECKS,
];
