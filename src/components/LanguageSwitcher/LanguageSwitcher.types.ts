/** Props for LanguageSwitcher — the compact locale popover (FR-17.3). */
import type { Locale } from '@/i18n/config';

export interface LanguageSwitcherProps {
  /** The locale currently rendered (bolded + ✓ in the menu). */
  locale: Locale;
  /** Localized aria-label for the trigger ("Language"). */
  label: string;
}
