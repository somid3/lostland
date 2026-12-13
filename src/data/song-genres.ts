/**
 * Song genres, as Apple Music files the recordings (daily-songs.ts reads
 * each one from the recording's Apple Music page), named in every site
 * language for the Listen card.
 *
 * Apple's "Worldwide" shows as World music. Apple files a few prayer songs
 * under "Christian"; they show as Religious.
 */
import type { Locale } from '@/i18n/config';

export const SONG_GENRES = [
  'world',
  'inspirational',
  'religious',
  'folk',
  'alternative-folk',
  'singer-songwriter',
  'new-age',
  'rnb-soul',
  'alternative',
  'childrens',
] as const;
export type SongGenre = (typeof SONG_GENRES)[number];

const NAMES: Record<Locale, Record<SongGenre, string>> = {
  en: {
    world: 'World music',
    inspirational: 'Inspirational',
    religious: 'Religious',
    folk: 'Folk',
    'alternative-folk': 'Alternative folk',
    'singer-songwriter': 'Singer-songwriter',
    'new-age': 'New age',
    'rnb-soul': 'R&B and soul',
    alternative: 'Alternative',
    childrens: 'Children’s music',
  },
  es: {
    world: 'Música del mundo',
    inspirational: 'Inspiracional',
    religious: 'Religiosa',
    folk: 'Folk',
    'alternative-folk': 'Folk alternativo',
    'singer-songwriter': 'Cantautor',
    'new-age': 'New age',
    'rnb-soul': 'R&B y soul',
    alternative: 'Alternativa',
    childrens: 'Música infantil',
  },
  fa: {
    world: 'موسیقی جهان',
    inspirational: 'الهام‌بخش',
    religious: 'مذهبی',
    folk: 'فولک',
    'alternative-folk': 'فولک آلترناتیو',
    'singer-songwriter': 'خواننده و ترانه‌سرا',
    'new-age': 'نیو ایج',
    'rnb-soul': 'آر اند بی و سول',
    alternative: 'آلترناتیو',
    childrens: 'موسیقی کودک',
  },
  pt: {
    world: 'World music',
    inspirational: 'Inspiracional',
    religious: 'Religiosa',
    folk: 'Folk',
    'alternative-folk': 'Folk alternativo',
    'singer-songwriter': 'Cantor e compositor',
    'new-age': 'New age',
    'rnb-soul': 'R&B e soul',
    alternative: 'Alternativa',
    childrens: 'Música infantil',
  },
  hi: {
    world: 'विश्व संगीत',
    inspirational: 'प्रेरणादायक',
    religious: 'धार्मिक',
    folk: 'फ़ोक',
    'alternative-folk': 'ऑल्टरनेटिव फ़ोक',
    'singer-songwriter': 'गायक-गीतकार',
    'new-age': 'न्यू एज',
    'rnb-soul': 'आर एंड बी और सोल',
    alternative: 'ऑल्टरनेटिव',
    childrens: 'बच्चों का संगीत',
  },
  ar: {
    world: 'موسيقى العالم',
    inspirational: 'ملهمة',
    religious: 'دينية',
    folk: 'فولك',
    'alternative-folk': 'فولك بديل',
    'singer-songwriter': 'مغنٍّ وكاتب أغانٍ',
    'new-age': 'نيو إيج',
    'rnb-soul': 'آر أند بي وسول',
    alternative: 'بديلة',
    childrens: 'موسيقى الأطفال',
  },
  sr: {
    world: 'Svetska muzika',
    inspirational: 'Inspirativna',
    religious: 'Religiozna',
    folk: 'Folk',
    'alternative-folk': 'Alternativni folk',
    'singer-songwriter': 'Kantautorska',
    'new-age': 'Nju ejdž',
    'rnb-soul': 'R&B i soul',
    alternative: 'Alternativna',
    childrens: 'Dečja muzika',
  },
};

/** A genre's name in the site language. */
export const genreName = (genre: SongGenre, locale: Locale): string => NAMES[locale][genre];
