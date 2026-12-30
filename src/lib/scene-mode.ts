/**
 * Scene mode — Daily's month scene by day or by night.
 *
 * Every Bahá'í-month scene (public/images/decks/feast-*.svg), and every
 * other deck cover, has a night
 * version drawn by the same generator (scripts/build-svg-covers.mjs) in
 * public/images/decks/night/, with the sun turned to a moon, the clouds to
 * stars and the colours moonlit. Light mode shows the day scene, dark mode
 * the night one: the mode on screen is read with lib/share-theme, so the
 * page, its moving layer and every share agree. Until a visitor picks a
 * mode, the mode itself follows their local day and night (lib/theme-auto),
 * and the scene with it.
 */
import { useSyncExternalStore } from 'react';
import { currentShareTheme, watchShareTheme, type ShareTheme } from './share-theme';

export type SceneMode = 'day' | 'night';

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
  return modeOf(currentShareTheme());
}

/**
 * The scene mode on screen, kept current as the visitor switches light and
 * dark (or night falls). Day on the server and in the first render.
 */
export function useSceneMode(): SceneMode {
  return useSyncExternalStore(subscribeMode, currentSceneMode, serverMode);
}
const subscribeMode = (onChange: () => void) => watchShareTheme(onChange);
const serverMode = (): SceneMode => 'day';
