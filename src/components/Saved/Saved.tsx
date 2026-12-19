'use client';

/**
 * Saved — the bookmarked passages, newest first, one list at a time: the
 * default list ("Saved") and any the visitor made, chosen at the top, with
 * new, rename and delete. Rendering only (Saved.logic.ts).
 * Reuses the Daily page's header, card and tool styles (daily-*), so the
 * two pages read as one place; its own rules are prefixed saved-.
 */
import Link from 'next/link';
import { ICON } from '@/components/Daily/Daily';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { LIST_NAME_MAX } from '@/lib/bookmarks';
import { WORLD_ICON } from '@/lib/world-icons';
import { dailyHref } from '@/lib/routes';
import { savedLang, useSavedLogic } from './Saved.logic';
import type { SavedProps } from './Saved.types';
import '@/components/Daily/Daily.styles.css';
import '@/components/SaveLists/SaveLists.styles.css';
import './Saved.styles.css';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const Saved = ({ locale }: SavedProps) => {
  const full = getDictionary(locale);
  const dict = full.daily;
  const logic = useSavedLogic({ locale });

  return (
    <main className="daily-body">
      <header className="daily-header">
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{dict.saved}</h1>
      </header>

      <div className="saved-back">
        <Link className="daily-chip" href={dailyHref(locale)}>
          <Icon d={ICON.prev} />
          {full.hub.dyTitle}
        </Link>
      </div>

      {/* the lists: one chip each, the shown one pressed, then a new list */}
      <div className="saved-lists" role="group" aria-label={dict.listsAria}>
        {logic.tabs.map((tab) => (
          <button
            key={tab.id}
            type="button"
            className={`daily-chip${tab.current ? ' is-on' : ''}`}
            aria-pressed={tab.current}
            onClick={() => logic.show(tab.id)}
          >
            <bdi>{tab.name}</bdi>
            {tab.count > 0 && <span className="daily-count">{tab.count}</span>}
          </button>
        ))}
        <button type="button" className="daily-chip" onClick={logic.startNew}>
          <Icon d={WORLD_ICON.add} />
          {dict.newList}
        </button>
      </div>

      {logic.nameForm ? (
        <form className="saved-name" onSubmit={logic.submitName}>
          <input
            type="text"
            className="savelists-field"
            aria-label={dict.listName}
            placeholder={logic.nameForm.mode === 'new' ? dict.newList : dict.listName}
            maxLength={LIST_NAME_MAX}
            dir="auto"
            autoFocus
            onFocus={(e) => e.currentTarget.select()}
            value={logic.nameForm.value}
            onChange={(e) => logic.setName(e.target.value)}
            onKeyDown={(e) => e.key === 'Escape' && logic.cancelName()}
          />
          <button type="submit" className="daily-chip" disabled={!logic.nameForm.value.trim()}>
            {logic.nameForm.mode === 'new' ? dict.addList : dict.saveName}
          </button>
          <button type="button" className="daily-chip" onClick={logic.cancelName}>
            {dict.cancel}
          </button>
        </form>
      ) : (
        <div className="saved-manage">
          <button type="button" className="saved-link" onClick={logic.startRename}>
            {dict.renameList}
          </button>
          {!logic.isDefault && (
            <button type="button" className="saved-link" onClick={logic.deleteList}>
              {dict.deleteList}
            </button>
          )}
        </div>
      )}

      {logic.items.length === 0 ? (
        <p className="saved-empty">{logic.isDefault && logic.tabs.length === 1 ? dict.savedEmpty : dict.listEmpty}</p>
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
                <button type="button" className="daily-tool" aria-label={dict.removeFromList} title={dict.removeFromList} onClick={() => logic.removeFromList(item.id)}>
                  <Icon d={ICON.trash} />
                </button>
              </div>
              <p className="daily-credit">
                <span className="daily-author" {...savedLang(item)}>
                  {item.author}
                </span>
                <span className="daily-source">
                  {/* passages saved from Themes link to their place in the source */}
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
