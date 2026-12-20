'use client';

/**
 * Music — the whole song catalog, under its one search box (MusicSearch). Rendering only (logic in
 * Music.logic.ts). The filters live in the address, read with
 * useSearchParams inside a Suspense boundary so the page itself stays
 * prerendered: the fallback is the same list, unfiltered.
 */
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MusicBirds } from '@/components/MusicBirds';
import { MusicSearch } from '@/components/MusicSearch';
import { MusicSong } from '@/components/MusicSong';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { useMusicLogic } from './Music.logic';
import type { MusicProps, SortKey } from './Music.types';
import './Music.styles.css';
import { INFO_ICON, SectionInfo } from '@/components/SectionInfo';

/** `search`: the address's query string (empty before it can be read). */
type View = MusicProps & { search: string };

const MusicView = ({ locale, search }: View) => {
  const full = getDictionary(locale);
  const dict = full.music;
  const logic = useMusicLogic(locale, search);
  const n = (v: number) => formatNumber(locale, v);

  return (
    <main className="music-body">
      <header className="music-header">
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{dict.title}</h1>
        <SectionInfo
          className="music-tagline"
          tagline={`${dict.tagline} ${dict.listed.replace('{n}', n(logic.total))}`}
          label={full.hub.infoLabel}
          title={full.sectionInfo.musicTitle}
          intro={full.sectionInfo.musicIntro}
          tips={[
            { icon: INFO_ICON.search, text: full.sectionInfo.musicSearch },
            { icon: INFO_ICON.filter, text: full.sectionInfo.musicFilters },
            { icon: INFO_ICON.play, text: full.sectionInfo.musicListen },
            { icon: INFO_ICON.info, text: full.sectionInfo.musicSources },
            { icon: INFO_ICON.star, text: full.sectionInfo.musicStart },
          ]}
          closeLabel={full.sectionInfo.close}
        />
      </header>

      <MusicSearch locale={locale} music={logic} />

      {/* nothing chosen yet: the most heard float in place of the list */}
      {logic.activeCount === 0 ? (
        <MusicBirds locale={locale} title={dict.balloonsTop} hideTitle onShow={logic.searchOnly} />
      ) : (
        <>
          <div className="music-status">
            <p aria-live="polite">
              {dict.count.replace('{n}', n(logic.songs.length)).replace('{total}', n(logic.total))}
            </p>
            <button type="button" className="music-clear" onClick={logic.clear}>
              {dict.clear}
            </button>
            <label className="music-sort">
              <span>{dict.sort}</span>
              <span className="music-sort-box">
                <select value={logic.query.sort} onChange={(e) => logic.setSort(e.target.value as SortKey)}>
                  <option value="popular">{dict.sortPopular}</option>
                  <option value="title">{dict.sortTitle}</option>
                  <option value="length">{dict.sortLength}</option>
                </select>
                <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="M4 6l4 4 4-4" />
                </svg>
              </span>
            </label>
          </div>

          {logic.songs.length === 0 ? (
            <>
              <div className="music-empty">
                <p className="music-empty-title">{dict.empty}</p>
                <p>{dict.emptyHint}</p>
                <button type="button" className="music-clear music-clear--big" onClick={logic.clear}>
                  {dict.clear}
                </button>
              </div>
              <MusicBirds locale={locale} title={dict.balloonsTitle} onShow={logic.searchOnly} />
            </>
          ) : (
            <ol className="music-list">
              {logic.songs.map((s) => (
                <li key={s.id}>
                  <MusicSong song={s} locale={locale} />
                </li>
              ))}
            </ol>
          )}
        </>
      )}
    </main>
  );
};

const MusicLive = ({ locale }: MusicProps) => {
  const params = useSearchParams();
  return <MusicView locale={locale} search={params.toString()} />;
};

export const Music = ({ locale }: MusicProps) => (
  <Suspense fallback={<MusicView locale={locale} search="" />}>
    <MusicLive locale={locale} />
  </Suspense>
);
