'use client';

/**
 * TranscendentalCounter logic — the WHOLE state machine, timing, audio,
 * cue, haptic, and persistence orchestration (counter-spec §2 implemented
 * exactly; the TSX only renders what this hook returns).
 *
 * THE GESTURE (Decision D3 — the owner's intent, verbatim):
 *   press → the number FREEZES and a ring fills over the dwell time D →
 *   only a deliberate release AFTER the ring is full counts exactly ONE.
 *   Releasing early counts nothing. Aborts (pointercancel, tab hidden,
 *   window blur, Escape) count nothing, from any state. One hold = at
 *   most one count; no auto-repeat. The ONLY counting transition is
 *   ARMED --PRESS_END--> COMMIT.
 *
 * TIMING (§2.4): the hold is measured on the monotonic clock
 * (performance.now), never frame counts. A setTimeout is the
 * authoritative ARM trigger (re-validated against the clock on fire); a
 * requestAnimationFrame loop paints the dwell ring from the SAME elapsed
 * value by mutating stroke-dashoffset via ref — zero re-renders per
 * frame, transform/paint only (FR-49.3). Every timer/rAF is cleared on
 * leaving the hold and on unmount.
 *
 * REDUCED MOTION (FR-46.2): under prefers-reduced-motion the ring is
 * DISCRETE — empty while holding, full at ARMED (no partial-fill
 * animation; the state word carries the threshold) — and the ding cues
 * become brief static highlights (the CSS side of the contract).
 *
 * PERSISTENCE (FR-47): settings → localStorage; the in-progress count →
 * localStorage, DAY-STAMPED (a count from an earlier local day is never
 * carried forward — see counter-storage.ts); both touched only after
 * mount (static-export-safe — the server render is the stable default
 * shell, the FeastBand pattern).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureAudio, playCompletion, playMilestone } from '@/lib/chime';
import {
  DEFAULT_SETTINGS,
  loadCounterCount,
  loadCounterSettings,
  saveCounterCount,
  saveCounterSettings,
} from '@/lib/counter-storage';
import type { CounterSettings } from '@/lib/counter-storage';
import { dayKey, loadJournalText, recordProgress, saveJournalText } from '@/lib/meditation-history';
import { deleteJournalClip, loadJournalClip, saveJournalClip } from '@/lib/journal-store';
import { hasMicrophone, startVoiceCounter, watchMicrophones } from '@/lib/voice-counter';
import type { VoiceCounterHandle } from '@/lib/voice-counter';
import { playSceneMotion } from '@/lib/scene-motion';
import { currentSceneMode } from '@/lib/scene-mode';
import { fillTemplate, formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Locale } from '@/i18n/config';
import {
  DWELL_MAX,
  DWELL_MIN,
  MEDITATION_SCENE,
  QUICK_TARGETS,
  TARGET_MAX,
  TARGET_MIN,
  Z_MAX,
  Z_MIN,
} from './TranscendentalCounter.types';
import type {
  CounterUiState,
  CueKind,
  TranscendentalCounterLogic,
} from './TranscendentalCounter.types';

/** Ignore a press that lands < 50 ms after a release (spec §2.4). */
const PRESS_DEBOUNCE_MS = 50;
/** Sentinel "pointer id" for the Space-bar hold (Decision D5). */
const KEYBOARD_POINTER = -9;
/** Cue visibility windows (ms): calm, singular — never a celebration. */
const CUE_MS_MILESTONE = 750;
const CUE_MS_COMPLETION = 1700;
const CUE_MS_REDUCED = 500;

const clamp = (v: number, lo: number, hi: number): number =>
  Math.min(hi, Math.max(lo, v));

/* The hook's return contract (TranscendentalCounterLogic) lives in
   TranscendentalCounter.types.ts, fully documented field-by-field. */

export function useTranscendentalCounterLogic(
  locale: Locale,
): TranscendentalCounterLogic {
  const dict = getDictionary(locale);

  /* ---- React state (renders) ---- */
  const [settings, setSettings] = useState<CounterSettings>(DEFAULT_SETTINGS);
  const [remaining, setRemaining] = useState<number>(DEFAULT_SETTINGS.target);
  const [hold, setHold] = useState<'idle' | 'holding' | 'armed'>('idle');
  const [cue, setCue] = useState<CueKind>('');
  const [reduceMotion, setReduceMotion] = useState(false);
  const [liveMessage, setLiveMessage] = useState('');
  const [isMobile, setIsMobile] = useState(false);
  const [micOn, setMicOn] = useState(false);
  const [micErr, setMicErr] = useState(false);
  const [micInfoOpen, setMicInfoOpen] = useState(false);
  /** No microphone on this device: the mic button gives way to a quiet
      "No microphone found" bar. False on the server and until checked. */
  const [noMic, setNoMic] = useState(false);
  const [journalText, setJournalText] = useState('');
  const [journalClipUrl, setJournalClipUrl] = useState<string | null>(null);
  const [journalRecording, setJournalRecording] = useState(false);

  /* ---- machine internals (refs: no re-renders, no stale closures) ---- */
  const holdRef = useRef<'idle' | 'holding' | 'armed'>('idle');
  const remainingRef = useRef(remaining);
  const settingsRef = useRef(settings);
  const reduceRef = useRef(false);
  const t0Ref = useRef(0); // performance.now() at PRESS_START
  const activePointerRef = useRef<number | null>(null);
  const lastReleaseRef = useRef(0);
  // Release time of the last COUNTED tap — the tap-side pause clock. An
  // early (non-counting) release must not truncate the measured pause,
  // mirroring the mic detector's counted-utterances-only silence clock.
  const lastCountedReleaseRef = useRef(0);
  const armTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const cueTimerRef = useRef<number | null>(null);
  const ringRef = useRef<SVGCircleElement>(null);

  /* ---- the moving layer over the scene behind the dial (lib/scene-motion.ts),
     as on Daily: its day and night layers cross-fade when the mode flips, and
     it draws nothing under prefers-reduced-motion ---- */
  const sceneRef = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    if (!sceneRef.current) return;
    return playSceneMotion(sceneRef.current, MEDITATION_SCENE, undefined, () => currentSceneMode() === 'night');
  }, []);
  // The LOCAL calendar day this in-memory session belongs to. An installed
  // home-screen app can stay alive in memory for days — when the day no
  // longer matches, the dial starts the new day fresh (yesterday's partial
  // progress is already in the practice history, recorded on every count).
  const dayRef = useRef<string>(dayKey());
  // First-recitation time of the current run → daily duration (practice history).
  const runStartRef = useRef<number | null>(null);
  // Time of the PREVIOUS count → per-repetition gap seconds (pace history).
  // Memory-only: after a reload the next count simply starts a fresh gap chain.
  const lastCommitRef = useRef<number | null>(null);
  // The looping ambient soundtrack element (never in the DOM; logic-owned).
  const trackRef = useRef<HTMLAudioElement | null>(null);
  // Live microphone utterance counter (Listen mode) — logic-owned handle.
  const voiceRef = useRef<VoiceCounterHandle | null>(null);
  /**
   * Timing for the NEXT commit — how long the repetition was said, plus the
   * pause that preceded it. Tap mode fills this on release; Listen mode fills
   * it from the detector. commit() consumes and clears it.
   */
  const pendingTimingRef = useRef<{
    speechSec: number;
    extraSec: number;
    gapBeforeSec: number;
  } | null>(null);
  // The journal's separate, explicit recorder (never the counting mic).
  const recRef = useRef<MediaRecorder | null>(null);

  /* keep mirrors in sync (listeners read refs, never stale state) */
  useEffect(() => {
    remainingRef.current = remaining;
  }, [remaining]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    reduceRef.current = reduceMotion;
  }, [reduceMotion]);

  /** Paint the dwell ring at progress p (0..1) — pathLength=100 mapping. */
  const paintRing = useCallback((p: number) => {
    const el = ringRef.current;
    if (el) el.style.strokeDashoffset = String(100 * (1 - clamp(p, 0, 1)));
  }, []);

  /** Stop the arm timer + the ring rAF loop (no dangling timers, FR-49.3). */
  const clearHoldTimers = useCallback(() => {
    if (armTimerRef.current !== null) {
      window.clearTimeout(armTimerRef.current);
      armTimerRef.current = null;
    }
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  /** Gentle haptic (FR-46.4) — gated by the setting; never the only cue. */
  const vibrate = useCallback((pattern: number | number[]) => {
    if (!settingsRef.current.hapticOn) return;
    try {
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate(pattern);
      }
    } catch {
      /* unsupported — the visual + aria channels carry it */
    }
  }, []);

  /** Show a ding's visual counterpart (fires even when muted, FR-46.1). */
  const fireCue = useCallback((kind: Exclude<CueKind, ''>) => {
    if (cueTimerRef.current !== null) window.clearTimeout(cueTimerRef.current);
    setCue(kind);
    const ms = reduceRef.current
      ? CUE_MS_REDUCED // brief static highlight under reduced motion
      : kind === 'completion'
        ? CUE_MS_COMPLETION
        : CUE_MS_MILESTONE;
    cueTimerRef.current = window.setTimeout(() => {
      cueTimerRef.current = null;
      setCue('');
    }, ms);
  }, []);

  /** Fade an audio element's volume to `to` over `ms`. The timer id lives on
      the element itself, so an outgoing and an incoming track fade
      independently (no shared-timer cross-cancel). */
  const fadeAudio = useCallback(
    (audio: HTMLAudioElement, to: number, ms: number, onDone?: () => void) => {
      const a = audio as HTMLAudioElement & { _fade?: number };
      if (a._fade) {
        clearInterval(a._fade);
        a._fade = undefined;
      }
      const from = a.volume;
      const start = performance.now();
      a._fade = window.setInterval(() => {
        const p = Math.min(1, (performance.now() - start) / ms);
        a.volume = Math.max(0, Math.min(1, from + (to - from) * p));
        if (p >= 1) {
          if (a._fade) clearInterval(a._fade);
          a._fade = undefined;
          onDone?.();
        }
      }, 40);
    },
    [],
  );

  /**
   * DAY ROLLOVER: if the local calendar day changed since this session's
   * state was built (app left open / resumed from memory overnight), start
   * the new day fresh — full target, empty pace chain, the new day's
   * journal. Yesterday's partial progress needs no saving here: every count
   * already wrote it to the practice history under yesterday's key.
   * Checked on visibility return, on a minute watch, and at the start of
   * every interaction — including inside commit(), so even a hold that
   * STRADDLES midnight can't book yesterday's cumulative reps into today.
   * Returns true when a rollover actually happened.
   */
  const rolloverIfNewDay = useCallback((): boolean => {
    const today = dayKey();
    if (dayRef.current === today) return false;
    dayRef.current = today;
    // cancel any in-flight hold, exactly like abort()
    activePointerRef.current = null;
    holdRef.current = 'idle';
    clearHoldTimers();
    paintRing(0);
    setHold('idle');
    // the dial: a fresh run at the full target
    const t = settingsRef.current.target;
    remainingRef.current = t;
    setRemaining(t);
    saveCounterCount(t, today);
    runStartRef.current = null;
    lastCommitRef.current = null;
    lastCountedReleaseRef.current = 0;
    pendingTimingRef.current = null;
    setCue('');
    setLiveMessage('');
    // the journal panel now belongs to the new day
    setJournalText(loadJournalText(today));
    setJournalClipUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
    void loadJournalClip(today).then((blob) => {
      if (blob && dayRef.current === today) {
        setJournalClipUrl(URL.createObjectURL(blob));
      }
    });
    return true;
  }, [clearHoldTimers, paintRing]);

  /* ------------------------------------------------------------------ */
  /* The state machine (counter-spec §2.3 transition table)              */
  /* ------------------------------------------------------------------ */

  /** IDLE --PRESS_START--> HOLDING (guards: N>0, single pointer, debounce). */
  const pressStart = useCallback(
    (pointerId: number) => {
      rolloverIfNewDay(); // a first press on a new day starts the day fresh
      const now = performance.now();
      if (activePointerRef.current !== null) return; // one active pointer only
      if (remainingRef.current <= 0) return; // DONE is inert (FR-44.7)
      if (now - lastReleaseRef.current < PRESS_DEBOUNCE_MS) return; // §2.4
      ensureAudio(); // resume AudioContext on the user gesture (FR-45.5)
      // gesture-safe soundtrack start (autoplay may have blocked it on load)
      const tr = trackRef.current;
      if (tr && tr.paused) {
        void tr
          .play()
          .then(() => fadeAudio(tr, settingsRef.current.soundtrackVol, 1200))
          .catch(() => undefined);
      }
      activePointerRef.current = pointerId;
      t0Ref.current = now;
      holdRef.current = 'holding';
      setHold('holding'); // the number itself is FROZEN — only the ring moves
      const dwellMs = settingsRef.current.dwellSec * 1000;

      // Tap-to-count (dwell 0): arm immediately so even the fastest tap counts
      // (a release then commits exactly one). No dwell ring wait.
      if (dwellMs <= 0) {
        holdRef.current = 'armed';
        setHold('armed');
        paintRing(1);
        vibrate(15);
        return;
      }

      // Authoritative ARM trigger — setTimeout, re-validated on the clock.
      const arm = () => {
        armTimerRef.current = null;
        if (holdRef.current !== 'holding') return; // hold already ended
        const elapsed = performance.now() - t0Ref.current;
        if (elapsed >= dwellMs) {
          holdRef.current = 'armed';
          setHold('armed'); // ring full; "ready" cue; still NO count (§2.3)
          paintRing(1);
          vibrate(15); // the quiet "the hold is ready" tick (FR-46.4)
        } else {
          // fired a hair early — re-arm for the remainder
          armTimerRef.current = window.setTimeout(arm, dwellMs - elapsed);
        }
      };
      armTimerRef.current = window.setTimeout(arm, dwellMs);

      // Ring painting: rAF from the SAME clock. Skipped under reduced
      // motion — the ring stays empty and jumps to full at ARMED (§4.2).
      if (!reduceRef.current) {
        const tick = () => {
          if (holdRef.current !== 'holding') return; // armed/ended → stop
          paintRing((performance.now() - t0Ref.current) / dwellMs);
          rafRef.current = window.requestAnimationFrame(tick);
        };
        rafRef.current = window.requestAnimationFrame(tick);
      }
    },
    [fadeAudio, paintRing, rolloverIfNewDay, vibrate],
  );

  /** Stop Listen mode and release the microphone. Defined before commit(),
      which calls it when a run finishes. */
  const stopMic = useCallback(() => {
    voiceRef.current?.stop();
    voiceRef.current = null;
    setMicOn(false);
  }, []);

  /** The COMMIT action — the one and only place a count registers (D3). */
  const commit = useCallback(() => {
    // A hold can straddle midnight: roll over FIRST so this count opens the
    // new day (fresh run, no cross-day gap, reps recorded from 1) instead of
    // booking yesterday's cumulative reps into today's history.
    rolloverIfNewDay();
    const t = settingsRef.current.target;
    const z = settingsRef.current.zInterval;
    const now = Date.now();
    // First recitation of a fresh run → start the daily duration clock
    // (and the pace chain: the first count has no "since last" gap).
    if (remainingRef.current === t) {
      runStartRef.current = now;
      lastCommitRef.current = null;
    }
    // Seconds since the previous count — the per-repetition pace sample.
    const gapSec =
      lastCommitRef.current != null ? (now - lastCommitRef.current) / 1000 : undefined;
    const isFirstOfRun = lastCommitRef.current == null;
    lastCommitRef.current = now;

    /* Split the pace into SAYING vs PAUSING (both input modes):
         tap  — speech = the configured hold window; pause = any hold beyond
                it plus the gap since the previous release.
         mic  — speech = the voiced span; pause = the silence before it.
       The first repetition of a run has no preceding pause. */
    const timing = pendingTimingRef.current;
    pendingTimingRef.current = null;
    const speechSec = timing ? timing.speechSec : undefined;
    const pauseSec = timing
      ? timing.extraSec + (isFirstOfRun ? 0 : timing.gapBeforeSec)
      : undefined;
    const next = Math.max(0, remainingRef.current - 1); // floor 0 (FR-44.7)
    remainingRef.current = next;
    setRemaining(next);
    saveCounterCount(next, dayRef.current); // survive an accidental reload (FR-47.2)

    const completed = t - next;

    // "Vibrate each N mentions": its own N, apart from the bell's Z (the
    // end of the run has its own longer buzz below).
    if (next > 0 && completed % settingsRef.current.hapticInterval === 0) vibrate(20);

    // Daily practice history (localStorage): reps only grow; the total time is
    // recorded ONLY on a completion whose run start we captured (a run resumed
    // across sessions has no single duration). Unfinished days keep reps but
    // never a time — the calendar shows them in a distinct colour instead.
    recordProgress({
      target: t,
      reps: completed,
      completed: next === 0,
      durationMs:
        next === 0 && runStartRef.current != null ? now - runStartRef.current : undefined,
      // ignore absurd gaps (left mid-run for an hour+) — they aren't "pace"
      gapSec: gapSec != null && gapSec <= 3600 ? gapSec : undefined,
      speechSec: speechSec != null && speechSec <= 3600 ? speechSec : undefined,
      pauseSec: pauseSec != null && pauseSec <= 3600 ? pauseSec : undefined,
      // the day this session belongs to — never re-read the clock here, or a
      // commit racing midnight could book this day's reps under the next
      dateKey: dayRef.current,
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ff:practice-updated'));
    }

    if (next === 0) {
      // Completion ALWAYS wins at zero (§2.5) — even though 95 % 19 === 0.
      if (settingsRef.current.finishSound) playCompletion();
      fireCue('completion');
      vibrate([30, 60, 30]);
      setLiveMessage(fillTemplate(locale, dict.counter.srDone, { t }));
      // The run is finished: release the microphone, however this last
      // count was made (a hold, a tap or a spoken repetition).
      stopMic();
    } else if (z > 0 && completed % z === 0) {
      if (settingsRef.current.stepSound) playMilestone();
      fireCue('milestone');
      // milestone + the new remaining count, both announced (§4.3)
      setLiveMessage(
        `${fillTemplate(locale, dict.counter.srMile, { k: completed })} — ${fillTemplate(
          locale,
          dict.counter.srCount,
          { n: next },
        )}`,
      );
    } else {
      setLiveMessage(fillTemplate(locale, dict.counter.srCount, { n: next }));
    }
  }, [dict, fireCue, locale, rolloverIfNewDay, stopMic, vibrate]);

  /** HOLDING/ARMED --PRESS_END--> IDLE|DONE (counts iff armed — D3). */
  const pressEnd = useCallback(
    (pointerId: number) => {
      if (activePointerRef.current !== pointerId) return; // not our pointer
      activePointerRef.current = null;
      const releaseAt = performance.now();
      lastReleaseRef.current = releaseAt; // the debounce clock (every release)
      const wasArmed = holdRef.current === 'armed';
      if (wasArmed) {
        // TAP TIMING: the configured hold window IS the "saying it" time;
        // anything held beyond it counts as pause, as does the quiet gap
        // since the previous COUNTED release (the breathing space) — an
        // accidental brush of the dial never truncates the measured pause.
        const heldSec = (releaseAt - t0Ref.current) / 1000;
        const dwell = settingsRef.current.dwellSec;
        const speechSec = dwell > 0 ? Math.min(dwell, heldSec) : heldSec;
        const prevCounted = lastCountedReleaseRef.current;
        pendingTimingRef.current = {
          speechSec,
          extraSec: Math.max(0, heldSec - speechSec),
          gapBeforeSec: prevCounted > 0 ? Math.max(0, (t0Ref.current - prevCounted) / 1000) : 0,
        };
      }
      holdRef.current = 'idle';
      clearHoldTimers();
      paintRing(0); // ring empties either way
      setHold('idle');
      if (wasArmed) {
        commit(); // deliberate release after the full dwell = ONE
        // stamp AFTER commit: if commit just rolled the day over (and zeroed
        // the pause clock), this release still anchors the new day's chain
        lastCountedReleaseRef.current = releaseAt;
      }
      /* early release (HOLDING): counts NOTHING — never an error tone */
    },
    [clearHoldTimers, commit, paintRing],
  );

  /** ABORT (pointercancel / blur / tab hidden / Escape): never counts. */
  const abort = useCallback(() => {
    if (activePointerRef.current === null) return; // nothing in flight
    activePointerRef.current = null;
    holdRef.current = 'idle';
    clearHoldTimers();
    paintRing(0);
    setHold('idle'); // accuracy over convenience (FR-44.6)
  }, [clearHoldTimers, paintRing]);

  /* ---- mount: storage + reduce-motion + global abort listeners ---- */
  useEffect(() => {
    // Rehydrate settings (localStorage) + today's in-progress count —
    // client-only, after mount: the server shell showed the defaults.
    // A count saved on an earlier day comes back null → fresh at target.
    const loaded = loadCounterSettings();
    setSettings(loaded);
    settingsRef.current = loaded;
    const today = dayKey();
    dayRef.current = today;
    const savedCount = loadCounterCount(loaded.target, today);
    const n = savedCount ?? loaded.target;
    setRemaining(n);
    remainingRef.current = n;

    // OS reduce-motion — the matchMedia side of the CSS kill-switch.
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReduceMotion(mq.matches);
    reduceRef.current = mq.matches;
    const onMq = (e: MediaQueryListEvent) => setReduceMotion(e.matches);
    mq.addEventListener?.('change', onMq);

    // System interruptions abort the hold with no count (FR-44.6).
    // Coming BACK is the day-rollover moment: an installed app resumed
    // from memory on a later day must not carry a stale half-count.
    const onBlur = () => abort();
    const onVisibility = () => {
      if (document.hidden) abort();
      else rolloverIfNewDay();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') abort();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keydown', onKey);

    // Minute watch: the wake lock below keeps the screen on, so a device
    // left on the nightstand never fires visibilitychange — without this,
    // yesterday's dial (or its DONE caption) would still be showing at 6 am.
    const dayWatch = window.setInterval(rolloverIfNewDay, 60_000);

    return () => {
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKey);
      window.clearInterval(dayWatch);
      // no timers left running after unmount (FR-49.3)
      clearHoldTimers();
      if (cueTimerRef.current !== null) window.clearTimeout(cueTimerRef.current);
    };
  }, [abort, clearHoldTimers, rolloverIfNewDay]);

  /* ---- input handlers (FR-44.4/44.5 — Pointer Events + Space) ---- */

  const onPointerDown = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (!e.isPrimary) return; // ignore additional simultaneous touches
      if (e.pointerType === 'mouse' && e.button !== 0) return; // primary only
      e.preventDefault(); // no scroll/selection/synthetic click (FR-44.5)
      try {
        e.currentTarget.setPointerCapture(e.pointerId); // drift-forgiving
      } catch {
        /* capture unsupported — the hold still works */
      }
      pressStart(e.pointerId);
    },
    [pressStart],
  );

  const onPointerUp = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      e.preventDefault();
      pressEnd(e.pointerId); // the deliberate release
    },
    [pressEnd],
  );

  const onPointerCancel = useCallback(() => abort(), [abort]);

  /** Losing capture mid-hold (system stole the pointer) is an ABORT. */
  const onLostPointerCapture = useCallback(
    (e: React.PointerEvent<HTMLButtonElement>) => {
      if (activePointerRef.current === e.pointerId) abort();
    },
    [abort],
  );

  const onKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.code === 'Space') {
        e.preventDefault(); // Space must never scroll the page (FR-44.4)
        if (!e.repeat) pressStart(KEYBOARD_POINTER); // auto-repeat ignored
      } else if (e.code === 'Enter') {
        // Enter is deliberately RESERVED (spec §2.6): a full tap-equivalent
        // would allow an accidental instant count — Space is the hold key.
        e.preventDefault();
      }
    },
    [pressStart],
  );

  const onKeyUp = useCallback(
    (e: React.KeyboardEvent<HTMLButtonElement>) => {
      if (e.code === 'Space') {
        e.preventDefault(); // suppress the button's synthetic click
        pressEnd(KEYBOARD_POINTER);
      }
    },
    [pressEnd],
  );

  /** A long-press must never pop the OS context menu (FR-44.5). */
  const onContextMenu = useCallback((e: React.MouseEvent) => {
    e.preventDefault();
  }, []);

  /* ---- settings actions (FR-43) ---- */

  /** Persist a settings patch (localStorage — FR-47.1). */
  const applySettings = useCallback((patch: Partial<CounterSettings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      settingsRef.current = next;
      saveCounterSettings(next);
      return next;
    });
  }, []);

  /** TARGET_CHANGE: N := T, back to IDLE, no sound (FR-43.2, §2.3). */
  const setTarget = useCallback(
    (t: number) => {
      abort(); // a live hold is safely cancelled — never counts
      const clamped = clamp(Math.round(t), TARGET_MIN, TARGET_MAX);
      applySettings({ target: clamped });
      remainingRef.current = clamped;
      setRemaining(clamped);
      saveCounterCount(clamped, dayRef.current);
      runStartRef.current = null;
      lastCommitRef.current = null; // a new target = a fresh run + pace chain
      lastCountedReleaseRef.current = 0;
      setCue('');
      setLiveMessage('');
    },
    [abort, applySettings],
  );

  /** Dwell change does NOT reset the count (FR-43.3). */
  const setDwell = useCallback(
    (s: number) => {
      const stepped = clamp(Math.round(s * 2) / 2, DWELL_MIN, DWELL_MAX);
      applySettings({ dwellSec: stepped });
    },
    [applySettings],
  );

  /** Z stepper, 1–19 (Decision D2): the N of "Sound each N mentions". */
  const stepZ = useCallback(
    (delta: number) => {
      applySettings({
        zInterval: clamp(settingsRef.current.zInterval + delta, Z_MIN, Z_MAX),
      });
    },
    [applySettings],
  );

  const toggleFinishSound = useCallback(
    () => applySettings({ finishSound: !settingsRef.current.finishSound }),
    [applySettings],
  );
  const toggleStepSound = useCallback(
    () => applySettings({ stepSound: !settingsRef.current.stepSound }),
    [applySettings],
  );
  /** The N of "Vibrate each N mentions", 1–19. */
  const stepHaptic = useCallback(
    (delta: number) => {
      applySettings({
        hapticInterval: clamp(settingsRef.current.hapticInterval + delta, Z_MIN, Z_MAX),
      });
    },
    [applySettings],
  );
  const toggleHaptic = useCallback(
    () => applySettings({ hapticOn: !settingsRef.current.hapticOn }),
    [applySettings],
  );
  /** SOUNDTRACK_CHANGE: 0 = off, 1–6 = the looped ambient track. */
  const setSoundtrack = useCallback(
    (n: number) => applySettings({ soundtrack: clamp(Math.round(n), 0, 6) }),
    [applySettings],
  );
  const setSoundtrackVol = useCallback(
    (v: number) => applySettings({ soundtrackVol: clamp(v, 0, 1) }),
    [applySettings],
  );
  /** Mic sensitivity: applies live to a running Listen session. */
  const setMicSensitivity = useCallback(
    (v: number) => {
      const s = clamp(v, 0, 1);
      applySettings({ micSensitivity: s });
      voiceRef.current?.setSensitivity(s);
    },
    [applySettings],
  );

  /* ---- the ambient soundtrack element: created on selection, looped,
     replaced on change, paused on unmount. play() can be autoplay-blocked
     before any gesture — pressStart retries on the next hold. ---- */
  useEffect(() => {
    const n = settings.soundtrack;
    if (!n) return; // Off — the previous effect's cleanup already faded it out
    const audio = new Audio(`/soundtracks/track-${String(n).padStart(2, '0')}.mp3`);
    audio.loop = true; // seamless: the tracks are exactly periodic end-to-start
    audio.preload = 'auto';
    audio.volume = 0; // fade in from silence (no abrupt start)
    trackRef.current = audio;
    void audio
      .play()
      .then(() => fadeAudio(audio, settingsRef.current.soundtrackVol, 1800))
      .catch(() => undefined); // autoplay-blocked → pressStart retries the fade-in
    return () => {
      trackRef.current = null;
      fadeAudio(audio, 0, 600, () => {
        audio.pause();
        audio.src = '';
      });
    };
  }, [settings.soundtrack, fadeAudio]);

  /* live soundtrack volume while dragging the slider (cancel any in-flight fade) */
  useEffect(() => {
    const a = trackRef.current as (HTMLAudioElement & { _fade?: number }) | null;
    if (a) {
      if (a._fade) {
        clearInterval(a._fade);
        a._fade = undefined;
      }
      a.volume = settings.soundtrackVol;
    }
  }, [settings.soundtrackVol]);

  /* mobile detection (after mount): iOS ignores programmatic media volume, so
     the volume slider is hidden there (and on Android per owner request). */
  useEffect(() => {
    const ua = navigator.userAgent || '';
    const ios =
      /iphone|ipad|ipod/i.test(ua) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    setIsMobile(ios || /android/i.test(ua));
  }, []);

  /* portrait lock where the platform allows it (Android standalone/fullscreen);
     iOS exposes no lock API — the CSS landscape veil covers those devices. */
  useEffect(() => {
    const orient = screen.orientation as
      | (ScreenOrientation & { lock?: (o: string) => Promise<void>; unlock?: () => void })
      | undefined;
    try {
      void orient?.lock?.('portrait').catch(() => undefined);
    } catch {
      /* unsupported — fine */
    }
    return () => {
      try {
        orient?.unlock?.();
      } catch {
        /* noop */
      }
    };
  }, []);

  /* keep the screen awake while the counter is open; re-acquire on return
     (wake locks drop when the tab is hidden). Silent no-op where unsupported. */
  useEffect(() => {
    const nav = navigator as Navigator & {
      wakeLock?: { request: (t: 'screen') => Promise<{ release: () => Promise<void> }> };
    };
    let sentinel: { release: () => Promise<void> } | null = null;
    const acquire = async () => {
      try {
        if (nav.wakeLock && document.visibilityState === 'visible') {
          sentinel = await nav.wakeLock.request('screen');
        }
      } catch {
        /* denied / unsupported → the screen may dim, but nothing breaks */
      }
    };
    const onVis = () => {
      if (document.visibilityState === 'visible') void acquire();
    };
    void acquire();
    document.addEventListener('visibilitychange', onVis);
    return () => {
      document.removeEventListener('visibilitychange', onVis);
      try {
        void sentinel?.release();
      } catch {
        /* already released */
      }
    };
  }, []);

  /** LISTEN MODE: each detected spoken repetition routes through the SAME
      commit() as a hold — so gap seconds, history, chimes, and the pace
      graph all record identically. Auto-stops on completion (commit()
      releases the mic whichever input made the last count). */
  const toggleMic = useCallback(async () => {
    if (voiceRef.current) {
      stopMic();
      return;
    }
    setMicErr(false);
    ensureAudio(); // the button tap is our gesture: unlock chimes too
    try {
      const handle = await startVoiceCounter({
        sensitivity: settingsRef.current.micSensitivity,
        onUtterance: (u) => {
          rolloverIfNewDay(); // a repetition heard on a new day starts it fresh
          if (activePointerRef.current !== null) return; // a manual hold owns this count
          if (remainingRef.current <= 0) return; // done — inert
          // LISTEN TIMING: spoken span vs the silence that preceded it
          pendingTimingRef.current = {
            speechSec: u.speechSec,
            extraSec: 0,
            gapBeforeSec: u.silenceSec,
          };
          commit(); // the last count releases the mic itself
        },
      });
      voiceRef.current = handle;
      setMicOn(true);
    } catch (err) {
      setMicOn(false);
      // no device at all: show the "No microphone found" bar instead
      if (err instanceof DOMException && err.name === 'NotFoundError') setNoMic(true);
      else setMicErr(true); // denied / insecure context
    }
  }, [commit, rolloverIfNewDay, stopMic]);

  /** The (i) privacy note beside the mic button (plain UI disclosure). */
  const toggleMicInfo = useCallback(() => setMicInfoOpen((v) => !v), []);

  /* is there a microphone? Checked after mount (never prompts), and again
     whenever a device is plugged in or out */
  useEffect(() => {
    let live = true;
    const check = () => {
      void hasMicrophone().then((has) => {
        if (!live) return;
        setNoMic(!has);
        if (has) setMicErr(false);
      });
    };
    check();
    const unwatch = watchMicrophones(check);
    return () => {
      live = false;
      unwatch();
    };
  }, []);

  /* release the microphone if the user leaves the screen */
  useEffect(() => {
    return () => {
      voiceRef.current?.stop();
      voiceRef.current = null;
    };
  }, []);

  /* ---- the post-session journal (text + an explicitly recorded clip) ---- */

  /** Load today's saved note + clip once, after mount. */
  useEffect(() => {
    const key = dayKey();
    setJournalText(loadJournalText(key));
    let revoked = false;
    let url: string | null = null;
    void loadJournalClip(key).then((blob) => {
      // day guard: a rollover racing this read must win (mount at 23:59:59)
      if (!blob || revoked || dayRef.current !== key) return;
      url = URL.createObjectURL(blob);
      setJournalClipUrl(url);
    });
    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  /** Type into the journal — saved to today's record as you go. */
  const updateJournal = useCallback(
    (text: string) => {
      // Past midnight the textarea still shows YESTERDAY's note — saving it
      // under today's key would duplicate it into the new day. Roll over
      // instead (the panel re-renders with today's empty note) and drop
      // this one keystroke.
      if (rolloverIfNewDay()) return;
      setJournalText(text);
      saveJournalText(dayRef.current, text); // dayRef, not the clock: no midnight race
    },
    [rolloverIfNewDay],
  );

  /** Start/stop the journal recording (a separate, deliberate capture). */
  const toggleJournalRecording = useCallback(async () => {
    const rec = recRef.current;
    if (rec && rec.state === 'recording') {
      rec.stop();
      return;
    }
    // a new day: swap the panel over first; the user re-presses to record
    if (rolloverIfNewDay()) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      // A recording belongs to the day it STARTED on — a clip begun at 23:58
      // and stopped at 00:01 files under yesterday, where the sitting was.
      const startDay = dayRef.current;
      mr.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); // release the mic at once
        recRef.current = null;
        setJournalRecording(false);
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        void saveJournalClip(startDay, blob);
        // only show it if the panel still displays that day
        if (dayRef.current === startDay) {
          setJournalClipUrl((prev) => {
            if (prev) URL.revokeObjectURL(prev);
            return URL.createObjectURL(blob);
          });
        }
      };
      recRef.current = mr;
      mr.start();
      setJournalRecording(true);
    } catch {
      setJournalRecording(false); // denied / unsupported → stay quiet
    }
  }, [rolloverIfNewDay]);

  /** Discard today's journal clip. */
  const deleteJournalRecording = useCallback(() => {
    // past midnight the shown clip is yesterday's — swap the panel instead
    // of deleting today's (possibly different) stored clip
    if (rolloverIfNewDay()) return;
    void deleteJournalClip(dayRef.current); // dayRef, not the clock: no midnight race
    setJournalClipUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, [rolloverIfNewDay]);

  /* stop any journal recording if the user leaves the screen */
  useEffect(() => {
    return () => {
      const mr = recRef.current;
      if (mr && mr.state === 'recording') mr.stop();
    };
  }, []);

  /** RESTART: N := T, ring empty, IDLE, NO sound — begins a fresh run. */
  const reset = useCallback(() => {
    abort();
    const t = settingsRef.current.target;
    remainingRef.current = t;
    setRemaining(t);
    saveCounterCount(t, dayRef.current);
    runStartRef.current = null;
    lastCommitRef.current = null;
    lastCountedReleaseRef.current = 0;
    setCue('');
    setLiveMessage('');
  }, [abort]);

  /* ---- derived view state ---- */
  const uiState: CounterUiState = remaining === 0 ? 'done' : hold;
  const stateWord =
    uiState === 'idle'
      ? dict.counter.holdToCount
      : uiState === 'holding'
        ? dict.counter.holding
        : uiState === 'armed'
          ? dict.counter.armed
          : ''; // DONE: the caption block below the circle takes over

  return {
    uiState,
    remaining,
    remainingDisplay: formatNumber(locale, remaining),
    settings,
    targetReadout: formatNumber(locale, settings.target),
    dwellReadout:
      settings.dwellSec === 0
        ? dict.counter.dwellTap
        : fillTemplate(locale, dict.counter.dwellValue, { s: settings.dwellSec }),
    zReadout: formatNumber(locale, settings.zInterval),
    zUnit: settings.zInterval === 1 ? dict.counter.eachSoundAfterOne : dict.counter.eachSoundAfter,
    hapticReadout: formatNumber(locale, settings.hapticInterval),
    hapticUnit:
      settings.hapticInterval === 1
        ? dict.counter.eachVibrateAfterOne
        : dict.counter.eachVibrateAfter,
    quickChips: QUICK_TARGETS.map((value) => ({
      value,
      label: formatNumber(locale, value),
      isOn: settings.target === value,
    })),
    stateWord,
    doneSaidText: fillTemplate(locale, dict.counter.doneSaid, {
      t: settings.target,
    }),
    targetFraction: (settings.target - TARGET_MIN) / (TARGET_MAX - TARGET_MIN),
    dwellFraction: (settings.dwellSec - DWELL_MIN) / (DWELL_MAX - DWELL_MIN),
    cue,
    reduceMotion,
    liveMessage,
    ringRef,
    sceneRef,
    onPointerDown,
    onPointerUp,
    onPointerCancel,
    onLostPointerCapture,
    onKeyDown,
    onKeyUp,
    onContextMenu,
    setTarget,
    setDwell,
    stepZ,
    stepHaptic,
    toggleFinishSound,
    toggleStepSound,
    toggleHaptic,
    setSoundtrack,
    setSoundtrackVol,
    reset,
    // volume is user-hardware-controlled on iOS (programmatic volume is a
    // no-op there), so the slider only shows on desktop with a track playing
    showVolumeSlider: settings.soundtrack !== 0 && !isMobile,
    micOn,
    micErr,
    noMic,
    toggleMic,
    micInfoOpen,
    toggleMicInfo,
    setMicSensitivity,
    journalText,
    journalClipUrl,
    journalRecording,
    updateJournal,
    toggleJournalRecording,
    deleteJournalRecording,
  };
}
