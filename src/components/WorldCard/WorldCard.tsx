'use client';

/**
 * WorldCard — one World passage: its words exactly as published, its author
 * and a link to its place in the source, with the passage's tools: add to
 * the program, save (it then appears in Saved), share as a picture or a
 * short video (ShareSheet, as on Daily), and — where Daily's song list has
 * them — its sung versions. Rendering only (WorldCard.logic.ts).
 *
 * The card reuses Daily's look (daily-* classes, as Saved does). The words
 * are English on every site, so the text and credit are lang="en"
 * dir="ltr", as on Daily.
 */
import Link from 'next/link';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { initialOf, initialSrc, splitInitial } from '@/lib/initials';
import { WORLD_ICON } from '@/lib/world-icons';
import { suggestSongHref } from '@/lib/routes';
import { useWorldCardLogic } from './WorldCard.logic';
import type { WorldCardProps } from './WorldCard.types';
import '@/components/Daily/Daily.styles.css';
import './WorldCard.styles.css';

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
  const labelId = `${passage.id}-label`;

  return (
    // stories are set like quotes; only prayers have their own size and tint
    <article
      id={passage.id}
      className={`daily-card daily-card--${passage.kind === 'prayer' ? 'prayer' : 'quote'} wcard`}
      aria-labelledby={label ? labelId : undefined}
    >
      {label && (
        <h2 id={labelId} className="daily-label">
          {label}
        </h2>
      )}
      {passage.kind === 'quote' && (
        <span className="daily-mark" aria-hidden="true">
          “
        </span>
      )}
      <div className="daily-text" lang="en" dir="ltr">
        {passage.paras.map((para, i) => {
          // a short opening line stands alone as a salutation, as on Daily
          const opener = passage.paras.length > 1 && passage.paras[0].length <= 60;
          if (opener && i === 0)
            return (
              <p key={i} className="daily-salutation">
                {para}
              </p>
            );
          const initial = i === (opener ? 1 : 0) ? initialOf(para) : null;
          if (!initial) return <p key={i}>{para}</p>;
          // an illuminated tile stands in for the first letter, which stays
          // in the text, unseen, for copying (as on Daily)
          const [lead, rest] = splitInitial(para);
          return (
            <p key={i}>
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny SVG */}
              <img className="daily-initial" src={initialSrc(initial, logic.tint)} alt="" aria-hidden="true" />
              <span className="daily-initial-letter">{lead}</span>
              {rest}
            </p>
          );
        })}
      </div>

      <div className="wcard-cite">
        <p className="daily-credit wcard-credit" lang="en" dir="ltr">
          <span className="daily-author">{passage.author}</span>
          <a className="daily-source wcard-source" href={passage.url} target="_blank" rel="noopener noreferrer" title={dict.openSource}>
            {passage.work}, {passage.place}
            {passage.excerpt && (
              <>
                {' '}
                <bdi lang={locale}>({dict.excerpt})</bdi>
              </>
            )}
            <Icon d={WORLD_ICON.external} />
          </a>
        </p>
        <div className="daily-tools wcard-tools">
          {tools ?? (
            <>
              <button
                type="button"
                className={`daily-tool${logic.inProgram ? ' is-on' : ''}`}
                aria-pressed={logic.inProgram}
                aria-label={logic.inProgram ? dict.removeFromProgram : dict.addToProgram}
                title={logic.inProgram ? dict.removeFromProgram : dict.addToProgram}
                onClick={logic.toggleProgram}
              >
                <Icon d={logic.inProgram ? WORLD_ICON.added : WORLD_ICON.add} />
              </button>
              <button
                type="button"
                className={`daily-tool${logic.saved ? ' is-on' : ''}`}
                aria-pressed={logic.saved}
                aria-label={logic.saved ? daily.removeBookmark : daily.bookmark}
                title={logic.saved ? daily.removeBookmark : daily.bookmark}
                onClick={logic.toggleSaved}
              >
                <Icon d={WORLD_ICON.bookmark} filled={logic.saved} />
              </button>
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
          )}
        </div>
      </div>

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
    </article>
  );
};
