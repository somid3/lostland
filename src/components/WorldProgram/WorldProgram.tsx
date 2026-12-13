'use client';

/**
 * WorldProgram — the program page (/[locale]/world/program): passages for a
 * devotional gathering, numbered in reading order. The program on this
 * device can be reordered and trimmed; it prints cleanly (no buttons, no
 * page chrome) and travels to others as a link that carries the passages'
 * ids. A program opened from someone's link is shown as it came until it
 * is kept. Rendering only (WorldProgram.logic.ts).
 */
import Link from 'next/link';
import { WorldCard } from '@/components/WorldCard';
import { getDictionary } from '@/i18n/get-dictionary';
import { WORLD_ICON } from '@/lib/world-icons';
import { worldHref } from '@/lib/routes';
import { useWorldProgramLogic } from './WorldProgram.logic';
import type { WorldProgramProps } from './WorldProgram.types';
import '@/components/Daily/Daily.styles.css';
import './WorldProgram.styles.css';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const WorldProgram = (props: WorldProgramProps) => {
  const { locale } = props;
  const full = getDictionary(locale);
  const dict = full.world;
  const logic = useWorldProgramLogic(props);

  return (
    <main className="daily-body wprogram">
      <div className="wprogram-bar">
        <Link className="daily-chip wprogram-back" href={worldHref(locale)}>
          <Icon d={WORLD_ICON.prev} />
          {dict.title}
        </Link>
      </div>

      <header className="daily-header wprogram-header">
        <div className="daily-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="daily-wordmark">{dict.program}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="daily-tagline wprogram-tagline">{logic.shared ? dict.sharedTitle : dict.programTagline}</p>
      </header>

      {/* nothing is listed until the program has been read on this device */}
      {logic.ready && (
        <>
          {logic.shared && logic.items.length > 0 && (
            <div className="wprogram-shared">
              <button type="button" className="btn btn-primary" onClick={logic.keep}>
                {dict.keepShared}
              </button>
              {logic.replaces && <p>{dict.replaceNote}</p>}
            </div>
          )}
          {logic.unknown && <p className="wprogram-note">{dict.unknownNote}</p>}

          {logic.items.length === 0 ? (
            <div className="wprogram-empty">
              <p>{dict.programEmpty}</p>
              <Link id="wprogram-find" className="daily-chip" href={worldHref(locale)}>
                {dict.findPassages}
              </Link>
            </div>
          ) : (
            <>
              <div className="wprogram-actions">
                <button id="wprogram-print" type="button" className="daily-chip" onClick={logic.print}>
                  <Icon d={WORLD_ICON.print} />
                  {dict.print}
                </button>
                <button type="button" className="daily-chip" onClick={logic.shareLink}>
                  <Icon d={WORLD_ICON.link} />
                  {dict.shareLink}
                </button>
              </div>
              {logic.link && (
                <div className="wprogram-link">
                  <input
                    type="text"
                    readOnly
                    value={logic.link}
                    dir="ltr"
                    aria-label={dict.shareLink}
                    onFocus={(e) => e.currentTarget.select()}
                  />
                </div>
              )}
              <p className="wprogram-status" role="status">
                {logic.copied ? dict.linkCopied : ''}
              </p>

              <ol className="wprogram-list">
                {logic.items.map((item) => {
                  const id = item.passage.id;
                  return (
                    <li key={id}>
                      <WorldCard
                        locale={locale}
                        passage={item.passage}
                        songs={null}
                        label={item.label}
                        tools={
                          // a shared program is shown as it came, until kept
                          logic.shared ? (
                            <></>
                          ) : (
                            <>
                              <button
                                id={`${id}-up`}
                                type="button"
                                className="daily-tool wprogram-tool"
                                aria-label={dict.moveUp}
                                title={dict.moveUp}
                                disabled={item.first}
                                onClick={() => logic.move(id, -1)}
                              >
                                <Icon d={WORLD_ICON.up} />
                              </button>
                              <button
                                id={`${id}-down`}
                                type="button"
                                className="daily-tool wprogram-tool"
                                aria-label={dict.moveDown}
                                title={dict.moveDown}
                                disabled={item.last}
                                onClick={() => logic.move(id, 1)}
                              >
                                <Icon d={WORLD_ICON.down} />
                              </button>
                              <button
                                id={`${id}-remove`}
                                type="button"
                                className="daily-tool wprogram-tool"
                                aria-label={full.daily.remove}
                                title={full.daily.remove}
                                onClick={() => logic.remove(id)}
                              >
                                <Icon d={WORLD_ICON.remove} />
                              </button>
                            </>
                          )
                        }
                      />
                    </li>
                  );
                })}
              </ol>
            </>
          )}
        </>
      )}

      <footer className="daily-foot wprogram-foot">
        {dict.englishNote && <p>{dict.englishNote}</p>}
        <p>{dict.sourceNote}</p>
        <p lang="en">Copyright © Bahá’í International Community</p>
      </footer>
    </main>
  );
};
