'use client';

/**
 * FeastPrep logic — which Feast is next and how many days away it is, plus
 * a private notepad for ideas and consultation topics, and when the gold
 * ornament above the panel may be drawn.
 *
 * The site never sends anything: the notes and the contact (the Local
 * institution's email and mobile number) live in localStorage, and the
 * buttons only open a draft in the visitor's OWN app — mail (mailto:, or
 * the compose page of the webmail they chose), WhatsApp (wa.me) or
 * messages (sms:).
 *
 * STATIC-EXPORT SAFETY: "today" is resolved after mount, like Daily.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from 'react';
import { FEAST_DECKS } from '@/data/feast-decks';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, intlLocale } from '@/i18n/format';
import { feastForDate } from '@/lib/bahai-calendar.mjs';
import type { FeastPrepProps, MailApp, UpcomingFeast } from './FeastPrep.types';

export const NOTES_KEY = 'lostland:feast-notes';
export const ASSEMBLY_KEY = 'lostland:assembly-email';
export const PHONE_KEY = 'lostland:assembly-phone';
export const MAIL_APP_KEY = 'lostland:mail-app';

/** The choices of "I read my own email in", in the order they are listed. */
export const MAIL_APPS: readonly MailApp[] = ['gmail', 'yahoo', 'outlook', 'device'];

/* the gold ornament above the panel is drawn once it is on screen, by the
   same watcher that holds the Daily initial's pen: false until most of it
   has been seen, then true for good */
export { useWriteWhenSeen as useDrawWhenSeen } from '@/components/FreeInitial/FreeInitial.logic';

export interface FeastPrepLogic {
  /** null until resolved (or when the date is outside the calendar table). */
  feast: UpcomingFeast | null;
  notes: string;
  setNotes: (value: string) => void;
  assemblyEmail: string;
  setAssemblyEmail: (value: string) => void;
  /** The contact's mobile number, for WhatsApp and text messages. */
  phone: string;
  setPhone: (value: string) => void;
  /** The note saying that ideas can be things the visitor starts. */
  noteOpen: boolean;
  toggleNote: () => void;
  /** The contact card: being edited, or shown. Focus follows the switch. */
  editing: boolean;
  editContact: () => void;
  doneContact: () => void;
  emailRef: RefObject<HTMLInputElement | null>;
  editRef: RefObject<HTMLButtonElement | null>;
  /** Where the visitor reads their own email. */
  mailApp: MailApp;
  setMailApp: (value: string) => void;
  /** Webmail opens in a new tab; the device's mail app does not need one. */
  mailInTab: boolean;
  /** Whether there is a usable address / number, and the line under each way
   *  to send, saying where it goes. */
  hasEmail: boolean;
  hasPhone: boolean;
  emailSub: string;
  whatsappSub: string;
  textSub: string;
  /** Drafts of the ideas, by email, WhatsApp and text. Each is ready (not
   *  null) once there are notes or someone to send it to: the email once
   *  there is an address, the other two once there is a phone. */
  emailHref: string | null;
  whatsappHref: string | null;
  textHref: string | null;
  hostHref: string | null;
}

const dayNumber = (y: number, m: number, d: number) => Date.UTC(y, m - 1, d) / 86_400_000;

function resolve(locale: FeastPrepProps['locale'], now: Date): UpcomingFeast | null {
  const found = feastForDate(now);
  if (!found) return null;
  const today = dayNumber(now.getFullYear(), now.getMonth() + 1, now.getDate());
  const startOf = (iso: string) => {
    const [y, m, d] = iso.split('-').map(Number);
    return { y, m, d, n: dayNumber(y, m, d) };
  };
  // on the first day of a month, that month's Feast is the one at hand
  const target = startOf(found.current.startsOn).n === today ? found.current : found.next;
  const deck = FEAST_DECKS.find((item) => item.feastMonth === target.feastMonth);
  if (!deck) return null;
  const start = startOf(target.startsOn);
  const days = start.n - today;
  const parts = new Intl.RelativeTimeFormat(intlLocale(locale), { numeric: 'auto' }).formatToParts(days, 'day');
  const at = parts.findIndex((part) => part.type === 'integer');
  return {
    name: deck.name,
    deckId: deck.deckId,
    days,
    relative: parts.map((part) => part.value).join(''),
    count:
      at < 0
        ? null
        : {
            before: parts.slice(0, at).map((part) => part.value).join('').trim(),
            number: parts[at].value,
            after: parts.slice(at + 1).map((part) => part.value).join('').trim(),
          },
    dateLabel: new Intl.DateTimeFormat(intlLocale(locale), { weekday: 'long', month: 'long', day: 'numeric' }).format(
      new Date(start.y, start.m - 1, start.d),
    ),
  };
}

function remember(key: string, value: string) {
  try {
    if (value) window.localStorage.setItem(key, value);
    else window.localStorage.removeItem(key);
  } catch {
    /* not remembered — still usable for this visit */
  }
}

const isMailApp = (value: string | null): value is MailApp => MAIL_APPS.some((app) => app === value);

/** The webmail compose pages, and what each calls the subject. None is
 *  officially documented; they are the ones mailto tools use. */
const WEBMAIL: Record<Exclude<MailApp, 'device'>, { compose: string; subject: string }> = {
  gmail: { compose: 'https://mail.google.com/mail/?view=cm&fs=1&', subject: 'su' },
  yahoo: { compose: 'https://compose.mail.yahoo.com/?', subject: 'subject' },
  outlook: { compose: 'https://outlook.live.com/mail/0/deeplink/compose?', subject: 'subject' },
};

/** A mail draft where the visitor reads their email. An empty address is fine.
 *  Encoded by hand: URLSearchParams would write spaces as "+", which mail
 *  apps show as they are. */
function mailDraft(app: MailApp, address: string, subject: string, body: string): string {
  const to = address.includes('@') ? encodeURIComponent(address.trim()) : '';
  const su = encodeURIComponent(subject);
  const text = encodeURIComponent(body);
  if (app === 'device') return `mailto:${to.replace(/%40/g, '@')}?subject=${su}&body=${text}`;
  const web = WEBMAIL[app];
  return `${web.compose}to=${to}&${web.subject}=${su}&body=${text}`;
}

/** An address or number inside a sentence, kept left-to-right (Persian and
 *  Arabic would otherwise reorder "+1 555 …"). */
const ltr = (value: string) => `\u2066${value.trim()}\u2069`;

/** The phone as typed, kept to + and digits ("+1 (555) 010-2030" → "+15550102030"). */
const dialable = (phone: string) => phone.trim().replace(/(?!^\+)[^\d]/g, '');

/** A WhatsApp draft: to the number (digits only, with its country code)
 *  if there is one, else WhatsApp asks whom to send it to. */
function whatsapp(phone: string, body: string): string {
  const digits = dialable(phone).replace(/^\+/, '').replace(/^00/, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(body)}`;
}

/** A text-message draft ("?&body=" is read by both iPhone and Android). */
function textMessage(phone: string, body: string): string {
  return `sms:${dialable(phone)}?&body=${encodeURIComponent(body)}`;
}

export function useFeastPrepLogic({ locale }: FeastPrepProps): FeastPrepLogic {
  const dict = getDictionary(locale).feastPrep;
  const [feast, setFeast] = useState<UpcomingFeast | null>(null);
  const [notes, setNotesState] = useState('');
  const [assemblyEmail, setAssemblyState] = useState('');
  const [phone, setPhoneState] = useState('');
  const [mailApp, setMailAppState] = useState<MailApp>('device');
  const [noteOpen, setNoteOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const emailRef = useRef<HTMLInputElement>(null);
  const editRef = useRef<HTMLButtonElement>(null);
  /* set by the Edit and Done buttons, so focus never moves on page load */
  const focusNext = useRef(false);

  useEffect(() => {
    setFeast(resolve(locale, new Date()));
    try {
      setNotesState(window.localStorage.getItem(NOTES_KEY) ?? '');
      setAssemblyState(window.localStorage.getItem(ASSEMBLY_KEY) ?? '');
      setPhoneState(window.localStorage.getItem(PHONE_KEY) ?? '');
      const app = window.localStorage.getItem(MAIL_APP_KEY);
      if (isMailApp(app)) setMailAppState(app);
    } catch {
      /* storage unavailable — start empty */
    }
  }, [locale]);

  // the pressed button is gone after the switch: hand focus to its successor
  useEffect(() => {
    if (!focusNext.current) return;
    focusNext.current = false;
    (editing ? emailRef.current : editRef.current)?.focus();
  }, [editing]);

  const setNotes = useCallback((value: string) => {
    setNotesState(value);
    remember(NOTES_KEY, value);
  }, []);
  const setAssemblyEmail = useCallback((value: string) => {
    setAssemblyState(value);
    remember(ASSEMBLY_KEY, value.trim());
  }, []);
  const setPhone = useCallback((value: string) => {
    setPhoneState(value);
    remember(PHONE_KEY, value.trim());
  }, []);
  const setMailApp = useCallback((value: string) => {
    if (!isMailApp(value)) return;
    setMailAppState(value);
    remember(MAIL_APP_KEY, value);
  }, []);
  const toggleNote = useCallback(() => setNoteOpen((open) => !open), []);
  const editContact = useCallback(() => {
    focusNext.current = true;
    setEditing(true);
  }, []);
  const doneContact = useCallback(() => {
    focusNext.current = true;
    setEditing(false);
  }, []);

  const vars = feast ? { name: feast.name, date: feast.dateLabel } : null;
  const written = notes.trim();
  const hasEmail = assemblyEmail.includes('@');
  const hasPhone = dialable(phone).replace(/^\+/, '').length >= 6;
  // the ideas: the greeting, then the notes (if any yet)
  const ideas = vars ? `${fillTemplate(locale, dict.ideasIntro, vars)}${written ? `\n\n${written}` : ''}\n` : '';
  const emailHref =
    vars && (written || hasEmail)
      ? mailDraft(mailApp, assemblyEmail, fillTemplate(locale, dict.ideasSubject, vars), ideas)
      : null;
  // a number too short to use is left out, as the line under the row says
  const number = hasPhone ? phone : '';
  const whatsappHref = vars && (written || hasPhone) ? whatsapp(number, ideas) : null;
  const textHref = vars && (written || hasPhone) ? textMessage(number, ideas) : null;
  const hostHref = vars
    ? mailDraft(
        mailApp,
        assemblyEmail,
        fillTemplate(locale, dict.hostSubject, vars),
        `${fillTemplate(locale, dict.hostBody, vars)}\n`,
      )
    : null;

  const app = dict.mailNames[mailApp];
  const emailSub = hasEmail
    ? fillTemplate(locale, dict.emailTo, { app, address: ltr(assemblyEmail) })
    : fillTemplate(locale, dict.emailOpen, { app });
  const toNumber = hasPhone ? fillTemplate(locale, dict.numberTo, { number: ltr(phone) }) : null;

  return {
    feast,
    notes,
    setNotes,
    assemblyEmail,
    setAssemblyEmail,
    phone,
    setPhone,
    noteOpen,
    toggleNote,
    editing,
    editContact,
    doneContact,
    emailRef,
    editRef,
    mailApp,
    setMailApp,
    mailInTab: mailApp !== 'device',
    hasEmail,
    hasPhone,
    emailSub,
    whatsappSub: toNumber ?? dict.whatsappOpen,
    textSub: toNumber ?? dict.textOpen,
    emailHref,
    whatsappHref,
    textHref,
    hostHref,
  };
}
