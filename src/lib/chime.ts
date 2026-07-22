/**
 * Feast Cards — synthesized Web Audio chimes for the Transcendental counter
 * (v4 FR-45, counter-spec §3, Decision D4).
 *
 * BOTH "heavenly dings" are synthesized in the browser — no audio files are
 * bundled, hosted, or fetched (payload-free, static-export-safe, no
 * licensing, no asset-generation dependency). Two clearly distinct timbres:
 *
 *   playMilestone()  — every Z counts: ONE gentle bell strike (sine root +
 *                      a quiet fifth shimmer), soft attack, ~1.2 s decay.
 *   playCompletion() — at zero: a gentle ASCENDING ARPEGGIO (root → fifth
 *                      → octave, ~150 ms apart) with a longer ~2.2 s decay —
 *                      it reads as resolution, unmistakably not the per-Z ding.
 *
 * Mechanics (counter-spec §3.4): one shared AudioContext, created lazily and
 * resume()d on the first user gesture (ensureAudio — autoplay-policy-safe,
 * FR-45.5). Each note builds Oscillator → Gain → low-pass Filter →
 * destination, schedules a soft envelope, then stops and disconnects (no
 * leaks). EVERYTHING is wrapped in try/catch: if Web Audio is unavailable or
 * blocked, these become silent no-ops and the counter's VISUAL cue (FR-46.1)
 * carries the signal — never a thrown error, never a red console (FR-49.2).
 *
 * Pure browser helper — no React (nextjs-cleaner: logic out of TSX).
 */

/** The one shared context (lazily created; reused for every ding). */
let ctx: AudioContext | null = null;

/** Root pitch (Hz) — a calm mid tone; fifth/octave derive from it. */
const ROOT_HZ = 528;

/** Gentle peak gain — low, reverent, never an alarm (FR-45.4). */
const PEAK_GAIN = 0.15;

/** Warmth filter cutoff — keeps the bells soft, no harsh partials. */
const LOWPASS_HZ = 2600;

/** Vendor-safe AudioContext constructor lookup (older Safari). */
function audioContextCtor(): typeof AudioContext | null {
  if (typeof window === 'undefined') return null;
  const w = window as typeof window & { webkitAudioContext?: typeof AudioContext };
  return w.AudioContext ?? w.webkitAudioContext ?? null;
}

/**
 * Create/resume the shared context. MUST be called from a user gesture
 * (the counter calls it on every PRESS_START) so browsers allow playback.
 * Safe to call repeatedly; silently no-ops when audio is unavailable.
 */
export function ensureAudio(): void {
  try {
    if (!ctx) {
      const Ctor = audioContextCtor();
      if (!Ctor) return;
      ctx = new Ctor();
    }
    if (ctx.state === 'suspended') {
      // resume() returns a promise; swallow any rejection quietly.
      void ctx.resume().catch(() => undefined);
    }
  } catch {
    ctx = null; // degrade silently — the visual cue carries the signal
  }
}

/**
 * Schedule one soft bell note: sine root + a quiet perfect-fifth shimmer,
 * fast gentle attack, exponential decay. All nodes stop + disconnect after
 * the tail so repeated dings never accumulate graph nodes.
 */
function strikeBell(startAt: number, freq: number, peak: number, decaySec: number): void {
  if (!ctx) return;
  const stopAt = startAt + decaySec + 0.1;

  // shared warmth filter → destination for this strike
  const filter = ctx.createBiquadFilter();
  filter.type = 'lowpass';
  filter.frequency.setValueAtTime(LOWPASS_HZ, startAt);
  filter.connect(ctx.destination);

  // two partials: the root and a quieter fifth (a subtle bell shimmer)
  const partials: Array<{ f: number; g: number }> = [
    { f: freq, g: peak },
    { f: freq * 1.5, g: peak * 0.28 },
  ];
  for (const { f, g } of partials) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(f, startAt);
    // envelope: near-silent → soft peak in ~12 ms → exponential fade
    gain.gain.setValueAtTime(0.0001, startAt);
    gain.gain.exponentialRampToValueAtTime(g, startAt + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, startAt + decaySec);
    osc.connect(gain);
    gain.connect(filter);
    osc.start(startAt);
    osc.stop(stopAt);
    // free the little graph once the note has rung out
    osc.onended = () => {
      try {
        osc.disconnect();
        gain.disconnect();
        filter.disconnect();
      } catch {
        /* already gone — fine */
      }
    };
  }
}

/**
 * The per-Z milestone ding (FR-45.2): one gentle "heavenly bell".
 * Single strike, ~1.2 s tail. Never called at zero (completion wins).
 */
export function playMilestone(): void {
  try {
    ensureAudio();
    if (!ctx) return; // suspended is fine: the press gesture just resumed it, and a note scheduled at currentTime still sounds
    strikeBell(ctx.currentTime, ROOT_HZ, PEAK_GAIN, 1.2);
  } catch {
    /* no audio → the visual cue still fires (FR-46.1) */
  }
}

/**
 * The optional per-count tick (secondary sound): ONE very short, quiet,
 * lower blip on every ordinary count — clearly softer and shorter than the
 * milestone bell so the every-Z ding stays the "event". Toggleable in
 * More settings (tickOn) and gated by the master sound switch.
 */
export function playTick(): void {
  try {
    ensureAudio();
    if (!ctx) return;
    // a quick, low, quiet tap: sub-fifth root, tiny gain, ~140 ms tail
    strikeBell(ctx.currentTime, ROOT_HZ * 0.5, PEAK_GAIN * 0.4, 0.14);
  } catch {
    /* silent no-op — the count itself is the feedback */
  }
}

/**
 * The completion chime (FR-45.3): a distinct, resolving ascending arpeggio —
 * root → fifth → octave, ~150 ms apart, longer ~2.2 s decay. Clearly
 * different in motion, note count, and length from the milestone bell.
 */
export function playCompletion(): void {
  try {
    ensureAudio();
    if (!ctx) return; // suspended is fine: the press gesture just resumed it, and notes scheduled at currentTime still sound
    const t0 = ctx.currentTime;
    strikeBell(t0, ROOT_HZ, PEAK_GAIN, 2.2); // root
    strikeBell(t0 + 0.15, ROOT_HZ * 1.5, PEAK_GAIN * 0.9, 2.2); // fifth
    strikeBell(t0 + 0.3, ROOT_HZ * 2, PEAK_GAIN * 0.8, 2.4); // octave
  } catch {
    /* no audio → the LARGER completion visual cue still fires */
  }
}
