/**
 * Daily — the languages its quotes and prayers can be read in, each with
 * the official source its texts come from.
 *
 * Every language here has its own year of texts in
 * public/data/daily/<code>/ (built by scripts/build-daily.mjs) and is
 * offered in Daily's "Read in" menu under its own name. The reading
 * language is chosen apart from the site's language.
 *
 * Sources are official only: the Bahá'í World Centre (bahai.org/library
 * and its language editions), a National Spiritual Assembly, or its
 * publishing trust. Texts are taken verbatim; each card credits its
 * source with a link, and the share image carries the notice.
 *
 * Plain data (no imports), so the build scripts can read it too.
 */

/** Where a language's texts come from, as the page and share image credit it. */
export interface DailyCredit {
  /** The library's own name, in its language. */
  name: string;
  /** Who publishes it (the institution behind the site). */
  publisher: string;
  url: string;
  /** Short form of the address, for the share image ("bahai.org/library"). */
  label: string;
  /** The copyright line, as the source gives it. */
  notice: string;
}

export interface DailyLanguage {
  /** BCP 47 code: the data folder and the texts' lang attribute. */
  code: string;
  /** The language's own name, as the "Read in" menu shows it. */
  name: string;
  dir: 'ltr' | 'rtl';
  /** The credit most of its texts carry. */
  credit: string;
  credits: Record<string, DailyCredit>;
  /** Varies the language's own shuffles (its days not shared with English). */
  seed?: number;
}

const BIC = 'Copyright © Bahá’í International Community';

export const DAILY_LANGUAGES: DailyLanguage[] = [
  {
    code: 'en',
    name: 'English',
    dir: 'ltr',
    credit: 'bahai-org',
    credits: {
      'bahai-org': { name: 'Bahá’í Reference Library', publisher: 'Bahá’í International Community', url: 'https://www.bahai.org/library/', label: 'bahai.org/library', notice: BIC },
    },
  },
  {
    code: 'fa',
    name: 'فارسی',
    dir: 'rtl',
    credit: 'bahai-org-fa',
    credits: {
      'bahai-org-fa': { name: 'کتابخانهٔ مراجع بهائی', publisher: 'Bahá’í International Community', url: 'https://www.bahai.org/fa/library/', label: 'bahai.org/fa/library', notice: BIC },
    },
  },
  {
    code: 'ar',
    name: 'العربية',
    dir: 'rtl',
    credit: 'bahai-org-fa',
    credits: {
      'bahai-org-fa': { name: 'کتابخانهٔ مراجع بهائی', publisher: 'Bahá’í International Community', url: 'https://www.bahai.org/fa/library/', label: 'bahai.org/fa/library', notice: BIC },
      'bahai-ref-ar': { name: 'مكتبة المراجع البهائية', publisher: 'Bahá’í International Community', url: 'https://reference.bahai.org/ar/', label: 'reference.bahai.org/ar', notice: 'حقوق النشر محفوظة. الجامعة البهائية العالمية' },
    },
  },
  {
    code: 'es',
    name: 'Español',
    dir: 'ltr',
    credit: 'bibliotecabahai-es',
    credits: {
      'bibliotecabahai-es': { name: 'Biblioteca Bahá’í', publisher: 'Asamblea Espiritual Nacional de los Bahá’ís de España', url: 'https://www.bibliotecabahai.es/', label: 'bibliotecabahai.es', notice: '© Biblioteca Bahá’í' },
      'panel-es': { name: 'Panel Internacional de Traducción al Español', publisher: 'Bahá’í International Community', url: 'https://www.bahaipanel.org/', label: 'bahaipanel.org', notice: BIC },
    },
  },
  {
    code: 'pt',
    name: 'Português',
    dir: 'ltr',
    credit: 'bahai-org-br',
    credits: {
      // its Biblioteca Virtual and prayer pages (scripts/daily/pt.mjs); the site gives no other notice
      'bahai-org-br': { name: 'Biblioteca Virtual Bahá’í', publisher: 'Assembleia Espiritual Nacional dos Bahá’ís do Brasil', url: 'https://bahai.org.br/biblioteca-virtual/', label: 'bahai.org.br', notice: '© TODOS OS DIREITOS RESERVADOS' },
    },
  },
  {
    code: 'hi',
    name: 'हिन्दी',
    dir: 'ltr',
    credit: 'bahai-in',
    credits: {
      // as library.bahai.in names itself and its publisher (page title, footer)
      'bahai-in': { name: 'बहाई लेखों का संग्रह', publisher: 'भारत के बहाइयों की राष्ट्रिय आध्यात्मिक सभा', url: 'https://library.bahai.in/', label: 'library.bahai.in', notice: '© २०२१ भारत के बहाइयों की राष्ट्रिय आध्यात्मिक सभा' },
    },
  },
];

/** Languages written right to left (a text's lang may be any of these). */
const RTL = new Set(['ar', 'fa', 'ur', 'he', 'ps', 'ckb', 'yi', 'dv']);
export const dirOf = (lang: string): 'ltr' | 'rtl' => (RTL.has(lang.split('-')[0]) ? 'rtl' : 'ltr');

export const dailyLanguage = (code: string): DailyLanguage | undefined => DAILY_LANGUAGES.find((l) => l.code === code);
