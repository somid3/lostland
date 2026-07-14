/** Props for NotFoundScreen — the localized 404 (FR-10.1, FR-17.2). */
import type { Locale } from '@/i18n/config';

export interface NotFoundScreenProps {
  /** Locale recovered from the URL by the not-found boundary. */
  locale: Locale;
}
