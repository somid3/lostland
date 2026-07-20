/**
 * Feast Cards — cover-video concurrency manager (FR-20.3).
 *
 * At most SIX cover videos play at once; when a seventh asks to start, the
 * playing video FARTHEST from the viewport center is evicted (motion-spec
 * §4). Evicted covers are told via callback so they can fade back to their
 * Ken Burns poster — a frozen video frame would break the "never a still
 * photograph" promise (FR-11.2).
 *
 * Pure browser module (no React): DeckCover.logic.ts is the only consumer.
 */

/** Spec cap — max simultaneously playing cover videos (FR-20.3). */
const MAX_PLAYING = 6;

/** Currently playing videos → their eviction callbacks. */
const playing = new Map<HTMLVideoElement, () => void>();

/** Distance of an element's middle from the viewport's middle (px). */
function distanceFromCenter(el: HTMLElement): number {
  const rect = el.getBoundingClientRect();
  const middle = rect.top + rect.height / 2;
  return Math.abs(middle - window.innerHeight / 2);
}

/** Drop entries whose element left the DOM (defensive hygiene). */
function prune(): void {
  playing.forEach((_evict, video) => {
    if (!video.isConnected) playing.delete(video);
  });
}

/**
 * Ask permission to play. Returns true when the video may start; when the
 * stage is full, the farthest-from-center video yields (its onEvicted runs)
 * — unless the requester is even farther, in which case it must wait for a
 * later viewport event.
 */
export function requestPlay(video: HTMLVideoElement, onEvicted: () => void): boolean {
  prune();
  if (playing.has(video)) return true;

  if (playing.size >= MAX_PLAYING) {
    let farthest: HTMLVideoElement | null = null;
    let farthestDistance = -1;
    playing.forEach((_evict, candidate) => {
      const distance = distanceFromCenter(candidate);
      if (distance > farthestDistance) {
        farthestDistance = distance;
        farthest = candidate;
      }
    });
    // The newcomer only displaces a video that is farther away than itself.
    if (!farthest || distanceFromCenter(video) >= farthestDistance) return false;
    const evict = playing.get(farthest);
    playing.delete(farthest);
    (farthest as HTMLVideoElement).pause();
    evict?.();
  }

  playing.set(video, onEvicted);
  return true;
}

/** A video stopped on its own terms (scrolled away, error, unmount). */
export function releasePlay(video: HTMLVideoElement): void {
  playing.delete(video);
}
