/**
 * Lists the Daily passages taken from a source, and can strike it off.
 *
 *   node scripts/daily-sources.mjs                 every source, with its passages per language
 *   node scripts/daily-sources.mjs bahai.org       passages from that domain (any language)
 *   node scripts/daily-sources.mjs https://…/x.pdf passages from that file (a URL prefix)
 *   node scripts/daily-sources.mjs example.org --remove "why"
 *       adds it to scripts/daily/excluded-sources.json; the next build
 *       (npm run daily) leaves its passages out of every year and fills those
 *       days from the rest. Nothing else changes. To undo, delete the entry.
 *
 * Reads scripts/daily/sources/<lang>.json, written by the build: each
 * passage's file URL (and place inside it), with the file's download date.
 */
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from './daily/lib.mjs';

const SOURCES = path.join(ROOT, 'scripts/daily/sources');
const EXCLUDED = path.join(ROOT, 'scripts/daily/excluded-sources.json');
const args = process.argv.slice(2);
const remove = args.indexOf('--remove');
const reason = remove >= 0 ? args[remove + 1] : undefined;
const match = args.find((a, i) => !a.startsWith('--') && (remove < 0 || i !== remove + 1));

const hostOf = (url) => (/^https?:/.test(url) ? new URL(url).hostname.replace(/^www\./, '') : url);
const matches = (url) => !match || (/^https?:/.test(match) ? url.startsWith(match) : hostOf(url) === match || hostOf(url).endsWith(`.${match}`));

const langs = fs.existsSync(SOURCES) ? fs.readdirSync(SOURCES).filter((f) => f.endsWith('.json')).sort() : [];
if (!langs.length) throw new Error('No sources recorded yet: run npm run daily');
let total = 0;
const byHost = new Map();
for (const file of langs) {
  const { lang, files, passages } = JSON.parse(fs.readFileSync(path.join(SOURCES, file), 'utf8'));
  const hits = Object.entries(passages).filter(([, s]) => s && matches(s.url));
  for (const [, s] of hits) {
    const key = `${hostOf(s.url)}\t${lang}`;
    byHost.set(key, (byHost.get(key) ?? 0) + 1);
  }
  if (!match || !hits.length) continue;
  const shown = hits.filter(([, s]) => !s.unused);
  console.log(`\n${lang}: ${hits.length} passages (${shown.length} in the year)`);
  const byUrl = Map.groupBy(hits, ([, s]) => s.url);
  for (const [url, list] of byUrl) {
    console.log(`  ${url}  (downloaded ${files[url]?.fetched ?? '?'})`);
    console.log(`    ${list.map(([id, s]) => `${id}${s.at ? ` [${s.at}]` : ''}${s.unused ? ' (not in the year)' : ''}`).join(', ')}`);
  }
  total += hits.length;
}
if (!match) {
  console.log('Passages by source (domain, language, count):');
  for (const [key, n] of [...byHost].sort()) console.log(`  ${key.replace('\t', '  ')}  ${n}`);
} else console.log(`\n${total} passages from ${match}.`);

if (remove >= 0) {
  if (!match) throw new Error('--remove needs a domain or URL');
  const list = fs.existsSync(EXCLUDED) ? JSON.parse(fs.readFileSync(EXCLUDED, 'utf8')) : [];
  if (!list.some((e) => e.match === match)) list.push({ match, reason: reason ?? '', added: new Date().toISOString().slice(0, 10) });
  fs.writeFileSync(EXCLUDED, `${JSON.stringify(list, null, 1)}\n`);
  console.log(`Struck off ${match} (scripts/daily/excluded-sources.json). Run npm run daily, then npm run validate:daily.`);
}
