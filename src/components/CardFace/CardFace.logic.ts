/**
 * CardFace logic — typography policy for the content face.
 * Pure helpers, no hook: CardFace is stateless and server-safe (the 404
 * page renders it), and React hooks are illegal there (cleaner D-2 rule
 * for server-compatible components).
 */

/**
 * Prompts longer than this step down 19px → 17px (design-tokens-v1 §2).
 * Verified to hold to 180 characters — the translation soft cap (FR-17.9).
 */
export const LONG_PROMPT_CHARS = 110;

/** True → the face renders its prompt at the smaller size (.is-long). */
export function isLongPrompt(prompt: string): boolean {
  return prompt.length > LONG_PROMPT_CHARS;
}
