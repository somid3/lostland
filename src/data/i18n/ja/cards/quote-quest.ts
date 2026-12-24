/**
 * Feast Cards — Japanese prompts for quote-quest.
 * cardId keys are locale-invariant; a missing card falls back to English.
 * Sacred quotations stay in English, verbatim; only the question and answer are Japanese.
 */
import type { DeckCardTranslations } from '@/lib/types';

// Trivia: the "(Answer: …)" marker is kept literally; only the answer inside is translated.
export const quoteQuestCardsJa: DeckCardTranslations = {
  'quote-quest-001': '「The earth is but one country and mankind its citizens.」これを啓示したのは誰ですか？ (Answer: バハオラ)',
  'quote-quest-002': '「Ye are the fruits of one tree, and the leaves of one branch.」これを書いたのは誰ですか？ (Answer: バハオラ)',
  'quote-quest-003': '「Is there any Remover of difficulties save God?」この祈りを啓示したのは誰ですか？ (Answer: バブ)',
  'quote-quest-004': '「O God, guide me, protect me...」親しまれているこの子供の祈りは誰のものですか？ (Answer: アブドル・バハ)',
  'quote-quest-005': '「So powerful is the light of unity that it can illuminate the whole earth.」誰の言葉ですか？ (Answer: バハオラ)',
  'quote-quest-006': '「Blessed is the spot... where mention of God hath been made.」誰の言葉ですか？ (Answer: バハオラ)',
  'quote-quest-007': '「The best beloved of all things in My sight is Justice.」どの書の言葉ですか？ (Answer: 『隠された言葉』)',
  'quote-quest-008': '「O Son of Spirit! Noble have I created thee...」どの書の言葉ですか？ (Answer: 『隠された言葉』)',
  'quote-quest-009': '「Truthfulness is the foundation of all human virtues.」これを教えたのは誰ですか？ (Answer: アブドル・バハ)',
  'quote-quest-010': '「The world of humanity has two wings — one is women and one is men.」誰の言葉ですか？ (Answer: アブドル・バハ)',
  'quote-quest-011': '「Regard man as a mine rich in gems of inestimable value.」これを啓示したのは誰ですか？ (Answer: バハオラ)',
  'quote-quest-012': '「Consort with the followers of all religions in a spirit of friendliness...」誰の言葉ですか？ (Answer: バハオラ)',
  'quote-quest-013': "「Knowledge is as wings to man's life, and a ladder for his ascent.」誰の言葉ですか？ (Answer: バハオラ)",
  'quote-quest-014': '「Let your vision be world-embracing...」この勧告をしたのは誰ですか？ (Answer: バハオラ)',
  'quote-quest-015': '奉仕の精神で行う仕事は礼拝の一つである、と述べたのは誰ですか？ (Answer: アブドル・バハ)',
};
