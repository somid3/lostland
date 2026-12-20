'use client';

/**
 * Bring a song's card on the Music page into view and mark it for a moment.
 *
 * Used when a songbird is pressed and when a link from Daily's Listen card
 * opens Music for one song. The list may still be rendering, so this waits
 * for the card (up to FIND_MS). Plain timers, never cancelled, so it
 * outlives whatever started it.
 */
const FIND_MS = 2000;
const MARK_MS = 2200;

export function markSongCard(id: string): void {
  const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const started = Date.now();
  const find = () => {
    const card = document.getElementById(`msong-${id}`);
    if (!card) {
      if (Date.now() - started < FIND_MS) window.setTimeout(find, 50);
      return;
    }
    card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    card.classList.add('is-picked');
    card.setAttribute('tabindex', '-1');
    card.focus({ preventScroll: true });
    window.setTimeout(() => card.classList.remove('is-picked'), MARK_MS);
  };
  window.setTimeout(find, 50);
}
