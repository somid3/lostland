'use client';

/**
 * TranscendentalCounter (the MEDITATION section's counter; the component
 * keeps its original name) — rendering only (the ENTIRE machine lives in
 * TranscendentalCounter.logic.ts). The v4 devotional counter screen
 * (FR-42..FR-47, design-spec-v4 §2/§3): top → down — the reverent framing
 * line, the TARGET slider (default 95, 1–200, with 19/95 quick chips), the
 * large press-hold COUNT CIRCLE with its SVG dwell ring, the instruction
 * (or the calm DONE caption), the sacred phrase presented with dignity,
 * RESET, and a collapsed "More settings" (dwell slider, Z stepper, sound +
 * haptic toggles). An aria-live region announces commits/milestones/
 * completion (FR-46.3). Sliders are NATIVE range inputs (keyboard + RTL
 * for free, FR-43.4) dressed by the styles file.
 *
 * Reverence (D9): the phrase is never a score, never comically animated;
 * completion is a calm acknowledgment — no confetti, no gamification.
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { useTranscendentalCounterLogic } from './TranscendentalCounter.logic';
import {
  DWELL_MAX,
  DWELL_MIN,
  DWELL_STEP,
  SOUNDTRACK_NAMES,
  TARGET_MAX,
  TARGET_MIN,
} from './TranscendentalCounter.types';
import type { TranscendentalCounterProps } from './TranscendentalCounter.types';
/* part 1: screen + sliders + circle/ring; part 2: cues + phrase +
   settings + reduced-motion (split for the 500-line master limit) */
import './TranscendentalCounter.styles.css';
import './TranscendentalCounter.cues.css';

export const TranscendentalCounter = ({ locale }: TranscendentalCounterProps) => {
  const dict = getDictionary(locale);
  const logic = useTranscendentalCounterLogic(locale);
  const { settings } = logic;

  /* circle classes: resting state + optional cue + reduce-motion pin */
  const circleClass = [
    'count-circle',
    `is-${logic.uiState}`,
    logic.cue ? `cue-${logic.cue}` : '',
    logic.reduceMotion ? 'is-reduce' : '',
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <main className="counter-body">
      {/* phones held landscape: keep the practice portrait (iOS offers no
          orientation-lock API for web apps; Android locks via manifest/JS) */}
      <div className="rotate-veil" aria-hidden="true">
        <span className="rv-icon">⟲</span>
        <span>Please rotate your phone</span>
      </div>
      {/* the section header — the same wordmark-between-rules treatment as
          the Feast Cards shelf (the name is invariant, the line localizes) */}
      <header className="counter-header">
        <div className="counter-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="counter-wordmark">{dict.hub.trTitle}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="counter-tagline">{dict.hub.trDesc}</p>
      </header>

      {/* the "table": the dial and its actions rest on the same recessed
          panel the play screen deals cards onto */}
      <section className="counter-table">
      {/* THE COUNT CIRCLE — the large dial (thermostat reference). The
          number is frozen while held; only the dwell ring moves. A real
          <button>: Space holds, the focus ring proves keyboard reach (D5). */}
      <div className="count-stage">
        <button
          type="button"
          className={circleClass}
          aria-label={dict.counter.instr}
          onPointerDown={logic.onPointerDown}
          onPointerUp={logic.onPointerUp}
          onPointerCancel={logic.onPointerCancel}
          onLostPointerCapture={logic.onLostPointerCapture}
          onKeyDown={logic.onKeyDown}
          onKeyUp={logic.onKeyUp}
          onContextMenu={logic.onContextMenu}
        >
          {/* the ding's visual counterpart — bloom ring (FR-46.1) */}
          <span className="cue-bloom" aria-hidden="true" />
          {/* the dwell ring: pathLength=100 → offset 100-p (FR-44.3) */}
          <svg className="dwell-ring" viewBox="0 0 100 100" aria-hidden="true">
            <circle className="dr-track" cx="50" cy="50" r="46" pathLength={100} />
            <circle
              ref={logic.ringRef}
              className="dr-fill"
              cx="50"
              cy="50"
              r="46"
              pathLength={100}
            />
          </svg>
          <span className="cc-face">
            <span className={`cc-num${logic.uiState === 'done' ? ' cc-done-num' : ''}`}>
              {logic.remainingDisplay}
            </span>
            <span className="cc-state">{logic.stateWord}</span>
          </span>
        </button>
      </div>

      {/* under the dial: the DONE caption at zero, else the instruction */}
      {logic.uiState === 'done' ? (
        <div className="counter-done">
          <span className="cd-title">{dict.counter.doneTitle}</span>
          <span className="cd-said">{logic.doneSaidText}</span>
        </div>
      ) : (
        <p className="instr">{dict.counter.instr}</p>
      )}

      {/* small actions under the dial: Restart + mic Listen mode */}
      <div className="counter-actions">
        <button type="button" className="counter-restart" onClick={logic.reset}>
          {dict.counter.reset}
        </button>
        {/* LISTEN — on-device utterance counting; each spoken repetition
            commits one count (same path as a hold: gaps/history/chimes) */}
        <button
          type="button"
          className={`counter-mic${logic.micOn ? ' is-on' : ''}`}
          aria-pressed={logic.micOn}
          onClick={logic.toggleMic}
        >
          <span className="mic-dot" aria-hidden="true" />
          {logic.micOn ? dict.counter.micStop : dict.counter.micStart}
        </button>
        {/* (i) — the on-device privacy note for the microphone */}
        <button
          type="button"
          className={`mic-info-btn${logic.micInfoOpen ? ' is-open' : ''}`}
          aria-expanded={logic.micInfoOpen}
          aria-label={dict.counter.micInfo}
          onClick={logic.toggleMicInfo}
        >
          i
        </button>
      </div>
      {logic.micInfoOpen && <p className="mic-privacy">{dict.counter.micInfo}</p>}
      {logic.micErr && <p className="mic-err">{dict.counter.micErr}</p>}
      </section>

      {/* the reverent framing line (FR-42.2) — now below the dial */}
      <p className="counter-frame">{dict.counter.frame}</p>

      {/* the CONTROLS card: repetitions + settings, fenced off from the
          journal and the calendar below it */}
      <div className="counter-controls">
      {/* TARGET slider (FR-43.1) — a control row under the dial, Nest-style */}
      <div className="cslider cslider--target">
        <div className="cslider-head">
          <label className="cslider-label" htmlFor="tc-target">
            {dict.counter.targetLabel}
          </label>
          <span className="cslider-val" aria-hidden="true">
            {logic.targetReadout}
          </span>
        </div>
        <div
          className="cslider-rail"
          style={{ '--pct01': logic.targetFraction } as React.CSSProperties}
        >
          <span className="cslider-fill" aria-hidden="true" />
          <input
            id="tc-target"
            type="range"
            min={TARGET_MIN}
            max={TARGET_MAX}
            step={1}
            value={settings.target}
            aria-valuetext={logic.targetReadout}
            onChange={(e) => logic.setTarget(Number(e.target.value))}
          />
        </div>
      </div>

      {/* MORE SETTINGS — collapsed by default so the screen stays calm
          (FR-42.4): dwell slider, Z stepper, sound + haptic toggles */}
      <details className="counter-more">
        <summary>{dict.counter.more}</summary>
        <div className="more-panel">
          {/* ── Counting ── */}
          <fieldset className="more-group">
            <legend>{dict.counter.secCounting}</legend>
          <div className="more-row more-row--slider">
            <div className="cslider cslider--dwell">
              <div className="cslider-head">
                <label className="cslider-label" htmlFor="tc-dwell">
                  {dict.counter.dwellLabel}
                </label>
                <span className="cslider-val" aria-hidden="true">
                  {logic.dwellReadout}
                </span>
              </div>
              <div
                className="cslider-rail"
                style={{ '--pct01': logic.dwellFraction } as React.CSSProperties}
              >
                <span className="cslider-fill" aria-hidden="true" />
                <input
                  id="tc-dwell"
                  type="range"
                  min={DWELL_MIN}
                  max={DWELL_MAX}
                  step={DWELL_STEP}
                  value={settings.dwellSec}
                  aria-valuetext={logic.dwellReadout}
                  onChange={(e) => logic.setDwell(Number(e.target.value))}
                />
              </div>
            </div>
          </div>

          </fieldset>

          {/* ── Sound ── */}
          <fieldset className="more-group">
            <legend>{dict.counter.secSound}</legend>
          <div className="more-row">
            <span className="more-label">
              {dict.counter.chimeLabel}
              <span className="more-sub">{dict.counter.chimeUnit}</span>
            </span>
            <span className="zctl">
              <button
                type="button"
                aria-label={dict.counter.zLess}
                disabled={settings.zInterval <= 0}
                onClick={() => logic.stepZ(-1)}
              >
                −
              </button>
              <span className="zval">{logic.zReadout}</span>
              <button
                type="button"
                aria-label={dict.counter.zMore}
                disabled={settings.zInterval >= 19}
                onClick={() => logic.stepZ(1)}
              >
                +
              </button>
            </span>
          </div>

          <div className="more-row">
            <span className="more-label">
              {dict.counter.soundLabel}
              <span className="more-sub">{dict.counter.soundSub}</span>
            </span>
            <button
              type="button"
              className="toggle"
              role="switch"
              aria-checked={settings.soundOn}
              aria-label={dict.counter.soundLabel}
              onClick={logic.toggleSound}
            />
          </div>

          {/* the optional per-count tick (secondary sound) */}
          <div className="more-row">
            <span className="more-label">
              {dict.counter.tickLabel}
              <span className="more-sub">{dict.counter.tickSub}</span>
            </span>
            <button
              type="button"
              className="toggle"
              role="switch"
              aria-checked={settings.tickOn}
              aria-label={dict.counter.tickLabel}
              onClick={logic.toggleTick}
            />
          </div>

          {/* the ambient soundtrack: Off + ten seamless 10-minute loops,
              persisted in localStorage with the rest of the settings */}
          <div className="more-row">
            <span className="more-label">
              {dict.counter.trackLabel}
              <span className="more-sub">{dict.counter.trackSub}</span>
            </span>
            <select
              className="track-select"
              value={settings.soundtrack}
              aria-label={dict.counter.trackLabel}
              onChange={(e) => logic.setSoundtrack(Number(e.target.value))}
            >
              <option value={0}>{dict.counter.trackOff}</option>
              {SOUNDTRACK_NAMES.map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          {/* soundtrack volume — desktop only (iOS ignores programmatic
              volume; on phones the hardware buttons control it) */}
          {logic.showVolumeSlider && (
            <div className="more-row more-row--slider">
              <div className="cslider cslider--vol">
                <div className="cslider-head">
                  <label className="cslider-label" htmlFor="tc-vol">
                    {dict.counter.trackVolLabel}
                  </label>
                </div>
                <div
                  className="cslider-rail"
                  style={{ '--pct01': settings.soundtrackVol } as React.CSSProperties}
                >
                  <span className="cslider-fill" aria-hidden="true" />
                  <input
                    id="tc-vol"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.soundtrackVol}
                    aria-label={dict.counter.trackVolLabel}
                    onChange={(e) => logic.setSoundtrackVol(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>
          )}

            <div className="more-row">
              <span className="more-label">
                {dict.counter.hapticLabel}
                <span className="more-sub">{dict.counter.hapticSub}</span>
              </span>
              <button
                type="button"
                className="toggle"
                role="switch"
                aria-checked={settings.hapticOn}
                aria-label={dict.counter.hapticLabel}
                onClick={logic.toggleHaptic}
              />
            </div>
          </fieldset>

          {/* ── Microphone ── */}
          <fieldset className="more-group">
            <legend>{dict.counter.secMic}</legend>
            <div className="more-row more-row--slider">
              <div className="cslider cslider--sens">
                <div className="cslider-head">
                  <label className="cslider-label" htmlFor="tc-sens">
                    {dict.counter.micSensLabel}
                  </label>
                </div>
                <div
                  className="cslider-rail"
                  style={{ '--pct01': settings.micSensitivity } as React.CSSProperties}
                >
                  <span className="cslider-fill" aria-hidden="true" />
                  <input
                    id="tc-sens"
                    type="range"
                    min={0}
                    max={1}
                    step={0.05}
                    value={settings.micSensitivity}
                    aria-label={dict.counter.micSensLabel}
                    onChange={(e) => logic.setMicSensitivity(Number(e.target.value))}
                  />
                </div>
                {/* which end is which: out loud ← → whisper */}
                <div className="cslider-ends" aria-hidden="true">
                  <span>{dict.counter.micSensLoud}</span>
                  <span>{dict.counter.micSensQuiet}</span>
                </div>
              </div>
            </div>
          </fieldset>

        </div>
      </details>
      </div>

      {/* JOURNAL — after the sitting completes: a written note and, only if
          the user presses Record, a voice memo (separate from counting) */}
      {logic.uiState === 'done' && (
        <section className="journal" aria-label={dict.counter.journalTitle}>
          <h2 className="jr-title">{dict.counter.journalTitle}</h2>
          <textarea
            className="jr-text"
            rows={4}
            value={logic.journalText}
            placeholder={dict.counter.journalPlaceholder}
            onChange={(e) => logic.updateJournal(e.target.value)}
          />
          <div className="jr-actions">
            <button
              type="button"
              className={`jr-rec${logic.journalRecording ? ' is-rec' : ''}`}
              onClick={logic.toggleJournalRecording}
            >
              <span className="jr-dot" aria-hidden="true" />
              {logic.journalRecording ? dict.counter.journalStop : dict.counter.journalRecord}
            </button>
            {logic.journalClipUrl && (
              <button type="button" className="jr-del" onClick={logic.deleteJournalRecording}>
                {dict.counter.journalDelete}
              </button>
            )}
          </div>
          {logic.journalClipUrl && (
            /* eslint-disable-next-line jsx-a11y/media-has-caption */
            <audio className="jr-audio" controls src={logic.journalClipUrl} />
          )}
        </section>
      )}

      {/* aria-live: commit / milestone / completion only — never per frame
          (FR-46.3). Visually hidden, always in the tree. */}
      <p className="sr-live" aria-live="polite">
        {logic.liveMessage}
      </p>
    </main>
  );
};
