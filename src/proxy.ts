/**
 * Feast Cards — locale routing proxy (FR-17.2; Next 16 renamed
 * `middleware` to `proxy` — same behavior, Node.js runtime).
 *
 * Every page lives under /[locale]/…; this middleware:
 *   1. Leaves locale-prefixed requests alone (and refreshes the ff-locale
 *      cookie so the visitor's language persists across visits).
 *   2. Redirects everything else — including bare "/" and v0-era URLs like
 *      /deck/hot-seat — to the same path under the detected locale:
 *      stored cookie → Accept-Language match → en.
 *   3. v4 (FR-40.3): 308-redirects OLD deck-play URLs onto the relocated
 *      tree — /[locale]/deck/[id] and /deck/[id] both land on
 *      /[locale]/feast-cards/deck/[id] — so no pre-v4 bookmark dies.
 *
 * Unknown locale prefixes (e.g. /de/...) are treated as plain paths, get a
 * locale prepended, and land in the [locale] catch-all → localized 404
 * ("Unknown locale → Not Found", FR-17.2).
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALE_CODES,
  LOCALE_COOKIE,
  isLocale,
} from '@/i18n/config';
import type { Locale } from '@/i18n/config';

/** First supported language from the Accept-Language header, if any. */
function matchAcceptLanguage(header: string | null): Locale | null {
  if (!header) return null;
  // "es-MX,es;q=0.9,en;q=0.8" → ["es-mx", "es", "en"] (q-order preserved
  // well enough by header order for our 3-locale needs).
  const tags = header.split(',').map((part) => part.split(';')[0].trim().toLowerCase());
  for (const tag of tags) {
    const primary = tag.split('-')[0];
    if (isLocale(primary)) return primary;
  }
  return null;
}

/** Cookie → Accept-Language → en (FR-17.2 resolution order). */
function detectLocale(request: NextRequest): Locale {
  const stored = request.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(stored)) return stored;
  return matchAcceptLanguage(request.headers.get('accept-language')) ?? DEFAULT_LOCALE;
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
  return '';
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const firstSegment = pathname.split('/')[1];

  // Already locale-prefixed: remap legacy deck paths (FR-40.3), else pass
  // through — remembering the choice either way (FR-17.2).
  if ((LOCALE_CODES as readonly string[]).includes(firstSegment)) {
    const rest = pathname.slice(firstSegment.length + 2); // after "/xx/"
    const remapped = remapLegacyPath(rest);
    const response = remapped
      ? NextResponse.redirect(
          new URL(`/${firstSegment}/${remapped}`, request.url),
          308, // permanent — bookmarks should learn the new home
        )
      : NextResponse.next();
    response.cookies.set(LOCALE_COOKIE, firstSegment, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365, // one year
      sameSite: 'lax',
    });
    return response;
  }

  // No locale in the URL: redirect to the detected locale, keeping the
  // path — remapping v0-era "/deck/…" onto the nested tree in the SAME
  // hop (FR-40.3), so "/deck/hot-seat" → "/en/feast-cards/deck/hot-seat".
  const locale = detectLocale(request);
  const url = request.nextUrl.clone();
  const bare = pathname === '/' ? '' : pathname;
  const remapped = remapLegacyPath(bare.replace(/^\//, ''));
  url.pathname = `/${locale}${remapped ? `/${remapped}` : bare}`;
  return NextResponse.redirect(url);
}

export const config = {
  // Skip Next internals and any file-looking path (/images/…, /videos/…,
  // /icon.png, favicon, …) — media and metadata are locale-invariant.
  matcher: ['/((?!_next|api|.*\\..*).*)'],
};
