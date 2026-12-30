/**
 * Daily's reading languages, as the build and the data check find them:
 * every scripts/daily/<code>.mjs that exports `language` (its menu name,
 * writing direction and credits; see scripts/daily/README.md). Adding a
 * language is adding its reader: no list to edit. A full build writes the
 * list the page uses, src/data/daily-languages.json.
 *
 * A reader whose `language` has `paused` (the reason, with its date) is
 * left out everywhere: its publisher has asked that its texts not be shown
 * or kept in the repository for now. Its reader stays, so the language
 * comes back by deleting that line and running a full build.
 *
 * Menu order: English first (the fallback), then by each language's own
 * name, as a neutral collation sorts them (Latin, Greek, Cyrillic,
 * Armenian, Arabic, Indic, Thai, Ethiopic, Hangul, Han…).
 */
import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from './lib.mjs';

const DIR = path.join(ROOT, 'scripts/daily');
export const LIST = path.join(ROOT, 'src/data/daily-languages.json');

/** Files of scripts/daily that may be a reader: named like a BCP 47 tag. */
const READER = /^[a-z]{2,3}(-[A-Za-z0-9]+)*\.mjs$/;
const byName = new Intl.Collator('und');

/**
 * The reading languages, in menu order, each with its reader's `load`
 * (English has none: scripts/daily/en.mjs builds the English year).
 * `only` limits them to these codes (English is always included).
 */
export async function readers({ only = [] } = {}) {
  const out = [];
  for (const file of fs.readdirSync(DIR).filter((f) => READER.test(f)).sort()) {
    const code = file.slice(0, -4);
    if (only.length && code !== 'en' && !only.includes(code)) continue;
    const mod = await import(pathToFileURL(path.join(DIR, file)).href);
    if (!mod.language) continue; // a helper named like a language (lib, …)
    // a publisher has asked for its texts to be held back: no year is built, and a full build removes the one there was
    if (mod.language.paused) continue;
    if (mod.language.code !== code) throw new Error(`${file}: its language says code "${mod.language.code}"`);
    out.push({ ...mod.language, load: mod.load });
  }
  const missing = only.filter((code) => !out.some((l) => l.code === code));
  if (missing.length) throw new Error(`no reader for ${missing.join(', ')} (scripts/daily/<code>.mjs exporting language)`);
  return out.sort((a, b) => (a.code === 'en' ? -1 : b.code === 'en' ? 1 : byName.compare(a.name, b.name)));
}

/** A language as the page needs it (src/data/daily-languages.json). */
export const listEntry = ({ code, name, dir, credit, credits, siteLink }) => ({ code, name, dir, credit, credits, ...(siteLink ? { siteLink } : {}) });
