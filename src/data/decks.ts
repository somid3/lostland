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

/** Cover asset convention (FR-7.3): /public/images/decks/<deckId>.png */
const cover = (deckId: string): string => `/images/decks/${deckId}.png`;

/** The 20 original game decks (collection applied in DECKS below). */
const GAME_DECKS: Omit<Deck, 'collection'>[] = [
  {
    deckId: 'welcome-circle', sortOrder: 1, category: 'Icebreakers',
    name: 'Welcome Circle',
    description: 'Easy openers for newcomers and old friends',
    scoreNoun: 'Depth', medallion: 'WC',
    coverImage: cover('welcome-circle'),
    coverGradient: 'linear-gradient(168deg,#f5a623,#d94f30)',
  },
  {
    deckId: 'what-would-you-do', sortOrder: 2, category: 'Discussion',
    name: 'What Would You Do?',
    description: 'Hypothetical dilemmas to spark lively discussion',
    scoreNoun: 'Boldness', medallion: 'WW',
    coverImage: cover('what-would-you-do'),
    coverGradient: 'linear-gradient(168deg,#9ccc65,#2e7d32)',
  },
  {
    deckId: 'would-you-rather', sortOrder: 3, category: 'Icebreakers',
    name: 'Would You Rather',
    description: 'Two options, one choice, endless friendly debate',
    scoreNoun: 'Toughness', medallion: 'WR',
    coverImage: cover('would-you-rather'),
    coverGradient: 'linear-gradient(168deg,#1fb8b2,#ff6f61)',
  },
  {
    deckId: 'hot-seat', sortOrder: 4, category: 'Discussion',
    name: 'Hot Seat',
    description: 'Personal questions that turn up the heat',
    scoreNoun: 'Spiciness', medallion: 'HS',
    coverImage: cover('hot-seat'),
    coverGradient: 'linear-gradient(168deg,#ff9d3c,#c1272d)',
  },
  {
    deckId: 'story-harvest', sortOrder: 5, category: 'Discussion',
    name: 'Story Harvest',
    description: 'Share memories and stories from your life',
    scoreNoun: 'Openness', medallion: 'SH',
    coverImage: cover('story-harvest'),
    coverGradient: 'linear-gradient(168deg,#f7b733,#4c9a2a)',
  },
  {
    deckId: 'gratitude-garden', sortOrder: 6, category: 'Reflection',
    name: 'Gratitude Garden',
    description: 'Prompts to notice and share daily blessings',
    scoreNoun: 'Warmth', medallion: 'GG',
    coverImage: cover('gratitude-garden'),
    coverGradient: 'linear-gradient(168deg,#ffcc66,#e75480)',
  },
  {
    deckId: 'virtue-charades', sortOrder: 7, category: 'Party Games',
    name: 'Virtue Charades',
    description: 'Act out virtues while friends guess quickly',
    scoreNoun: 'Challenge', medallion: 'VC',
    coverImage: cover('virtue-charades'),
    coverGradient: 'linear-gradient(168deg,#8e24aa,#c62828)',
    howToPlay:
      'Flip a card, then act the virtue silently for 60 seconds while everyone guesses.',
  },
  {
    deckId: 'draw-that', sortOrder: 8, category: 'Party Games',
    name: 'Draw That!',
    description: 'Sketch the clue while your team guesses',
    scoreNoun: 'Hardness', medallion: 'DT',
    coverImage: cover('draw-that'),
    coverGradient: 'linear-gradient(168deg,#ff6b6b,#ffd93d 52%,#2bb5a0)',
    howToPlay: 'Sketch the clue in 90 seconds — no letters, numbers, or talking.',
  },
  {
    deckId: 'two-truths-one-tale', sortOrder: 9, category: 'Party Games',
    name: 'Two Truths, One Tale',
    description: 'Spot the invented story among true ones',
    scoreNoun: 'Trickiness', medallion: 'TT',
    coverImage: cover('two-truths-one-tale'),
    coverGradient: 'linear-gradient(168deg,#6a1b9a,#00838f)',
    howToPlay:
      "Tell three short stories on the card's theme; the group votes for the invented one.",
  },
  {
    deckId: 'sing-or-say', sortOrder: 10, category: 'Party Games',
    name: 'Sing or Say',
    description: 'Share songs, prayers, and favorite uplifting verses',
    scoreNoun: 'Courage', medallion: 'SS',
    coverImage: cover('sing-or-say'),
    coverGradient: 'linear-gradient(168deg,#ff8a65,#7e57c2)',
    howToPlay: 'Do what the card asks — or gracefully pass it to a brave friend.',
  },
  {
    deckId: 'kids-corner', sortOrder: 11, category: 'Icebreakers',
    name: "Kids' Corner",
    description: 'Playful questions made especially for young friends',
    scoreNoun: 'Silliness', medallion: 'KC',
    coverImage: cover('kids-corner'),
    coverGradient: 'linear-gradient(168deg,#ff8fab,#64b5f6)',
  },
  {
    deckId: 'quote-quest', sortOrder: 12, category: 'Knowledge',
    name: 'Quote Quest',
    description: 'Guess the source of famous sacred words',
    scoreNoun: 'Obscurity', medallion: 'QQ',
    coverImage: cover('quote-quest'),
    coverGradient: 'linear-gradient(168deg,#e8b923,#7a4f13)',
  },
  {
    deckId: 'dawn-breakers', sortOrder: 13, category: 'Knowledge',
    name: 'Dawn-Breakers',
    description: 'Trivia from the heroic dawn of the Faith',
    scoreNoun: 'Difficulty', medallion: 'DB',
    coverImage: cover('dawn-breakers'),
    coverGradient: 'linear-gradient(180deg,#ffca3a,#ff7b54 48%,#8a4f7d)',
  },
  {
    deckId: 'exile-trails', sortOrder: 14, category: 'Knowledge',
    name: 'Exile Trails',
    description: "Follow Bahá'u'lláh's journeys through trivia questions",
    scoreNoun: 'Difficulty', medallion: 'ET',
    coverImage: cover('exile-trails'),
    coverGradient: 'linear-gradient(168deg,#e0b15e,#1f6f8b)',
  },
  {
    deckId: 'nineteen-days', sortOrder: 15, category: 'Knowledge',
    name: 'Nineteen Days',
    description: "Test your knowledge of the Badí' calendar",
    scoreNoun: 'Difficulty', medallion: '19',
    coverImage: cover('nineteen-days'),
    coverGradient: 'linear-gradient(180deg,#3d348b 0%,#5e54b8 55%,#f7b32b 100%)',
  },
  {
    deckId: 'around-the-world', sortOrder: 16, category: 'Knowledge',
    name: 'Around the World',
    description: "Explore the worldwide Bahá'í community together",
    scoreNoun: 'Wanderlust', medallion: 'AW',
    coverImage: cover('around-the-world'),
    coverGradient: 'linear-gradient(168deg,#00acc1,#ff7043)',
  },
  {
    deckId: 'memory-lane', sortOrder: 17, category: 'Reflection',
    name: 'Memory Lane',
    description: 'Relive favorite moments from our community life',
    scoreNoun: 'Nostalgia', medallion: 'ML',
    coverImage: cover('memory-lane'),
    coverGradient: 'linear-gradient(180deg,#9c8577,#c98a5b 55%,#e4573d)',
  },
  {
    deckId: 'consultation-corner', sortOrder: 18, category: 'Discussion',
    name: 'Consultation Corner',
    description: 'Big questions for thoughtful group conversation',
    scoreNoun: 'Depth', medallion: 'CC',
    coverImage: cover('consultation-corner'),
    coverGradient: 'linear-gradient(180deg,#a9d6ff,#144b7f)',
  },
  {
    deckId: 'service-sprints', sortOrder: 19, category: 'Reflection',
    name: 'Service Sprints',
    description: 'Small acts of service to try this month',
    scoreNoun: 'Effort', medallion: 'SV',
    coverImage: cover('service-sprints'),
    coverGradient: 'linear-gradient(168deg,#f4b860,#4a7d6d)',
    howToPlay: 'Draw one card and commit to it before the next Feast.',
  },
  {
    deckId: 'future-visions', sortOrder: 20, category: 'Discussion',
    name: 'Future Visions',
    description: 'Imagine tomorrow and dream out loud together',
    scoreNoun: 'Imagination', medallion: 'FV',
    coverImage: cover('future-visions'),
    coverGradient: 'linear-gradient(168deg,#6a5ae0,#41c7b9)',
  },
];

/**
 * The full catalog the repository seeds (FR-32.1): the 20 game decks
 * (collection 'game', applied here in ONE place so the v0 literals stay
 * verbatim) followed by the 19 feast decks (sortOrder 21–39). GSI1 ordering
 * and every existing access pattern are unchanged.
 */
export const DECKS: Deck[] = [
  ...GAME_DECKS.map((deck): Deck => ({ ...deck, collection: 'game' })),
  ...FEAST_DECKS,
];
