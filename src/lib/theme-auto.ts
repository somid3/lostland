/**
 * Automatic light / dark mode — the mode a visitor sees until they pick one,
 * and again after they press the X beside the switch (ThemeToggle): light
 * while the sun is up where they are, dark once it is down.
 *
 * "Where they are" is read from the device's clock and time zone, never
 * from their location. A choice made with the switch always wins and is
 * kept in localStorage under THEME_STORAGE_KEY; with no choice stored, the
 * mode is automatic.
 */

export type AutoTheme = 'light' | 'dark';

/** The visitor's own choice of mode ('light' | 'dark'); absent = automatic. */
export const THEME_STORAGE_KEY = 'lostland:theme';

/**
 * Whether the sun is down where the visitor is, without asking for their
 * location: the time zone stands in for the longitude and the latitude is
 * a middle one (35°), so sunrise and sunset land within about an hour for
 * most visitors.
 *
 * Keep this function self-contained (only its arguments, Math and Date):
 * THEME_INIT below carries its source into the page.
 */
export function isLocalNight(now: Date, latitude = 35): boolean {
  const rad = Math.PI / 180;
  const start = Date.UTC(now.getUTCFullYear(), 0, 0);
  const day = (now.getTime() - start) / 86400000;
  const decl = -23.44 * Math.cos(rad * (360 / 365) * (day + 10));
  const cosH = (Math.cos(rad * 90.833) - Math.sin(rad * latitude) * Math.sin(rad * decl)) / (Math.cos(rad * latitude) * Math.cos(rad * decl));
  if (cosH > 1) return true; // polar night
  if (cosH < -1) return false; // midnight sun
  const halfDay = Math.acos(cosH) / rad / 15; // hours from solar noon to sunset
  const hour = now.getHours() + now.getMinutes() / 60;
  // solar noon is near 12:15 local on average, an hour later in summer time
  const y = now.getFullYear();
  const standard = Math.max(new Date(y, 0, 1).getTimezoneOffset(), new Date(y, 6, 1).getTimezoneOffset());
  const noon = 12.25 + (now.getTimezoneOffset() < standard ? 1 : 0);
  return Math.abs(hour - noon) > halfDay;
}

/** The automatic mode at a moment: dark by night, light by day. */
export const autoTheme = (now: Date = new Date()): AutoTheme => (isLocalNight(now) ? 'dark' : 'light');

/**
 * The inline script the root layout runs BEFORE first paint, so the page
 * never flashes the wrong mode. It writes two attributes on <html>:
 *
 *   data-theme         'light' | 'dark' — the mode on screen (globals.css
 *                      swaps the tokens on it)
 *   data-theme-choice  'light' | 'dark' — only when the visitor chose the
 *                      mode; absent while it is automatic (ThemeToggle's
 *                      CSS shows the X and fills the icon on it)
 *
 * If the clock can't be read, the device's own light / dark setting decides.
 */
export const THEME_INIT = `(function(){var d=document.documentElement,t=null;try{t=localStorage.getItem('${THEME_STORAGE_KEY}')}catch(e){}if(t==='light'||t==='dark'){d.dataset.themeChoice=t}else{try{t=(${isLocalNight.toString()})(new Date())?'dark':'light'}catch(e){t=window.matchMedia&&window.matchMedia('(prefers-color-scheme: dark)').matches?'dark':'light'}}d.dataset.theme=t})()`;
