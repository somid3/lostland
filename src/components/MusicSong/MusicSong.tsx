'use client';

/**
 * MusicSong — one recording in the Music list. Rendering only (logic in
 * MusicSong.logic.ts). Nothing is embedded: the song is heard on its own
 * site. The (i) opens every page each fact came from, as Daily's does.
 */
import Link from 'next/link';
import { FlagButton } from '@/components/FlagButton';
import { getDictionary } from '@/i18n/get-dictionary';
import { dailyHref } from '@/lib/routes';
import { useMusicSongLogic } from './MusicSong.logic';
import type { MusicSongProps } from './MusicSong.types';
import './MusicSong.styles.css';

const ICON = {
  info: 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2',
  play: 'M5 3.2v9.6L12.6 8z',
  out: 'M9.5 2.5h4v4M13.5 2.5L7.5 8.5M11.5 9.5v4h-9v-9h4',
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const MusicSong = ({ song, locale }: MusicSongProps) => {
  const dict = getDictionary(locale).music;
  const view = useMusicSongLogic(song, locale);
  const sourcesId = `music-src-${song.id}`;

  return (
    <article className="msong" id={`msong-${song.id}`}>
      <div className="msong-head">
        <div className="msong-titles">
          {/* titles and names are shown as their pages write them */}
          <h2 className="msong-title" dir="auto">
            {song.title}
          </h2>
          <p className="msong-artist" dir="auto">
            {song.artist}
          </p>
        </div>
        <button
          type="button"
          className={`msong-info${view.sourcesOpen ? ' is-on' : ''}`}
          aria-expanded={view.sourcesOpen}
          aria-controls={sourcesId}
          aria-label={dict.sources}
          title={dict.sources}
          onClick={view.toggleSources}
        >
          <Icon d={ICON.info} />
        </button>
      </div>

      <p className="msong-meta">
        {view.meta.map((m, i) => (
          <span key={i}>{m}</span>
        ))}
        {view.heard && <span title={view.heardExact ?? undefined}>{view.heard}</span>}
      </p>

      {view.chips.length > 0 && (
        <ul className="msong-chips">
          {view.chips.map((c) => (
            <li key={c.key} className={`msong-chip${c.inferred ? ' is-inferred' : ''}`} title={c.title}>
              {c.label}
            </li>
          ))}
        </ul>
      )}

      <div className="msong-sings">
        <span className="msong-sings-label">{dict.sings}</span>
        {view.texts.map((t) => (
          <a key={t.key} className="msong-text" href={t.url} target="_blank" rel="noopener noreferrer" dir="auto">
            {t.label}
          </a>
        ))}
        {song.inDaily && (
          <Link className="msong-daily" href={dailyHref(locale)}>
            {dict.inDaily}
          </Link>
        )}
      </div>

      <div className="msong-listen">
        {view.listen.map((l) => (
          <a key={l.url} className="msong-play" href={l.url} target="_blank" rel="noopener noreferrer" aria-label={l.label} title={l.label}>
            <Icon d={ICON.play} />
            {l.platform}
          </a>
        ))}
      </div>

      {view.sourcesOpen && (
        <div className="msong-sources" id={sourcesId}>
          <div className="msong-sources-head">
            <h3 className="msong-sources-title">{dict.sources}</h3>
            {/* the tiny flag, with the sources: this song should not be here, or is wrong */}
            <FlagButton
              locale={locale}
              target={{ type: 'song', title: song.title, by: song.artist, ref: song.id, lang: song.lang }}
              anchor={`msong-${song.id}`}
              className="msong-flag"
            />
          </div>
          <ul>
            {view.sources.map((s) => (
              <li key={s.key}>
                <span className="msong-src-use">{s.uses}</span>
                {s.url && (
                  <a href={s.url} target="_blank" rel="noopener noreferrer" dir="ltr">
                    {s.shown}
                  </a>
                )}
                {s.note && <span className="msong-src-note">{s.note}</span>}
              </li>
            ))}
          </ul>
        </div>
      )}
    </article>
  );
};
