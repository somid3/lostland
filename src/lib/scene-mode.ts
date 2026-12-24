/**
 * Scene mode — Daily's month scene by day or by night.
 *
 * Every Bahá'í-month scene (public/images/decks/feast-*.svg), and every
 * other deck cover, has a night
 * version drawn by the same generator (scripts/build-svg-covers.mjs) in
 * public/images/decks/night/, with the sun turned to a moon, the clouds to
 * stars and the colours moonlit. Light mode shows the day scene, dark mode
 * the night one: the mode on screen is read with lib/share-theme, so the
 * page, its moving layer and every share agree.
 */
import { useSyncExternalStore } from 'react';
import { currentShareTheme, watchShareTheme, type ShareTheme } from './share-theme';

export type SceneMode = 'day' | 'night';

/**
 * Off by default. When on, a visitor who has never chosen light or dark
 * sees the scene follow their local sunrise and sunset instead of the
 * system setting (the site's own colours still follow the system).
 */
export const SCENE_FOLLOWS_SUN = false;

/** Shared with ThemeToggle (its THEME_STORAGE_KEY): set once the visitor picks a mode. */
const THEME_STORAGE_KEY = 'lostland:theme';

/** A deck cover or month scene (or a month scene's slowed copy), or a section's own scene (images/scenes/). */
const MONTH_SCENE = /(\/(?:decks|scenes)\/(?:slow\/)?)([a-z-]+\.svg)$/;

/** The night version of a deck cover or month scene (also its slowed copy);
 *  other art is returned as it is. Every SVG cover has one. */
export function nightArt(art: string): string {
  return art.includes('/night/') ? art : art.replace(MONTH_SCENE, '$1night/$2');
}

/** Whether a scene path is a night version. */
export const isNightArt = (art: string | null): boolean => !!art && /\/(?:decks|scenes)\//.test(art) && art.includes('/night/');

/** The scene for a mode: the night version in night, the day scene otherwise. */
export function sceneArt(art: string, mode: SceneMode): string {
  return mode === 'night' ? nightArt(art) : art.replace('/night/', '/');
}

/** The mode for a site theme. */
export const modeOf = (theme: ShareTheme): SceneMode => (theme === 'dark' ? 'night' : 'day');

/** The scene mode on screen now: night in dark mode, day in light mode. */
export function currentSceneMode(): SceneMode {
  if (SCENE_FOLLOWS_SUN && typeof window !== 'undefined' && !storedChoice()) return isLocalNight(new Date()) ? 'night' : 'day';
  return modeOf(currentShareTheme());
}

function storedChoice(): boolean {
  try {
    return !!window.localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return false;
  }
}

/**
 * Whether the sun is down where the visitor is, without asking for their
 * location: the time zone stands in for the longitude and the latitude is
 * a middle one (35°), so sunrise and sunset land within about an hour for
 * most visitors. Good enough for a picture.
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

/**
 * The scene mode on screen, kept current as the visitor switches light and
 * dark (or the system does). Day on the server and in the first render.
 */
export function useSceneMode(): SceneMode {
  return useSyncExternalStore(subscribeMode, currentSceneMode, serverMode);
}
const subscribeMode = (onChange: () => void) => watchShareTheme(onChange);
const serverMode = (): SceneMode => 'day';
