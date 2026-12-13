/**
 * The small print under a shared passage (lib/share-card): the copyright
 * notice its source's terms of use ask for, the site the words come from,
 * and Lostland. Pure. World saves it with a passage (bookmark.notice), so
 * Saved shares the passage with the same small print.
 */
const COPYRIGHT = '© Bahá’í International Community';
const LIBRARY = 'bahai.org/library';

/**
 * "bahai.org/library" for the Bahá’í Reference Library (Daily's notice) or
 * when there is no link; otherwise the source's own site
 * (bahaiworld.bahai.org, reference.bahai.org, bic.org).
 */
export function shareNotice(url?: string): string {
  let site = LIBRARY;
  if (url) {
    try {
      const host = new URL(url).hostname.replace(/^www\./, '');
      if (host !== 'bahai.org') site = host;
    } catch {
      /* not a web address: name the library */
    }
  }
  return `${COPYRIGHT} · ${site} · lostland.com`;
}
