/** SourceFooter — types for the quiet line at the bottom of every page:
 *  "About" and "Download source code". */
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

/** Both of the line's links. */
export interface SourceFooterLinks {
  about: SourceFooterLink;
  source: SourceFooterLink;
}
