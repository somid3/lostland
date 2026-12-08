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
import { ShareSheet } from '@/components/ShareSheet';
import { getDictionary } from '@/i18n/get-dictionary';
import { savedHref } from '@/lib/routes';
import { sizeScale, useDailyLogic } from './Daily.logic';
import type { DailyLogic } from './Daily.logic';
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
  listen: 'M2.5 6.5v3h2.5l3.5 3v-9L5 6.5zM11 5.5a3.5 3.5 0 010 5M12.8 3.5a6.2 6.2 0 010 9',
  stop: 'M4.5 4.5h7v7h-7z',
  prev: 'M10 3L5 8l5 5',
  next: 'M6 3l5 5-5 5',
  trash: 'M3 4.5h10M6.5 4.5v-2h3v2M4.5 4.5l.6 9h5.8l.6-9',
};

interface CardProps {
  kind: 'quote' | 'prayer';
  label: string;
  text: DailyText;
  logic: DailyLogic;
  dict: ReturnType<typeof getDictionary>['daily'];
}

const TextCard = ({ kind, label, text, logic, dict }: CardProps) => {
  const saved = logic.isSaved(kind);
  const speaking = logic.speaking === kind;
  return (
    <section className={`daily-card daily-card--${kind}`}>
      <h2 className="daily-label">{label}</h2>
      {kind === 'quote' && (
        <span className="daily-mark" aria-hidden="true">
          “
        </span>
      )}
      <div className="daily-text" lang="en" dir="ltr" data-daily-text={kind}>
        {text.paras.map((para, i) => (
          <p key={i}>{para}</p>
        ))}
      </div>
      <div className="daily-cite">
        <div className="daily-tools">
          <button type="button" className={`daily-tool${saved ? ' is-on' : ''}`} aria-pressed={saved} aria-label={saved ? dict.removeBookmark : dict.bookmark} title={saved ? dict.removeBookmark : dict.bookmark} onClick={() => logic.toggleSaved(kind)}>
            <Icon d={ICON.bookmark} filled={saved} />
          </button>
          <button type="button" className="daily-tool" aria-label={dict.share} title={dict.share} onClick={() => logic.share(kind)}>
            <Icon d={ICON.share} />
          </button>
          {logic.canSpeak && (
            <button type="button" className={`daily-tool${speaking ? ' is-on' : ''}`} aria-pressed={speaking} aria-label={speaking ? dict.stopListening : dict.listen} title={speaking ? dict.stopListening : dict.listen} onClick={() => logic.toggleSpeak(kind)}>
              <Icon d={speaking ? ICON.stop : ICON.listen} filled={speaking} />
            </button>
          )}
        </div>
        <p className="daily-credit" lang="en" dir="ltr">
          <span className="daily-author">{text.author}</span>
          <span className="daily-source">
            {text.source}
            {text.excerpt ? ` (${dict.excerpt})` : ''}
          </span>
        </p>
      </div>
    </section>
  );
};

export const Daily = (props: DailyProps) => {
  const full = getDictionary(props.locale);
  const dict = full.daily;
  const logic = useDailyLogic(props);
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
        {logic.art && (
          // eslint-disable-next-line @next/next/no-img-element -- animated SVG
          <img key={logic.art} className="daily-hero-art" src={logic.art} alt="" aria-hidden="true" />
        )}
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

      {state.kind === 'ready' ? (
        <>
          <TextCard kind="quote" label={dict.quoteLabel} text={state.pair.quote} logic={logic} dict={dict} />
          <TextCard kind="prayer" label={dict.prayerLabel} text={state.pair.prayer} logic={logic} dict={dict} />
        </>
      ) : (
        <div className="daily-card daily-card--empty" aria-hidden="true" />
      )}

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
