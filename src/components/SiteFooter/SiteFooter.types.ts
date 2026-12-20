/** SiteFooter — types for the footer at the bottom of every page. */
import type { Locale } from '@/i18n/config';

export interface SiteFooterProps {
  /** The page's language: every word and link in the footer follows it. */
  locale: Locale;
}

