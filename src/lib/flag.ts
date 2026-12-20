/**
 * Flags — a visitor tells us something shown on Lostland should not be
 * there, or is wrong: a passage, a song or a card. Pure, no React: the
 * flag button builds the form's address with it, the form reads it back,
 * and the /api/flag route checks what arrives with the very same rules.
 *
 * What is flagged travels in the form's address (see flagHref in
 * routes.ts): a few words to recognise it by, who it is by, its source
 * and the page it was flagged on. Nothing about the visitor goes there;
 * their contact details, if they give any, are only ever in the POST.
 */

/** What can be flagged. Written material (passages, cards) shares one set
 *  of reasons, songs have their own. */
export type FlagType = 'text' | 'song' | 'card';

export const TEXT_REASONS = ['copyright', 'translation', 'authority', 'other'] as const;
export const SONG_REASONS = ['not-spiritual', 'author-removal', 'altered-words', 'wrong-credit', 'broken-link', 'other'] as const;
export type FlagReason = (typeof TEXT_REASONS)[number] | (typeof SONG_REASONS)[number];

export function reasonsFor(type: FlagType): readonly FlagReason[] {
  return type === 'song' ? SONG_REASONS : TEXT_REASONS;
}

/** The thing flagged, as the button describes it. */
export interface FlagTarget {
  type: FlagType;
  /** quote, prayer or story for passages; unset otherwise. */
  kind?: string;
  /** The first words of a passage, a song's title, a card's question. */
  title: string;
  /** A passage's author, a song's artist, a card's deck. */
  by?: string;
  /** Where it comes from: a passage's source, a song's or card's id. */
  ref?: string;
  /** The language it is shown in (BCP 47). */
  lang?: string;
  /** The page it was flagged on (a path on this site, with its #hash). */
  from?: string;
}

/** The longest a few words of a passage may be in the address. */
export const TITLE_MAX = 160;
const SHORT_MAX = 200;
export const MESSAGE_MAX = 200;
export const NAME_MAX = 80;
export const EMAIL_MAX = 120;
export const PHONE_MAX = 24;

/** A passage's first words, cut at a word and marked with … when longer. */
export function excerpt(text: string, max = TITLE_MAX): string {
  const flat = text.replace(/\s+/g, ' ').trim();
  if (flat.length <= max) return flat;
  const cut = flat.slice(0, max - 1);
  const space = cut.lastIndexOf(' ');
  return `${space > max / 2 ? cut.slice(0, space) : cut}…`;
}

/** Only a path on this site may be returned to (never //host or a scheme). */
export function safeFrom(from: string | null | undefined): string | undefined {
  if (!from || !from.startsWith('/') || from.startsWith('//') || from.includes('\\')) return undefined;
  return from.slice(0, 300);
}

const PARAM = { type: 't', kind: 'k', title: 'q', by: 'by', ref: 'ref', lang: 'lang', from: 'from' } as const;

/** The form's query string for a target (without the "?"). */
export function flagQuery(target: FlagTarget): string {
  const q = new URLSearchParams();
  q.set(PARAM.type, target.type);
  if (target.kind) q.set(PARAM.kind, target.kind);
  q.set(PARAM.title, excerpt(target.title));
  if (target.by) q.set(PARAM.by, target.by.slice(0, SHORT_MAX));
  if (target.ref) q.set(PARAM.ref, target.ref.slice(0, SHORT_MAX));
  if (target.lang) q.set(PARAM.lang, target.lang.slice(0, 20));
  const from = safeFrom(target.from);
  if (from) q.set(PARAM.from, from);
  return q.toString();
}

function isType(v: unknown): v is FlagType {
  return v === 'text' || v === 'song' || v === 'card';
}

const clip = (v: unknown, max: number): string | undefined =>
  typeof v === 'string' && v.trim() ? v.trim().slice(0, max) : undefined;

/** The target back from the form's address; null when it names nothing. */
export function parseFlagQuery(search: string): FlagTarget | null {
  const q = new URLSearchParams(search);
  const type = q.get(PARAM.type);
  const title = clip(q.get(PARAM.title), TITLE_MAX + 1);
  if (!isType(type) || !title) return null;
  return {
    type,
    kind: clip(q.get(PARAM.kind), 20),
    title,
    by: clip(q.get(PARAM.by), SHORT_MAX),
    ref: clip(q.get(PARAM.ref), SHORT_MAX),
    lang: clip(q.get(PARAM.lang), 20),
    from: safeFrom(q.get(PARAM.from)),
  };
}

/** How the visitor may be reached. All empty: they stayed anonymous. */
export interface FlagContact {
  name?: string;
  email?: string;
  phone?: string;
}

/** What the form sends to /api/flag. */
export interface FlagReport {
  target: FlagTarget;
  reason: FlagReason;
  message?: string;
  contact?: FlagContact;
  /** The site language the form was filled in. */
  locale: string;
  /** A field people never see; a robot that fills it is ignored. */
  website?: string;
}

export const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
/** International: a leading + and the country code, then 6–15 digits,
 *  spaces, dots, dashes and brackets allowed between them. */
export const PHONE_RE = /^\+[1-9][\d\s().-]{5,20}$/;

export function phoneOk(phone: string): boolean {
  const digits = phone.replace(/\D/g, '');
  return PHONE_RE.test(phone.trim()) && digits.length >= 7 && digits.length <= 15;
}

/** What is wrong with a report, field by field (empty when nothing is). */
export type FlagProblem = 'reason' | 'message' | 'email' | 'phone' | 'contact';

export function checkReport(r: Pick<FlagReport, 'target' | 'reason' | 'message' | 'contact'>): FlagProblem[] {
  const problems: FlagProblem[] = [];
  if (!reasonsFor(r.target.type).includes(r.reason)) problems.push('reason');
  const message = r.message?.trim() ?? '';
  if (message.length > MESSAGE_MAX || (r.reason === 'other' && !message)) problems.push('message');
  const c = r.contact;
  if (c) {
    if (c.email && (c.email.length > EMAIL_MAX || !EMAIL_RE.test(c.email))) problems.push('email');
    if (c.phone && (c.phone.length > PHONE_MAX || !phoneOk(c.phone))) problems.push('phone');
    if (!c.name && !c.email && !c.phone) problems.push('contact');
  }
  return problems;
}

/** A report from the network, cleaned, or null when it can't be one. */
export function readReport(body: unknown): FlagReport | null {
  if (!body || typeof body !== 'object') return null;
  const b = body as Record<string, unknown>;
  const t = (b.target ?? {}) as Record<string, unknown>;
  if (!isType(t.type)) return null;
  const title = clip(t.title, TITLE_MAX + 1);
  if (!title) return null;
  const target: FlagTarget = {
    type: t.type,
    kind: clip(t.kind, 20),
    title,
    by: clip(t.by, SHORT_MAX),
    ref: clip(t.ref, SHORT_MAX),
    lang: clip(t.lang, 20),
    from: safeFrom(typeof t.from === 'string' ? t.from : undefined),
  };
  const c = (b.contact ?? null) as Record<string, unknown> | null;
  const contact: FlagContact | undefined = c
    ? { name: clip(c.name, NAME_MAX), email: clip(c.email, EMAIL_MAX + 1), phone: clip(c.phone, PHONE_MAX + 1) }
    : undefined;
  const report: FlagReport = {
    target,
    reason: String(b.reason) as FlagReason,
    message: typeof b.message === 'string' ? b.message.trim().slice(0, MESSAGE_MAX + 1) : undefined,
    contact,
    locale: clip(b.locale, 10) ?? 'en',
    website: clip(b.website, 200),
  };
  return checkReport(report).length ? null : report;
}
