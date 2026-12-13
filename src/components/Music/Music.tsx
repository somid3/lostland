'use client';

/**
 * Music — the whole song catalog with filters. Rendering only (logic in
 * Music.logic.ts). The filters live in the address, read with
 * useSearchParams inside a Suspense boundary so the page itself stays
 * prerendered: the fallback is the same list, unfiltered.
 */
import { Suspense } from 'react';
import { useSearchParams } from 'next/navigation';
import { MusicFilter } from '@/components/MusicFilter';
import { MusicSong } from '@/components/MusicSong';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { useMusicLogic } from './Music.logic';
import type { MusicProps, SortKey } from './Music.types';
import './Music.styles.css';

const SEARCH_ICON = 'M7 12.5a5.5 5.5 0 100-11 5.5 5.5 0 000 11zM11 11l3.5 3.5';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

/** `search`: the address's query string (empty before it can be read). */
type View = MusicProps & { search: string };

const MusicView = ({ locale, search }: View) => {
  const dict = getDictionary(locale).music;
  const logic = useMusicLogic(locale, search);
  const n = (v: number) => formatNumber(locale, v);

  return (
    <main className="music-body">
      <header className="music-header">
        <div className="music-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="music-wordmark">{dict.title}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="music-tagline">{dict.tagline}</p>
      </header>

      <div className="music-bar">
        <label className="music-search">
          <Icon d={SEARCH_ICON} />
          <input
            type="search"
            value={logic.searchText}
            placeholder={dict.search}
            aria-label={dict.search}
            onChange={(e) => logic.setSearch(e.target.value)}
          />
        </label>
        <label className="music-sort">
          <span>{dict.sort}</span>
          <select value={logic.query.sort} onChange={(e) => logic.setSort(e.target.value as SortKey)}>
            <option value="popular">{dict.sortPopular}</option>
            <option value="title">{dict.sortTitle}</option>
            <option value="length">{dict.sortLength}</option>
          </select>
        </label>
      </div>

      <div className="music-filters" ref={logic.rowRef} role="group" aria-label={dict.filtersAria}>
        {logic.groups.map((g) => (
          <div key={g.field} className="music-filter-slot" data-field={g.field}>
            <MusicFilter
              group={g}
              locale={locale}
              onToggle={(value) => logic.toggle(g.field, value)}
              onClear={() => logic.clearField(g.field)}
              onOpenChange={logic.holdRow}
            />
          </div>
        ))}
      </div>
      <p className="music-basis">{dict.basisNote}</p>

      <div className="music-status">
        <p aria-live="polite">
          {dict.count.replace('{n}', n(logic.songs.length)).replace('{total}', n(logic.total))}
        </p>
        {logic.activeCount > 0 && (
          <button type="button" className="music-clear" onClick={logic.clear}>
            {dict.clear}
          </button>
        )}
      </div>

      {logic.songs.length === 0 ? (
        <div className="music-empty">
          <p className="music-empty-title">{dict.empty}</p>
          <p>{dict.emptyHint}</p>
          <button type="button" className="music-clear music-clear--big" onClick={logic.clear}>
            {dict.clear}
          </button>
        </div>
      ) : (
        <ol className="music-list">
          {logic.songs.map((s) => (
            <li key={s.id}>
              <MusicSong song={s} locale={locale} />
            </li>
          ))}
        </ol>
      )}

      <p className="music-foot">{dict.foot}</p>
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
