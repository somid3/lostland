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
import { PLAYERS, PLAYER_NAMES } from '@/data/daily-songs';
import { genreName } from '@/data/song-genres';
import { DailyFriends, PawButton } from '@/components/DailyFriends';
import { FeastPrep } from '@/components/FeastPrep';
import { LanguageMenu } from '@/components/LanguageMenu';
import { PassageCard } from '@/components/PassageCard';
import { ShareSheet } from '@/components/ShareSheet';
import { formatInDays, formatNumber, intlLocale } from '@/i18n/format';
import type { Locale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import type { SongPart } from '@/lib/daily-texts';
import { musicSongHref } from '@/lib/routes';
import { sizeScale, useDailyLogic } from './Daily.logic';
import type { DailyLogic, HolyNote } from './Daily.logic';
import { PRAYER_LENGTHS } from './Daily.types';
import type { DailyProps, DailyText } from './Daily.types';
import './Daily.styles.css';
import { INFO_ICON, SectionInfo } from '@/components/SectionInfo';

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
  prevMonth: 'M8.5 3.5L4 8l4.5 4.5M13 3.5L8.5 8l4.5 4.5',
  nextMonth: 'M7.5 3.5L12 8l-4.5 4.5M3 3.5L7.5 8 3 12.5',
  trash: 'M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9',
  select: 'M2.5 4.5v-2h2M11.5 2.5h2v2M13.5 11.5v2h-2M4.5 13.5h-2v-2M5.5 6h5M5.5 8.5h5M5.5 11h3',
  down: 'M4 6.5l4 4 4-4',
};

type DailyDict = ReturnType<typeof getDictionary>['daily'];

/** "In 4 days: Naw-Rúz" — a Holy Day still to come, on one line. */
const holySoon = (key: HolyNote['key'], days: number, dict: DailyDict, locale: Locale): string =>
  dict.holySoon.replace('{when}', formatInDays(locale, days)).replace('{name}', dict.holyDays[key]);

/**
 * The Holy Day reminder between the date and the day's texts: a gold diamond
 * between two rules, when it is ("Today", "In 4 days"), its name, and under
 * it the Holy Day that follows closely, if one does. During the Fast the name
 * is the day of the Fast, and the line under it counts the days to Naw-Rúz.
 */
const HolyReminder = ({ note, fastDay, dict, locale }: { note: HolyNote | null; fastDay: number | null; dict: DailyDict; locale: Locale }) => {
  if (!note && !fastDay) return null;
  const when = fastDay || !note ? null : note.days ? formatInDays(locale, note.days) : dict.today;
  const name = fastDay ? dict.fastDay.replace('{nth}', dict.ordinals[fastDay - 1]) : dict.holyDays[note!.key];
  const after = !note ? null : fastDay ? holySoon(note.key, note.days, dict, locale) : note.then ? holySoon(note.then.key, note.then.days, dict, locale) : null;
  return (
    <div className={`daily-holy${note && !note.days && !fastDay ? ' is-today' : ''}`} role="note">
      <span className="daily-holy-rule" aria-hidden="true" />
      {when && <p className="daily-holy-when">{when}</p>}
      <p className="daily-holy-name">{name}</p>
      {after && <p className="daily-holy-after">{after}</p>}
      <span className="daily-holy-rule daily-holy-rule--end" aria-hidden="true" />
    </div>
  );
};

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

const TextCard = ({ kind, label, text, logic, dict, locale }: CardProps) => {
  const song = logic.songFor(kind);
  // how the ♪ was last pressed: touch and pen take two taps to open
  const pointer = useRef('');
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
  // focus) lights the sung words, a click opens the song box; on a touch
  // screen the first tap lights them and the second opens it
  const songMark = (i: number) =>
    song &&
    i === first && (
      <button
        type="button"
        className={`daily-songmark${lit ? ' is-on' : ''}`}
        lang={locale}
        aria-expanded={logic.songOpen === kind}
        aria-controls={`daily-${kind}-song`}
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
    // a page of an old book (PassageCard, shared with Themes and Saved);
    // Daily adds its prayer lengths, the sung lines and its (i) source
    <PassageCard
      id={`daily-${kind}`}
      kind={kind}
      label={label}
      paras={text.paras}
      lang={lang}
      dir={dir}
      initialStyle={logic.initialStyle}
      locale={locale}
      entry={logic.entryFor(kind)!}
      pick={logic.picking?.kind === kind ? logic.picking.entry : null}
      onPickClose={logic.closePicker}
      beforeText={
        // the day's prayer comes in three lengths; medium shows first
        kind === 'prayer' &&
        logic.prayerLength && (
          <div className="daily-lengths" role="radiogroup" aria-label={dict.lengthLabel}>
            {PRAYER_LENGTHS.map((length) => (
              <button key={length} type="button" role="radio" aria-checked={logic.prayerLength === length} className={`daily-length${logic.prayerLength === length ? ' is-on' : ''}`} onClick={() => logic.setPrayerLength(length)}>
                {dict.lengths[length]}
              </button>
            ))}
          </div>
        )
      }
      paraStart={songMark}
      paraWords={words}
      textProps={{ className: lit ? 'is-lit' : undefined, 'data-daily-text': kind }}
      tools={
        <>
          {/* the song leads the row, filled gold so the eye finds it */}
          {song && (
            <button
              type="button"
              className={`daily-tool daily-tool--song${logic.songOpen === kind ? ' is-on' : ''}`}
              aria-expanded={logic.songOpen === kind}
              aria-controls={`daily-${kind}-song`}
              aria-label={dict.listen}
              title={dict.listen}
              onClick={() => logic.toggleSong(kind)}
            >
              <Icon d={ICON.song} />
            </button>
          )}
          <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(kind)}>
            <Icon d={ICON.share} />
          </button>
        </>
      }
      panel={
        // the song box, under the credit as the (i)'s source is: each sung
        // version (artist, title, genre, which part it sings, and its
        // language when not the text's) with a link to each service that
        // has it and to the song on Music. Nothing is embedded.
        song &&
        logic.songOpen === kind && (
          <div className="source-box daily-songbox" id={`daily-${kind}-song`}>
            <div className="source-box-head">
              <h3 className="source-box-title">{dict.listen}</h3>
            </div>
            {/* the songs in the text's own language, then the same passage's in others */}
            <ul className="daily-song-list">
              {song.map(({ song: rec, part, other }, i) => (
                <li key={`${rec.lang}|${rec.artist}|${rec.title}`}>
                  <span className="daily-song-artist">{rec.artist}</span>
                  <span className="daily-song-title" lang={rec.lang}>
                    {rec.title}
                  </span>
                  {rec.genre && <span className="daily-song-genre">{genreName(rec.genre, locale)}</span>}
                  <span className="daily-song-part">
                    {other && <span className="daily-song-lang">{languageName(rec.lang, locale)}</span>}
                    {partLabel(part, dict, locale)}
                  </span>
                  <span className="daily-song-links">
                    {PLAYERS.filter((id) => rec[id]).map((id) => (
                      <a key={id} href={rec[id]} target="_blank" rel="noopener noreferrer">
                        {PLAYER_NAMES[id]}
                      </a>
                    ))}
                    {logic.songOnMusic[i] && (
                      <Link className="daily-song-music" href={musicSongHref(locale, rec.title, logic.songOnMusic[i])}>
                        {dict.songOnMusic}
                      </Link>
                    )}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        )
      }
      author={text.author}
      sources={[
        // behind the card's (i): the source and its library — the very page
        // or PDF when a reader can open it — then the library's notice
        {
          key: 'source',
          uses: (
            <>
              <bdi lang={lang} dir={dir}>
                {text.source}
              </bdi>
              {text.excerpt ? ` (${dict.excerpt})` : ''}
            </>
          ),
          ...(credit
            ? {
                url: text.u ?? credit.url,
                shown: (
                  <bdi lang={lang} dir={dir}>
                    {credit.name}
                  </bdi>
                ),
                note: <bdi dir="ltr">{credit.label}</bdi>,
              }
            : {}),
        },
        ...(credit
          ? [
              // a source that asks for its address with the copyright line
              // (Ukrainian) gets it there, linked and written out
              credit.noticeUrl
                ? {
                    key: 'notice',
                    lead: (
                      <bdi lang={lang} dir={dir}>
                        {credit.notice}
                      </bdi>
                    ),
                    url: credit.noticeUrl,
                  }
                : {
                    key: 'notice',
                    note: (
                      <bdi lang={lang} dir={dir}>
                        {credit.notice}
                      </bdi>
                    ),
                  },
            ]
          : []),
      ]}
    />
  );
};

export const Daily = (props: DailyProps) => {
  const full = getDictionary(props.locale);
  const dict = full.daily;
  const logic = useDailyLogic(props);
  const { state } = logic;
  const bar = useRef<HTMLDivElement>(null);

  return (
    <main className="daily-body" style={{ '--daily-scale': sizeScale(logic.size) } as React.CSSProperties}>
      <header className="daily-header">
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{full.hub.dyTitle}</h1>
        <SectionInfo
          className="daily-tagline"
          tagline={full.hub.dyDesc}
          label={dict.tips}
          title={dict.tipsTitle}
          intro={full.sectionInfo.dailyIntro}
          tips={[
            { icon: INFO_ICON.select, text: dict.tipSelect },
            { icon: INFO_ICON.share, text: dict.tipShare },
            { icon: INFO_ICON.bookmark, text: dict.tipSave },
            { icon: INFO_ICON.song, text: dict.tipSong },
            { icon: INFO_ICON.next, text: dict.tipBrowse },
          ]}
          closeLabel={full.sectionInfo.close}
          hideId="daily"
          hideLabel={full.sectionInfo.hide}
        />
      </header>

      {/* the date, with a day-browsing arrow on either side */}
      <div className="daily-hero">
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
                <span className="daily-date-greg daily-date-greg--full">{state.gregorian}</span>
                <span className="daily-date-greg daily-date-greg--short">{state.gregorianShort}</span>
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

      {/* one centred row: back to today (on another day), the reading
          language, then the text size and the paw that hides the animals */}
      <div className="daily-bar" ref={bar}>
        {logic.offset !== 0 && (
          <button type="button" className="daily-chip" onClick={logic.goToday}>
            {dict.today}
          </button>
        )}
        {/* the language the texts are read in, apart from the site's */}
        <div className="daily-readin">
          <span className="daily-readin-label">{dict.readIn}</span>
          {/* the same dropdown as the site's languages in the header, behind a chip */}
          <LanguageMenu
            summaryClassName="daily-chip"
            summary={
              <>
                <span className="daily-readin-name" lang={logic.readLang ?? undefined}>
                  {logic.readIn.name}
                </span>
                <Icon d={ICON.down} />
              </>
            }
            summaryLabel={`${dict.readIn}: ${logic.readIn.name}`}
            recent={logic.readIn.recent}
            rest={logic.readIn.rest}
            recentLabel={full.gallery.langRecent}
            allLabel={full.gallery.langAll}
            removeLabel={full.music.removeFilter}
          />
        </div>
        <div className="daily-size" role="group">
          <button type="button" className="daily-chip daily-chip--a" aria-label={dict.smallerText} disabled={logic.size === 0} onClick={logic.smaller}>
            A
          </button>
          <button type="button" className="daily-chip daily-chip--A" aria-label={dict.largerText} disabled={logic.size === 3} onClick={logic.larger}>
            A
          </button>
          <PawButton shown={logic.friendsShown} onToggle={logic.toggleFriends} label={logic.friendsShown ? dict.hideFriends : dict.showFriends} />
        </div>
      </div>

      {/* a Holy Day today or within ten days, and the days of the Fast */}
      <HolyReminder note={logic.holyDay} fastDay={logic.fastDay} dict={dict} locale={props.locale} />

      {logic.pair ? (
        <>
          {/* the day's animals, standing on the quote */}
          {logic.friends && <DailyFriends friends={logic.friends} locale={props.locale} shown={logic.friendsShown} bar={bar} />}
          <TextCard kind="quote" label={dict.quoteLabel} text={logic.pair.quote} logic={logic} dict={dict} locale={props.locale} />
          <TextCard kind="prayer" label={dict.prayerLabel} text={logic.pair.prayer} logic={logic} dict={dict} locale={props.locale} />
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
