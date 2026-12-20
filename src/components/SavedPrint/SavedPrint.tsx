'use client';

/**
 * SavedPrint — a saved list as a printed devotional: white pages, one
 * passage or song a page, each numbered by its place in the list. A small bar on
 * screen (Back, the list's name, Print) is left off the paper.
 * Rendering only (SavedPrint.logic.ts).
 */
import Link from 'next/link';
import { FreeInitial } from '@/components/FreeInitial';
import { getDictionary } from '@/i18n/get-dictionary';
import { useSavedPrintLogic } from './SavedPrint.logic';
import type { SavedPrintProps } from './SavedPrint.types';
import './SavedPrint.styles.css';

export const SavedPrint = ({ locale }: SavedPrintProps) => {
  const full = getDictionary(locale);
  const dict = full.daily;
  const logic = useSavedPrintLogic({ locale });

  return (
    <main className="devotional">
      <div className="devotional-bar">
        <Link className="devotional-btn" href={logic.backHref}>
          {dict.backToSaved}
        </Link>
        <bdi className="devotional-list">{logic.ready ? logic.listName : ''}</bdi>
        <button type="button" className="devotional-btn devotional-btn--print" onClick={logic.print} disabled={!logic.pages.length}>
          {dict.print}
        </button>
      </div>

      {logic.ready && logic.pages.length === 0 && <p className="devotional-empty">{dict.printEmpty}</p>}

      {logic.pages.map((page) =>
        page.song ? (
          // a song: its name, who sings it and what it sings; at its foot,
          // like a passage's source, the artist and where to hear it
          <article key={page.key} className="devotional-page devotional-song">
            <p className="devotional-number">{page.number}</p>
            <h2 className="devotional-song-title" dir="auto">
              {page.song.title}
            </h2>
            <p className="devotional-song-artist" dir="auto">
              {page.song.artist}
            </p>
            {page.song.meta.length > 0 && <p className="devotional-song-meta">{page.song.meta.join(' · ')}</p>}
            {page.song.sings.length > 0 && (
              <p className="devotional-song-sings">
                <span className="devotional-song-label">{full.music.sings}</span>
                {page.song.sings.map((label) => (
                  <bdi key={label} className="devotional-song-text">
                    {label}
                  </bdi>
                ))}
              </p>
            )}
            <footer className="devotional-foot">
              <p className="devotional-author" dir="auto">
                {page.song.artist}
              </p>
              {page.song.listen.map((l) => (
                <p key={l.address} className="devotional-source">
                  {l.platform} · <bdi dir="ltr">{l.address}</bdi>
                </p>
              ))}
            </footer>
          </article>
        ) : (
          <article key={page.key} className="devotional-page">
          <p className="devotional-number">{page.number}</p>
          <div className="devotional-text" lang={page.lang} dir={page.dir}>
            {page.paras.map((p, i) =>
              i === 0 && page.initial ? (
                <p key={i}>
                  <FreeInitial letter={page.initial.letter} tint={page.initial.tint} still />
                  {/* the letter stays in the text, unseen, for copying */}
                  <span className="devotional-initial-letter">{page.initial.lead}</span>
                  {page.initial.rest}
                </p>
              ) : (
                <p key={i}>{p}</p>
              ),
            )}
          </div>
          {/* at the foot of the page: who wrote it, where it is from */}
          <footer className="devotional-foot">
            {page.author && (
              <p className="devotional-author" lang={page.lang} dir={page.dir}>
                {page.author}
              </p>
            )}
            <p className="devotional-source">
              <bdi lang={page.lang}>{page.source}</bdi>
              {page.partial ? ` (${dict.excerpt})` : ''}
            </p>
            {page.notice && (
              <p className="devotional-notice" lang="en" dir="ltr">
                {page.notice}
              </p>
            )}
          </footer>
          </article>
        ),
      )}
    </main>
  );
};
