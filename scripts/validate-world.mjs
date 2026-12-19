/**
 * The World Today — data check for src/data/world/*.json.
 *
 * Fails (exit 1) when:
 *   - a passage lacks its words, author, source (work and place), link
 *     or themes, names a theme that does not exist, or lists the same
 *     theme twice (`themes`, at least one);
 *   - a theme has fewer passages of a kind than MIN_PER_KIND asks for;
 *   - a theme or an event lacks its `force` ("disintegration" or
 *     "integration"), an event's force differs from its theme's, or a
 *     force has no theme (the page sets the two side by side);
 *   - an event points at a missing theme, or has dates that are not
 *     ISO ("2022-02-24", "2026-03", "1979");
 *   - two themes or events share a slug, or a slug is taken by a page of
 *     the section's own (none since the program was removed), or two
 *     passages share an id;
 *   - a link does not belong to the passage's publisher.
 * Warns when a title lacks a translation (English is shown instead) or a
 * theme has no passages.
 *
 * Usage:  npm run validate:world
 */
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const DATA = path.join(ROOT, 'src', 'data', 'world');
const CONFIG_FILE = path.join(ROOT, 'src', 'i18n', 'config.ts');

/** Slugs the Themes section (/themes) uses for its own pages. The program
 *  (/world/program) was removed, so there are none now. */
const RESERVED = [];
const KINDS = ['quote', 'prayer', 'story'];
/** The two columns of the page: the writings' pair of processes. */
const FORCES = ['disintegration', 'integration'];
/** What every theme must hold of each kind (a passage counts for every
 *  theme it lists). Raise a number when the theme page should be fuller. */
const MIN_PER_KIND = { quote: 5, prayer: 3, story: 1 };
/** Each publisher and the hosts its links may use. */
const HOSTS = {
  'bahai.org': ['www.bahai.org'],
  'bahaiworld.bahai.org': ['bahaiworld.bahai.org'],
  'reference.bahai.org': ['reference.bahai.org'],
  'bic.org': ['www.bic.org'],
};
/** A short citation is set on one line of a share picture. */
const SHORT_AUTHOR_MAX = 45;
const SHORT_SOURCE_MAX = 62;
const SLUG = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
/** Program links join ids with "." — so an id never holds one. */
const ID = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

let errors = 0;
let warnings = 0;
const fail = (m) => {
  console.error(`✗ ${m}`);
  errors++;
};
const warn = (m) => {
  console.warn(`⚠ ${m}`);
  warnings++;
};

async function load(name) {
  try {
    const data = JSON.parse(await readFile(path.join(DATA, `${name}.json`), 'utf8'));
    if (!Array.isArray(data)) throw new Error('not a list');
    return data;
  } catch (err) {
    fail(`src/data/world/${name}.json: ${err.message}`);
    return [];
  }
}

async function locales() {
  const src = await readFile(CONFIG_FILE, 'utf8');
  const match = src.match(/LOCALE_CODES\s*=\s*\[([^\]]+)\]/);
  return match ? [...match[1].matchAll(/'([a-z-]+)'/g)].map((m) => m[1]) : ['en'];
}

const text = (v) => typeof v === 'string' && v.trim() !== '' && v === v.trim();

/** "2022-02-24" / "2026-03" / "1979" → a comparable key, or null. */
function isoKey(value) {
  if (typeof value !== 'string') return null;
  const m = value.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m) return null;
  const [y, mo = '01', d = '01'] = [m[1], m[2], m[3]];
  const date = new Date(`${y}-${mo}-${d}T00:00:00Z`);
  if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== `${y}-${mo}-${d}`) return null;
  return value;
}

function checkUrl(where, url, hosts) {
  let parsed;
  try {
    parsed = new URL(url);
  } catch {
    fail(`${where}: link missing or not a web address`);
    return;
  }
  if (parsed.protocol !== 'https:') fail(`${where}: link is not https (${url})`);
  if (hosts && !hosts.includes(parsed.hostname)) fail(`${where}: link host ${parsed.hostname} is not ${hosts.join(' or ')}`);
}

function checkTitle(where, title, codes) {
  if (!title || !text(title.en)) {
    fail(`${where}: English title missing`);
    return;
  }
  for (const key of Object.keys(title)) {
    if (!codes.includes(key)) fail(`${where}: title in unknown language "${key}"`);
    else if (!text(title[key])) fail(`${where}: empty ${key} title`);
  }
  const missing = codes.filter((c) => !(c in title));
  if (missing.length) warn(`${where}: no ${missing.join(', ')} title (English is shown)`);
}

async function main() {
  const codes = await locales();
  const [themes, events, passages] = await Promise.all(['themes', 'events', 'passages'].map(load));

  const slugs = new Set(RESERVED);
  const claim = (where, slug) => {
    if (!SLUG.test(slug ?? '')) fail(`${where}: slug "${slug}" must be lowercase words joined by "-"`);
    else if (slugs.has(slug)) fail(`${where}: slug "${slug}" is already taken`);
    slugs.add(slug);
  };

  const themeSlugs = new Set();
  const forceOf = new Map();
  const checkForce = (where, force) => {
    if (!FORCES.includes(force)) fail(`${where}: "force" must be ${FORCES.join(' or ')} (got ${JSON.stringify(force)})`);
  };
  themes.forEach((t, i) => {
    const where = `themes.json #${i + 1} (${t.slug ?? '?'})`;
    claim(where, t.slug);
    themeSlugs.add(t.slug);
    checkForce(where, t.force);
    forceOf.set(t.slug, t.force);
    checkTitle(where, t.title, codes);
  });

  events.forEach((e, i) => {
    const where = `events.json #${i + 1} (${e.slug ?? '?'})`;
    claim(where, e.slug);
    if (!themeSlugs.has(e.theme)) fail(`${where}: points at missing theme "${e.theme}"`);
    checkForce(where, e.force);
    if (forceOf.has(e.theme) && e.force !== forceOf.get(e.theme))
      fail(`${where}: force "${e.force}" differs from its theme's "${forceOf.get(e.theme)}"`);
    checkTitle(where, e.title, codes);
    const from = isoKey(e.from);
    if (!from) fail(`${where}: "from" must be an ISO date, month or year (got ${JSON.stringify(e.from)})`);
    if (e.to !== undefined) {
      const to = isoKey(e.to);
      if (!to) fail(`${where}: "to" must be an ISO date, month or year (got ${JSON.stringify(e.to)})`);
      else if (from && to < from) fail(`${where}: ends before it begins`);
    }
  });

  for (const force of FORCES)
    if (!themes.some((t) => t.force === force)) fail(`no theme has the force "${force}"`);

  const ids = new Set();
  const perTheme = new Map([...themeSlugs].map((s) => [s, 0]));
  const perKind = new Map([...themeSlugs].map((s) => [s, Object.fromEntries(KINDS.map((k) => [k, 0]))]));
  /** Checks a `themes` list: at least one, all real, none twice. */
  const checkThemes = (where, list) => {
    if (!Array.isArray(list) || list.length === 0 || !list.every(text)) {
      fail(`${where}: "themes" must list at least one theme`);
      return [];
    }
    const seen = new Set();
    for (const slug of list) {
      if (!themeSlugs.has(slug)) fail(`${where}: theme "${slug}" does not exist`);
      if (seen.has(slug)) fail(`${where}: lists theme "${slug}" twice`);
      seen.add(slug);
    }
    return [...seen].filter((slug) => themeSlugs.has(slug));
  };
  passages.forEach((p, i) => {
    const where = `passages.json #${i + 1} (${p.id ?? '?'})`;
    if (!ID.test(p.id ?? '')) fail(`${where}: id must be lowercase letters, digits and "-"`);
    else if (ids.has(p.id)) fail(`${where}: id "${p.id}" is used twice`);
    ids.add(p.id);
    if ('theme' in p) fail(`${where}: "theme" is now "themes", a list`);
    for (const slug of checkThemes(where, p.themes)) {
      perTheme.set(slug, perTheme.get(slug) + 1);
      if (KINDS.includes(p.kind)) perKind.get(slug)[p.kind] += 1;
    }
    if (!KINDS.includes(p.kind)) fail(`${where}: kind must be ${KINDS.join(', ')}`);
    if (!Array.isArray(p.paras) || p.paras.length === 0 || !p.paras.every(text))
      fail(`${where}: the words are missing, or a paragraph is empty or has spaces at either end`);
    if (!text(p.author)) fail(`${where}: no author`);
    if (!text(p.work) || !text(p.place)) fail(`${where}: no source (work and place in it)`);
    if (!(p.publisher in HOSTS)) fail(`${where}: unknown publisher "${p.publisher}"`);
    checkUrl(where, p.url, HOSTS[p.publisher]);
    if (typeof p.excerpt !== 'boolean') fail(`${where}: "excerpt" must be true or false`);
    if (!p.short || !text(p.short.author) || !text(p.short.source)) fail(`${where}: no short citation`);
    else {
      if (p.short.author.length > SHORT_AUTHOR_MAX) fail(`${where}: short author over ${SHORT_AUTHOR_MAX} characters`);
      if (p.short.source.length > SHORT_SOURCE_MAX) fail(`${where}: short source over ${SHORT_SOURCE_MAX} characters`);
    }
    const all = [...(p.paras ?? []), p.author, p.work, p.place].join(' ');
    if (/\b(TODO|TBD|FIXME|PLACEHOLDER)\b/.test(all) || /lorem ipsum/i.test(all)) fail(`${where}: placeholder text`);
  });
  for (const [slug, count] of perTheme) {
    if (count === 0) {
      warn(`theme "${slug}" has no passages`);
      continue;
    }
    for (const kind of KINDS)
      if (perKind.get(slug)[kind] < MIN_PER_KIND[kind])
        fail(`theme "${slug}" has ${perKind.get(slug)[kind]} ${kind}(s); at least ${MIN_PER_KIND[kind]} wanted`);
  }


  console.log(
    `\nChecked ${themes.length} themes, ${events.length} events, ${passages.length} passages.`,
  );
  console.log(`${errors} error(s), ${warnings} warning(s).`);
  if (errors > 0) process.exit(1);
  console.log('✓ World data is complete.');
}

main();
