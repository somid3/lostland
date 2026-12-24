#!/usr/bin/env node
/**
 * Music — writes src/data/music/language-names.json: every sung language in
 * the catalog, named in each of the site's languages.
 *
 * Why a file and not Intl.DisplayNames at render time: Node and each browser
 * ship different language data (Node says "Swati", Chrome "siSwati"), so a
 * name computed on the server and again in the browser can differ and break
 * hydration. One table, read by both, always agrees.
 *
 * It names the languages of the hand-made songs (catalog.json) and of the
 * songs found on YouTube (youtube.json). Run after either changes:
 *   node scripts/build-language-names.mjs
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CATALOG = path.join(ROOT, 'src', 'data', 'music', 'catalog.json');
const YOUTUBE = path.join(ROOT, 'src', 'data', 'music', 'youtube.json');
const OUT = path.join(ROOT, 'src', 'data', 'music', 'language-names.json');

/** The site's languages, as Intl tags (keep in step with src/i18n/config.ts). */
const LOCALES = { en: 'en', es: 'es', fa: 'fa', pt: 'pt', hi: 'hi', ar: 'ar', sr: 'sr-Latn', zh: 'zh-Hans', fr: 'fr', ur: 'ur', ru: 'ru', bn: 'bn', id: 'id', de: 'de', ja: 'ja', mr: 'mr', tr: 'tr', te: 'te', ta: 'ta', vi: 'vi', fil: 'fil', ko: 'ko', ha: 'ha', sw: 'sw', it: 'it', gu: 'gu', pa: 'pa' };

/** Each language's own name, for the few Intl does not name. */
const AUTONYMS = {
  bi: 'Bislama', ss: 'siSwati', xh: 'isiXhosa', lo: 'ລາວ', cy: 'Cymraeg', ne: 'नेपाली', sw: 'Kiswahili', zu: 'isiZulu',
};

const { songs } = JSON.parse(readFileSync(CATALOG, 'utf8'));
const youtube = existsSync(YOUTUBE) ? JSON.parse(readFileSync(YOUTUBE, 'utf8')) : { rows: [] };
/* a YouTube row keeps its languages as one string, "fa+ar" */
const codes = [
  ...new Set([...songs.map((s) => s.lang), ...youtube.rows.flatMap((r) => r[4].split('+'))].filter(Boolean)),
].sort();

const table = {};
for (const [locale, tag] of Object.entries(LOCALES)) {
  const names = new Intl.DisplayNames([tag], { type: 'language' });
  table[locale] = {};
  for (const code of codes) {
    let name;
    try { name = names.of(code); } catch { name = undefined; }
    if (!name || name === code) name = AUTONYMS[code] ?? code;
    else name = name.charAt(0).toLocaleUpperCase(tag) + name.slice(1);
    table[locale][code] = name;
  }
}

writeFileSync(OUT, JSON.stringify(table, null, 1) + '\n');
console.log(`language-names.json: ${codes.length} languages × ${Object.keys(LOCALES).length} site languages`);
