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
  Z_MAX,
  Z_MIN,
} from './TranscendentalCounter.types';
import type { TranscendentalCounterProps } from './TranscendentalCounter.types';
/* part 1: screen + sliders + circle/ring; part 2: cues + phrase +
   settings + reduced-motion (split for the 500-line master limit) */
import './TranscendentalCounter.styles.css';
import './TranscendentalCounter.cues.css';
import { INFO_ICON, SectionInfo } from '@/components/SectionInfo';

/** Pastel petals, cycling round the ring (the deck-cover palette). */
const PETALS = ['#f39fbd', '#f8b296', '#f2c94c', '#7fcfb1', '#7fb6ee', '#b3a2f0'];
/** 19 flowers evenly round the dial, the first at 12 o'clock. */
const FLOWER_RING = Array.from({ length: 19 }, (_, i) => {
  const angle = (i / 19) * Math.PI * 2 - Math.PI / 2;
  return {
    x: +(Math.cos(angle) * 52).toFixed(2),
    y: +(Math.sin(angle) * 52).toFixed(2),
    turn: +((i / 19) * 360).toFixed(1),
    color: PETALS[i % PETALS.length],
  };
});
/** Sparkles in the sky panel: x, y, animation delay (s). */
const SKY_SPARKS = [[36, 150, 0], [362, 54, -1.4], [300, 210, -2.6], [96, 250, -0.8], [368, 330, -2], [30, 380, -3.1]] as const;

export const TranscendentalCounter = ({ locale }: TranscendentalCounterProps) => {
  const dict = getDictionary(locale);
  const logic = useTranscendentalCounterLogic(locale);
  const { settings } = logic;

  /* the garden ring: how many of its 5 petals each of the 19 flowers shows */
  const counted = settings.target - logic.remaining;
  const flowers = FLOWER_RING.map((spot, i) => ({
    ...spot,
    i,
    petals: Math.max(0, Math.min(5, Math.floor((counted * 95) / settings.target + 1e-9) - i * 5)),
  }));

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
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{dict.hub.trTitle}</h1>
        {/* (i) — what this practice is, for visitors new to the Bahá’í
            Faith; far from the microphone's privacy (i) under the dial */}
        <SectionInfo
          className="counter-tagline"
          tagline={dict.hub.trDesc}
          label={dict.counter.practiceInfoLabel}
          title={dict.sectionInfo.meditationTitle}
          intro={dict.counter.practiceInfo}
          tips={[
            { icon: INFO_ICON.hold, text: dict.sectionInfo.meditationHold },
            { icon: INFO_ICON.mic, text: dict.sectionInfo.meditationMic },
            { icon: INFO_ICON.sliders, text: dict.sectionInfo.meditationMore },
            { icon: INFO_ICON.note, text: dict.sectionInfo.meditationNotes },
            { icon: INFO_ICON.calendar, text: dict.sectionInfo.meditationPast },
          ]}
          closeLabel={dict.sectionInfo.close}
          hideId="meditation"
          hideLabel={dict.sectionInfo.hide}
        />
      </header>

      {/* the "table": the dial and its actions rest on the same recessed
          panel the play screen deals cards onto */}
      {/* the framing line names the counter for screen readers; seen, it
          only repeated the page's tagline, so it is no longer shown */}
      <section className="counter-table" aria-label={dict.counter.frame}>
      {/* a soft pastel sky behind the dial: drifting clouds + sparkles */}
      <svg className="counter-sky" viewBox="0 0 400 520" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
        <g className="sky-cloud sky-cloud--a">
          <ellipse cx="70" cy="64" rx="44" ry="15" />
          <ellipse cx="52" cy="54" rx="20" ry="14" />
          <ellipse cx="82" cy="48" rx="26" ry="18" />
        </g>
        <g className="sky-cloud sky-cloud--b">
          <ellipse cx="330" cy="120" rx="36" ry="12" />
          <ellipse cx="316" cy="111" rx="16" ry="11" />
          <ellipse cx="340" cy="107" rx="20" ry="14" />
        </g>
        {SKY_SPARKS.map(([x, y, delay], i) => (
          <path key={i} className="sky-spark" style={{ animationDelay: `${delay}s` }} transform={`translate(${x} ${y})`} d="M0-6Q1-1 6 0Q1 1 0 6Q-1 1-6 0Q-1-1 0-6Z" />
        ))}
      </svg>
      {/* THE COUNT CIRCLE — the large dial (thermostat reference). The
          number is frozen while held; only the dwell ring moves. A real
          <button>: Space holds, the focus ring proves keyboard reach (D5). */}
      <div className="count-stage">
        {/* the garden: 19 flowers ring the dial and open one petal per
            count — 19 × 5 petals = the ninety-five. Decorative only. */}
        <svg className={`count-garden${logic.uiState === 'done' ? ' is-done' : ''}`} viewBox="-58 -58 116 116" aria-hidden="true">
          {flowers.map((flower) => (
            <g key={flower.i} transform={`translate(${flower.x} ${flower.y}) rotate(${flower.turn})`}>
              <g className={`cg-flower${flower.petals === 5 ? ' is-full' : ''}`} style={{ color: flower.color, animationDelay: `${flower.i * -0.31}s` }}>
                {[0, 1, 2, 3, 4].map((k) => (
                  <g key={k} transform={`rotate(${k * 72})`}>
                    <ellipse className={`cg-petal${k < flower.petals ? ' is-on' : ''}`} cx="0" cy="-2.05" rx="1.25" ry="1.75" />
                  </g>
                ))}
                <circle className={`cg-heart${flower.petals > 0 ? ' is-on' : ''}`} r="1.2" />
              </g>
            </g>
          ))}
        </svg>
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
        {logic.noMic ? (
          /* NO MICROPHONE — a greyed-out pill where the mic button would
             be, and beside it, like the mic's own (i), an (i) that opens
             how counting with a microphone works */
          <SectionInfo
            className="counter-nomic"
            tagline={
              <span className="nomic-pill">
                <span className="mic-dot" aria-hidden="true" />
                {dict.counter.noMic}
              </span>
            }
            label={dict.counter.noMicInfoLabel}
            title={dict.counter.noMicTitle}
            intro={dict.counter.noMicIntro}
            tips={[
              { icon: INFO_ICON.mic, text: dict.counter.noMicPlug },
              { icon: INFO_ICON.hold, text: dict.counter.noMicSay },
              { icon: INFO_ICON.sliders, text: dict.counter.noMicSens },
              { icon: INFO_ICON.info, text: dict.counter.micInfo },
            ]}
            closeLabel={dict.sectionInfo.close}
          />
        ) : (
          <>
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
          </>
        )}
      </div>
      {logic.micInfoOpen && !logic.noMic && <p className="mic-privacy">{dict.counter.micInfo}</p>}
      {logic.micErr && !logic.noMic && <p className="mic-err">{dict.counter.micErr}</p>}
      </section>

      {/* the CONTROLS card: microphone sensitivity + settings, fenced off
          from the journal and the calendar below it */}
      <div className="counter-controls">
      {/* MIC SENSITIVITY — shown only while the microphone is listening,
          the one time it means anything; applies live */}
      {logic.micOn && (
      <div className="cslider cslider--lead cslider--sens">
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
      )}

      {/* MORE SETTINGS — collapsed by default so the screen stays calm
          (FR-42.4): target + dwell sliders, the two sound toggles (with the
          Z stepper), soundtrack, haptic */}
      <details className="counter-more">
        <summary>{dict.counter.more}</summary>
        <div className="more-panel">
          {/* ── Counting ── */}
          <fieldset className="more-group">
            <legend>{dict.counter.secCounting}</legend>
          {/* TARGET slider (FR-43.1) */}
          <div className="more-row more-row--slider">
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
          </div>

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
          {/* the completion chime at zero */}
          <div className="more-row">
            <span className="more-label">{dict.counter.finishSoundLabel}</span>
            <button
              type="button"
              className="toggle"
              role="switch"
              aria-checked={settings.finishSound}
              aria-label={dict.counter.finishSoundLabel}
              onClick={logic.toggleFinishSound}
            />
          </div>

          {/* the milestone bell: "Sound each [− 19 +] mentions" — the
              stepper sits inside the sentence; Z also paces the visual cue */}
          <div className="more-row">
            <span className="more-label more-label--each">
              <span>{dict.counter.eachSoundBefore}</span>
              <span className="zctl zctl--inline">
                <button
                  type="button"
                  aria-label={dict.counter.zLess}
                  disabled={settings.zInterval <= Z_MIN}
                  onClick={() => logic.stepZ(-1)}
                >
                  −
                </button>
                <span className="zval">{logic.zReadout}</span>
                <button
                  type="button"
                  aria-label={dict.counter.zMore}
                  disabled={settings.zInterval >= Z_MAX}
                  onClick={() => logic.stepZ(1)}
                >
                  +
                </button>
              </span>
              <span>{logic.zUnit}</span>
            </span>
            <button
              type="button"
              className="toggle"
              role="switch"
              aria-checked={settings.stepSound}
              aria-label={`${dict.counter.eachSoundBefore} ${logic.zReadout} ${logic.zUnit}`}
              onClick={logic.toggleStepSound}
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

            {/* the vibration: "Vibrate each [− 19 +] mentions", built like the
                bell's row with its own N; off stills every vibration */}
            <div className="more-row">
              <span className="more-label more-label--each">
                <span>{dict.counter.eachVibrateBefore}</span>
                <span className="zctl zctl--inline">
                  <button
                    type="button"
                    aria-label={dict.counter.zLess}
                    disabled={settings.hapticInterval <= Z_MIN}
                    onClick={() => logic.stepHaptic(-1)}
                  >
                    −
                  </button>
                  <span className="zval">{logic.hapticReadout}</span>
                  <button
                    type="button"
                    aria-label={dict.counter.zMore}
                    disabled={settings.hapticInterval >= Z_MAX}
                    onClick={() => logic.stepHaptic(1)}
                  >
                    +
                  </button>
                </span>
                <span>{logic.hapticUnit}</span>
                <span className="more-sub">{dict.counter.hapticSub}</span>
              </span>
              <button
                type="button"
                className="toggle"
                role="switch"
                aria-checked={settings.hapticOn}
                aria-label={`${dict.counter.eachVibrateBefore} ${logic.hapticReadout} ${logic.hapticUnit}`}
                onClick={logic.toggleHaptic}
              />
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
