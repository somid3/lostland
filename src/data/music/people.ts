/**
 * Music — the names the Music filters show for who wrote the words and
 * where a recording is heard.
 *
 * The catalog writes an author as the text's own page does, so the same
 * Author appears in several scripts ("Bahá’u’lláh", "حضرت بهاءالله",
 * "Μπαχαολλά"). The Author filter lists each once, under one id, named in
 * the site's language. A name this file does not know is its own id and
 * shows as the catalog writes it.
 */
import type { Locale } from '@/i18n/config';

export type AuthorId = 'bahaullah' | 'abdulbaha' | 'bab';

/** Marks that tell the three apart in every script the catalog holds. */
const AUTHOR_MARKS: [AuthorId, RegExp][] = [
  ['abdulbaha', /abdu|عبدالبهاء|अब्दुल/i],
  ['bahaullah', /bah[aá].?u.?ll[aá]h|بهاءالله|Μπαχαολλά|बहाउल्लाह/i],
  ['bab', /\bb[aá]b\b|الباب|باب|बाब/i],
];

export function authorId(name: string): string {
  for (const [id, mark] of AUTHOR_MARKS) if (mark.test(name)) return id;
  return name;
}

const AUTHOR_NAMES: Record<Locale, Record<AuthorId, string>> = {
  en: { bahaullah: 'Bahá’u’lláh', abdulbaha: '‘Abdu’l‑Bahá', bab: 'The Báb' },
  es: { bahaullah: 'Bahá’u’lláh', abdulbaha: '‘Abdu’l‑Bahá', bab: 'El Báb' },
  pt: { bahaullah: 'Bahá’u’lláh', abdulbaha: '‘Abdu’l‑Bahá', bab: 'O Báb' },
  sr: { bahaullah: 'Bahá’u’lláh', abdulbaha: '‘Abdu’l‑Bahá', bab: 'Báb' },
  fa: { bahaullah: 'حضرت بهاءالله', abdulbaha: 'حضرت عبدالبهاء', bab: 'حضرت باب' },
  ar: { bahaullah: 'حضرة بهاءالله', abdulbaha: 'حضرة عبدالبهاء', bab: 'حضرة الباب' },
  hi: { bahaullah: 'बहाउल्लाह', abdulbaha: 'अब्दुल-बहा', bab: 'बाब' },
};

export function authorName(locale: Locale, id: string): string {
  return AUTHOR_NAMES[locale][id as AuthorId] ?? id;
}

/** Brand names — never translated. */
export const PLATFORM_NAMES: Record<string, string> = {
  youtube: 'YouTube',
  soundcloud: 'SoundCloud',
  spotify: 'Spotify',
  bahaiblog: 'Bahá’í Blog',
  applemusic: 'Apple Music',
  bandcamp: 'Bandcamp',
};
