'use client';

/**
 * Saved — the bookmarked passages, newest first. Rendering only.
 * Reuses the Daily page's header, card and tool styles (daily-*), so the
 * two pages read as one place; its own rules are prefixed saved-.
 */
import Link from 'next/link';
import { ICON } from '@/components/Daily/Daily';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { dailyHref } from '@/lib/routes';
import { savedLang, useSavedLogic } from './Saved.logic';
import type { SavedProps } from './Saved.types';
import '@/components/Daily/Daily.styles.css';
import './Saved.styles.css';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const Saved = ({ locale }: SavedProps) => {
  const full = getDictionary(locale);
  const dict = full.daily;
  const logic = useSavedLogic();

  return (
    <main className="daily-body">
      <header className="daily-header">
        <div className="daily-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="daily-wordmark">{dict.saved}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
      </header>

      <div className="saved-back">
        <Link className="daily-chip" href={dailyHref(locale)}>
          <Icon d={ICON.prev} />
          {full.hub.dyTitle}
        </Link>
      </div>

      {logic.items.length === 0 ? (
        <p className="saved-empty">{dict.savedEmpty}</p>
      ) : (
        logic.items.map((item) => (
          // a World story is set like a quote
          <section key={item.id} className={`daily-card daily-card--${item.kind === 'prayer' ? 'prayer' : 'quote'}`}>
            <h2 className="daily-label">
              {item.kind === 'quote' ? dict.quoteLabel : item.kind === 'prayer' ? dict.prayerLabel : full.world.storyLabel}
              {item.dateLabel && (
                <span className="saved-date" lang="en" dir="ltr">
                  {' · '}
                  {item.dateLabel}
                </span>
              )}
            </h2>
            <div className="daily-text" {...savedLang(item)}>
              {item.text.split(/\n+/).map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
            <div className="daily-cite">
              <div className="daily-tools">
                <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(item)}>
                  <Icon d={ICON.share} />
                </button>
                <button type="button" className="daily-tool" aria-label={dict.remove} title={dict.remove} onClick={() => logic.remove(item.id)}>
                  <Icon d={ICON.trash} />
                </button>
              </div>
              <p className="daily-credit">
                <span className="daily-author" {...savedLang(item)}>
                  {item.author}
                </span>
                <span className="daily-source">
                  {/* passages saved from World link to their place in the source */}
                  <bdi {...savedLang(item)}>
                    {item.url ? (
                      <a className="saved-source" href={item.url} target="_blank" rel="noopener noreferrer">
                        {item.source}
                      </a>
                    ) : (
                      item.source
                    )}
                  </bdi>
                  {item.partial ? ` (${dict.excerpt})` : ''}
                </span>
              </p>
            </div>
          </section>
        ))
      )}

      {logic.sharing && (
        <ShareSheet locale={locale} content={logic.sharing} filename="lostland-saved" onClose={logic.closeShare} />
      )}
    </main>
  );
};
