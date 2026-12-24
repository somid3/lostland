/**
 * Feast Cards — i18n completeness validator (FR-17.9 → FR-21.7 → v3 FR-36.3).
 *
 * A build-time / CI check (NOT run at runtime): asserts locale coverage,
 * flags prompt-length overruns and placeholder text, verifies trivia
 * "(Answer:" marker parity, and checks the dictionaries carry the v2+v3
 * chrome keys. Exits non-zero on any hard failure so gaps are loud.
 *
 * v3 TIERS (FR-36.3) — keeps the v2 six-language guarantee honest while
 * the feast collection lands:
 *   - GAME decks (the 20): FULLY enforced across every non-EN locale —
 *     v2's validator-green guarantee, unchanged. Any regression FAILS.
 *   - FEAST decks (the 19, ids "feast-*"): deck METADATA (decks.ts entry)
 *     is REQUIRED in every locale (FR-36.1); CARD files are the explicit
 *     "feast tier: EN-first, translations pending" — allowed to be absent
 *     ONLY while the locale sits in FEAST_CARDS_EN_FIRST below. When a
 *     locale's feast cards land, remove it from the whitelist and the
 *     validator starts enforcing them like game decks.
 *   - FEAST decks must carry ≥ 12 EN cards each (FR-33.2 firm minimum).
 *
 * Usage:  npm run validate:i18n
 *
 * The locale list is parsed from src/i18n/config.ts LOCALE_CODES (v2
 * FR-21.7), so future locales are picked up automatically. TypeScript
 * already proves the pack SHAPES compile; this focuses on CONTENT
 * coverage + hygiene, parsed by regex (cheap, dependency-free).
 */
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const CARDS_DIR = path.join(ROOT, 'src', 'data', 'cards');
const I18N_DIR = path.join(ROOT, 'src', 'data', 'i18n');
const DICTS_DIR = path.join(ROOT, 'src', 'i18n', 'dictionaries');
const CONFIG_FILE = path.join(ROOT, 'src', 'i18n', 'config.ts');
const SOFT_PROMPT_MAX = 180; // translations get the soft cap (localization §3)
const FEAST_MIN_CARDS = 12; // FR-33.2 firm minimum per feast deck

/**
 * FR-36.3 — the EXPLICIT EN-first whitelist for feast CARD prompts.
 * Feast deck METADATA is enforced for these locales regardless; only the
 * card files may be pending. Ship-state for v3: all six locales pending
 * (the per-card English fallback renders them safely — FR-17.4/FR-36.2).
 */
const FEAST_CARDS_EN_FIRST = ['es', 'fa', 'pt', 'hi', 'ar', 'sr', 'zh', 'fr', 'ur', 'ru', 'bn', 'id', 'de', 'ja', 'mr', 'tr', 'te', 'ta', 'vi', 'fil', 'ko', 'ha', 'sw', 'it', 'gu', 'pa'];

/** FR-23: the six labels every dictionary must carry (all + 5 categories). */
const CATEGORY_KEYS = [
  'all',
  'Icebreakers',
  'Discussion',
  'Party Games',
  'Knowledge',
  'Reflection',
];

/** v2 + v3 + v4 chrome keys every dictionary must contain
    (FR-25 / FR-36.1 / v4 FR-48.1+48.4 — extended, nothing weakened). */
const CHROME_KEYS = [
  'hintTeach',
  'enlargeLabel',
  'chipsAria',
  // v3 feast block (FR-36.1) — collection switch, eyebrow, This/Next band:
  'collectionGame',
  'collectionFeasts',
  'chooseAria',
  'byDate',
  'thisFeast',
  'nextFeast',
  // v4 hub + nav blocks (FR-41/48.1):
  'welcome',
  'trKicker',
  'trDesc',
  'homeAria',
  'sectionsAria',
  // "Download source code": the line on every page, and its page:
  'footerLink',
  'licenseShare',
  // About: the line on every page, and the family's letter:
  'familyLetter',
  // v4 counter block (FR-42..46/48.1) — spot keys across the section:
  'targetLabel',
  'dwellValue',
  'eachSoundBefore',
  'holdToCount',
  'instr',
  'doneSaid',
  'glossLabel',
  'srDone',
  'transcendentalTitle',
  // the practice calendar under the counter ("Past"):
  'paceCaption',
];

let errors = 0;
let warnings = 0;
const fail = (m) => { console.error(`✗ ${m}`); errors++; };
const warn = (m) => { console.warn(`⚠ ${m}`); warnings++; };

/** Non-English locales, parsed from the registry (FR-21.7). */
async function shippedLocales() {
  const src = await readFile(CONFIG_FILE, 'utf8');
  const match = src.match(/LOCALE_CODES\s*=\s*\[([^\]]+)\]/);
  if (!match) {
    fail('could not parse LOCALE_CODES from src/i18n/config.ts');
    return [];
  }
  return [...match[1].matchAll(/'([a-z-]+)'/g)]
    .map((m) => m[1])
    .filter((code) => code !== 'en');
}

/** All cardId string-literals in a card TS file, in source order. */
function cardIdsIn(src) {
  const ids = [];
  const re = /cardId:\s*'([^']+)'/g;
  let m;
  while ((m = re.exec(src))) ids.push(m[1]);
  return ids;
}

/** All object keys ('id': ...) in a translation card file. */
function keyMapIn(src) {
  const map = new Map();
  // matches  'deck-001': 'text...'  OR  "deck-001": "text..."
  const re = /['"]([a-z0-9-]+-\d+)['"]\s*:\s*(['"])([\s\S]*?)\2\s*,?/g;
  let m;
  while ((m = re.exec(src))) map.set(m[1], m[3]);
  return map;
}

/** Category labels + v2/v3 chrome keys in ANY dictionary are coverage-hard. */
async function checkDictionaries(locales) {
  for (const locale of ['en', ...locales]) {
    let src;
    try {
      src = await readFile(path.join(DICTS_DIR, `${locale}.ts`), 'utf8');
    } catch {
      fail(`${locale}: dictionary file src/i18n/dictionaries/${locale}.ts missing`);
      continue;
    }
    for (const key of CATEGORY_KEYS) {
      const quoted = key.includes(' ') ? `'${key}'` : key;
      if (!new RegExp(`${quoted.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*:`).test(src)) {
        fail(`${locale}: dictionary missing category label "${key}" (FR-23)`);
      }
    }
    for (const key of CHROME_KEYS) {
      if (!src.includes(key)) {
        fail(`${locale}: dictionary missing chrome key "${key}" (FR-25/FR-36.1)`);
      }
    }
    // The removed calm toggle must stay removed (FR-30.1/30.7).
    if (/^\s*calm\s*:\s*\{/m.test(src)) {
      fail(`${locale}: dictionary still carries the removed v2 "calm" block (FR-30.1)`);
    }
  }
}

async function main() {
  const LOCALES = await shippedLocales();
  if (LOCALES.length === 0) {
    fail('no non-English locales found in the registry');
  }

  const files = (await readdir(CARDS_DIR)).filter(
    (f) => f.endsWith('.ts') && f !== 'index.ts',
  );
  let gameDecks = 0;
  let feastDecks = 0;
  let cardTotal = 0;
  const pendingFeastCards = new Map(); // locale → count of EN-first feast decks

  for (const file of files.sort()) {
    const deckId = file.replace(/\.ts$/, '');
    const isFeast = deckId.startsWith('feast-');
    const enSrc = await readFile(path.join(CARDS_DIR, file), 'utf8');
    const enIds = cardIdsIn(enSrc);
    if (isFeast) {
      feastDecks++;
      // FR-33.2: every feast deck ships at least 12 real cards.
      if (enIds.length < FEAST_MIN_CARDS) {
        fail(`${deckId}: only ${enIds.length} cards — feast decks need ≥ ${FEAST_MIN_CARDS} (FR-33.2)`);
      }
    } else {
      gameDecks++;
    }
    cardTotal += enIds.length;

    for (const locale of LOCALES) {
      const tPath = path.join(I18N_DIR, locale, 'cards', file);
      let tSrc;
      try {
        tSrc = await readFile(tPath, 'utf8');
      } catch {
        if (isFeast && FEAST_CARDS_EN_FIRST.includes(locale)) {
          // Sanctioned EN-first tier (FR-36.2/36.3): English prompts render
          // via the per-card fallback; counted + reported, not failed.
          pendingFeastCards.set(locale, (pendingFeastCards.get(locale) || 0) + 1);
          continue;
        }
        fail(`${locale}: missing card file for deck "${deckId}"`);
        continue;
      }
      const map = keyMapIn(tSrc);

      // Coverage: every English cardId must have a translation key.
      for (const id of enIds) {
        if (!map.has(id)) fail(`${locale}/${deckId}: missing translation for ${id}`);
      }
      // No stray keys that don't exist in the base deck.
      for (const id of map.keys()) {
        if (!enIds.includes(id)) warn(`${locale}/${deckId}: extra key ${id} (not in base deck)`);
      }
      // Hygiene: length + placeholder scan. Code markers are matched ONLY
      // as standalone ALL-CAPS tokens (how a developer leaves them) so real
      // translated words that contain the letters — e.g. Spanish "todo" —
      // are never false-positives.
      for (const [id, text] of map) {
        if (!text.trim()) fail(`${locale}/${deckId}: empty prompt for ${id}`);
        if (/\b(TODO|TBD|FIXME|PLACEHOLDER)\b/.test(text) || /lorem ipsum/i.test(text))
          fail(`${locale}/${deckId}: placeholder text in ${id}`);
        if (text.length > SOFT_PROMPT_MAX)
          warn(`${locale}/${deckId}: ${id} is ${text.length} chars (> ${SOFT_PROMPT_MAX} soft cap)`);
      }

      // Trivia parity check across the whole deck: same count of "(Answer:".
      const enAnswers = (enSrc.match(/\(Answer:/g) || []).length;
      const tAnswers = (tSrc.match(/\(Answer:/g) || []).length;
      if (enAnswers > 0 && tAnswers < enAnswers) {
        fail(`${locale}/${deckId}: ${tAnswers} "(Answer:" markers vs ${enAnswers} in base — trivia answers must keep the marker (FR-16.4)`);
      }
    }
  }

  // Deck-meta coverage (FR-36.1 FIRM for feast decks too): every deck —
  // game AND feast — must have a decks.ts entry in every locale.
  for (const locale of LOCALES) {
    const decksSrc = await readFile(path.join(I18N_DIR, locale, 'decks.ts'), 'utf8').catch(() => '');
    for (const file of files) {
      const deckId = file.replace(/\.ts$/, '');
      if (!decksSrc.includes(`'${deckId}'`))
        fail(`${locale}: deck meta missing for "${deckId}" in decks.ts (FR-36.1)`);
    }
  }

  // Dictionary chrome coverage (category labels + v2/v3 keys, no calm).
  await checkDictionaries(LOCALES);

  // Exactly 19 feast decks — one per Bahá'í month (FR-32.2).
  if (feastDecks !== 19) {
    fail(`expected exactly 19 feast decks, found ${feastDecks} (FR-32.2)`);
  }

  console.log(
    `\nChecked ${gameDecks} game + ${feastDecks} feast decks / ${cardTotal} base cards × ${LOCALES.length} locales (${LOCALES.join(', ')}).`,
  );
  for (const [locale, count] of [...pendingFeastCards.entries()].sort()) {
    console.log(
      `ℹ ${locale}: ${count} feast deck(s) on the sanctioned "feast tier: EN-first, translations pending" (FR-36.3) — English cards render via the per-card fallback.`,
    );
  }
  console.log(`${errors} error(s), ${warnings} warning(s).`);
  if (errors > 0) process.exit(1);
  console.log('✓ i18n coverage complete (game tier full; feast metadata full; feast cards EN-first as whitelisted).');
}

main();
