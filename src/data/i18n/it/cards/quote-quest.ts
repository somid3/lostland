/**
 * Feast Cards — Italian prompts for Quote Quest.
 * cardId keys are locale-invariant; a missing card falls back to English.
 * Sacred quotations stay in English, verbatim; only the frame and answer
 * are Italian.
 */
import type { DeckCardTranslations } from '@/lib/types';

// Trivia: the "(Answer: …)" marker is kept literally; only the answer inside is translated.
export const quoteQuestCardsIt: DeckCardTranslations = {
  'quote-quest-001': "«The earth is but one country and mankind its citizens.» Chi ha rivelato queste parole? (Answer: Bahá'u'lláh)",
  'quote-quest-002': "«Ye are the fruits of one tree, and the leaves of one branch.» Chi le ha scritte? (Answer: Bahá'u'lláh)",
  'quote-quest-003': '«Is there any Remover of difficulties save God?» Chi ha rivelato questa preghiera? (Answer: il Báb)',
  'quote-quest-004': "«O God, guide me, protect me...» Di chi è questa amata preghiera per bambini? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-005': "«So powerful is the light of unity that it can illuminate the whole earth.» Qual è la fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-006': "«Blessed is the spot... where mention of God hath been made.» Qual è la fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-007': '«The best beloved of all things in My sight is Justice.» Da quale libro è tratta? (Answer: le Parole Celate)',
  'quote-quest-008': '«O Son of Spirit! Noble have I created thee...» Da quale libro è tratta? (Answer: le Parole Celate)',
  'quote-quest-009': "«Truthfulness is the foundation of all human virtues.» Chi l'ha insegnato? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-010': "«The world of humanity has two wings — one is women and one is men.» Chi l'ha detto? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-011': "«Regard man as a mine rich in gems of inestimable value.» Chi ha rivelato queste parole? (Answer: Bahá'u'lláh)",
  'quote-quest-012': "«Consort with the followers of all religions in a spirit of friendliness...» Qual è la fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-013': "«Knowledge is as wings to man's life, and a ladder for his ascent.» Qual è la fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-014': "«Let your vision be world-embracing...» Chi ha dato questo consiglio? (Answer: Bahá'u'lláh)",
  'quote-quest-015': "Chi ha definito una forma di adorazione il lavoro svolto con spirito di servizio? (Answer: 'Abdu'l-Bahá)",
};
