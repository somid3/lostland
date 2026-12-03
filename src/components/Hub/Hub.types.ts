/**
 * Hub types — the v4 section landing at /[locale] (FR-41.1).
 */
import type { Locale } from '@/i18n/config';

export interface HubProps {
  locale: Locale;
}

/** One fully-derived entry card — the TSX renders it verbatim. */
export interface HubCard {
  /** Section id — also picks the card's abstract grayscale art. */
  id: 'feast-cards' | 'meditation' | 'daily';
  /** Optional small uppercase kicker (the counter's "A devotional aid"). */
  kicker: string | null;
  /** Section name (a stable coined name in every locale). */
  title: string;
  /** 5–10 word localized description (FR-41.1). */
  description: string;
  /** The "Open the …" call-to-action label. */
  enter: string;
  href: string;
}
