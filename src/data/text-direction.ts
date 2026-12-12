/**
 * Which way a language is written, from its BCP 47 tag. Plain code (no
 * imports), so the build scripts can use it too.
 */

/** Languages written right to left (a text's lang may be any of these). */
const RTL = new Set(['ar', 'fa', 'ur', 'he', 'ps', 'ckb', 'yi', 'dv']);

export const dirOf = (lang: string): 'ltr' | 'rtl' => (RTL.has(lang.split('-')[0]) ? 'rtl' : 'ltr');
