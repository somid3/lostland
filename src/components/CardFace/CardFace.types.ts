/** Props for CardFace — the grayscale content face of a card (FR-3.2/3.5). */

export interface CardFaceProps {
  /** Small-caps strip at the top (deck name; "Feast Cards" on the 404 card). */
  title: string;
  /** Main text of the face (a card's QUESTION, or the 404 joke line). */
  prompt: string;
  /**
   * Pre-formatted, localized score corner text, e.g. "Spiciness: 7" /
   * «تندی: ۷» — built with i18n/format.formatScoreCorner (FR-17.6).
   */
  scoreText: string;
  /** Trivia answer (localized). Absent on the 234 non-trivia cards (FR-16.2). */
  answer?: string;
  /** Whether the answer block is unfolded (session state, FR-16.3). */
  answerShown?: boolean;
  /** Second-tap handler; never flips the card (FR-16.3). */
  onShowAnswer?: () => void;
  /** Localized "Show answer" button label (FR-16.5). */
  showAnswerLabel?: string;
  /** Localized "ANSWER" eyebrow above the revealed text. */
  answerEyebrow?: string;
  /**
   * The card's own number, pre-formatted and localized ("No. 12" / «شمارهٔ ۱۲»),
   * printed small in the bottom inline-start corner. Omitted → no number.
   */
  numberText?: string;
  /**
   * False while the face is on the hidden side of a face-down card: the
   * whole face is aria-hidden and its button leaves the tab order (FR-3.3).
   */
  interactive?: boolean;
}
