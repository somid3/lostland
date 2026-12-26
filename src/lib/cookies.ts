/**
 * The cookies a page script may read (browser only): the language picked in
 * the language menu and the language of the visitor's first country. Their
 * names are in src/i18n/config.ts; src/proxy.ts writes and renews them.
 */

/** A cookie's value; null when it is missing or cookies can't be read. */
export function readCookie(name: string): string | null {
  try {
    const found = document.cookie.split('; ').find((pair) => pair.startsWith(`${name}=`));
    return found ? decodeURIComponent(found.slice(name.length + 1)) : null;
  } catch {
    return null;
  }
}

/** Removes a cookie written for the whole site (path "/"). */
export function clearCookie(name: string): void {
  try {
    document.cookie = `${name}=;path=/;max-age=0;samesite=lax`;
  } catch {
    /* cookies blocked: there was nothing to remove */
  }
}
