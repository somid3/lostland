'use client';

/**
 * DeckCover logic — poster/gradient fallback choice (v0) plus the whole
 * v1 video choreography (FR-11.3, motion-spec §4):
 *
 *   poster paints at 0ms (it IS the static cover; Ken Burns runs on it)
 *   → when the tile is in/near the viewport (IntersectionObserver,
 *     rootMargin 15%) AND the ≤6-playing cap allows it (video-orchestra),
 *     video.play() starts the preload="none" clip
 *   → once playing, the layer fades in 700ms over the still-moving poster,
 *     then the poster's Ken Burns pauses (compositor relief)
 *   → viewport exit pauses; re-enter resumes; ANY failure (autoplay
 *     refused, stalled, error, evicted by the cap) fades back to the
 *     Ken Burns poster. Never logged red (FR-20.2).
 *
 * Reduced motion: videos never autoplay (posters only, FR-11.6) — checked
 * here AND display:none'd in globals.css.
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { GENERATED_COVERS } from '@/data/cover-manifest';
import { releasePlay, requestPlay } from '@/lib/video-orchestra';
import { hasSceneMotion, playSceneMotion } from '@/lib/scene-motion';
import { currentSceneMode } from '@/lib/scene-mode';
import type { DeckCoverProps } from './DeckCover.types';

export interface DeckCoverLogic {
  /** True when the generated poster PNG is rendered over the gradient. */
  showImage: boolean;
  /** Hides a broken poster and falls back to the gradient permanently. */
  onImageError: () => void;
  /** True while the video layer is faded in (class .is-live). */
  videoLive: boolean;
  /** True once the poster's Ken Burns is parked behind a live video. */
  kbPaused: boolean;
  /** Attach to the <video>; drives observer + orchestration. */
  videoRef: (el: HTMLVideoElement | null) => void;
  /** True when the cover carries the month's moving layer (props.motion, on a month scene). */
  showMotion: boolean;
  /** Attach to the moving layer's <canvas>; it plays while the cover is on screen. */
  motionRef: (el: HTMLCanvasElement | null) => void;
  /** Desktop hover / keyboard-focus: start playback (touch uses the observer). */
  onEnter: () => void;
  /** Pointer leave / blur: pause and fade back to the poster. */
  onLeave: () => void;
}

export function useDeckCoverLogic(props: DeckCoverProps): DeckCoverLogic {
  const { videoSrc } = props;

  const [posterFailed, setPosterFailed] = useState(false);
  const [videoLive, setVideoLive] = useState(false);
  const [kbPaused, setKbPaused] = useState(false);

  const elementRef = useRef<HTMLVideoElement | null>(null);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const kbTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const deadRef = useRef(false); // permanent failure latch for this mount

  // The manifest is written by the cover-generation script; a deck absent
  // from it has no PNG on disk, so we don't even request one (FR-7.5).
  const hasAsset = GENERATED_COVERS.includes(props.deck.deckId);
  const onImageError = useCallback(() => setPosterFailed(true), []);

  /** Fall back to the Ken Burns poster (evicted / failed / refused). */
  const fallBack = useCallback((video: HTMLVideoElement | null, dead: boolean) => {
    if (dead) deadRef.current = true;
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    setVideoLive(false);
    setKbPaused(false);
    if (video) releasePlay(video);
  }, []);

  /** Ask the orchestra, then try to play; success fades the layer in. */
  const tryPlay = useCallback(
    (video: HTMLVideoElement) => {
      if (deadRef.current || !video.paused) return;
      video.muted = true; // belt & braces for autoplay policies
      if (!requestPlay(video, () => fallBack(video, false))) return; // cap hit; retry on next viewport event
      video
        .play()
        .then(() => {
          setVideoLive(true);
          // Crossfade + ~50ms, then rest the poster's Ken Burns (motion §4.3).
          kbTimerRef.current = setTimeout(() => setKbPaused(true), 750);
        })
        .catch(() => fallBack(video, false)); // autoplay refused → poster only
    },
    [fallBack],
  );

  /** Callback ref: wires observer + failure handlers to the element. */
  const videoRef = useCallback(
    (el: HTMLVideoElement | null) => {
      // Tear down the previous element's wiring.
      observerRef.current?.disconnect();
      observerRef.current = null;
      if (elementRef.current) releasePlay(elementRef.current);
      elementRef.current = el;

      if (!el || !videoSrc) return;
      // Reduced motion: never autoplay video (FR-11.6).
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

      const onHardFail = () => fallBack(el, true); // decode/network error: give up for good
      el.addEventListener('error', onHardFail);
      el.addEventListener('stalled', () => fallBack(el, false));

      // Play only in/near the viewport; pause on exit (FR-11.3, FR-20.3).
      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              tryPlay(el);
            } else if (!el.paused) {
              el.pause(); // layer stays faded-in; it's offscreen (motion §4.4)
              releasePlay(el);
            }
          }
        },
        { rootMargin: '15%' },
      );
      observer.observe(el);
      observerRef.current = observer;
    },
    [videoSrc, tryPlay, fallBack],
  );

  /* ---- the month's moving layer (lib/scene-motion.ts), as on Daily: it
     plays while the cover is on screen and rests when it scrolls away; the
     day and night layers follow light / dark mode with the pictures ---- */
  const art = props.deck.coverImage;
  const motionStopRef = useRef<(() => void) | null>(null);
  const motionObserverRef = useRef<IntersectionObserver | null>(null);
  const motionRef = useCallback(
    (el: HTMLCanvasElement | null) => {
      motionObserverRef.current?.disconnect();
      motionObserverRef.current = null;
      motionStopRef.current?.();
      motionStopRef.current = null;
      if (!el) return;
      const observer = new IntersectionObserver((entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting && !motionStopRef.current) {
            motionStopRef.current = playSceneMotion(el, art, undefined, () => currentSceneMode() === 'night');
          } else if (!entry.isIntersecting && motionStopRef.current) {
            motionStopRef.current();
            motionStopRef.current = null;
          }
        }
      });
      observer.observe(el);
      motionObserverRef.current = observer;
    },
    [art],
  );

  /** Desktop hover / keyboard-focus starts playback; touch uses the observer. */
  const onEnter = useCallback(() => {
    const el = elementRef.current;
    if (!el || !videoSrc) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    tryPlay(el);
  }, [videoSrc, tryPlay]);

  /** Pointer leave / blur: pause and fade back to the Ken Burns poster. */
  const onLeave = useCallback(() => {
    const el = elementRef.current;
    if (!el) return;
    if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
    el.pause();
    releasePlay(el);
    setVideoLive(false);
    setKbPaused(false);
  }, []);

  // Unmount hygiene: stop observing, free the orchestra slot, clear timers.
  useEffect(() => {
    return () => {
      observerRef.current?.disconnect();
      if (elementRef.current) releasePlay(elementRef.current);
      if (kbTimerRef.current) clearTimeout(kbTimerRef.current);
      motionObserverRef.current?.disconnect();
      motionStopRef.current?.();
    };
  }, []);

  return {
    showImage: hasAsset && !posterFailed,
    onImageError,
    videoLive,
    kbPaused,
    videoRef,
    showMotion: !!props.motion && hasAsset && !posterFailed && hasSceneMotion(art),
    motionRef,
    onEnter,
    onLeave,
  };
}
