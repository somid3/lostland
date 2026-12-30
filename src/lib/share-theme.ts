/**
 * Share theme — the one rule every share follows: a picture, video or
 * preview card is made in the light or dark mode the visitor is looking at
 * when they share.
 *
 * The mode is whatever <html data-theme> says at that moment. The root
 * layout's inline script writes it before first paint (the visitor's choice
 * from ThemeToggle, else light by day and dark by night, lib/theme-auto) and
 * ThemeToggle keeps it current, so it covers an explicit choice and the
 * automatic mode alike. The colours
 * are the site's own tokens (globals.css), read live from the page, so a
 * shared card is drawn in exactly the paper and ink the visitor sees.
 *
 * Server-rendered previews (Open Graph images) cannot see the visitor's
 * mode: a share that links to one passes it with `withShareTheme(url)`
 * (?theme=dark), and the route reads it back with `shareThemeParam()`.
 * A crawler that arrives without the parameter gets light.
 */

export type ShareTheme = 'light' | 'dark';

/** The query parameter a server-rendered preview reads its mode from. */
export const SHARE_THEME_PARAM = 'theme';

/** The mode on screen right now: <html data-theme>, else the OS setting. */
export function currentShareTheme(): ShareTheme {
  if (typeof document === 'undefined') return 'light';
  const set = document.documentElement.dataset.theme;
  if (set === 'light' || set === 'dark') return set;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/** The site's colours for a shared card, in the mode on screen. */
export interface SharePalette {
  theme: ShareTheme;
  /** The card's face (--paper-0), as Daily's card. */
  paper: string;
  /** The words and the author (--ink-900). */
  ink: string;
  /** Source and small print (--ink-500). */
  soft: string;
  /** Warm marks: the opening quotation mark, the rule over the citation (--leaf-edge). */
  mark: string;
  /** The soft shadow under the illuminated letter (the colour of --shadow-2). */
  shadow: string;
}

/** Light tokens from globals.css, for the rare moment the page has none. */
const LIGHT: Omit<SharePalette, 'theme'> = {
  paper: '#ffffff',
  ink: '#111111',
  soft: '#666666',
  mark: '#e2d4b4',
  shadow: 'rgba(17, 17, 17, 0.22)',
};

/** Read the site's tokens for the mode on screen. */
export function sharePalette(): SharePalette {
  const theme = currentShareTheme();
  if (typeof document === 'undefined') return { theme, ...LIGHT };
  const css = getComputedStyle(document.documentElement);
  const token = (name: string, fallback: string) => css.getPropertyValue(name).trim() || fallback;
  // the shadow token is "0 4px 10px rgba(…)": keep its colour, a touch deeper
  const shade = token('--shadow-2', '').match(/rgba?\(([^)]*)\)/)?.[1].split(',');
  const shadow = shade && shade.length === 4 ? `rgba(${shade.slice(0, 3).join(',')}, ${Math.min(1, Number(shade[3]) * 1.6)})` : LIGHT.shadow;
  return {
    theme,
    paper: token('--paper-0', LIGHT.paper),
    ink: token('--ink-900', LIGHT.ink),
    soft: token('--ink-500', LIGHT.soft),
    mark: token('--leaf-edge', LIGHT.mark),
    shadow,
  };
}

/** Call `onChange` whenever the mode on screen changes; returns the stop function. */
export function watchShareTheme(onChange: (theme: ShareTheme) => void): () => void {
  if (typeof MutationObserver === 'undefined') return () => {};
  let last = currentShareTheme();
  const observer = new MutationObserver(() => {
    const next = currentShareTheme();
    if (next !== last) onChange((last = next));
  });
  observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
  return () => observer.disconnect();
}

/**
 * A link to a server-rendered preview, carrying the mode on screen
 * (?theme=dark). Light is the default and stays off the URL.
 */
export function withShareTheme(url: string, theme: ShareTheme = currentShareTheme()): string {
  if (theme === 'light') return url;
  const base = typeof window === 'undefined' ? 'https://lostland.com' : window.location.origin;
  const out = new URL(url, base);
  out.searchParams.set(SHARE_THEME_PARAM, theme);
  return /^[a-z]+:/i.test(url) ? out.toString() : `${out.pathname}${out.search}${out.hash}`;
}

/**
 * The mode a server-rendered preview is asked for. Anything but "dark"
 * (a crawler with no parameter, a typo) is light: the site's default look,
 * and the one that reads best in the most link previews.
 */
export function shareThemeParam(value: string | string[] | null | undefined): ShareTheme {
  return (Array.isArray(value) ? value[0] : value) === 'dark' ? 'dark' : 'light';
}
