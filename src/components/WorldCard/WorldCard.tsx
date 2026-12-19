'use client';

/**
 * WorldCard — one Themes passage: its words exactly as published, its author
 * and a link to its place in the source, with the passage's tools: save
 * (to Saved, in any of the visitor's lists), share as a picture or a
 * short video (ShareSheet, as on Daily), and — where Daily's song list has
 * them — its sung versions. Rendering only (WorldCard.logic.ts).
 *
 * The card is PassageCard, the one Daily and Saved use. The words are
 * English on every site, so the text and credit are lang="en" dir="ltr".
 */
import Link from 'next/link';
import { PassageCard } from '@/components/PassageCard';
import { SaveLists } from '@/components/SaveLists';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { WORLD_ICON } from '@/lib/world-icons';
import { suggestSongHref } from '@/lib/routes';
import { useWorldCardLogic } from './WorldCard.logic';
import type { WorldCardProps } from './WorldCard.types';

const Icon = ({ d, filled }: { d: string; filled?: boolean }) => (
  <svg viewBox="0 0 16 16" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const WorldCard = (props: WorldCardProps) => {
  const { locale, passage, songs, label, tools } = props;
  const full = getDictionary(locale);
  const dict = full.world;
  const daily = full.daily;
  const logic = useWorldCardLogic(props);

  return (
    // the same card as Daily and Saved (PassageCard): gilt corners, the
    // pen-written first letter, and the corner that folds when it is saved
    <PassageCard
      id={passage.id}
      kind={passage.kind}
      label={label ?? (passage.kind === 'quote' ? dict.quoteLabel : passage.kind === 'prayer' ? dict.prayerLabel : dict.storyLabel)}
      paras={passage.paras}
      lang="en"
      dir="ltr"
      saved={logic.saved}
      turning={logic.turning}
      onSave={logic.openSave}
      lists={logic.picking ? <SaveLists locale={locale} entry={logic.picking} onClose={logic.closePicker} /> : undefined}
      saveLabel={logic.saved ? daily.changeLists : daily.bookmark}
      tools={
        tools ?? (
          <>
            <button type="button" className="daily-tool" aria-label={daily.share} title={daily.share} onClick={logic.share}>
              <Icon d={WORLD_ICON.share} />
            </button>
            {songs && (
              <button
                type="button"
                className={`daily-tool${logic.songOpen ? ' is-on' : ''}`}
                aria-haspopup="dialog"
                aria-label={daily.listen}
                title={daily.listen}
                ref={logic.songButton}
                onClick={logic.openSong}
              >
                <Icon d={WORLD_ICON.song} />
              </button>
            )}
          </>
        )
      }
      credit={
        <>
          <span className="daily-author" lang="en" dir="ltr">
            {passage.author}
          </span>
          {/* the source, linked to its very place */}
          <span className="daily-source">
            <a className="passage-source-link" href={passage.url} target="_blank" rel="noopener noreferrer" title={dict.openSource} lang="en" dir="ltr">
              {passage.work}, {passage.place}
              {passage.excerpt && (
                <>
                  {' '}
                  <bdi lang={locale}>({dict.excerpt})</bdi>
                </>
              )}
              <Icon d={WORLD_ICON.external} />
            </a>
          </span>
        </>
      }
    >
      {/* the sung versions, as on Daily: artist, song and a link to each
          music service that has it. Nothing is embedded. */}
      {logic.songOpen && songs && (
        <div className="daily-tips-scrim" onClick={logic.closeSong}>
          <div
            className="daily-tips daily-song"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${passage.id}-songs`}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 id={`${passage.id}-songs`}>{daily.listen}</h2>
            <ul className="daily-song-list">
              {songs.map((song) => (
                <li key={`${song.artist}|${song.title}`}>
                  <span className="daily-song-artist">{song.artist}</span>
                  <span className="daily-song-title">{song.title}</span>
                  <span className="daily-song-links">
                    {song.links.map((link) => (
                      <a key={link.name} href={link.href} target="_blank" rel="noopener noreferrer">
                        {link.name}
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="daily-song-foot">
              <Link className="daily-song-suggest" href={suggestSongHref(locale)}>
                {daily.songSuggest}
              </Link>
              <button type="button" className="daily-chip" autoFocus onClick={logic.closeSong}>
                {daily.close}
              </button>
            </div>
          </div>
        </div>
      )}


      {logic.sharing && (
        <ShareSheet locale={locale} content={logic.sharing} filename={`lostland-${passage.id}`} onClose={logic.closeShare} />
      )}
    </PassageCard>
  );
};
