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
 * sessionStorage; both touched only after mount (static-export-safe —
 * the server render is the stable default shell, the FeastBand pattern).
 */
import { useCallback, useEffect, useRef, useState } from 'react';
import { ensureAudio, playCompletion, playMilestone, playTick } from '@/lib/chime';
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
import { startVoiceCounter } from '@/lib/voice-counter';
import type { VoiceCounterHandle } from '@/lib/voice-counter';
import { fillTemplate, formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Locale } from '@/i18n/config';
import {
  DWELL_MAX,
  DWELL_MIN,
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
  const armTimerRef = useRef<number | null>(null);
  const rafRef = useRef<number | null>(null);
  const cueTimerRef = useRef<number | null>(null);
  const ringRef = useRef<SVGCircleElement>(null);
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

  /* ------------------------------------------------------------------ */
  /* The state machine (counter-spec §2.3 transition table)              */
  /* ------------------------------------------------------------------ */

  /** IDLE --PRESS_START--> HOLDING (guards: N>0, single pointer, debounce). */
  const pressStart = useCallback(
    (pointerId: number) => {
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
    [fadeAudio, paintRing, vibrate],
  );

  /** The COMMIT action — the one and only place a count registers (D3). */
  const commit = useCallback(() => {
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
    saveCounterCount(next); // survive an accidental reload (FR-47.2)

    const completed = t - next;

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
    });
    if (typeof window !== 'undefined') {
      window.dispatchEvent(new CustomEvent('ff:practice-updated'));
    }

    if (next === 0) {
      // Completion ALWAYS wins at zero (§2.5) — even though 95 % 19 === 0.
      if (settingsRef.current.soundOn) playCompletion();
      fireCue('completion');
      vibrate([30, 60, 30]);
      setLiveMessage(fillTemplate(locale, dict.counter.srDone, { t }));
    } else if (z > 0 && completed % z === 0) {
      if (settingsRef.current.soundOn) playMilestone();
      fireCue('milestone');
      vibrate(20);
      // milestone + the new remaining count, both announced (§4.3)
      setLiveMessage(
        `${fillTemplate(locale, dict.counter.srMile, { k: completed })} — ${fillTemplate(
          locale,
          dict.counter.srCount,
          { n: next },
        )}`,
      );
    } else {
      // the optional secondary sound: a soft tick on every ordinary count
      // (milestone/completion counts already ring their own chime)
      if (settingsRef.current.soundOn && settingsRef.current.tickOn) playTick();
      setLiveMessage(fillTemplate(locale, dict.counter.srCount, { n: next }));
    }
  }, [dict, fireCue, locale, vibrate]);

  /** HOLDING/ARMED --PRESS_END--> IDLE|DONE (counts iff armed — D3). */
  const pressEnd = useCallback(
    (pointerId: number) => {
      if (activePointerRef.current !== pointerId) return; // not our pointer
      activePointerRef.current = null;
      const releaseAt = performance.now();
      const prevRelease = lastReleaseRef.current; // BEFORE we overwrite it
      lastReleaseRef.current = releaseAt;
      const wasArmed = holdRef.current === 'armed';
      if (wasArmed) {
        // TAP TIMING: the configured hold window IS the "saying it" time;
        // anything held beyond it counts as pause, as does the quiet gap
        // since the previous release (the breathing space).
        const heldSec = (releaseAt - t0Ref.current) / 1000;
        const dwell = settingsRef.current.dwellSec;
        const speechSec = dwell > 0 ? Math.min(dwell, heldSec) : heldSec;
        pendingTimingRef.current = {
          speechSec,
          extraSec: Math.max(0, heldSec - speechSec),
          gapBeforeSec: prevRelease > 0 ? Math.max(0, (t0Ref.current - prevRelease) / 1000) : 0,
        };
      }
      holdRef.current = 'idle';
      clearHoldTimers();
      paintRing(0); // ring empties either way
      setHold('idle');
      if (wasArmed) commit(); // deliberate release after the full dwell = ONE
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
    // Rehydrate settings (localStorage) + in-progress count (session) —
    // client-only, after mount: the server shell showed the defaults.
    const loaded = loadCounterSettings();
    setSettings(loaded);
    settingsRef.current = loaded;
    const savedCount = loadCounterCount(loaded.target);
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
    const onBlur = () => abort();
    const onVisibility = () => {
      if (document.hidden) abort();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') abort();
    };
    window.addEventListener('blur', onBlur);
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('keydown', onKey);

    return () => {
      mq.removeEventListener?.('change', onMq);
      window.removeEventListener('blur', onBlur);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('keydown', onKey);
      // no timers left running after unmount (FR-49.3)
      clearHoldTimers();
      if (cueTimerRef.current !== null) window.clearTimeout(cueTimerRef.current);
    };
  }, [abort, clearHoldTimers]);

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
      saveCounterCount(clamped);
      runStartRef.current = null;
      lastCommitRef.current = null; // a new target = a fresh run + pace chain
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

  /** Z stepper: 0 = off, else 1–19 (Decision D2). */
  const stepZ = useCallback(
    (delta: number) => {
      applySettings({
        zInterval: clamp(settingsRef.current.zInterval + delta, Z_MIN, Z_MAX),
      });
    },
    [applySettings],
  );

  const toggleSound = useCallback(
    () => applySettings({ soundOn: !settingsRef.current.soundOn }),
    [applySettings],
  );
  const toggleHaptic = useCallback(
    () => applySettings({ hapticOn: !settingsRef.current.hapticOn }),
    [applySettings],
  );
  const toggleTick = useCallback(
    () => applySettings({ tickOn: !settingsRef.current.tickOn }),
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

  /** Stop Listen mode and release the microphone. */
  const stopMic = useCallback(() => {
    voiceRef.current?.stop();
    voiceRef.current = null;
    setMicOn(false);
  }, []);

  /** LISTEN MODE: each detected spoken repetition routes through the SAME
      commit() as a hold — so gap seconds, history, chimes, and the pace
      graph all record identically. Auto-stops on completion. */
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
          if (activePointerRef.current !== null) return; // a manual hold owns this count
          if (remainingRef.current <= 0) return; // done — inert
          // LISTEN TIMING: spoken span vs the silence that preceded it
          pendingTimingRef.current = {
            speechSec: u.speechSec,
            extraSec: 0,
            gapBeforeSec: u.silenceSec,
          };
          commit();
          if (remainingRef.current <= 0) stopMic(); // completion → release the mic
        },
      });
      voiceRef.current = handle;
      setMicOn(true);
    } catch {
      setMicErr(true); // denied / no device / insecure context
      setMicOn(false);
    }
  }, [commit, stopMic]);

  /** The (i) privacy note beside the mic button (plain UI disclosure). */
  const toggleMicInfo = useCallback(() => setMicInfoOpen((v) => !v), []);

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
      if (!blob || revoked) return;
      url = URL.createObjectURL(blob);
      setJournalClipUrl(url);
    });
    return () => {
      revoked = true;
      if (url) URL.revokeObjectURL(url);
    };
  }, []);

  /** Type into the journal — saved to today's record as you go. */
  const updateJournal = useCallback((text: string) => {
    setJournalText(text);
    saveJournalText(dayKey(), text);
  }, []);

  /** Start/stop the journal recording (a separate, deliberate capture). */
  const toggleJournalRecording = useCallback(async () => {
    const rec = recRef.current;
    if (rec && rec.state === 'recording') {
      rec.stop();
      return;
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mr = new MediaRecorder(stream);
      const chunks: BlobPart[] = [];
      mr.ondataavailable = (e) => {
        if (e.data.size) chunks.push(e.data);
      };
      mr.onstop = () => {
        stream.getTracks().forEach((t) => t.stop()); // release the mic at once
        recRef.current = null;
        setJournalRecording(false);
        const blob = new Blob(chunks, { type: mr.mimeType || 'audio/webm' });
        void saveJournalClip(dayKey(), blob);
        setJournalClipUrl((prev) => {
          if (prev) URL.revokeObjectURL(prev);
          return URL.createObjectURL(blob);
        });
      };
      recRef.current = mr;
      mr.start();
      setJournalRecording(true);
    } catch {
      setJournalRecording(false); // denied / unsupported → stay quiet
    }
  }, []);

  /** Discard today's journal clip. */
  const deleteJournalRecording = useCallback(() => {
    void deleteJournalClip(dayKey());
    setJournalClipUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return null;
    });
  }, []);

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
    saveCounterCount(t);
    runStartRef.current = null;
    lastCommitRef.current = null;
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
    zReadout:
      settings.zInterval === 0
        ? dict.counter.chimeOff
        : formatNumber(locale, settings.zInterval),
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
    toggleSound,
    toggleHaptic,
    toggleTick,
    setSoundtrack,
    setSoundtrackVol,
    reset,
    // volume is user-hardware-controlled on iOS (programmatic volume is a
    // no-op there), so the slider only shows on desktop with a track playing
    showVolumeSlider: settings.soundtrack !== 0 && !isMobile,
    micOn,
    micErr,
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
