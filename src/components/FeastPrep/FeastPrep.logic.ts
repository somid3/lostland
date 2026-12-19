'use client';

/**
 * FeastPrep logic — which Feast is next and how many days away it is, plus
 * a private notepad for ideas and consultation topics, and when the gold
 * ornament above the panel may be drawn.
 *
 * Nothing here leaves the device: the notes and the Assembly's email and
 * its secretary's phone live in localStorage, and the buttons only open a
 * draft in the visitor's OWN app — mail (mailto:), WhatsApp (wa.me) or
 * messages (sms:). The site never sends anything.
 *
 * STATIC-EXPORT SAFETY: "today" is resolved after mount, like Daily.
 */
import { useCallback, useEffect, useState } from 'react';
import { FEAST_DECKS } from '@/data/feast-decks';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate, intlLocale } from '@/i18n/format';
import { feastForDate } from '@/lib/bahai-calendar.mjs';
import type { FeastPrepProps, UpcomingFeast } from './FeastPrep.types';

export const NOTES_KEY = 'lostland:feast-notes';
export const ASSEMBLY_KEY = 'lostland:assembly-email';
export const PHONE_KEY = 'lostland:assembly-phone';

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
  /** The secretary's phone, for WhatsApp and text messages. */
  phone: string;
  setPhone: (value: string) => void;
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

/** A mail draft in the visitor's own mail app. An empty address is fine. */
function mailto(address: string, subject: string, body: string): string {
  const to = address.includes('@') ? encodeURIComponent(address.trim()).replace(/%40/g, '@') : '';
  return `mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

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

  useEffect(() => {
    setFeast(resolve(locale, new Date()));
    try {
      setNotesState(window.localStorage.getItem(NOTES_KEY) ?? '');
      setAssemblyState(window.localStorage.getItem(ASSEMBLY_KEY) ?? '');
      setPhoneState(window.localStorage.getItem(PHONE_KEY) ?? '');
    } catch {
      /* storage unavailable — start empty */
    }
  }, [locale]);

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

  const vars = feast ? { name: feast.name, date: feast.dateLabel } : null;
  const written = notes.trim();
  const hasEmail = assemblyEmail.includes('@');
  const hasPhone = dialable(phone).replace(/^\+/, '').length >= 6;
  // the ideas: the greeting, then the notes (if any yet)
  const ideas = vars ? `${fillTemplate(locale, dict.ideasIntro, vars)}${written ? `\n\n${written}` : ''}\n` : '';
  const emailHref =
    vars && (written || hasEmail) ? mailto(assemblyEmail, fillTemplate(locale, dict.ideasSubject, vars), ideas) : null;
  const whatsappHref = vars && (written || hasPhone) ? whatsapp(phone, ideas) : null;
  const textHref = vars && (written || hasPhone) ? textMessage(phone, ideas) : null;
  const hostHref = vars
    ? mailto(assemblyEmail, fillTemplate(locale, dict.hostSubject, vars), `${fillTemplate(locale, dict.hostBody, vars)}\n`)
    : null;

  return { feast, notes, setNotes, assemblyEmail, setAssemblyEmail, phone, setPhone, emailHref, whatsappHref, textHref, hostHref };
}
