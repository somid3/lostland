/**
 * Feast Cards — dictionary resolver (FR-17.4).
 *
 * Synchronous on purpose: seven dictionaries totalling a few KB are cheaper
 * bundled than code-split, and client components (FlipCard, slider, chips…)
 * can localize without async plumbing. Missing-locale requests fall back to
 * English — a render must never crash or show a raw key (FR-17.4).
 *
 * v2 (FR-21.1): pt / hi / ar / sr registered — one import + one map entry
 * each, exactly as the localization plan promised.
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { en } from '@/i18n/dictionaries/en';
import { es } from '@/i18n/dictionaries/es';
import { fa } from '@/i18n/dictionaries/fa';
import { pt } from '@/i18n/dictionaries/pt';
import { hi } from '@/i18n/dictionaries/hi';
import { ar } from '@/i18n/dictionaries/ar';
import { sr } from '@/i18n/dictionaries/sr';

const DICTIONARIES: Record<Locale, Dictionary> = { en, es, fa, pt, hi, ar, sr };

/** UI strings for a locale; unknown input degrades to English. */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? en;
}
