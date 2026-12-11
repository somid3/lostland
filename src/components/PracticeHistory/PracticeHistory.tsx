'use client';

/**
 * PracticeHistory — a compact month calendar of daily Transcendental practice,
 * shown below the counter. Completed days get a warm fill (deeper the longer
 * the sitting — "longer is better"); started-but-unfinished days get a distinct
 * amber ring and NEVER a time. Rendering only; state in the logic hook.
 * Copy is English for now (dates/numbers are localized via Intl).
 */
import type { CSSProperties } from 'react';
import { usePracticeHistoryLogic } from './PracticeHistory.logic';
import type { PracticeHistoryProps } from './PracticeHistory.types';
import './PracticeHistory.styles.css';

function formatDuration(ms: number): string {
  const total = Math.round(ms / 1000);
  const m = Math.floor(total / 60);
  const s = total % 60;
  return m > 0 ? `${m}m ${s}s` : `${s}s`;
}

/** Seconds → a compact "4m 12s" (or "38s") total. */
function formatTotal(sec: number): string {
  const s = Math.round(sec);
  const m = Math.floor(s / 60);
  return m > 0 ? `${m}m ${s % 60}s` : `${s}s`;
}

/**
 * PaceGraph — one bar per repetition. Two of these are stacked in the day
 * detail: how long each repetition took to SAY, and how long the PAUSE
 * before it was. Read left→right to watch the sitting settle (or hurry).
 */
const PaceGraph = ({
  values,
  title,
  variant,
}: {
  values: number[];
  title: string;
  variant: 'speech' | 'pause';
}) => {
  const W = 300;
  const H = 54;
  const max = Math.max(...values);
  // a day of all-zero values (very quick taps) still draws its small stub
  // bars: never divide by a tallest bar of 0
  const scale = max > 0 ? (H - 3) / max : 0;
  const total = values.reduce((a, b) => a + b, 0);
  const avg = total / values.length;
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
      <p className="phist-pace-cap">
        total {formatTotal(total)} · avg {avg.toFixed(1)}s · max {max.toFixed(1)}s
      </p>
    </div>
  );
};

export const PracticeHistory = ({ locale }: PracticeHistoryProps) => {
  const l = usePracticeHistoryLogic(locale);
  if (!l.mounted) return null;

  return (
    <section className="phist" aria-label="Practice history">
      <h2 className="phist-past">Past</h2>
      <div className="phist-head">
        <div className="phist-nav">
          <button type="button" className="phist-arrow" aria-label="Previous year" onClick={l.prevYear}>
            «
          </button>
          <button type="button" className="phist-arrow" aria-label="Previous month" onClick={l.prevMonth}>
            ‹
          </button>
        </div>
        <span className="phist-title">{l.monthLabel}</span>
        <div className="phist-nav">
          <button type="button" className="phist-arrow" aria-label="Next month" onClick={l.nextMonth}>
            ›
          </button>
          <button type="button" className="phist-arrow" aria-label="Next year" onClick={l.nextYear}>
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
              {c.day}
            </button>
          ),
        )}
      </div>

      <p className="phist-detail">
        {l.selected?.record ? (
          l.selected.record.completed ? (
            <>
              <b>{l.selectedLabel}</b> · {l.selected.record.reps}/{l.selected.record.target} ·{' '}
              {l.selected.record.durationMs != null ? formatDuration(l.selected.record.durationMs) : '—'} · Completed
            </>
          ) : (
            <>
              <b>{l.selectedLabel}</b> · {l.selected.record.reps}/{l.selected.record.target} · Not finished
            </>
          )
        ) : (
          <span className="phist-empty">Tap a day. Your daily practice is saved on this device.</span>
        )}
      </p>

      {/* the selected day's pace: saying it, then the pauses between */}
      {l.selected?.record?.speech && l.selected.record.speech.length >= 2 && (
        <PaceGraph
          values={l.selected.record.speech}
          title="Time saying each repetition"
          variant="speech"
        />
      )}
      {l.selected?.record?.pauses && l.selected.record.pauses.length >= 2 && (
        <PaceGraph
          values={l.selected.record.pauses}
          title="Pause between repetitions"
          variant="pause"
        />
      )}
      {/* days recorded before the split still show the combined pace */}
      {!l.selected?.record?.speech &&
        l.selected?.record?.gaps &&
        l.selected.record.gaps.length >= 2 && (
          <PaceGraph
            values={l.selected.record.gaps}
            title="Seconds per count"
            variant="speech"
          />
        )}

      <p className="phist-legend" aria-hidden="true">
        <span className="lg lg-done" /> completed
        <span className="lg lg-partial" /> started
        <span className="phist-hint">longer is better</span>
      </p>
    </section>
  );
};
