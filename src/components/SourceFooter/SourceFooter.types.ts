/** SourceFooter — types for the quiet "Download source code" line at the
 *  bottom of every page. */
import type { Locale } from '@/i18n/config';

export interface SourceFooterProps {
  /** The page's language: the line's words and its link follow it. */
  locale: Locale;
}

/** The line's one link, ready to render. */
export interface SourceFooterLink {
  href: string;
  label: string;
}
