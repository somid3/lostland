/**
 * POST /api/flag — a visitor's flag on a passage, song or card
 * (src/lib/flag.ts; the form is /[locale]/flag).
 *
 * Lostland keeps no database, so a report is passed on, not stored:
 *   - FLAG_WEBHOOK_URL set: it is POSTed there as JSON, with a `text`
 *     line that Slack, Discord ("content") and most chat webhooks show
 *     as it is, and the whole report under `report` for anything else.
 *   - unset (a copy hosted without it, or `npm run dev`): it is written
 *     to the server's log, so nothing is lost and no key is needed.
 *
 * The visitor's IP address is never read. A report that fills the hidden
 * "website" field came from a robot: it gets the same "thank you" and
 * goes nowhere. Each server instance also takes at most RATE_MAX reports
 * a minute, a plain guard against floods.
 */
import { NextResponse } from 'next/server';
import { readReport } from '@/lib/flag';
import type { FlagReport } from '@/lib/flag';

const RATE_MAX = 30;
let windowStart = 0;
let windowCount = 0;

function overLimit(now: number): boolean {
  if (now - windowStart > 60_000) {
    windowStart = now;
    windowCount = 0;
  }
  windowCount += 1;
  return windowCount > RATE_MAX;
}

/** One readable line for a chat channel. */
function summary(r: FlagReport): string {
  const t = r.target;
  const who = r.contact ? [r.contact.name, r.contact.email, r.contact.phone].filter(Boolean).join(' · ') : 'anonymous';
  const what = [t.kind ?? t.type, `“${t.title}”`, t.by && `by ${t.by}`, t.ref && `(${t.ref})`, t.lang && `[${t.lang}]`]
    .filter(Boolean)
    .join(' ');
  const lines = [`🚩 Flag: ${r.reason} — ${what}`];
  if (t.from) lines.push(`Page: https://lostland.com${t.from}`);
  if (r.message) lines.push(`Message: ${r.message}`);
  lines.push(`From: ${who} (site in ${r.locale})`);
  return lines.join('\n');
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
  const report = readReport(body);
  if (!report) return NextResponse.json({ ok: false }, { status: 400 });
  if (report.website) return NextResponse.json({ ok: true });
  if (overLimit(Date.now())) return NextResponse.json({ ok: false }, { status: 429 });

  const { website: _ignored, ...clean } = report;
  void _ignored;
  const text = summary(clean);
  const hook = process.env.FLAG_WEBHOOK_URL;
  if (!hook) {
    console.info(`[flag] ${JSON.stringify({ at: new Date().toISOString(), ...clean })}`);
    return NextResponse.json({ ok: true });
  }
  try {
    const res = await fetch(hook, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ text, content: text, report: clean }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) throw new Error(`webhook answered ${res.status}`);
  } catch (err) {
    // keep the report in the log, and let the visitor try again
    console.error(`[flag] not delivered (${String(err)}): ${JSON.stringify(clean)}`);
    return NextResponse.json({ ok: false }, { status: 502 });
  }
  return NextResponse.json({ ok: true });
}
