'use client';

/**
 * FlagForm logic — reads what is flagged from the address (after mount,
 * so the server draws a stable page), keeps the form's fields, checks them
 * with the rules /api/flag uses (src/lib/flag.ts) and sends the report.
 * Nothing is kept on the device: a flag is sent once and forgotten.
 */
import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { isLocale } from '@/i18n/config';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { MESSAGE_MAX, checkReport, parseFlagQuery, reasonsFor } from '@/lib/flag';
import type { FlagContact, FlagProblem, FlagReason, FlagReport, FlagTarget } from '@/lib/flag';
import { dailyHref } from '@/lib/routes';
import type { FlagFormProps, FlagFormView, FlagStatus } from './FlagForm.types';

const REASON_KEY = {
  copyright: 'copyright',
  translation: 'translation',
  authority: 'authority',
  'not-spiritual': 'notSpiritual',
  'author-removal': 'authorRemoval',
  'altered-words': 'alteredWords',
  'wrong-credit': 'wrongCredit',
  'broken-link': 'brokenLink',
  other: 'other',
} as const satisfies Record<FlagReason, string>;

/** The field each problem sends the visitor back to. */
const FIELD_OF: Record<FlagProblem, string> = {
  reason: 'input[name="reason"]',
  message: '#flag-message',
  email: '#flag-email',
  phone: '#flag-phone',
  contact: '#flag-name',
};

export function useFlagFormLogic({ locale }: FlagFormProps): FlagFormView {
  const t = getDictionary(locale).flag;
  const [target, setTarget] = useState<FlagTarget | null | undefined>(undefined);
  const [reason, setReason] = useState<FlagReason | ''>('');
  const [message, setMessage] = useState('');
  const [anonymous, setAnonymous] = useState(true);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [website, setWebsite] = useState('');
  const [tried, setTried] = useState(false);
  const [status, setStatus] = useState<FlagStatus>('idle');

  useEffect(() => {
    setTarget(parseFlagQuery(window.location.search));
  }, []);

  const contact: FlagContact | undefined = anonymous
    ? undefined
    : { name: name.trim() || undefined, email: email.trim() || undefined, phone: phone.trim() || undefined };

  const problems: FlagProblem[] = target ? checkReport({ target, reason: reason as FlagReason, message, contact }) : [];

  const onSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!target || status === 'sending') return;
    setTried(true);
    if (problems.length) {
      // take the visitor to the first field that needs them
      e.currentTarget.querySelector<HTMLElement>(FIELD_OF[problems[0]])?.focus();
      return;
    }
    const report: FlagReport = {
      target,
      reason: reason as FlagReason,
      message: message.trim() || undefined,
      contact,
      locale,
      website: website || undefined,
    };
    setStatus('sending');
    fetch('/api/flag', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(report) })
      .then((res) => {
        setStatus(res.ok ? 'sent' : 'failed');
        // the thank-you is at the top, where the form began
        if (res.ok) window.scrollTo({ top: 0 });
      })
      .catch(() => setStatus('failed'));
  };

  const type = target?.type ?? 'text';
  return {
    target,
    typeLabel: type === 'song' ? t.typeSong : type === 'card' ? t.typeCard : t.typeText,
    reasons: reasonsFor(type).map((value) => ({ value, label: t.reasons[REASON_KEY[value]] })),
    reason,
    setReason,
    message,
    setMessage: (m) => setMessage(m.slice(0, MESSAGE_MAX)),
    messageOptional: reason !== 'other',
    charsLeft: fillTemplate(locale, t.charsLeft, { left: MESSAGE_MAX - message.length }),
    anonymous,
    setAnonymous,
    name,
    setName,
    email,
    setEmail,
    phone,
    setPhone,
    website,
    setWebsite,
    problems: tried ? problems : [],
    status,
    onSubmit,
    // the page it was flagged on, in the language now chosen
    backHref: target?.from ? target.from.replace(/^\/([^/#?]+)/, (m, seg: string) => (isLocale(seg) ? `/${locale}` : m)) : dailyHref(locale),
  };
}
