/**
 * FlagButton types — the tiny flag beside a passage, song or card.
 */
import type { Locale } from '@/i18n/config';
import type { FlagTarget } from '@/lib/flag';

export interface FlagButtonProps {
  locale: Locale;
  /** What is flagged; the page it is on is added by the button. */
  target: Omit<FlagTarget, 'from'>;
  /** The id of the element it sits in, so the form can link back to it. */
  anchor?: string;
  /** Extra classes from the section it sits in. */
  className?: string;
}
