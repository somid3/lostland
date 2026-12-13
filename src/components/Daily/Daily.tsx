'use client';

/**
 * Daily — rendering only (dates, loading and tools in Daily.logic.ts).
 * The day's quote FIRST, then its prayer, chosen by the Bahá'í date.
 * The texts are shown verbatim in their authorised English translation in
 * every locale (never machine-translated), so the text blocks are always
 * lang="en" dir="ltr" even on the RTL sites. The footer carries the
 * notice the Bahá'í Reference Library's terms of use require.
 */
import Link from 'next/link';
import { useRef } from 'react';
import { PLAYERS, PLAYER_NAMES } from '@/data/daily-songs';
import { genreName } from '@/data/song-genres';
import { FeastPrep } from '@/components/FeastPrep';
import { FreeInitial } from '@/components/FreeInitial';
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Locale } from '@/i18n/config';
import { freeLetterOf, initialOf, initialSrc, splitFree, splitInitial, tintFor } from '@/lib/initials';
import { feastCardsHref, meditationHref, savedHref, suggestSongHref } from '@/lib/routes';
import { sizeScale, useDailyLogic } from './Daily.logic';
import type { DailyLogic } from './Daily.logic';
import { PRAYER_LENGTHS } from './Daily.types';
import type { DailyProps, DailyText } from './Daily.types';
import './Daily.styles.css';

/* small line icons (16px grid, currentColor) */
const Icon = ({ d, filled }: { d: string; filled?: boolean }) => (
  <svg viewBox="0 0 16 16" fill={filled ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
export const ICON = {
  bookmark: 'M4 2.5h8v11.5l-4-3-4 3z',
  share: 'M8 10V2.5M5 5l3-3 3 3M3 9v4.5h10V9',
  song: 'M6 12V3.5l7-1.5v8.5M6 12a2 2 0 11-4 0 2 2 0 014 0zM13 10.5a2 2 0 11-4 0 2 2 0 014 0z',
  prev: 'M10 3L5 8l5 5',
  next: 'M6 3l5 5-5 5',
  trash: 'M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9',
  info: 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2',
  select: 'M2.5 4.5v-2h2M11.5 2.5h2v2M13.5 11.5v2h-2M4.5 13.5h-2v-2M5.5 6h5M5.5 8.5h5M5.5 11h3',
};

interface CardProps {
  kind: 'quote' | 'prayer';
  label: string;
  text: DailyText;
  logic: DailyLogic;
  dict: ReturnType<typeof getDictionary>['daily'];
  locale: Locale;
}

/** The card's gilt corners: one drawing, mirrored into each corner. */
const GILT = ['tl', 'tr', 'bl', 'br'] as const;

const TextCard = ({ kind, label, text, logic, dict, locale }: CardProps) => {
  const saved = logic.isSaved(kind);
  const song = logic.songFor(kind);
  const lit = !!song && logic.isSongLit(kind);
  // how the ♪ was last pressed: touch and pen take two taps to open
  const pointer = useRef('');
  const sourceOpen = logic.sourceOpen === kind;
  return (
    // a page of an old book: gilt corners, and its top right corner dog-eared
    // while the passage is saved (top right in every language: the passage is
    // an English page that opens at its top left)
    <div className={`daily-leaf${saved ? ' is-folded' : ''}${logic.isTurning(kind) ? ' is-turning' : ''}`}>
      {/* Save is the corner that folds: pressing it turns the corner down,
          pressing it again turns it back. It comes before the card, so the
          keyboard meets it first, as the eye does; its description names
          the card. */}
      <button type="button" className="daily-save" aria-pressed={saved} aria-label={saved ? dict.removeBookmark : dict.bookmark} aria-describedby={`daily-label-${kind}`} title={saved ? dict.removeBookmark : dict.bookmark} onClick={() => logic.toggleSaved(kind)}>
        <Icon d={ICON.bookmark} filled={saved} />
      </button>
      <section className={`daily-card daily-card--${kind}`}>
        {GILT.map((corner) => (
          <span key={corner} className={`daily-gilt daily-gilt--${corner}`} aria-hidden="true" />
        ))}
        <h2 className="daily-label" id={`daily-label-${kind}`}>{label}</h2>
        {/* the day's prayer comes in three lengths; medium shows first */}
        {kind === 'prayer' && logic.prayerLength && (
          <div className="daily-lengths" role="radiogroup" aria-label={dict.lengthLabel}>
            {PRAYER_LENGTHS.map((length) => (
              <button key={length} type="button" role="radio" aria-checked={logic.prayerLength === length} className={`daily-length${logic.prayerLength === length ? ' is-on' : ''}`} onClick={() => logic.setPrayerLength(length)}>
                {dict.lengths[length]}
              </button>
            ))}
          </div>
        )}
        {kind === 'quote' && (
          <span className="daily-mark" aria-hidden="true">
            “
          </span>
        )}
        <div className={`daily-text${lit ? ' is-lit' : ''}`} lang="en" dir="ltr" data-daily-text={kind}>
          {/* a small ♪ in the margin beside the first line a song sings:
              hover (or focus) lights the sung words, a click opens the
              Listen card; on a touch screen the first tap lights them and
              the second opens it */}
          {song && (
            <button
              type="button"
              className={`daily-songmark${lit ? ' is-on' : ''}`}
              lang={locale}
              aria-haspopup="dialog"
              aria-label={`${dict.listen}: ${song.map((rec) => rec.title).join(', ')}`}
              title={dict.listen}
              onPointerEnter={(e) => e.pointerType === 'mouse' && logic.lightSong(kind)}
              onPointerLeave={(e) => e.pointerType === 'mouse' && logic.dimSong(kind)}
              onPointerDown={(e) => (pointer.current = e.pointerType)}
              onFocus={(e) => e.currentTarget.matches(':focus-visible') && logic.lightSong(kind)}
              onBlur={() => logic.dimSong(kind)}
              onClick={(e) => {
                const touch = e.detail !== 0 && (pointer.current === 'touch' || pointer.current === 'pen');
                pointer.current = '';
                logic.tapSong(kind, touch);
              }}
            >
              <Icon d={ICON.song} />
            </button>
          )}
          {text.paras.map((para, i) => {
            // the free letter (with any opening ¡ ¿ or quotation mark) or the tile's
            const free = logic.initialStyle === 'free';
            const initial = i === 0 ? (free ? freeLetterOf(para) : initialOf(para)) : null;
            if (!initial)
              return (
                <p key={i}>
                  <span className="daily-sung">{para}</span>
                </p>
              );
            // the letter (and a space after a one-letter word like "O") stays
            // in the text, unseen, for copy and share
            const [lead, rest] = (free && splitFree(para)) || splitInitial(para);
            return (
              <p key={i} className={text.paras.length > 1 && para.length <= 60 ? 'daily-opening' : undefined}>
                {free ? (
                  // the letter written by a pen, afresh for each new text
                  <FreeInitial key={para} letter={initial} tint={tintFor(kind)} />
                ) : (
                  // an illuminated tile stands in for the first letter
                  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
                  <img className="daily-initial" src={initialSrc(initial, tintFor(kind))} alt="" aria-hidden="true" />
                )}
                <span className="daily-initial-letter">{lead}</span>
                <span className="daily-sung">{rest}</span>
              </p>
            );
          })}
        </div>
        <div className="daily-cite">
          <div className="daily-tools">
            <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(kind)}>
              <Icon d={ICON.share} />
            </button>
            {song && (
              <button type="button" className={`daily-tool${logic.songOpen === kind ? ' is-on' : ''}`} aria-haspopup="dialog" aria-label={dict.listen} title={dict.listen} onClick={() => logic.openSong(kind)}>
                <Icon d={ICON.song} />
              </button>
            )}
            {/* the source stays tucked behind an (i) until asked for */}
            <button type="button" className={`daily-tool${sourceOpen ? ' is-on' : ''}`} aria-expanded={sourceOpen} aria-controls={`daily-source-${kind}`} aria-label={dict.sourceLabel} title={dict.sourceLabel} onClick={() => logic.toggleSource(kind)}>
              <Icon d={ICON.info} />
            </button>
          </div>
          <p className="daily-credit" lang="en" dir="ltr">
            <span className="daily-author">{text.author}</span>
            {/* shown under the author once the (i) beside the tools is tapped */}
            {sourceOpen && (
              <span className="daily-source" id={`daily-source-${kind}`} role="status">
                {text.source}
                {text.excerpt ? ` (${dict.excerpt})` : ''}
              </span>
            )}
          </p>
        </div>
      </section>
      {/* the corner that turns over when the passage is saved: its front is
          the card's own corner (paper, edge and gilt), its back the back of
          the page. The card's corner is cut away while it is folded. */}
      <span className="daily-fold" aria-hidden="true">
        <span className="daily-fold-front">
          <span className="daily-gilt daily-gilt--tr" />
        </span>
        <span className="daily-fold-back" />
      </span>
    </div>
  );
};

export const Daily = (props: DailyProps) => {
  const full = getDictionary(props.locale);
  const dict = full.daily;
  const logic = useDailyLogic(props);
  const openSong = logic.songOpen ? logic.songFor(logic.songOpen) : null;
  const { state } = logic;

  return (
    <main className="daily-body" style={{ '--daily-scale': sizeScale(logic.size) } as React.CSSProperties}>
      {/* Daily is the landing page: two doors to the other rooms sit above
          its title, each with the room's own mark (the counter's ring, the
          deck's stacked cards — abstract and symbol-free) */}
      <nav className="daily-rooms" aria-label={full.nav.sectionsAria}>
        <Link className="daily-room" href={meditationHref(props.locale)}>
          <span className="daily-room-art daily-room-art--ring" aria-hidden="true">
            <span />
          </span>
          <span className="daily-room-text">
            <span className="daily-room-title">{full.hub.trTitle}</span>
            <span className="daily-room-desc">{full.hub.trDesc}</span>
          </span>
          <span className="daily-room-go" aria-hidden="true">
            <Icon d={ICON.next} />
          </span>
        </Link>
        <Link className="daily-room" href={feastCardsHref(props.locale)}>
          <span className="daily-room-art daily-room-art--deck" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="daily-room-text">
            <span className="daily-room-title">{full.hub.ffTitle}</span>
            <span className="daily-room-desc">{full.hub.ffDesc}</span>
          </span>
          <span className="daily-room-go" aria-hidden="true">
            <Icon d={ICON.next} />
          </span>
        </Link>
      </nav>

      <header className="daily-header">
        <div className="daily-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="daily-wordmark">{full.hub.dyTitle}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="daily-tagline">{full.hub.dyDesc}</p>
      </header>

      {/* the hero: this Bahá'í month's animated scene (the same art as its
          Feast Cards deck — no figures, symbols or text), with the date
          resting on it and a day-browsing arrow on either side. */}
      <div className={`daily-hero${logic.art ? ' is-ready' : ''}`}>
        {logic.art && (
          // the half-speed copy of the scene (scripts/build-slow-scenes.mjs)
          // eslint-disable-next-line @next/next/no-img-element -- animated SVG
          <img key={logic.art} className="daily-hero-art" src={logic.art.replace('/decks/', '/decks/slow/')} alt="" aria-hidden="true" />
        )}
        <canvas ref={logic.motionRef} className="daily-hero-fx" aria-hidden="true" />
        <div className="daily-dateline">
          <button type="button" className="daily-nav daily-nav--prev" aria-label={dict.prevDay} onClick={logic.goPrev}>
            <Icon d={ICON.prev} />
          </button>
          <p className="daily-date" aria-live="polite">
            {state.kind === 'ready' ? (
              <>
                <span className="daily-date-bahai" lang="en" dir="ltr">
                  {logic.bahaiLabel}
                </span>
                <span className="daily-date-greg">{state.gregorian}</span>
              </>
            ) : (
              <span className="daily-date-greg">{state.kind === 'loading' ? dict.loading : dict.unavailable}</span>
            )}
          </p>
          <button type="button" className="daily-nav daily-nav--next" aria-label={dict.nextDay} onClick={logic.goNext}>
            <Icon d={ICON.next} />
          </button>
        </div>
      </div>

      {/* the quiet tool row: back to today, text size, saved passages */}
      <div className="daily-bar">
        <div className="daily-bar-side">
          <button type="button" className={`daily-chip daily-chip--icon${logic.tipsOpen ? ' is-on' : ''}`} aria-label={dict.tips} title={dict.tips} aria-expanded={logic.tipsOpen} onClick={logic.toggleTips}>
            <Icon d={ICON.info} />
          </button>
          {logic.offset !== 0 && (
            <button type="button" className="daily-chip" onClick={logic.goToday}>
              {dict.today}
            </button>
          )}
        </div>
        <div className="daily-size" role="group">
          <button type="button" className="daily-chip daily-chip--a" aria-label={dict.smallerText} disabled={logic.size === 0} onClick={logic.smaller}>
            A
          </button>
          <button type="button" className="daily-chip daily-chip--A" aria-label={dict.largerText} disabled={logic.size === 3} onClick={logic.larger}>
            A
          </button>
        </div>
        <div className="daily-bar-side daily-bar-side--end">
          <Link className="daily-chip" href={savedHref(props.locale)}>
            <Icon d={ICON.bookmark} />
            {dict.saved}
            {logic.savedCount > 0 && <span className="daily-count">{logic.savedCount}</span>}
          </Link>
        </div>
      </div>

      {logic.pair ? (
        <>
          <TextCard kind="quote" label={dict.quoteLabel} text={logic.pair.quote} logic={logic} dict={dict} locale={props.locale} />
          <TextCard kind="prayer" label={dict.prayerLabel} text={logic.pair.prayer} logic={logic} dict={dict} locale={props.locale} />
        </>
      ) : (
        <div className="daily-card daily-card--empty" aria-hidden="true" />
      )}

      {/* getting ready for the next Nineteen-Day Feast */}
      <FeastPrep locale={props.locale} />

      <footer className="daily-foot">
        {dict.englishNote && <p>{dict.englishNote}</p>}
        <p>
          {dict.sourceNote}{' '}
          <a href="https://www.bahai.org/library/" target="_blank" rel="noopener noreferrer">
            bahai.org/library
          </a>
        </p>
        <p lang="en">Copyright © Bahá’í International Community</p>
      </footer>

      {/* music note — a floating list of the sung versions, one below the
          other with a rule between them: artist, song name, its genre where
          Apple Music gives one, and a link to each service that has it.
          Nothing is embedded. */}
      {openSong && (
        <div className="daily-tips-scrim" onClick={logic.closeSong}>
          <div className="daily-tips daily-song" role="dialog" aria-modal="true" aria-labelledby="daily-song-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="daily-song-title">{dict.listen}</h2>
            <ul className="daily-song-list">
              {openSong.map((rec) => (
                <li key={`${rec.artist}|${rec.title}`}>
                  <span className="daily-song-artist">{rec.artist}</span>
                  <span className="daily-song-title">{rec.title}</span>
                  {rec.genre && <span className="daily-song-genre">{genreName(rec.genre, props.locale)}</span>}
                  <span className="daily-song-links">
                    {PLAYERS.filter((id) => rec[id]).map((id) => (
                      <a key={id} href={rec[id]} target="_blank" rel="noopener noreferrer">
                        {PLAYER_NAMES[id]}
                      </a>
                    ))}
                  </span>
                </li>
              ))}
            </ul>
            <div className="daily-song-foot">
              <Link className="daily-song-suggest" href={suggestSongHref(props.locale)}>
                {dict.songSuggest}
              </Link>
              <button type="button" className="daily-chip" autoFocus onClick={logic.closeSong}>
                {dict.close}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* (i) — a floating card of tips; a tap anywhere outside closes it */}
      {logic.tipsOpen && (
        <div className="daily-tips-scrim" onClick={logic.closeTips}>
          <div className="daily-tips" role="dialog" aria-modal="true" aria-labelledby="daily-tips-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="daily-tips-title">{dict.tipsTitle}</h2>
            <ul>
              {(
                [
                  [ICON.select, dict.tipSelect],
                  [ICON.share, dict.tipShare],
                  [ICON.bookmark, dict.tipSave],
                  [ICON.song, dict.tipSong],
                  [ICON.next, dict.tipBrowse],
                ] as const
              ).map(([icon, tip]) => (
                <li key={tip}>
                  <span className="daily-tips-icon">
                    <Icon d={icon} />
                  </span>
                  {tip}
                </li>
              ))}
            </ul>
            <button type="button" className="daily-chip" autoFocus onClick={logic.closeTips}>
              {dict.close}
            </button>
          </div>
        </div>
      )}

      {/* Save / Share for the words currently selected */}
      {logic.selection && (
        <div className="daily-selbar" style={{ left: logic.selection.x, top: logic.selection.y }}>
          {/* pointerdown (not click): acts before the tap clears the selection */}
          <button type="button" onPointerDown={(e) => { e.preventDefault(); logic.saveSelection(); }}>
            <Icon d={ICON.bookmark} />
            {dict.bookmark}
          </button>
          <button type="button" onPointerDown={(e) => { e.preventDefault(); logic.shareSelection(); }}>
            <Icon d={ICON.share} />
            {dict.share}
          </button>
        </div>
      )}

      {logic.sharing && (
        <ShareSheet locale={props.locale} content={logic.sharing} filename="lostland-daily" onClose={logic.closeShare} />
      )}
    </main>
  );
};
