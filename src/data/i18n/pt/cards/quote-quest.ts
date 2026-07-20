/**
 * Feast Cards — Portuguese prompts for Quote Quest (FR-21.2, FR-21.6).
 * Sacred quotations follow localization-plan-v2 §4: NEVER machine-invent
 * scripture. No Portuguese rendering was confidently known verbatim, so ALL
 * 15 quotations stay in English inside a Portuguese frame (the honest choice
 * the plan prescribes). The "(Answer: …)" marker is kept literally (FR-16.4);
 * only the answer text is localized. Central-Figure names use the accented
 * Latin forms (Bahá'u'lláh, o Báb, 'Abdu'l-Bahá). cardId keys are invariant.
 */
import type { DeckCardTranslations } from '@/lib/types';

export const quoteQuestCardsPt: DeckCardTranslations = {
  'quote-quest-001': "«The earth is but one country and mankind its citizens.» Quem revelou estas palavras? (Answer: Bahá'u'lláh)",
  'quote-quest-002': "«Ye are the fruits of one tree, and the leaves of one branch.» Quem as escreveu? (Answer: Bahá'u'lláh)",
  'quote-quest-003': '«Is there any Remover of difficulties save God?» Quem revelou esta oração? (Answer: o Báb)',
  'quote-quest-004': "«O God, guide me, protect me...» — de quem é esta querida oração das crianças? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-005': "«So powerful is the light of unity that it can illuminate the whole earth.» Fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-006': "«Blessed is the spot... where mention of God hath been made.» Fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-007': '«The best beloved of all things in My sight is Justice.» De que livro vem? (Answer: as Palavras Ocultas)',
  'quote-quest-008': '«O Son of Spirit! Noble have I created thee...» De que livro vem? (Answer: as Palavras Ocultas)',
  'quote-quest-009': "«Truthfulness is the foundation of all human virtues.» Quem ensinou isto? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-010': "«The world of humanity has two wings — one is women and one is men.» Quem o disse? (Answer: 'Abdu'l-Bahá)",
  'quote-quest-011': "«Regard man as a mine rich in gems of inestimable value.» Quem revelou estas palavras? (Answer: Bahá'u'lláh)",
  'quote-quest-012': "«Consort with the followers of all religions in a spirit of friendliness...» Fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-013': "«Knowledge is as wings to man's life, and a ladder for his ascent.» Fonte? (Answer: Bahá'u'lláh)",
  'quote-quest-014': "«Let your vision be world-embracing...» Quem deu este conselho? (Answer: Bahá'u'lláh)",
  'quote-quest-015': "Quem chamou o trabalho feito em espírito de serviço uma forma de adoração? (Answer: 'Abdu'l-Bahá)",
};
