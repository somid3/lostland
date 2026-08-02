/**
 * Feast Cards — daily practice history for the Transcendental counter.
 *
 * One record per LOCAL calendar day, persisted in localStorage so it survives
 * app launches (important for an installed home-screen app). Each day stores
 * how many recitations were said, whether the full target was reached, and —
 * ONLY when completed — how long it took (first recitation → reaching zero).
 *
 * Rules (owner spec):
 *   - An UNFINISHED day keeps its reps but NEVER a duration; the UI shows it in
 *     a distinct colour instead of a time.
 *   - "The longer a user takes the better" — duration is never framed as a race;
 *     the calendar deepens a completed day's colour the longer the sitting was.
 *
 * Pure browser helper — no React (logic stays out of components).
 */

const KEY = 'feast-fury:practice-history';

export interface DayRecord {
  /** Local date, 'YYYY-MM-DD'. */
  date: string;
  /** The target (goal) for that day, e.g. 95. */
  target: number;
  /** The most recitations reached that day (grows, never shrinks). */
  reps: number;
  /** True once the full target was reached (0 remaining). */
  completed: boolean;
  /** Time from first to last recitation, ms — present ONLY when completed. */
  durationMs?: number;
  /**
   * Seconds between consecutive counts, in order (0.1 s resolution) — the
   * per-repetition pace. The first count of a run/session has no gap. The
   * calendar's day detail graphs these so the user can see themselves
   * speeding up or slowing down across the sitting.
   */
  gaps?: number[];
  /**
   * Seconds spent SAYING each repetition, in order (0.1 s resolution).
   *   mic mode — the voiced span of the utterance.
   *   tap mode — the configured hold time (the "say the word" window).
   */
  speech?: number[];
  /**
   * Seconds PAUSED before each repetition, in order (0.1 s resolution).
   *   mic mode — the silence since the previous utterance ended.
   *   tap mode — any hold beyond the configured time, plus the gap since
   *   the previous release (the breathing space between repetitions).
   */
  pauses?: number[];
  /** The day's written journal note (audio clips live in IndexedDB). */
  journal?: string;
}

export type History = Record<string, DayRecord>;

function available(): boolean {
  try {
    return typeof window !== 'undefined' && !!window.localStorage;
  } catch {
    return false;
  }
}

/** Local YYYY-MM-DD for a date (defaults to now). */
export function dayKey(d: Date = new Date()): string {
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function loadHistory(): History {
  if (!available()) return {};
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as unknown;
    return parsed && typeof parsed === 'object' ? (parsed as History) : {};
  } catch {
    return {};
  }
}

function saveHistory(h: History): void {
  if (!available()) return;
  try {
    window.localStorage.setItem(KEY, JSON.stringify(h));
  } catch {
    /* quota / private mode: history simply won't persist — acceptable */
  }
}

/** All records whose date falls in the given month (month is 0-based). */
export function recordsForMonth(year: number, month: number): History {
  const h = loadHistory();
  const prefix = `${year}-${String(month + 1).padStart(2, '0')}-`;
  const out: History = {};
  for (const [k, v] of Object.entries(h)) {
    if (k.startsWith(prefix)) out[k] = v;
  }
  return out;
}

/** Read the written journal note for a day (''-safe). */
export function loadJournalText(dateKey: string): string {
  return loadHistory()[dateKey]?.journal ?? '';
}

/** Save (or clear) the written journal note for a day. */
export function saveJournalText(dateKey: string, text: string): void {
  if (!available()) return;
  const h = loadHistory();
  const rec: DayRecord =
    h[dateKey] ?? { date: dateKey, target: 0, reps: 0, completed: false };
  if (text.trim()) rec.journal = text.slice(0, 8000);
  else delete rec.journal;
  h[dateKey] = rec;
  saveHistory(h);
}

/**
 * Merge today's progress after every count commit.
 *   reps       = target - remaining (only ever grows for the day)
 *   completed  = remaining === 0
 *   durationMs = pass ONLY on a completion that had a known run start;
 *                the first completion's duration is kept.
 */
export function recordProgress(input: {
  target: number;
  reps: number;
  completed: boolean;
  durationMs?: number;
  /** Seconds since the previous count (omit for the first count of a run). */
  gapSec?: number;
  /** Seconds spent saying this repetition. */
  speechSec?: number;
  /** Seconds paused before this repetition. */
  pauseSec?: number;
  /**
   * The local day this progress belongs to ('YYYY-MM-DD'). Callers that
   * already track the session's day pass it so a commit racing midnight
   * can't book one day's reps under the next; defaults to today.
   */
  dateKey?: string;
}): void {
  if (!available()) return;
  const key = input.dateKey ?? dayKey();
  const h = loadHistory();
  const rec: DayRecord = h[key] ?? { date: key, target: input.target, reps: 0, completed: false };
  rec.target = input.target;
  rec.reps = Math.max(rec.reps, Math.max(0, input.reps));
  if (input.gapSec != null && input.gapSec > 0) {
    const gaps = rec.gaps ?? [];
    gaps.push(Math.round(input.gapSec * 10) / 10);
    rec.gaps = gaps.slice(-1000); // safety cap; a day never nears this
  }
  if (input.speechSec != null && input.speechSec >= 0) {
    const s = rec.speech ?? [];
    s.push(Math.round(input.speechSec * 10) / 10);
    rec.speech = s.slice(-1000);
  }
  if (input.pauseSec != null && input.pauseSec >= 0) {
    const p = rec.pauses ?? [];
    p.push(Math.round(input.pauseSec * 10) / 10);
    rec.pauses = p.slice(-1000);
  }
  if (input.completed && !rec.completed) {
    rec.completed = true;
    if (input.durationMs != null && input.durationMs >= 0) rec.durationMs = input.durationMs;
  }
  h[key] = rec;
  saveHistory(h);
}
