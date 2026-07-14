/**
 * Quote Quest — 15 cards (Knowledge, score noun: Obscurity).
 * 1 = everyone knows it, 10 = rare gem. Trivia format per content rule 4:
 * the answer is embedded as "(Answer: ...)". Only well-known, accurately
 * attributed passages are used (content rule 6). Catalog examples verbatim.
 */
import type { SeedCard } from '@/lib/types';

export const quoteQuestCards: SeedCard[] = [
  { cardId: 'quote-quest-001', prompt: "'The earth is but one country and mankind its citizens.' Who revealed it? (Answer: Bahá'u'lláh)", score: 1 },
  { cardId: 'quote-quest-002', prompt: "'Ye are the fruits of one tree, and the leaves of one branch.' Who wrote it? (Answer: Bahá'u'lláh)", score: 2 },
  { cardId: 'quote-quest-003', prompt: "'Is there any Remover of difficulties save God?' Who revealed this prayer? (Answer: the Báb)", score: 2 },
  { cardId: 'quote-quest-004', prompt: "'O God, guide me, protect me...' — whose beloved children's prayer is this? (Answer: 'Abdu'l-Bahá)", score: 2 },
  { cardId: 'quote-quest-005', prompt: "'So powerful is the light of unity that it can illuminate the whole earth.' Source? (Answer: Bahá'u'lláh)", score: 3 },
  { cardId: 'quote-quest-006', prompt: "'Blessed is the spot... where mention of God hath been made.' Source? (Answer: Bahá'u'lláh)", score: 3 },
  { cardId: 'quote-quest-007', prompt: "'The best beloved of all things in My sight is Justice.' From which book? (Answer: the Hidden Words)", score: 4 },
  { cardId: 'quote-quest-008', prompt: "'O Son of Spirit! Noble have I created thee...' From which book? (Answer: the Hidden Words)", score: 4 },
  { cardId: 'quote-quest-009', prompt: "'Truthfulness is the foundation of all human virtues.' Who taught this? (Answer: 'Abdu'l-Bahá)", score: 5 },
  { cardId: 'quote-quest-010', prompt: "'The world of humanity has two wings — one is women and one is men.' Who said it? (Answer: 'Abdu'l-Bahá)", score: 5 },
  { cardId: 'quote-quest-011', prompt: "'Regard man as a mine rich in gems of inestimable value.' Who revealed it? (Answer: Bahá'u'lláh)", score: 6 },
  { cardId: 'quote-quest-012', prompt: "'Consort with the followers of all religions in a spirit of friendliness...' Source? (Answer: Bahá'u'lláh)", score: 7 },
  { cardId: 'quote-quest-013', prompt: "'Knowledge is as wings to man's life, and a ladder for his ascent.' Source? (Answer: Bahá'u'lláh)", score: 7 },
  { cardId: 'quote-quest-014', prompt: "'Let your vision be world-embracing...' Who counseled this? (Answer: Bahá'u'lláh)", score: 8 },
  { cardId: 'quote-quest-015', prompt: "Who called work done in the spirit of service a form of worship? (Answer: 'Abdu'l-Bahá)", score: 9 },
];
