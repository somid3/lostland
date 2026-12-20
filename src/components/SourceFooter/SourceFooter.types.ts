/** SourceFooter — types for the quiet line at the bottom of every page:
 *  the wordmark, "About" and "Download code". */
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

/** The line's links. */
export interface SourceFooterLinks {
  /** The "Lostland" wordmark, leading home. */
  home: SourceFooterLink;
  about: SourceFooterLink;
  source: SourceFooterLink;
}
