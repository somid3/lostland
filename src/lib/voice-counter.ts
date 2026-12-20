/**
 * Lostland — client-side voice repetition counter for the Transcendental dial.
 *
 * Counts UTTERANCES (bursts of speech separated by silence) — no speech-to-
 * text, no network: getUserMedia → AnalyserNode → an RMS loop, entirely in
 * the page. Each detected utterance fires onUtterance(), which the counter
 * routes through its normal COMMIT path, so per-repetition gap seconds,
 * daily history, chimes, and the pace graph all keep working unchanged.
 *
 * Detection, three independent gates (a repetition must pass all):
 *   LEVEL    — RMS must clear BOTH the adaptive noise floor (EMA learned
 *              during silence) and an ABSOLUTE threshold set by the
 *              sensitivity slider. autoGainControl stays ON deliberately:
 *              iOS forces it at the hardware level anyway, and on the
 *              platforms that honor constraints it normalizes speech to a
 *              predictable capture level — which is what makes an absolute
 *              bar meaningful at all (raw un-AGC'd levels are whatever the
 *              OS input-gain slider happens to be). The bar is set LOW on
 *              purpose: its job is to stop murmurs and rustle, not to
 *              separate whisper from voice — AGC compresses that gap.
 *   DURATION — the voiced span is 220 ms – 8 s, with a 900 ms refractory
 *              so one recitation never double-fires.
 *   VOICING  — the real whisper/voice discriminator, engaged at low
 *              sensitivity ("Out loud"): the utterance must be VOICED.
 *              Spoken vowels carry harmonic energy at 75–500 Hz; a whisper
 *              is unvoiced hiss with its energy at 1.5–7 kHz. The band
 *              RATIO is gain-independent — the one test AGC cannot defeat.
 *              Relaxed to nothing as the slider moves toward "Whisper".
 *
 * PAUSE TIMING: silenceSec measures quiet between COUNTED repetitions.
 * Rejected blips (a breath, a cough, a rustle, a too-quiet whisper) do NOT
 * reset the silence clock — a 20 s meditation pause is reported as 20 s,
 * not as "1 s since the last breath".
 *
 * echoCancellation/noiseSuppression are requested so the app's own
 * soundtrack and chimes mostly cancel out of the mic signal.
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
  /** Silence since the previous COUNTED utterance ended (0 for the first). */
  silenceSec: number;
}

const TICK_MS = 50;
const END_SILENCE_MS = 650;
const MIN_UTTER_MS = 220;
const MAX_UTTER_MS = 8000;
const REFRACTORY_MS = 900;

/**
 * Absolute RMS bar, interpolated on a dB scale between the slider's ends:
 * "Out loud" (0) ≈ −28 dBFS, "Whisper" (1) ≈ −46 dBFS. Post-AGC speech
 * sits well above the loud end; the bar filters murmur/rustle and leaves
 * whisper-vs-voice to the voicing gate (level alone can't separate them
 * once AGC has compressed the difference).
 */
const ABS_RMS_LOUD = 0.04;
const ABS_RMS_WHISPER = 0.005;

/** Voiced (harmonic) band vs whisper (hiss) band, Hz. */
const VOICED_LO_HZ = 75;
const VOICED_HI_HZ = 500;
const HISS_LO_HZ = 1500;
const HISS_HI_HZ = 7000;
/** A tick is "voiced" when the voiced band carries this multiple of the
    hiss band's per-bin power. Vowels exceed it easily; whispers never do. */
const VOICED_BAND_RATIO = 2;
/** Sensitivity below which the voicing gate engages (fades linearly to 0). */
const VOICING_GATE_BELOW = 0.6;
/** Voiced-tick fraction demanded at sensitivity 0 (spoken speech ≈ 0.5–0.9). */
const VOICED_FRAC_AT_ZERO = 0.45;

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
    // AGC deliberately ON (see header): it calibrates the absolute bar by
    // normalizing capture level across devices; whisper rejection is the
    // voicing gate's job, which the gain can't fool.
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
  // No spectral smoothing: voicedNow() must judge THIS tick, not a ~500 ms
  // EMA that would let a whisper's opening ticks inherit the pre-utterance
  // room spectrum (the default is 0.8).
  analyser.smoothingTimeConstant = 0;
  source.connect(analyser);
  const buf = new Float32Array(analyser.fftSize);
  const freq = new Float32Array(analyser.frequencyBinCount);

  // FFT bin ranges for the two voicing bands (bin 0 = DC, skipped).
  const binHz = ctx.sampleRate / analyser.fftSize;
  const voicedA = Math.max(1, Math.round(VOICED_LO_HZ / binHz));
  const voicedB = Math.round(VOICED_HI_HZ / binHz);
  const hissA = Math.round(HISS_LO_HZ / binHz);
  const hissB = Math.min(analyser.frequencyBinCount - 1, Math.round(HISS_HI_HZ / binHz));

  let floor = 0.01; // adaptive noise floor (RMS), learned during silence
  let speaking = false;
  let speechStart = 0;
  let lastAbove = 0;
  let lastCount = 0;
  let lastUtterEnd = 0; // end of the previous COUNTED utterance
  let speechTicks = 0; // ticks above the exit level within this utterance
  let voicedTicks = 0; // …of which the voiced band dominated

  // Sensitivity → thresholds. High sensitivity sits just above the room's
  // noise floor (a whisper counts); low sensitivity demands a clear voice.
  let sens = Math.min(1, Math.max(0, opts.sensitivity ?? 0.5));
  let enterMult = 0;
  let enterAdd = 0;
  let enterAbs = 0;
  let voicedNeed = 0;
  const applySens = () => {
    enterMult = 4.2 - 2.4 * sens; // 4.2 (strict) … 1.8 (permissive) × floor
    enterAdd = 0.03 - 0.026 * sens; // 0.030 … 0.004 RMS above the floor
    // dB-linear absolute bar: ABS_RMS_LOUD (out loud) … ABS_RMS_WHISPER (whisper)
    enterAbs = ABS_RMS_WHISPER * Math.pow(ABS_RMS_LOUD / ABS_RMS_WHISPER, 1 - sens);
    voicedNeed =
      sens >= VOICING_GATE_BELOW
        ? 0
        : VOICED_FRAC_AT_ZERO * (1 - sens / VOICING_GATE_BELOW);
  };
  applySens();

  /** Does the voiced band dominate the hiss band right now? (gain-free) */
  const voicedNow = (): boolean => {
    analyser.getFloatFrequencyData(freq); // dB per bin
    let lo = 0;
    for (let i = voicedA; i <= voicedB; i++) lo += Math.pow(10, freq[i] / 10);
    let hi = 0;
    for (let i = hissA; i <= hissB; i++) hi += Math.pow(10, freq[i] / 10);
    const loAvg = lo / (voicedB - voicedA + 1);
    const hiAvg = hi / (hissB - hissA + 1);
    return loAvg > hiAvg * VOICED_BAND_RATIO;
  };

  const timer = window.setInterval(() => {
    analyser.getFloatTimeDomainData(buf);
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length);
    const now = performance.now();
    const enter = Math.max(floor * enterMult, floor + enterAdd, enterAbs);
    const exit = Math.max(floor * (enterMult * 0.6), floor + enterAdd * 0.5, enterAbs * 0.5);

    if (!speaking) {
      if (rms > enter) {
        speaking = true;
        speechStart = now;
        lastAbove = now;
        speechTicks = 0;
        voicedTicks = 0;
      } else {
        // Adapt to the room — but only learn quickly from noise-like levels
        // near the current floor. Loud-but-sub-threshold sound (a whisper,
        // soft speech, a TV) must NOT ratchet the floor up and lock the
        // detector out; it barely moves the glacial path and the floor
        // recovers fast once real silence returns.
        floor =
          rms < floor * 2.5
            ? floor * 0.98 + rms * 0.02 // silence / steady room tone
            : floor * 0.999 + rms * 0.001; // sub-bar activity: ~20× slower
      }
    } else {
      if (rms > exit) {
        lastAbove = now;
        speechTicks++;
        // Always tallied (cheap), so a live sensitivity change mid-utterance
        // still judges the WHOLE utterance consistently at the end.
        if (voicedNow()) voicedTicks++;
      }
      // A "speech" span already longer than the longest possible repetition
      // is steady NOISE (a fan, traffic) that cleared the thresholds. Learn
      // it into the floor (slow path) so the thresholds climb above it and
      // the detector frees itself — without this, sustained noise would
      // latch "speaking" and the counter would go silently dead until the
      // noise stopped.
      if (now - speechStart > MAX_UTTER_MS + END_SILENCE_MS) {
        floor = floor * 0.999 + rms * 0.001;
      }
      if (now - lastAbove > END_SILENCE_MS) {
        const voicedMs = lastAbove - speechStart;
        speaking = false;
        const voicedEnough =
          voicedNeed === 0 ||
          (speechTicks > 0 && voicedTicks / speechTicks >= voicedNeed);
        if (
          voicedMs >= MIN_UTTER_MS &&
          voicedMs <= MAX_UTTER_MS &&
          now - lastCount > REFRACTORY_MS &&
          voicedEnough
        ) {
          lastCount = now;
          // silence BEFORE this repetition = quiet since the last one ended
          const silenceMs = lastUtterEnd > 0 ? Math.max(0, speechStart - lastUtterEnd) : 0;
          lastUtterEnd = lastAbove;
          opts.onUtterance({ speechSec: voicedMs / 1000, silenceSec: silenceMs / 1000 });
        }
        // A rejected blip (breath, cough, whisper) does NOT reset the silence
        // clock — the pause between counted repetitions is reported whole.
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

/**
 * Is there a microphone to listen with? Browsers list a device's audio
 * inputs (without their names) before any permission is asked, so this
 * never prompts. With no mediaDevices at all (an insecure page, an old
 * browser) the answer is no; if the list itself cannot be read, assume
 * yes, and let Track with microphone find out.
 */
export async function hasMicrophone(): Promise<boolean> {
  const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
  if (!md?.getUserMedia) return false;
  if (!md.enumerateDevices) return true;
  try {
    const devices = await md.enumerateDevices();
    return devices.some((d) => d.kind === 'audioinput');
  } catch {
    return true;
  }
}

/** Call `onChange` when a microphone or headset is plugged in or out. */
export function watchMicrophones(onChange: () => void): () => void {
  const md = typeof navigator !== 'undefined' ? navigator.mediaDevices : undefined;
  if (!md?.addEventListener) return () => {};
  md.addEventListener('devicechange', onChange);
  return () => md.removeEventListener('devicechange', onChange);
}
