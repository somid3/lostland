/**
 * SourceFooter logic — pure and server-safe: the link to the source-code
 * page, in the page's language. The line has no state, so it never needs
 * 'use client'.
 */
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { sourceHref } from '@/lib/routes';
import type { SourceFooterLink } from './SourceFooter.types';

/** "Download source code" → /[locale]/source. */
export function sourceFooterLink(locale: Locale): SourceFooterLink {
  return { href: sourceHref(locale), label: getDictionary(locale).source.footerLink };
}
