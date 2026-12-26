/** Props for LanguageSwitcher — the compact locale popover (FR-17.3). */
import type { Locale } from '@/i18n/config';

export interface LanguageSwitcherProps {
  /** The locale currently rendered (bolded + ✓ in the menu). */
  locale: Locale;
  /** Localized aria-label for the trigger ("Language"). */
  label: string;
  /** Screen-reader name of the group of languages picked before ("Recently used"). */
  recentLabel: string;
  /** Screen-reader name of the group of the other languages ("All languages"). */
  allLabel: string;
  /** Name of the × beside a language picked before; {name} is the language ("Remove {name}"). */
  removeLabel: string;
}
