/**
 * GalleryView logic — lazy-loading policy (copy now lives in the locale
 * dictionaries, FR-17.4). Pure functions: the gallery renders on the server.
 */

/**
 * The eager/lazy fold: how many tiles load their cover poster eagerly.
 * Named constant per cleaner R-4 / FR-27.4 — the single source of truth
 * shared with the category-filter routine (CategoryChips.logic re-applies
 * it to the first N VISIBLE tiles after filtering, so a filtered shelf
 * still paints instantly). 6 = the first two rows at 3 columns.
 */
export const EAGER_TILE_COUNT = 6;

/**
 * Everything below the fold lazy-loads its cover poster (FR-10.5). Videos
 * are additionally gated by the IntersectionObserver regardless of this
 * (FR-11.3). Under filtering (FR-22), tiles that rise above the fold load
 * on sight anyway — native lazy-loading fetches in-viewport images
 * immediately — and CategoryChips.logic promotes the first
 * EAGER_TILE_COUNT visible tiles to eager as belt-and-braces.
 */
export function isBelowFold(index: number): boolean {
  return index >= EAGER_TILE_COUNT;
}
