/**
 * Scene variant — an experiment: abstract month scenes beside the painted ones.
 *
 * Daily's banner shows each Bahá'í month's painted landscape. A few months
 * also have an abstract scene (scripts/feast-abstract.mjs, in
 * public/images/decks/abstract/ and abstract/night/), where shape, colour
 * and movement carry what the month's name means. Nobody sees one unless
 * the address asks: ?scene=abstract. Months without an abstract scene keep
 * their landscape.
 */
export type SceneVariant = 'painted' | 'abstract';

export const SCENE_VARIANT: SceneVariant = 'painted';

/** The months that have an abstract scene. */
const ABSTRACT = /\/decks\/(feast-(?:masail|sharaf)\.svg)$/;

/** The variant an address asks for (?scene=abstract), else the painted one. */
export function sceneVariantFrom(search: string): SceneVariant {
  return new URLSearchParams(search).get('scene') === 'abstract' ? 'abstract' : SCENE_VARIANT;
}

/** A month scene's abstract version, or null when that month has none. */
export function abstractArt(art: string): string | null {
  return ABSTRACT.test(art) ? art.replace(ABSTRACT, '/decks/abstract/$1') : null;
}
