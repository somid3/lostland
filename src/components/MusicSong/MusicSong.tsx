'use client';

/**
 * MusicSong — one recording, on Music and on Saved. Rendering only (logic
 * in MusicSong.logic.ts). Nothing is embedded: the song is heard on its own
 * site. The (i), after the listen buttons, opens every page each fact came
 * from, as Daily's does.
 *
 * Its top right corner is Save, as on Daily's passages, with one gilt
 * corner there only: pressed, the corner dog-ears and the bookmark turns
 * gold (Daily's daily-leaf / daily-save / daily-fold styles, and the same
 * "Save to" panel). It stays top right in every reading direction.
 */
import Link from 'next/link';
import { FlagButton } from '@/components/FlagButton';
import { SaveLists } from '@/components/SaveLists';
import { SourceBox } from '@/components/SourceBox';
import { getDictionary } from '@/i18n/get-dictionary';
import { dailyHref } from '@/lib/routes';
import { useMusicSongLogic } from './MusicSong.logic';
import type { MusicSongProps } from './MusicSong.types';
import '@/components/Daily/Daily.styles.css';
import '@/components/PassageCard/PassageCard.styles.css';
import './MusicSong.styles.css';

const ICON = {
  info: 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2',
  play: 'M5 3.2v9.6L12.6 8z',
  bookmark: 'M4 2.5h8v11.5l-4-3-4 3z',
  out: 'M9.5 2.5h4v4M13.5 2.5L7.5 8.5M11.5 9.5v4h-9v-9h4',
};

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const MusicSong = ({ song, locale, scope, onUnsaved }: MusicSongProps) => {
  const dict = getDictionary(locale).music;
  const view = useMusicSongLogic(song, locale, scope, onUnsaved);
  const { save } = view;
  const sourcesId = `music-src-${song.id}`;

  return (
    <div className={`daily-leaf msong-leaf${save.saved ? ' is-folded' : ''}${save.turning ? ' is-turning' : ''}${save.panelEntry || save.note ? ' has-lists' : ''}`}>
      {/* the corner is the Save button; it comes before the card, so the
          keyboard meets it first, as the eye does */}
      <button
        type="button"
        className="daily-save"
        aria-pressed={save.saved}
        aria-expanded={!!save.panelEntry}
        aria-label={save.label}
        aria-describedby={`msong-${song.id}-title`}
        title={save.label}
        onClick={save.onCorner}
      >
        <svg viewBox="0 0 16 16" fill={save.saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={ICON.bookmark} />
        </svg>
      </button>
      {save.panelEntry && <SaveLists locale={locale} entry={save.panelEntry} scope={scope} onClose={save.closePanel} onSaved={save.onSaved} />}
      <p className="passage-note" role="status">
        {save.note && <span key={save.note.key}>{save.note.text}</span>}
      </p>
      <article className="msong" id={`msong-${song.id}`}>
        {/* the one gilt corner, round the bookmark */}
        <span className="daily-gilt daily-gilt--tr" aria-hidden="true" />
        <div className="msong-head">
          <div className="msong-titles">
            {/* titles and names are shown as their pages write them */}
            <h2 className="msong-title" id={`msong-${song.id}-title`} dir="auto">
              {song.title}
            </h2>
            <p className="msong-artist" dir="auto">
              {song.artist}
            </p>
          </div>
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

        {view.sourcesOpen && (
          <SourceBox
            id={sourcesId}
            title={dict.sources}
            rows={view.sources.map((r) => ({ key: r.key, uses: r.uses, url: r.url, shown: r.shown, note: r.note }))}
            flag={
              /* the tiny flag, with the sources: this song should not be here, or is wrong */
              <FlagButton
                locale={locale}
                target={{ type: 'song', title: song.title, by: song.artist, ref: song.id, lang: song.lang }}
                anchor={`msong-${song.id}`}
                className="msong-flag"
              />
            }
          />
        )}
      </article>
      {/* the corner that turns over when the song is saved: its front is the
          card's own corner (paper, edge and gilt), its back the back of the page */}
      <span className="daily-fold" aria-hidden="true">
        <span className="daily-fold-front">
          <span className="daily-gilt daily-gilt--tr" />
        </span>
        <span className="daily-fold-back" />
      </span>
    </div>
  );
};
