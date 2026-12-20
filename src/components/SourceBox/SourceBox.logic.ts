/**
 * SourceBox logic — a link's shown text: the address without its scheme
 * and www, cut short when long.
 */
export function shortenUrl(url: string): string {
  try {
    const u = new URL(url);
    const shown = `${u.hostname.replace(/^www\./, '')}${u.pathname === '/' ? '' : u.pathname}${u.search}`;
    return shown.length > 64 ? `${shown.slice(0, 62)}…` : shown;
  } catch {
    return url;
  }
}
