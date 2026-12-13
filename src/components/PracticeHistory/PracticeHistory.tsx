'use client';

/**
 * PracticeHistory — a compact month calendar of daily Transcendental practice,
 * shown below the counter. Completed days get a warm fill (deeper the longer
 * the sitting — "longer is better"); started-but-unfinished days get a distinct
 * amber ring and NEVER a time. Rendering only; state in the logic hook.
 * Copy comes from the dictionary's `history` block; dates, counts and
 * durations arrive from the logic hook already in the locale's digits.
 */
import type { CSSProperties } from 'react';
import { getDictionary } from '@/i18n/get-dictionary';
import { usePracticeHistoryLogic } from './PracticeHistory.logic';
import type { PracticeHistoryProps } from './PracticeHistory.types';
import './PracticeHistory.styles.css';

/**
 * PaceGraph — one bar per repetition. Two of these are stacked in the day
 * detail: how long each repetition took to SAY, and how long the PAUSE
 * before it was. Read left→right to watch the sitting settle (or hurry).
 */
const PaceGraph = ({
  values,
  title,
  caption,
  variant,
}: {
  values: number[];
  title: string;
  caption: string;
  variant: 'speech' | 'pause';
}) => {
  const W = 300;
  const H = 54;
  const max = Math.max(...values);
  // a day of all-zero values (very quick taps) still draws its small stub
  // bars: never divide by a tallest bar of 0
  const scale = max > 0 ? (H - 3) / max : 0;
  const bw = W / values.length;
  return (
    <div className="phist-pace">
      <p className="phist-pace-title">{title}</p>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="phist-pace-svg"
        role="img"
        aria-label={title}
        preserveAspectRatio="none"
      >
        {values.map((v, i) => {
          const h = Math.max(1.5, v * scale);
          return (
            <rect
              key={i}
              x={i * bw + bw * 0.18}
              y={H - h}
              width={Math.max(0.75, bw * 0.64)}
              height={h}
              rx={0.8}
              className={`phist-pace-bar is-${variant}`}
            />
          );
        })}
      </svg>
      <p className="phist-pace-cap">{caption}</p>
    </div>
  );
};

export const PracticeHistory = ({ locale }: PracticeHistoryProps) => {
  const dict = getDictionary(locale);
  const sep = dict.history.separator;
  const l = usePracticeHistoryLogic(locale);
  if (!l.mounted) return null;

  return (
    <section className="phist" aria-label={dict.history.sectionAria}>
      <h2 className="phist-past">{dict.history.past}</h2>
      <div className="phist-head">
        <div className="phist-nav">
          <button type="button" className="phist-arrow" aria-label={dict.history.prevYear} onClick={l.prevYear}>
            «
          </button>
          <button type="button" className="phist-arrow" aria-label={dict.history.prevMonth} onClick={l.prevMonth}>
            ‹
          </button>
        </div>
        <span className="phist-title">{l.monthLabel}</span>
        <div className="phist-nav">
          <button type="button" className="phist-arrow" aria-label={dict.history.nextMonth} onClick={l.nextMonth}>
            ›
          </button>
          <button type="button" className="phist-arrow" aria-label={dict.history.nextYear} onClick={l.nextYear}>
            »
          </button>
        </div>
      </div>

      <div className="phist-grid phist-weekdays" aria-hidden="true">
        {l.weekdayLabels.map((w, i) => (
          <span key={i} className="phist-wd">
            {w}
          </span>
        ))}
      </div>

      <div className="phist-grid">
        {l.cells.map((c, i) =>
          c.day == null ? (
            <span key={`b${i}`} className="phist-cell is-blank" aria-hidden="true" />
          ) : (
            <button
              key={c.key}
              type="button"
              className={[
                'phist-cell',
                c.record?.completed ? 'is-done' : c.record ? 'is-partial' : '',
                c.isToday ? 'is-today' : '',
                l.selected?.key === c.key ? 'is-selected' : '',
              ]
                .filter(Boolean)
                .join(' ')}
              style={
                c.record?.completed && c.record.durationMs != null
                  ? ({ '--done': String(Math.min(1, 0.5 + (c.record.durationMs / 900000) * 0.5)) } as CSSProperties)
                  : undefined
              }
              aria-pressed={l.selected?.key === c.key}
              onClick={() => c.key && l.select(c.key)}
            >
              {c.label}
            </button>
          ),
        )}
      </div>

      <p className="phist-detail">
        {l.selected?.record ? (
          l.selected.record.completed ? (
            <>
              <b>{l.selectedLabel}</b>
              {sep}
              {l.selectedProgress}
              {sep}
              {l.selectedDuration}
              {sep}
              {dict.history.completed}
            </>
          ) : (
            <>
              <b>{l.selectedLabel}</b>
              {sep}
              {l.selectedProgress}
              {sep}
              {dict.history.notFinished}
            </>
          )
        ) : (
          <span className="phist-empty">{dict.history.emptyHint}</span>
        )}
      </p>

      {/* the selected day's pace: saying it, then the pauses between */}
      {l.selected?.record?.speech && l.selected.record.speech.length >= 2 && (
        <PaceGraph
          values={l.selected.record.speech}
          title={dict.history.speechTitle}
          caption={l.paceCaption(l.selected.record.speech)}
          variant="speech"
        />
      )}
      {l.selected?.record?.pauses && l.selected.record.pauses.length >= 2 && (
        <PaceGraph
          values={l.selected.record.pauses}
          title={dict.history.pausesTitle}
          caption={l.paceCaption(l.selected.record.pauses)}
          variant="pause"
        />
      )}
      {/* days recorded before the split still show the combined pace */}
      {!l.selected?.record?.speech &&
        l.selected?.record?.gaps &&
        l.selected.record.gaps.length >= 2 && (
          <PaceGraph
            values={l.selected.record.gaps}
            title={dict.history.gapsTitle}
            caption={l.paceCaption(l.selected.record.gaps)}
            variant="speech"
          />
        )}

      <p className="phist-legend" aria-hidden="true">
        <span className="lg lg-done" /> {dict.history.legendDone}
        <span className="lg lg-partial" /> {dict.history.legendPartial}
        <span className="phist-hint">{dict.history.legendHint}</span>
      </p>
    </section>
  );
};
