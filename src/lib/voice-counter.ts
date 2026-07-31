/**
 * Lostland — client-side voice repetition counter for the Transcendental dial.
 *
 * Counts UTTERANCES (bursts of speech separated by silence) — no speech-to-
 * text, no network: getUserMedia → AnalyserNode → an RMS loop, entirely in
 * the page. Each detected utterance fires onUtterance(), which the counter
 * routes through its normal COMMIT path, so per-repetition gap seconds,
 * daily history, chimes, and the pace graph all keep working unchanged.
 *
 * Detection: an adaptive noise floor (EMA updated only during silence);
 * "speaking" starts when RMS clears the enter threshold, ends after ~650 ms
 * back under the exit threshold. An utterance counts when its voiced span is
 * 220 ms – 8 s, with a 900 ms refractory so one recitation never double-fires.
 * echoCancellation/noiseSuppression are requested so the app's own soundtrack
 * and chimes mostly cancel out of the mic signal.
 *
 * Pure browser helper — no React (logic stays out of components).
 */

export interface VoiceCounterHandle {
  /** Stop listening: ends the loop, releases the microphone, closes audio. */
  stop: () => void;
  /** Live sensitivity update (0 = out-loud only, 1 = whisper). */
  setSensitivity: (s: number) => void;
}

/** One detected repetition: how long it was spoken, and the silence before it. */
export interface Utterance {
  speechSec: number;
  /** Silence since the previous utterance ended (0 for the first). */
  silenceSec: number;
}

const TICK_MS = 50;
const END_SILENCE_MS = 650;
const MIN_UTTER_MS = 220;
const MAX_UTTER_MS = 8000;
const REFRACTORY_MS = 900;

/**
 * Start listening. Rejects if the user denies the permission or no mic
 * exists — the caller shows its "unavailable" state and stays off.
 */
export async function startVoiceCounter(opts: {
  onUtterance: (u: Utterance) => void;
  /** 0 = only a clear out-loud voice, 1 = picks up a whisper. */
  sensitivity?: number;
}): Promise<VoiceCounterHandle> {
  const stream = await navigator.mediaDevices.getUserMedia({
    audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
  });

  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  const Ctor = w.AudioContext ?? w.webkitAudioContext;
  if (!Ctor) {
    stream.getTracks().forEach((t) => t.stop());
    throw new Error('WebAudio unavailable');
  }
  const ctx = new Ctor();
  await ctx.resume().catch(() => undefined);
  const source = ctx.createMediaStreamSource(stream);
  const analyser = ctx.createAnalyser();
  analyser.fftSize = 2048;
  source.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);

  let floor = 0.01; // adaptive noise floor (RMS), learned during silence
  let speaking = false;
  let speechStart = 0;
  let lastAbove = 0;
  let lastCount = 0;
  let lastUtterEnd = 0; // end of the previous utterance → silence between reps

  // Sensitivity → thresholds. High sensitivity sits just above the room's
  // noise floor (a whisper counts); low sensitivity demands a clear voice.
  let sens = Math.min(1, Math.max(0, opts.sensitivity ?? 0.5));
  let enterMult = 0;
  let enterAdd = 0;
  const applySens = () => {
    enterMult = 4.2 - 2.4 * sens; // 4.2 (strict) … 1.8 (permissive)
    enterAdd = 0.03 - 0.026 * sens; // 0.030 … 0.004 RMS above the floor
  };
  applySens();

  const timer = window.setInterval(() => {
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length);
    const now = performance.now();
    const enter = Math.max(floor * enterMult, floor + enterAdd);
    const exit = Math.max(floor * (enterMult * 0.6), floor + enterAdd * 0.5);

    if (!speaking) {
      if (rms > enter) {
        speaking = true;
        speechStart = now;
        lastAbove = now;
      } else {
        floor = floor * 0.98 + rms * 0.02; // adapt to the room, silence only
      }
    } else {
      if (rms > exit) lastAbove = now;
      if (now - lastAbove > END_SILENCE_MS) {
        const voicedMs = lastAbove - speechStart;
        speaking = false;
        if (
          voicedMs >= MIN_UTTER_MS &&
          voicedMs <= MAX_UTTER_MS &&
          now - lastCount > REFRACTORY_MS
        ) {
          lastCount = now;
          // silence BEFORE this repetition = quiet since the last one ended
          const silenceMs = lastUtterEnd > 0 ? Math.max(0, speechStart - lastUtterEnd) : 0;
          lastUtterEnd = lastAbove;
          opts.onUtterance({ speechSec: voicedMs / 1000, silenceSec: silenceMs / 1000 });
        } else {
          lastUtterEnd = lastAbove; // ignored blip — still resets the silence clock
        }
      }
    }
  }, TICK_MS);

  return {
    setSensitivity: (s: number) => {
      sens = Math.min(1, Math.max(0, s));
      applySens();
    },
    stop: () => {
      clearInterval(timer);
      try {
        source.disconnect();
      } catch {
        /* already gone */
      }
      stream.getTracks().forEach((t) => t.stop());
      void ctx.close().catch(() => undefined);
    },
  };
}
