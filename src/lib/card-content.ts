/**
 * Feast Cards — card content parsing (cleaner H-2; powers two-tap trivia,
 * FR-16). Adopted verbatim from v0/nextjs-cleaner/refactored-examples.
 *
 * FR-5.4 keeps trivia answers embedded in the authored prompt text
 * ("Question? (Answer: ...)"). That format is perfect for a read-aloud host
 * but not for pass-the-phone play, where the flipper sees the answer the
 * same instant as the question. Instead of migrating 83 data rows, the
 * repository calls splitPromptAnswer() ONCE per card at seed time; the UI
 * then renders `question` and reveals `answer` on a second tap.
 *
 * i18n note (FR-16.4/17.8): translated prompts keep the LITERAL
 * "(Answer: …)" machine marker — only the answer text inside is translated —
 * so this one regex parses every locale. The visible "Answer" eyebrow is a
 * dictionary string, never this marker.
 *
 * Verified against the v0 data set (2026-07-06): all 83 Knowledge-deck cards
 * match the pattern; none of the other 234 cards contain "(Answer:" — so
 * there are no false positives and no misses.
 */

/**
 * Matches "<question> (Answer: <answer>)" where the parenthesized answer is
 * the tail of the prompt. Lazy question + greedy answer means an answer may
 * itself contain punctuation up to the final closing parenthesis.
 */
const EMBEDDED_ANSWER = /^(.*?)\s*\(Answer:\s*(.+)\)\s*$/s;

/** Result of splitting one authored prompt. */
export interface SplitPrompt {
  /** The prompt with any embedded answer removed (= prompt when none). */
  question: string;
  /** The extracted answer, present only when the prompt embeds one. */
  answer?: string;
}

/**
 * Split an authored prompt into question + optional answer.
 * Examples:
 *   "In what year did the Báb declare His mission? (Answer: 1844)"
 *     → { question: "In what year did the Báb declare His mission?",
 *         answer: "1844" }
 *   "Share the oldest photo on your phone you're happy to show around"
 *     → { question: <unchanged>, answer: undefined }
 */
export function splitPromptAnswer(prompt: string): SplitPrompt {
  const match = prompt.match(EMBEDDED_ANSWER);
  if (!match) return { question: prompt };
  return { question: match[1], answer: match[2] };
}
