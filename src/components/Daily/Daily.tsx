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
import { DAILY_LANGUAGES } from '@/data/daily-languages';
import { PLAYERS, PLAYER_NAMES } from '@/data/daily-songs';
import { FeastPrep } from '@/components/FeastPrep';
import { ShareSheet } from '@/components/ShareSheet';
import { formatNumber, intlLocale } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { defaultReadingLanguage } from '@/lib/daily-reading';
import { splitByRecent, useRecentLanguages } from '@/lib/recent-languages';
import type { SongPart } from '@/lib/daily-texts';
import { initialOf, initialSrc, splitInitial, tintFor } from '@/lib/initials';
import { feastCardsHref, meditationHref, savedHref, suggestSongHref } from '@/lib/routes';
import { sizeScale, useDailyLogic } from './Daily.logic';
import type { DailyLogic } from './Daily.logic';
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
  trash: 'M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9',
  info: 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2',
  select: 'M2.5 4.5v-2h2M11.5 2.5h2v2M13.5 11.5v2h-2M4.5 13.5h-2v-2M5.5 6h5M5.5 8.5h5M5.5 11h3',
  down: 'M4 6.5l4 4 4-4',
};

type DailyDict = ReturnType<typeof getDictionary>['daily'];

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
}

const TextCard = ({ kind, label, text, logic, dict }: CardProps) => {
  const saved = logic.isSaved(kind);
  const song = logic.songFor(kind);
  const sourceOpen = logic.sourceOpen === kind;
  const credit = logic.creditFor(kind);
  const { lang, dir } = logic.langFor(kind);
  const sung = logic.sungMarks(kind);
  // a small music mark beside each paragraph a song sings
  const mark = (i: number) =>
    sung.has(i) && (
      <span className="daily-sung" aria-hidden="true" title={dict.sung}>
        <Icon d={ICON.song} />
      </span>
    );
  return (
    <section className={`daily-card daily-card--${kind}`}>
      <h2 className="daily-label">{label}</h2>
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
      <div className="daily-text" lang={lang} dir={dir} data-daily-text={kind}>
        {text.paras.map((para, i) => {
          const initial = i === 0 ? initialOf(para) : null;
          if (!initial)
            return (
              <p key={i}>
                {mark(i)}
                {para}
              </p>
            );
          // the letter (and a space after a one-letter word like "O") stays
          // in the text, unseen, for copy and share
          const [lead, rest] = splitInitial(para);
          return (
            <p key={i} className={text.paras.length > 1 && para.length <= 60 ? 'daily-opening' : undefined}>
              {mark(i)}
              {/* an illuminated tile stands in for the first letter */}
              {/* eslint-disable-next-line @next/next/no-img-element -- tiny SVG */}
              <img className="daily-initial" src={initialSrc(initial, tintFor(kind))} alt="" aria-hidden="true" />
              <span className="daily-initial-letter">{lead}</span>
              {rest}
            </p>
          );
        })}
      </div>
      <div className="daily-cite">
        <div className="daily-tools">
          <button type="button" className={`daily-tool${saved ? ' is-on' : ''}`} aria-pressed={saved} aria-label={saved ? dict.removeBookmark : dict.bookmark} title={saved ? dict.removeBookmark : dict.bookmark} onClick={() => logic.toggleSaved(kind)}>
            <Icon d={ICON.bookmark} filled={saved} />
          </button>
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

      {logic.pair ? (
        <>
          <TextCard kind="quote" label={dict.quoteLabel} text={logic.pair.quote} logic={logic} dict={dict} />
          <TextCard kind="prayer" label={dict.prayerLabel} text={logic.pair.prayer} logic={logic} dict={dict} />
        </>
      ) : (
        <div className="daily-card daily-card--empty" aria-hidden="true" />
      )}

      {/* getting ready for the next Nineteen-Day Feast */}
      <FeastPrep locale={props.locale} />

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

      {/* music note — a floating list of the sung versions: artist, song
          name, and a link to each service that has it. Nothing is embedded. */}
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
