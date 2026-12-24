/**
 * Lostland — each country's main language, used to guess a first-time
 * visitor's language from the country of their IP address (src/proxy.ts).
 *
 * Keys are ISO 3166-1 alpha-2 codes (the form of Vercel's
 * `x-vercel-ip-country` header), every assigned code plus XK (Kosovo),
 * which IP databases use. Values are lowercase BCP 47 tags. Only Chinese
 * carries its script (zh-hans, zh-hant): a reader of one may not read
 * the other.
 *
 * A country's main language is Unicode CLDR's likely language for it
 * (what `new Intl.Locale('und-KE').maximize()` gives), except where CLDR
 * picks a language that is mostly spoken over the one the country reads
 * and writes in, or where its pick would show the site in a language
 * most visitors can't read:
 *   PY es, not gn (Guaraní)   SS en, not ar   TD fr, not ar   KM fr, not ar
 *   UG en, not sw   BV nb, not no (as Norway)
 *
 * Plain data with type-only imports, so scripts can load it as well.
 */
import type { Locale } from './config';

/** Main language → the countries whose main language it is. */
const COUNTRIES_BY_LANGUAGE: Record<string, string> = {
  // The site's first seven languages. A visitor from a country whose main
  // language is any site language (these, or one further down such as fr,
  // de or ja: see LOCALE_CODES) sees the site in it.
  en: `AG AI AQ AU BB BM BS BW BZ CA CK CX DM FJ FK FM GB GD GG GI GM GS GU GY
       HM IE IM IO JE JM KI KN KY LC LR MH MP MS MW NF NG NR NU NZ PN SB SG SH
       SL SS SX SZ TC TT UG UM US VC VG VI ZA ZM`,
  es: 'AR BO CL CO CR CU DO EC ES GQ GT HN MX NI PA PE PR PY SV UY VE',
  fa: 'AF IR',
  pt: 'AO BR CV GW MZ PT ST TL',
  hi: 'IN',
  ar: 'AE BH DZ EG EH IQ JO KW LB LY MA MR OM PS QA SA SD SY TN YE',
  sr: 'ME RS',

  // Every other language. Where one is not a site language, Daily may still
  // read in it; the site itself falls back to the browser's languages, then
  // English.
  af: 'NA',
  ak: 'GH',
  am: 'ET',
  az: 'AZ',
  bg: 'BG',
  bi: 'VU',
  bm: 'ML',
  bn: 'BD',
  bs: 'BA',
  ca: 'AD',
  cs: 'CZ',
  da: 'DK',
  de: 'AT CH DE LI',
  dv: 'MV',
  dz: 'BT',
  el: 'CY GR',
  et: 'EE',
  fi: 'FI',
  fil: 'PH',
  fo: 'FO',
  fr: `BF BJ BL CD CG CI CM DJ FR GA GF GN GP KM LU MC MF MQ MU NC PF PM RE SC
       TD TF TG WF YT`,
  ha: 'NE',
  he: 'IL',
  hr: 'HR',
  ht: 'HT',
  hu: 'HU',
  hy: 'AM',
  id: 'ID',
  is: 'IS',
  it: 'IT SM VA',
  ja: 'JP',
  ka: 'GE',
  kl: 'GL',
  km: 'KH',
  ko: 'KP KR',
  ky: 'KG',
  lo: 'LA',
  lt: 'LT',
  lv: 'LV',
  mg: 'MG',
  mk: 'MK',
  mn: 'MN',
  ms: 'BN CC MY',
  mt: 'MT',
  my: 'MM',
  nb: 'BV NO SJ',
  ne: 'NP',
  nl: 'AW BE NL SR',
  pap: 'BQ CW',
  pau: 'PW',
  pl: 'PL',
  rn: 'BI',
  ro: 'MD RO',
  ru: 'BY KZ RU',
  rw: 'RW',
  sg: 'CF',
  si: 'LK',
  sk: 'SK',
  sl: 'SI',
  sm: 'AS WS',
  sn: 'ZW',
  so: 'SO',
  sq: 'AL XK',
  st: 'LS',
  sv: 'AX SE',
  sw: 'KE TZ',
  tg: 'TJ',
  th: 'TH',
  ti: 'ER',
  tk: 'TM',
  tkl: 'TK',
  to: 'TO',
  tpi: 'PG',
  tr: 'TR',
  tvl: 'TV',
  uk: 'UA',
  ur: 'PK',
  uz: 'UZ',
  vi: 'VN',
  wo: 'SN',
  'zh-hans': 'CN',
  'zh-hant': 'HK MO TW',
};

/**
 * Countries whose main language is one of the site's and where many also
 * read another of them. When the browser asks for that one first, the
 * visitor gets it; otherwise the main language.
 */
const ALSO_READ: Record<string, readonly Locale[]> = {
  US: ['es'],
  PR: ['en'],
  BZ: ['es'],
  GI: ['es'],
  // India: the browser picks Hindi or English, Hindi when it names neither
  // (the owner's decision, December 2026; most Indian phones ask for English).
  // The same goes for India's other languages the site has: a phone set to
  // Tamil gets Tamil.
  IN: ['en', 'bn', 'mr', 'te', 'ta', 'pa', 'gu', 'ur'],
  FJ: ['hi'],
  // Where English (or French) is the language of school and the web beside
  // the main one, the browser picks between them.
  PK: ['en'],
  PH: ['en'],
  KE: ['en'],
  TZ: ['en'],
  NE: ['fr'],
  CA: ['fr'],
  CH: ['fr', 'it'],
  SG: ['zh', 'ta'],
  SS: ['ar'],
  // Gulf states, where most residents come from abroad, and Lebanon.
  AE: ['en'],
  BH: ['en'],
  KW: ['en'],
  OM: ['en'],
  QA: ['en'],
  SA: ['en'],
  LB: ['en'],
};

const MAIN_LANGUAGE = new Map<string, string>(
  Object.entries(COUNTRIES_BY_LANGUAGE).flatMap(([language, countries]) =>
    countries
      .trim()
      .split(/\s+/)
      .map((country): [string, string] => [country, language]),
  ),
);

/** The country's main language (lowercase BCP 47), or undefined for an unknown code. */
export function countryLanguage(country: string): string | undefined {
  return MAIN_LANGUAGE.get(country);
}

/** The site's other languages widely read in the country (see ALSO_READ). */
export function alsoRead(country: string): readonly Locale[] {
  return ALSO_READ[country] ?? [];
}

/** Every country code listed, for checks. */
export const COUNTRY_CODES: readonly string[] = [...MAIN_LANGUAGE.keys()];
