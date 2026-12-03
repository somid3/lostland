'use client';

/**
 * Daily — rendering only (date + loading in Daily.logic.ts).
 * Today's quote FIRST, then today's prayer, chosen by the Bahá'í date.
 * The texts are shown verbatim in their authorised English translation in
 * every locale (never machine-translated), so the text blocks are always
 * lang="en" dir="ltr" even on the RTL sites. The footer carries the
 * notice the Bahá'í Reference Library's terms of use require.
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { useDailyLogic } from './Daily.logic';
import type { DailyProps, DailyText } from './Daily.types';
import './Daily.styles.css';

const TextCard = ({ kind, label, text, excerpt }: { kind: 'quote' | 'prayer'; label: string; text: DailyText; excerpt: string }) => (
  <section className={`daily-card daily-card--${kind}`}>
    <h2 className="daily-label">{label}</h2>
    {kind === 'quote' && (
      <span className="daily-mark" aria-hidden="true">
        “
      </span>
    )}
    <div className="daily-text" lang="en" dir="ltr">
      {text.paras.map((para, i) => (
        <p key={i}>{para}</p>
      ))}
    </div>
    <p className="daily-cite" lang="en" dir="ltr">
      <span className="daily-author">{text.author}</span>
      <span className="daily-source">
        {text.source}
        {text.excerpt ? ` (${excerpt})` : ''}
      </span>
    </p>
  </section>
);

export const Daily = (props: DailyProps) => {
  const dict = getDictionary(props.locale);
  const { state, bahaiLabel, art } = useDailyLogic(props);

  return (
    <main className="daily-body">
      <header className="daily-header">
        <div className="daily-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="daily-wordmark">{dict.hub.dyTitle}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="daily-tagline">{dict.hub.dyDesc}</p>
      </header>

      {/* the hero: this Bahá'í month's animated scene (the same art as its
          Feast Cards deck — no figures, symbols or text), with the date
          resting on it. The frame keeps its size while loading. */}
      <div className={`daily-hero${art ? ' is-ready' : ''}`}>
        {art && (
          // eslint-disable-next-line @next/next/no-img-element -- animated SVG
          <img className="daily-hero-art" src={art} alt="" aria-hidden="true" />
        )}
        <p className="daily-date" aria-live="polite">
          {state.kind === 'ready' ? (
            <>
              <span className="daily-date-bahai" lang="en" dir="ltr">{bahaiLabel}</span>
              <span className="daily-date-greg">{state.gregorian}</span>
            </>
          ) : (
            <span className="daily-date-greg">
              {state.kind === 'loading' ? dict.daily.loading : dict.daily.unavailable}
            </span>
          )}
        </p>
      </div>

      {state.kind === 'ready' ? (
        <>
          <TextCard kind="quote" label={dict.daily.quoteLabel} text={state.pair.quote} excerpt={dict.daily.excerpt} />
          <TextCard kind="prayer" label={dict.daily.prayerLabel} text={state.pair.prayer} excerpt={dict.daily.excerpt} />
        </>
      ) : (
        <div className="daily-card daily-card--empty" aria-hidden="true" />
      )}

      <footer className="daily-foot">
        {dict.daily.englishNote && <p>{dict.daily.englishNote}</p>}
        <p>
          {dict.daily.sourceNote}{' '}
          <a href="https://www.bahai.org/library/" target="_blank" rel="noopener noreferrer">
            bahai.org/library
          </a>
        </p>
        <p lang="en">Copyright © Bahá’í International Community</p>
      </footer>
    </main>
  );
};
