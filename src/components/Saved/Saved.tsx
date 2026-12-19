'use client';

/**
 * Saved — the bookmarked passages, newest first, one list at a time: the
 * default list ("Saved") and any the visitor made, chosen at the top, with
 * new, rename and delete. Rendering only (Saved.logic.ts).
 * Reuses the Daily page's header, card and tool styles (daily-*), so the
 * two pages read as one place; its own rules are prefixed saved-.
 */
import { ICON } from '@/components/Daily/Daily';
import { PassageCard } from '@/components/PassageCard';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { LIST_NAME_MAX } from '@/lib/bookmarks';
import { WORLD_ICON } from '@/lib/world-icons';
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
  const logic = useSavedLogic({ locale });

  return (
    <main className="daily-body">
      <header className="daily-header">
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{dict.saved}</h1>
      </header>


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
            // two taps: Delete list, then Confirm? (in the other theme's colours)
            <button
              type="button"
              className={`saved-delete${logic.deleteArmed ? ' is-armed' : ' saved-link'}`}
              title={logic.deleteArmed ? dict.deleteListConfirm.replace('{name}', logic.current.name) : undefined}
              aria-live="polite"
              onClick={logic.deleteList}
            >
              {logic.deleteArmed ? dict.confirmDelete : dict.deleteList}
            </button>
          )}
        </div>
      )}

      {logic.items.length === 0 ? (
        <p className="saved-empty">{logic.isDefault && logic.tabs.length === 1 ? dict.savedEmpty : dict.listEmpty}</p>
      ) : (
        logic.items.map((entry) => (
          // the same card as Daily and Themes (PassageCard); its folded
          // corner unsaves the passage, which stays here until the next
          // visit, so another tap puts it back
          <PassageCard
            key={entry.key}
            id={`saved-${entry.item.id}`}
            kind={entry.item.kind}
            label={
              <>
                {entry.item.kind === 'quote' ? dict.quoteLabel : entry.item.kind === 'prayer' ? dict.prayerLabel : full.world.storyLabel}
                {entry.item.dateLabel && (
                  <span className="saved-date" lang="en" dir="ltr">
                    {' · '}
                    {entry.item.dateLabel}
                  </span>
                )}
              </>
            }
            paras={entry.item.text.split(/\n+/)}
            {...savedLang(entry.item)}
            locale={locale}
            entry={entry.item}
            scope={logic.currentId}
            onUnsaved={() => logic.keep(entry.item)}
            tools={
              <>
                <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(entry.item)}>
                  <Icon d={ICON.share} />
                </button>
                <button type="button" className="daily-tool" aria-label={dict.removeFromList} title={dict.removeFromList} onClick={() => logic.removeFromList(entry)}>
                  <Icon d={ICON.trash} />
                </button>
              </>
            }
            credit={
              <>
                <span className="daily-author" {...savedLang(entry.item)}>
                  {entry.item.author}
                </span>
                <span className="daily-source">
                  {/* passages saved from Themes link to their place in the source */}
                  <bdi {...savedLang(entry.item)}>
                    {entry.item.url ? (
                      <a className="passage-source-link" href={entry.item.url} target="_blank" rel="noopener noreferrer">
                        {entry.item.source}
                      </a>
                    ) : (
                      entry.item.source
                    )}
                  </bdi>
                  {entry.item.partial ? ` (${dict.excerpt})` : ''}
                </span>
              </>
            }
          />
        ))
      )}

      {logic.sharing && (
        <ShareSheet locale={locale} content={logic.sharing} filename="lostland-saved" onClose={logic.closeShare} />
      )}
    </main>
  );
};
