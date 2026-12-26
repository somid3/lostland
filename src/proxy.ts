/**
 * Lostland — locale routing proxy (FR-17.2; Next 16 renamed `middleware`
 * to `proxy` — same behavior, Node.js runtime).
 *
 * Every page lives under /[locale]/…; this proxy:
 *   1. Sends every visitor to their own language, chosen in this order:
 *        the language they picked in the menu (ff-locale cookie)
 *        → their country's language, if it is one of the site's
 *        → their browser's languages (Accept-Language)
 *        → English.
 *      A URL without a language, bare "/" included (the installed app and
 *      the start page open it), goes to the same path in that language.
 *      The redirect is a 307 marked `private, no-store`: it depends on the
 *      visitor's cookies and country, so no cache may keep it for others.
 *   2. Does the same for a URL that names another language, when a person
 *      opens it in a browser tab (the owner's decision, December 2026): a
 *      link shared by a friend sets no language for a new visitor, who
 *      starts in the language of their region like everyone else, and
 *      switches in the menu if they want the link's. Only the menu changes
 *      a visitor's language; its own links pass, since the pick is saved
 *      before the page is asked for.
 *      Search engines and the fetchers that draw a link's preview are not
 *      redirected: they get the language in the URL, so every language
 *      stays in search results and a shared link shows its own preview.
 *      Neither are a page's own requests (prefetches, data): see isVisit.
 *   3. v4 (FR-40.3): 308-redirects OLD deck-play URLs onto the relocated
 *      tree — /[locale]/deck/[id] and /deck/[id] both land on
 *      /[locale]/feast-cards/deck/[id] — so no pre-v4 bookmark dies.
 *
 * Cookies (one year each, SameSite=Lax; names in src/i18n/config.ts):
 *   ff-locale             the visitor's pick from the language menu. Only
 *                         the menu writes it (and its × removes it); opening
 *                         a page in another language doesn't. Cookies from before this rule,
 *                         when every visit wrote it, count as picks. Each
 *                         page load writes the same value again, so it
 *                         doesn't expire, and Safari, which keeps cookies
 *                         written by scripts for 7 days at most, keeps it
 *                         for the full year.
 *   lostland-geo-country  the country of the visitor's first visit. Every
 *                         later guess of the site's language starts from
 *                         it, not from where the request comes from, so a
 *                         trip abroad doesn't change their language. Not
 *                         readable by page scripts.
 *   lostland-geo-lang     that country's main language; readable by
 *                         scripts. Daily reads its texts in it when the
 *                         site doesn't have that language and Daily does
 *                         (src/lib/daily-reading.ts).
 *                         Both are written on the first visit and never
 *                         changed; each page load writes them again, same
 *                         values, so they don't run out after a year.
 * The country comes from Vercel's `x-vercel-ip-country` header; the IP
 * address itself is never read, stored or logged.
 *
 * Unknown locale prefixes (e.g. /de/...) are treated as plain paths, get a
 * locale prepended, and land in the [locale] catch-all → localized 404
 * ("Unknown locale → Not Found", FR-17.2).
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE,
  GEO_COUNTRY_COOKIE,
  GEO_LANG_COOKIE,
  LOCALE_CODES,
  LOCALE_COOKIE,
  LOCALE_COOKIE_MAX_AGE,
  LOCALE_PICK_HEADER,
  isLocale,
} from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { alsoRead, countryLanguage } from '@/i18n/countries';

/** Accept-Language's tags, lowercased, most wanted first ("q=0" means "not this one"). */
function acceptedLanguages(header: string | null): string[] {
  if (!header) return [];
  return header
    .split(',')
    .map((part) => {
      const [tag, ...params] = part.split(';').map((piece) => piece.trim());
      const q = params.find((param) => param.startsWith('q='));
      return { tag: tag.toLowerCase(), weight: q ? Number(q.slice(2)) : 1 };
    })
    .filter(({ tag, weight }) => tag && tag !== '*' && weight > 0)
    .sort((a, b) => b.weight - a.weight) // stable: equal weights keep header order
    .map(({ tag }) => tag);
}

/** The first accepted tag whose language is one of `choices`. */
function firstAccepted(accepted: string[], choices: readonly Locale[]): Locale | null {
  for (const tag of accepted) {
    const language = tag.split('-')[0];
    const match = choices.find((code) => code === language);
    if (match) return match;
  }
  return null;
}

/** The visitor's country: the one remembered from their first visit, else this request's. */
function homeCountry(request: NextRequest): string | null {
  const remembered = request.cookies.get(GEO_COUNTRY_COOKIE)?.value;
  if (remembered && countryLanguage(remembered)) return remembered;
  const country = request.headers.get('x-vercel-ip-country')?.toUpperCase();
  return country && countryLanguage(country) ? country : null;
}

/** The language for a URL without one, in the order the header describes. */
function chooseLocale(request: NextRequest, country: string | null): Locale {
  const picked = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(picked)) return picked;

  const accepted = acceptedLanguages(request.headers.get('accept-language'));
  const language = country ? countryLanguage(country) : undefined;
  // the site's Chinese is in simplified characters: the main script of
  // mainland China (zh-hans), not of Taiwan, Hong Kong or Macao (zh-hant)
  const main = language === 'zh-hans' ? 'zh' : language;
  if (country && isLocale(main)) {
    // Where many also read another of the site's languages (Spanish in the
    // US, say), the browser's order picks between them.
    return firstAccepted(accepted, [main, ...alsoRead(country)]) ?? main;
  }
  return firstAccepted(accepted, LOCALE_CODES) ?? DEFAULT_LOCALE;
}

/**
 * A page load: the browser opening a page, not a script's fetch. Next
 * removes its own RSC headers before the proxy runs, so this asks the
 * browser's Fetch Metadata instead (or, in browsers without it, whether
 * the request accepts HTML).
 */
function isPageLoad(request: NextRequest): boolean {
  const mode = request.headers.get('sec-fetch-mode');
  if (mode) return mode === 'navigate';
  return (request.headers.get('accept') ?? '').includes('text/html');
}

/** A language as the geo cookie holds it: lowercase, with its script if any ("sw", "fil", "zh-hant"). */
const LANGUAGE_TAG = /^[a-z]{2,3}(-[a-z]{4})?$/;

/**
 * Programs that read pages for others: search engines, the fetchers that
 * draw a shared link's preview in a chat, uptime and speed checks. They ask
 * from wherever their servers are, with no cookies, so "their own language"
 * means nothing for them.
 */
const CRAWLER = /bot|crawl|spider|slurp|facebookexternalhit|whatsapp|telegram|preview|embed|lighthouse|headless|monitor|pingdom/i;

/**
 * A person opening a page in a browser tab. Stricter than isPageLoad: the
 * browser must say so itself (Fetch Metadata: a navigation, of the tab's own
 * document), which crawlers and link-preview fetchers don't, and the user
 * agent must not be a known crawler's. A browser too old to say so is left
 * on the page it asked for.
 */
function isVisit(request: NextRequest): boolean {
  return (
    request.headers.get('sec-fetch-mode') === 'navigate' &&
    request.headers.get('sec-fetch-dest') === 'document' &&
    !CRAWLER.test(request.headers.get('user-agent') ?? '')
  );
}

/** A redirect chosen from this visitor's cookies and country: never cached for others. */
function toOwnLanguage(request: NextRequest, url: URL, country: string | null): NextResponse {
  const response = NextResponse.redirect(url, 307);
  response.headers.set('Cache-Control', 'private, no-store');
  response.headers.set('Vary', 'Cookie, Accept-Language');
  rememberVisitor(request, response, country);
  return response;
}

/** Write the cookies this visit calls for. None of them comes from the URL. */
function rememberVisitor(request: NextRequest, response: NextResponse, country: string | null) {
  const cookie = { path: '/', maxAge: LOCALE_COOKIE_MAX_AGE, sameSite: 'lax' } as const;
  // A page load renews what is kept: same values, a fresh year.
  const renew = isPageLoad(request);

  // The visitor's pick is also renewed by the menu's own request
  // (LanguageSwitcher), and never by anything else: a prefetch sent just
  // before a new pick would come back with the old language and undo it.
  const picked = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(picked) && (renew || request.headers.has(LOCALE_PICK_HEADER))) {
    response.cookies.set(LOCALE_COOKIE, picked, cookie);
  }

  // The first visit's country and its language. `country` is the remembered
  // one whenever there is one (homeCountry), so these never follow a trip.
  const language = country ? countryLanguage(country) : undefined;
  if (!country || !language) return;
  if (renew || request.cookies.get(GEO_COUNTRY_COOKIE)?.value !== country) {
    response.cookies.set(GEO_COUNTRY_COOKIE, country, { ...cookie, httpOnly: true });
  }
  const kept = request.cookies.get(GEO_LANG_COOKIE)?.value;
  const known = kept && LANGUAGE_TAG.test(kept) ? kept : null;
  if (renew || !known) {
    response.cookies.set(GEO_LANG_COOKIE, known ?? language, cookie);
  }
}

/**
 * v4 BACK-COMPAT (FR-40.3, architecture-routing §4, hosting mode A):
 * the deck play screen moved under /[locale]/feast-cards/deck/[deckId].
 * Old bookmarks — locale-prefixed "/en/deck/hot-seat" AND the v0-era
 * "/deck/hot-seat" — must not 404. This maps the LOCALE-RELATIVE part of
 * a path onto the new tree; '' means "already correct, nothing to remap".
 */
function remapLegacyPath(rest: string): string {
  // "deck/<anything>" (old play path) → "feast-cards/deck/<anything>"
  const legacyDeck = rest.match(/^deck\/(.+)$/);
  if (legacyDeck) return `feast-cards/deck/${legacyDeck[1]}`;
  // "feast-fury[/…]" (the pre-rename section slug) → "feast-cards[/…]"
  const legacyFury = rest.match(/^feast-fury(\/.*)?$/);
  if (legacyFury) return `feast-cards${legacyFury[1] ?? ''}`;
  // "transcendental[/…]" (the section's former name) → "meditation[/…]"
  const legacyTr = rest.match(/^transcendental(\/.*)?$/);
  if (legacyTr) return `meditation${legacyTr[1] ?? ''}`;
  // "world/program" (the devotional program, since removed) → "themes"
  if (/^world\/program\/?$/.test(rest)) return 'themes';
  // "world[/…]" (the section's former name) → "themes[/…]"
  const legacyWorld = rest.match(/^world(\/.*)?$/);
  if (legacyWorld) return `themes${legacyWorld[1] ?? ''}`;
  return '';
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split('/')[1];

  // Already locale-prefixed: remap legacy deck paths (FR-40.3) in the URL's
  // own language; then a person opening it in a tab goes to the same page in
  // their own language, and everything else passes through.
  if (isLocale(firstSegment)) {
    const rest = pathname.slice(firstSegment.length + 2); // after "/xx/"
    const remapped = remapLegacyPath(rest);
    if (remapped) {
      // The same move for everyone, so it may be cached: no cookies on it.
      return NextResponse.redirect(
        new URL(`/${firstSegment}/${remapped}`, request.url),
        308, // permanent — bookmarks should learn the new home
      );
    }
    const country = homeCountry(request);
    const own = chooseLocale(request, country);
    if (own !== firstSegment && isVisit(request)) {
      const url = request.nextUrl.clone(); // keeps the query string (a shared day, Music's filters)
      url.pathname = `/${own}${rest ? `/${rest}` : ''}`;
      return toOwnLanguage(request, url, country);
    }
    const response = NextResponse.next();
    rememberVisitor(request, response, country);
    return response;
  }

  // No locale in the URL: redirect to the visitor's language, keeping the
  // path — remapping v0-era "/deck/…" onto the nested tree in the SAME
  // hop (FR-40.3), so "/deck/hot-seat" → "/en/feast-cards/deck/hot-seat".
  const country = homeCountry(request);
  const locale = chooseLocale(request, country);
  const url = request.nextUrl.clone();
  const bare = pathname === '/' ? '' : pathname;
  const remapped = remapLegacyPath(bare.replace(/^\//, ''));
  url.pathname = `/${locale}${remapped ? `/${remapped}` : bare}`;
  return toOwnLanguage(request, url, country);
}

export const config = {
  // Skip Next internals and any file-looking path (/images/…, /videos/…,
  // /icon.png, favicon, …) — media and metadata are locale-invariant.
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
