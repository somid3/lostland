'use client';

/**
 * Daily — rendering only (dates, loading and tools in Daily.logic.ts).
 * The day's quote FIRST, then its prayer, chosen by the Bahá'í date.
 * The texts are shown verbatim from an official source in the language the
 * visitor reads in — chosen in the "Read in" menu, apart from the site's
 * language — and never machine-translated. Each text block carries its
 * own lang and dir, whatever the site's direction. Each text's (i) shows
 * where it comes from: its library, linked, and the notice its terms ask for.
 */
import Link from 'next/link';
import { useRef } from 'react';
import { DAILY_LANGUAGES } from '@/data/daily-languages';
import { PLAYERS, PLAYER_NAMES } from '@/data/daily-songs';
import { genreName } from '@/data/song-genres';
import { FeastPrep } from '@/components/FeastPrep';
import { FreeInitial } from '@/components/FreeInitial';
import { ShareSheet } from '@/components/ShareSheet';
import { formatInDays, formatNumber, intlLocale } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { defaultReadingLanguage } from '@/lib/daily-reading';
import { splitByRecent, useRecentLanguages } from '@/lib/recent-languages';
import type { SongPart } from '@/lib/daily-texts';
import { freeLetterOf, initialOf, initialSrc, splitFree, splitInitial, tintFor } from '@/lib/initials';
import { feastCardsHref, meditationHref, musicHref, savedHref, suggestSongHref, worldHref } from '@/lib/routes';
import { sizeScale, useDailyLogic } from './Daily.logic';
import type { DailyLogic, HolyNote } from './Daily.logic';
import { PRAYER_LENGTHS } from './Daily.types';
import type { DailyProps, DailyText } from './Daily.types';
import './Daily.styles.css';

/* small line icons (16px grid, currentColor) */
/** One entry of the "Read in" menu, named in its own language. */
const languageOption = (l: (typeof DAILY_LANGUAGES)[number]) => (
  <option key={l.code} value={l.code} lang={l.code}>
    {l.name}
  </option>
);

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
  prevMonth: 'M8.5 3.5L4 8l4.5 4.5M13 3.5L8.5 8l4.5 4.5',
  nextMonth: 'M7.5 3.5L12 8l-4.5 4.5M3 3.5L7.5 8 3 12.5',
  trash: 'M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9',
  info: 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2',
  select: 'M2.5 4.5v-2h2M11.5 2.5h2v2M13.5 11.5v2h-2M4.5 13.5h-2v-2M5.5 6h5M5.5 8.5h5M5.5 11h3',
  down: 'M4 6.5l4 4 4-4',
};

type DailyDict = ReturnType<typeof getDictionary>['daily'];

/** "Naw-Rúz", or "In 4 days: Naw-Rúz", or "In 4 days: …, and soon after …". */
function holyLine(note: HolyNote, dict: DailyDict, locale: Locale): string {
  const name = dict.holyDays[note.key];
  if (!note.days) return name;
  const when = formatInDays(locale, note.days);
  if (!note.then) return dict.holySoon.replace('{when}', when).replace('{name}', name);
  return dict.holySoonPair.replace('{when}', when).replace('{first}', name).replace('{second}', dict.holyDays[note.then]);
}

/** "Paragraphs 3–4" — which part of the shown text a song sings, in the site's language. */
function partLabel(part: SongPart, dict: DailyDict, locale: Locale): string {
  if (part.kind === 'whole') return dict.songWhole;
  if (part.kind === 'more') return dict.songMore;
  if (part.kind === 'part') return dict.songPart;
  const runs: string[] = [];
  for (let i = 0; i < part.paras.length; i++) {
    const from = part.paras[i];
    while (part.paras[i + 1] === part.paras[i] + 1) i++;
    const n = (k: number) => formatNumber(locale, k + 1);
    runs.push(from === part.paras[i] ? n(from) : `${n(from)}–${n(part.paras[i])}`);
  }
  const list = new Intl.ListFormat(intlLocale(locale), { style: 'narrow', type: 'unit' }).format(runs);
  return (part.paras.length === 1 ? dict.songPara : dict.songParas).replace('{n}', list);
}

/** A language's name in the site's language ("English", "inglés", "انگلیسی"). */
function languageName(code: string, locale: Locale): string {
  try {
    return new Intl.DisplayNames([intlLocale(locale)], { type: 'language' }).of(code) ?? code;
  } catch {
    return code;
  }
}

interface CardProps {
  kind: 'quote' | 'prayer';
  label: string;
  text: DailyText;
  logic: DailyLogic;
  dict: DailyDict;
  locale: Locale;
}

/** The card's gilt corners: one drawing, mirrored into each corner. */
const GILT = ['tl', 'tr', 'bl', 'br'] as const;

const TextCard = ({ kind, label, text, logic, dict, locale }: CardProps) => {
  const saved = logic.isSaved(kind);
  const song = logic.songFor(kind);
  // how the ♪ was last pressed: touch and pen take two taps to open
  const pointer = useRef('');
  const sourceOpen = logic.sourceOpen === kind;
  const credit = logic.creditFor(kind);
  const { lang, dir } = logic.langFor(kind);
  // the paragraphs the songs sing; the ♪ sits beside the first of them. With
  // none to mark (a song in another language whose paragraphs do not match
  // this one's) there is no ♪, and Listen stays in the tools.
  const sung = logic.sungMarks(kind);
  const first = song && sung.size ? Math.min(...sung) : -1;
  const lit = first >= 0 && logic.isSongLit(kind);
  const words = (i: number, s: string) => (sung.has(i) ? <span className="daily-sung">{s}</span> : s);
  // a small ♪ in the margin beside the first line a song sings: hover (or
  // focus) lights the sung words, a click opens the Listen card; on a touch
  // screen the first tap lights them and the second opens it
  const songMark = (i: number) =>
    song &&
    i === first && (
      <button
        type="button"
        className={`daily-songmark${lit ? ' is-on' : ''}`}
        lang={locale}
        aria-haspopup="dialog"
        aria-label={`${dict.listen}: ${song.map((m) => m.song.title).join(', ')}`}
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
    );
  return (
    // a page of an old book: gilt corners, and its top right corner dog-eared
    // while the passage is saved (top right in every language and reading
    // direction, as on main)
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
        <h2 className="daily-label" id={`daily-label-${kind}`}>
          {label}
        </h2>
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
        <div className={`daily-text${lit ? ' is-lit' : ''}`} lang={lang} dir={dir} data-daily-text={kind}>
          {text.paras.map((para, i) => {
            // A short opening line ("O My Friends!", "He is God!") stands
            // alone as a centred salutation; the illuminated letter then
            // opens the first full paragraph, where it has lines to sit in.
            const opener = text.paras.length > 1 && text.paras[0].length <= 60;
            if (opener && i === 0)
              return (
                <p key={i} className="daily-salutation">
                  {songMark(i)}
                  {words(i, para)}
                </p>
              );
            // the free letter (with any opening ¡ ¿ or quotation mark) or the tile's
            const free = logic.initialStyle === 'free';
            const initial = i === (opener ? 1 : 0) ? (free ? freeLetterOf(para) : initialOf(para)) : null;
            if (!initial)
              return (
                <p key={i}>
                  {songMark(i)}
                  {words(i, para)}
                </p>
              );
            // the letter (and a space after a one-letter word like "O") stays
            // in the text, unseen, for copy and share
            const [lead, rest] = (free && splitFree(para)) || splitInitial(para);
            return (
              <p key={i}>
                {songMark(i)}
                {free ? (
                  // the letter written by a pen, afresh for each new text
                  <FreeInitial key={para} letter={initial} tint={tintFor(kind)} />
                ) : (
                  // an illuminated tile stands in for the first letter
                  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
                  <img className="daily-initial" src={initialSrc(initial, tintFor(kind))} alt="" aria-hidden="true" />
                )}
                <span className="daily-initial-letter">{lead}</span>
                {words(i, rest)}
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
          <p className="daily-credit">
            <span className="daily-author" lang={lang} dir={dir}>
              {text.author}
            </span>
            {/* shown under the author once the (i) beside the tools is tapped */}
            {sourceOpen && (
              <span className="daily-source" id={`daily-source-${kind}`} role="status">
                <span>
                  <bdi lang={lang} dir={dir}>
                    {text.source}
                  </bdi>
                  {text.excerpt ? ` (${dict.excerpt})` : ''}
                </span>
                {/* its library — the very page or PDF when a reader can open it — and its notice */}
                {credit && (
                  <>
                    <span lang={lang} dir={dir}>
                      <a href={text.u ?? credit.url} target="_blank" rel="noopener noreferrer">
                        {credit.name}
                      </a>{' '}
                      <bdi>({credit.label})</bdi>
                    </span>
                    <bdi lang={lang} dir={dir}>
                      {credit.notice}
                    </bdi>
                  </>
                )}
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
  const readIn = splitByRecent(DAILY_LANGUAGES, (l) => l.code, useRecentLanguages('reading'));
  const logic = useDailyLogic(props);
  const openSong = logic.songOpen ? logic.songFor(logic.songOpen) : null;
  const { state } = logic;

  return (
    <main className="daily-body" style={{ '--daily-scale': sizeScale(logic.size) } as React.CSSProperties}>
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
        {/* the day scene in light mode, the night scene in dark mode; when the
            mode flips the other one fades in over it (Daily.styles.css) */}
        {logic.scenes.map((scene) => (
          // eslint-disable-next-line @next/next/no-img-element -- animated SVG
          <img
            key={scene.src}
            className={`daily-hero-art${scene.on ? ' is-on' : ''}${scene.loaded ? ' is-loaded' : ''}`}
            src={scene.src}
            alt=""
            aria-hidden="true"
            data-mode={scene.mode}
            onLoad={() => logic.sceneLoaded(scene.src)}
          />
        ))}
        <canvas ref={logic.motionRef} className="daily-hero-fx" aria-hidden="true" />
        {/* on a Holy Day, its name across the top of the scene */}
        {logic.fastDay ? (
          // during the Fast: which day of it, with Naw-Rúz's countdown beneath
          <p className="daily-holyday daily-holyday--fast">
            {dict.fastDay.replace('{nth}', dict.ordinals[logic.fastDay - 1])}
            {logic.holyDay && <span className="daily-holyday-sub">{holyLine(logic.holyDay, dict, props.locale)}</span>}
          </p>
        ) : (
          logic.holyDay && (
            <p className={`daily-holyday${logic.holyDay.days ? ' is-coming' : ''}`}>{holyLine(logic.holyDay, dict, props.locale)}</p>
          )
        )}
        <div className="daily-dateline">
          <span className="daily-navs">
            <button type="button" className="daily-nav daily-nav--month" aria-label={dict.prevMonth} title={dict.prevMonth} onClick={logic.goPrevMonth}>
              <Icon d={ICON.prevMonth} />
            </button>
            <button type="button" className="daily-nav daily-nav--prev" aria-label={dict.prevDay} onClick={logic.goPrev}>
              <Icon d={ICON.prev} />
            </button>
          </span>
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
          <span className="daily-navs">
            <button type="button" className="daily-nav daily-nav--next" aria-label={dict.nextDay} onClick={logic.goNext}>
              <Icon d={ICON.next} />
            </button>
            <button type="button" className="daily-nav daily-nav--month" aria-label={dict.nextMonth} title={dict.nextMonth} onClick={logic.goNextMonth}>
              <Icon d={ICON.nextMonth} />
            </button>
          </span>
        </div>
      </div>

      {/* the quiet tool row: back to today, text size, reading language, saved passages */}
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
          {/* the language the texts are read in, apart from the site's */}
          <div className="daily-readin">
            <label htmlFor="daily-readin">{dict.readIn}</label>
            <span className="daily-readin-pick">
              <select id="daily-readin" className="daily-chip" value={logic.readLang ?? defaultReadingLanguage(props.locale)} onChange={(e) => logic.setReadLang(e.target.value)}>
                {/* languages read in before come first, as their own group */}
                {readIn.recent.length ? (
                  <>
                    <optgroup label={full.gallery.langRecent}>{readIn.recent.map(languageOption)}</optgroup>
                    <optgroup label={full.gallery.langAll}>{readIn.rest.map(languageOption)}</optgroup>
                  </>
                ) : (
                  readIn.rest.map(languageOption)
                )}
              </select>
              <Icon d={ICON.down} />
            </span>
          </div>
          <Link className="daily-chip" href={savedHref(props.locale)}>
            <Icon d={ICON.bookmark} />
            <span className="daily-chip-label">{dict.saved}</span>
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

      {/* the other rooms, after the day's reading so Daily comes first;
          the tab bar above also reaches them. Same order as that bar. */}
      <nav className="daily-rooms" aria-label={full.nav.sectionsAria}>
        <Link className="daily-room" href={worldHref(props.locale)}>
          <span className="daily-room-art daily-room-art--page" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
          <span className="daily-room-text">
            <span className="daily-room-title">{full.world.doorTitle}</span>
            <span className="daily-room-desc">{full.world.door}</span>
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
        <Link className="daily-room" href={musicHref(props.locale)}>
          <span className="daily-room-art daily-room-art--wave" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </span>
          <span className="daily-room-text">
            <span className="daily-room-title">{full.music.title}</span>
            <span className="daily-room-desc">{full.music.door}</span>
          </span>
          <span className="daily-room-go" aria-hidden="true">
            <Icon d={ICON.next} />
          </span>
        </Link>
      </nav>

      {/* a link the reading language's terms ask to be clear with every text */}
      {logic.siteLink && (
        <footer className="daily-foot">
          <p>
            <a href={logic.siteLink.url} target="_blank" rel="noopener noreferrer" lang={logic.readLang ?? undefined}>
              {logic.siteLink.name}
            </a>{' '}
            <bdi>({logic.siteLink.label})</bdi>
          </p>
        </footer>
      )}

      {/* music note — a floating list of the sung versions, one below the
          other with a rule between them: artist, song name, its genre where
          Apple Music gives one, which part it sings (and its language when
          not the text's), and a link to each service that has it. Nothing is
          embedded. */}
      {openSong && (
        <div className="daily-tips-scrim" onClick={logic.closeSong}>
          <div className="daily-tips daily-song" role="dialog" aria-modal="true" aria-labelledby="daily-song-title" onClick={(e) => e.stopPropagation()}>
            <h2 id="daily-song-title">{dict.listen}</h2>
            {/* the songs in the text's own language, then the same passage's in others */}
            <ul className="daily-song-list">
              {openSong.map(({ song: rec, part, other }) => (
                <li key={`${rec.lang}|${rec.artist}|${rec.title}`}>
                  <span className="daily-song-artist">{rec.artist}</span>
                  <span className="daily-song-title" lang={rec.lang}>
                    {rec.title}
                  </span>
                  {rec.genre && <span className="daily-song-genre">{genreName(rec.genre, props.locale)}</span>}
                  <span className="daily-song-part">
                    {other && <span className="daily-song-lang">{languageName(rec.lang, props.locale)}</span>}
                    {partLabel(part, dict, props.locale)}
                  </span>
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
