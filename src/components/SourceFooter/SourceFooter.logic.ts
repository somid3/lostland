/**
 * SourceFooter logic — pure and server-safe: the link to the source-code
 * page, in the page's language. The line has no state, so it never needs
 * 'use client'.
 */
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { aboutHref, sourceHref } from '@/lib/routes';
import type { SourceFooterLink, SourceFooterLinks } from './SourceFooter.types';

/** "Download source code" → /[locale]/source. */
export function sourceFooterLink(locale: Locale): SourceFooterLink {
  return { href: sourceHref(locale), label: getDictionary(locale).source.footerLink };
}

/** "About" → /[locale]/about: the only way to the About page. */
export function aboutFooterLink(locale: Locale): SourceFooterLink {
  return { href: aboutHref(locale), label: getDictionary(locale).about.footerLink };
}

/** The line's two links, "About" first. */
export function footerLinks(locale: Locale): SourceFooterLinks {
  return { about: aboutFooterLink(locale), source: sourceFooterLink(locale) };
}
