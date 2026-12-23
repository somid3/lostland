'use client';

/**
 * Saved — the bookmarked passages and songs, newest first, one list at a time: the
 * default list ("Saved") and any the visitor made, chosen at the top, with
 * new, rename and delete. Rendering only (Saved.logic.ts).
 * Reuses the Daily page's header, card and tool styles (daily-*), so the
 * two pages read as one place; its own rules are prefixed saved-.
 */
import Link from 'next/link';
import { ICON } from '@/components/Daily/Daily';
import { MusicSong } from '@/components/MusicSong';
import { PassageCard } from '@/components/PassageCard';
import { INFO_ICON, SectionInfo } from '@/components/SectionInfo';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { LIST_NAME_MAX } from '@/lib/bookmarks';
import { WORLD_ICON } from '@/lib/world-icons';
import { savedLang, useSavedLogic } from './Saved.logic';
import type { SavedProps } from './Saved.types';
import '@/components/Daily/Daily.styles.css';
import './Saved.styles.css';

/** Up, and the printer of "Print as a devotional". */
const UP = 'M4 9.5l4-4 4 4';
const PRINTER = INFO_ICON.print;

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
        <SectionInfo
          className="daily-tagline"
          tagline={full.sectionInfo.savedTagline}
          label={full.hub.infoLabel}
          title={full.sectionInfo.savedTitle}
          intro={full.sectionInfo.savedIntro}
          tips={[
            { icon: INFO_ICON.list, text: full.sectionInfo.savedLists },
            { icon: INFO_ICON.order, text: full.sectionInfo.savedOrder },
            { icon: INFO_ICON.print, text: full.sectionInfo.savedPrint },
            { icon: INFO_ICON.share, text: dict.tipShare },
            { icon: INFO_ICON.info, text: full.sectionInfo.savedDevice },
          ]}
          closeLabel={full.sectionInfo.close}
          hideId="saved"
          hideLabel={full.sectionInfo.hide}
        />
      </header>

      {/* the lists: one chip each from the start, the shown one pressed; New list at the far end */}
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
        <button type="button" className="daily-chip saved-new" onClick={logic.startNew}>
          <Icon d={WORLD_ICON.add} />
          {dict.newList}
        </button>
      </div>

      {logic.nameForm ? (
        <form className="saved-name" onSubmit={logic.submitName}>
          <input
            type="text"
            className="saved-field"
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
        // one row: Print as a devotional, then Rename, then Delete
        <div className="saved-manage">
          {logic.canPrint && (
            <Link className="daily-chip saved-print" href={logic.printHref}>
              <Icon d={PRINTER} />
              {dict.printDevotional}
            </Link>
          )}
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
        logic.items.map((entry, index) => {
          // up and down: the visitor's own order, kept per list
          const moves = (
            <>
              <button type="button" className="daily-tool saved-move" aria-label={dict.moveUp} title={dict.moveUp} disabled={index === 0} onClick={() => logic.move(index, -1)}>
                <Icon d={UP} />
              </button>
              <button
                type="button"
                className="daily-tool saved-move"
                aria-label={dict.moveDown}
                title={dict.moveDown}
                disabled={index === logic.items.length - 1}
                onClick={() => logic.move(index, 1)}
              >
                <Icon d={ICON.down} />
              </button>
            </>
          );
          // a song: its card from Music, whose corner saves the same way,
          // with the same up and down (its card brings share and the (i))
          if (entry.item.kind === 'song') {
            const song = logic.songOf(entry.item);
            return song ? (
              <div key={entry.key} className="saved-song">
                <MusicSong
                  song={song}
                  locale={locale}
                  scope={logic.currentId}
                  onUnsaved={() => logic.keep(entry.item)}
                  tools={moves}
                />
              </div>
            ) : null;
          }
          const kind = entry.item.kind;
          return (
          // the same card as Daily and Themes (PassageCard); its folded
          // corner unsaves the passage, which stays here until the next
          // visit, so another tap puts it back
          <PassageCard
            key={entry.key}
            id={`saved-${entry.item.id}`}
            kind={kind}
            label={
              <>
                {kind === 'quote' ? dict.quoteLabel : kind === 'prayer' ? dict.prayerLabel : full.world.storyLabel}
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
                {moves}
                <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(entry.item)}>
                  <Icon d={ICON.share} />
                </button>
              </>
            }
            author={entry.item.author}
            sources={[
              // behind the card's (i); passages saved from Themes link to
              // their place in the source
              {
                key: 'source',
                uses: (
                  <>
                    <bdi {...savedLang(entry.item)}>{entry.item.source}</bdi>
                    {entry.item.partial ? ` (${dict.excerpt})` : ''}
                  </>
                ),
                ...(entry.item.url ? { url: entry.item.url } : {}),
              },
            ]}
          />
          );
        })
      )}

      {logic.sharing && (
        <ShareSheet locale={locale} content={logic.sharing} filename="lostland-saved" onClose={logic.closeShare} />
      )}
    </main>
  );
};
