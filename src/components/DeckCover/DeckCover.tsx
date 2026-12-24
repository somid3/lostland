'use client';

/**
 * DeckCover — rendering only (choreography in DeckCover.logic.ts).
 * The single colorful element of the UI (FR-6.2), now a layered media box
 * (FR-11.3/11.4). Layers, bottom to top (tokens §7):
 *   1. gradient fallback (inline style)          — always painted
 *   2. poster <img> (Ken Burns idle when armed)  — when art exists
 *   3. <video> (fades in when playing)           — gallery video decks only
 *   4. <canvas> the month's moving layer         — month scenes, when asked
 *   5. ::after printed inner frame               — CSS, always on top
 * The box is ALWAYS var(--card-w) × var(--card-h) (5:8); media use
 * object-fit: cover, so legacy 1:2 art and 9:16 clips crop safely (FR-12.7).
 */
import { FEAST_MOTIFS } from '@/data/feast-motifs';
import { nightArt } from '@/lib/scene-mode';
import { useDeckCoverLogic } from './DeckCover.logic';
import type { DeckCoverProps } from './DeckCover.types';
import './DeckCover.styles.css';

export const DeckCover = (props: DeckCoverProps) => {
  const { deck, lazy, alt, kenBurns = 'off', videoSrc } = props;
  const logic = useDeckCoverLogic(props);

  const coverAlt = alt ?? deck.name;
  const kbClass =
    kenBurns !== 'off' && logic.showImage
      ? ` kb kb-${kenBurns}${logic.kbPaused ? ' kb-paused' : ''}`
      : '';
  /* v3 (FR-32.5): feast decks carry a reverent abstract motif — a fixed,
     trusted catalog constant (data/feast-motifs.ts), never user input. */
  const motif = deck.motif ? FEAST_MOTIFS[deck.motif] : undefined;

  return (
    <span
      className={`ff-cover${motif ? ' ff-cover--feast' : ''}`}
      style={{ background: deck.coverGradient }}
      role={logic.showImage ? undefined : 'img'}
      aria-label={logic.showImage ? undefined : coverAlt}
      onPointerEnter={logic.onEnter}
      onPointerLeave={logic.onLeave}
      onFocus={logic.onEnter}
      onBlur={logic.onLeave}
    >
      {logic.showImage ? (
        /* Poster art (FR-7.3): paints at 0ms, Ken Burns keeps it alive
           (FR-11.4). Alt text is the accessible name (video is decorative).
           The day art in light mode, its night version (same scene by
           moonlight) in dark mode: both are in the page and CSS shows the
           one for <html data-theme>, which is set before the first paint,
           so the wrong one never flashes. A hidden lazy image is not
           fetched. */
        <>
          <img
            className={`cover-art cover-art--day${kbClass}`}
            src={deck.coverImage}
            alt={coverAlt}
            width={300}
            height={600}
            loading={lazy ? 'lazy' : undefined}
            onError={logic.onImageError}
          />
          {/* eslint-disable-next-line @next/next/no-img-element -- an animated SVG, as the day art above */}
          <img
            className={`cover-art cover-art--night${kbClass}`}
            src={nightArt(deck.coverImage)}
            alt={coverAlt}
            width={300}
            height={600}
            loading={lazy ? 'lazy' : undefined}
            onError={logic.onImageError}
          />
        </>
      ) : motif ? (
        /* Feast cover (FR-32.5, content rule 10): soft white line-motif
           over the attribute's gradient. NO text, symbols, or Figures on
           the art — the name lives in the tile chrome + aria-label above. */
        <svg
          className="feast-motif"
          viewBox="0 0 100 104"
          fill="none"
          stroke="rgba(255,255,255,.9)"
          strokeWidth="2.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden="true"
          dangerouslySetInnerHTML={{ __html: motif }}
        />
      ) : (
        /* Gradient fallback keeps its printed-card-back trimmings (FR-7.5). */
        <>
          <span className="cover-brand" aria-hidden="true">
            FEAST CARDS
          </span>
          <span className="cover-medallion" aria-hidden="true">
            <i>{deck.medallion}</i>
          </span>
          <span className="cover-name" aria-hidden="true">
            {deck.name}
          </span>
        </>
      )}

      {/* The month's moving layer over a month scene (snow, motes, petals),
          the same one Daily's hero carries. Decorative. */}
      {logic.showMotion && <canvas ref={logic.motionRef} className="cover-fx" aria-hidden="true" />}

      {/* Looping clip (FR-11.3): muted, in-viewport-only, preload="none",
          decorative (aria-hidden — the poster carries the alt). Fades in
          over the poster only once actually playing. */}
      {videoSrc && (
        <video
          ref={logic.videoRef}
          className={`cover-video${logic.videoLive ? ' is-live' : ''}`}
          muted
          loop
          playsInline
          preload="none"
          poster={deck.coverImage}
          aria-hidden="true"
          tabIndex={-1}
        >
          <source src={videoSrc} type="video/mp4" />
        </video>
      )}
    </span>
  );
};
