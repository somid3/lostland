/**
 * Every language's interface text, for the server only. Never import this
 * from a client component: it would put all the languages in the browser's
 * download. Server pages read from here; importing it also fills
 * get-dictionary's table, for shared components rendered on the server.
 */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';
import { registerDictionary } from '@/i18n/get-dictionary';
import { en } from '@/i18n/dictionaries/en';
import { es } from '@/i18n/dictionaries/es';
import { fa } from '@/i18n/dictionaries/fa';
import { pt } from '@/i18n/dictionaries/pt';
import { hi } from '@/i18n/dictionaries/hi';
import { ar } from '@/i18n/dictionaries/ar';
import { sr } from '@/i18n/dictionaries/sr';
import { zh } from '@/i18n/dictionaries/zh';
import { fr } from '@/i18n/dictionaries/fr';
import { ur } from '@/i18n/dictionaries/ur';
import { ru } from '@/i18n/dictionaries/ru';
import { bn } from '@/i18n/dictionaries/bn';
import { id } from '@/i18n/dictionaries/id';
import { de } from '@/i18n/dictionaries/de';
import { ja } from '@/i18n/dictionaries/ja';
import { mr } from '@/i18n/dictionaries/mr';
import { tr } from '@/i18n/dictionaries/tr';
import { te } from '@/i18n/dictionaries/te';
import { ta } from '@/i18n/dictionaries/ta';
import { vi } from '@/i18n/dictionaries/vi';
import { fil } from '@/i18n/dictionaries/fil';
import { ko } from '@/i18n/dictionaries/ko';
import { ha } from '@/i18n/dictionaries/ha';
import { sw } from '@/i18n/dictionaries/sw';
import { it } from '@/i18n/dictionaries/it';
import { gu } from '@/i18n/dictionaries/gu';
import { pa } from '@/i18n/dictionaries/pa';

const DICTIONARIES: Record<Locale, Dictionary> = { en, es, fa, pt, hi, ar, sr, zh, fr, ur, ru, bn, id, de, ja, mr, tr, te, ta, vi, fil, ko, ha, sw, it, gu, pa };

for (const [locale, dictionary] of Object.entries(DICTIONARIES)) {
  registerDictionary(locale as Locale, dictionary);
}

/** UI strings for a locale; unknown input degrades to English. */
export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale] ?? en;
}
