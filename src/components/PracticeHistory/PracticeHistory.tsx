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

/**
 * PaceGraph — one bar per count: how many seconds that repetition took
 * (the gap since the previous count). Read left→right to see yourself
 * speeding up or slowing down across the sitting.
 */
const PaceGraph = ({ gaps }: { gaps: number[] }) => {
  const W = 300;
  const H = 64;
  const max = Math.max(...gaps);
  const avg = gaps.reduce((a, b) => a + b, 0) / gaps.length;
  const bw = W / gaps.length;
  return (
    <div className="phist-pace">
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="phist-pace-svg"
        role="img"
        aria-label="Seconds per count"
        preserveAspectRatio="none"
      >
        {gaps.map((g, i) => {
          const h = Math.max(1.5, (g / max) * (H - 3));
          return (
            <rect
              key={i}
              x={i * bw + bw * 0.18}
              y={H - h}
              width={Math.max(0.75, bw * 0.64)}
              height={h}
              rx={0.8}
              className="phist-pace-bar"
            />
          );
        })}
      </svg>
      <p className="phist-pace-cap">
        seconds per count · avg {avg.toFixed(1)}s · max {max.toFixed(1)}s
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

      {/* per-count pace graph for the selected day (needs ≥ 2 samples) */}
      {l.selected?.record?.gaps && l.selected.record.gaps.length >= 2 && (
        <PaceGraph gaps={l.selected.record.gaps} />
      )}

      <p className="phist-legend" aria-hidden="true">
        <span className="lg lg-done" /> completed
        <span className="lg lg-partial" /> started
        <span className="phist-hint">longer is better</span>
      </p>
    </section>
  );
};
