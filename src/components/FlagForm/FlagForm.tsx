'use client';

/**
 * FlagForm — rendering only (logic in FlagForm.logic.ts). The form a tiny
 * flag opens: what is flagged, why (one reason, radio buttons), a message
 * of 200 characters at most, and the choice to stay anonymous or leave a
 * name, email or phone number. Then a plain "thank you".
 *
 * Names, addresses and numbers read left to right in every language
 * (dir="ltr" on email and phone), so they never scramble in fa or ar.
 */
import Link from 'next/link';
import { SectionNav } from '@/components/SectionNav';
import { getDictionary } from '@/i18n/get-dictionary';
import { useFlagFormLogic } from './FlagForm.logic';
import type { FlagFormProps } from './FlagForm.types';
import './FlagForm.styles.css';

export const FlagForm = (props: FlagFormProps) => {
  const t = getDictionary(props.locale).flag;
  const v = useFlagFormLogic(props);
  const bad = (p: (typeof v.problems)[number]) => v.problems.includes(p);
  const target = v.target;

  return (
    <div className="flag-screen">
      <SectionNav locale={props.locale} active="hub" variant="min" />
      <main className="flag-body">
        <header className="flag-header">
          <h1 className="flag-title">{v.status === 'sent' ? t.thanksTitle : t.title}</h1>
          {v.status !== 'sent' && target && <p className="flag-intro">{t.intro}</p>}
        </header>

        {target === null && <p className="flag-intro">{t.missing}</p>}

        {v.status === 'sent' && (
          <div className="flag-thanks" role="status">
            <p>{t.thanksBody}</p>
            <Link className="flag-send" href={v.backHref}>
              {t.back}
            </Link>
          </div>
        )}

        {target && v.status !== 'sent' && (
          <form className="flag-form" onSubmit={v.onSubmit} noValidate>
            <figure className="flag-target">
              <figcaption>
                {t.flagging} · {v.typeLabel}
              </figcaption>
              <blockquote lang={target.lang} dir="auto">
                {target.title}
              </blockquote>
              {target.by && (
                <p className="flag-by" dir="auto">
                  {target.by}
                </p>
              )}
            </figure>

            <fieldset className="flag-group" aria-describedby={bad('reason') ? 'flag-err-reason' : undefined}>
              <legend>{t.reasonLegend}</legend>
              {v.reasons.map((r, i) => (
                <label key={r.value} className="flag-choice">
                  <input
                    type="radio"
                    name="reason"
                    value={r.value}
                    checked={v.reason === r.value}
                    onChange={() => v.setReason(r.value)}
                    aria-invalid={i === 0 && bad('reason') ? true : undefined}
                  />
                  <span>{r.label}</span>
                </label>
              ))}
              {bad('reason') && (
                <p className="flag-error" id="flag-err-reason">
                  {t.errReason}
                </p>
              )}
            </fieldset>

            <div className="flag-field">
              <label htmlFor="flag-message">
                {t.message} {v.messageOptional && <span className="flag-optional">{t.optional}</span>}
              </label>
              <textarea
                id="flag-message"
                rows={3}
                maxLength={200}
                value={v.message}
                onChange={(e) => v.setMessage(e.target.value)}
                aria-invalid={bad('message') || undefined}
                aria-describedby="flag-count"
                dir="auto"
              />
              <p className="flag-hint" id="flag-count" aria-live="polite">
                {bad('message') ? <span className="flag-error">{t.errMessage}</span> : v.charsLeft}
              </p>
            </div>

            <fieldset className="flag-group">
              <legend>{t.contactLegend}</legend>
              <label className="flag-choice">
                <input type="radio" name="contact" checked={v.anonymous} onChange={() => v.setAnonymous(true)} />
                <span>{t.anonymous}</span>
              </label>
              <label className="flag-choice">
                <input type="radio" name="contact" checked={!v.anonymous} onChange={() => v.setAnonymous(false)} />
                <span>{t.identified}</span>
              </label>

              {!v.anonymous && (
                <div className="flag-contact">
                  <p className="flag-hint">{t.contactHint}</p>
                  <div className="flag-field">
                    <label htmlFor="flag-name">{t.name}</label>
                    <input id="flag-name" type="text" autoComplete="name" maxLength={80} value={v.name} onChange={(e) => v.setName(e.target.value)} aria-invalid={bad('contact') || undefined} dir="auto" />
                  </div>
                  <div className="flag-field">
                    <label htmlFor="flag-email">{t.email}</label>
                    <input id="flag-email" type="email" autoComplete="email" inputMode="email" maxLength={120} value={v.email} onChange={(e) => v.setEmail(e.target.value)} aria-invalid={bad('email') || undefined} aria-describedby={bad('email') ? 'flag-err-email' : undefined} dir="ltr" />
                    {bad('email') && (
                      <p className="flag-error" id="flag-err-email">
                        {t.errEmail}
                      </p>
                    )}
                  </div>
                  <div className="flag-field">
                    <label htmlFor="flag-phone">{t.phone}</label>
                    <input id="flag-phone" type="tel" autoComplete="tel" inputMode="tel" maxLength={24} placeholder="+" value={v.phone} onChange={(e) => v.setPhone(e.target.value)} aria-invalid={bad('phone') || undefined} aria-describedby="flag-phone-hint" dir="ltr" />
                    <p className="flag-hint" id="flag-phone-hint">
                      {bad('phone') ? <span className="flag-error">{t.errPhone}</span> : t.phoneHint}
                    </p>
                  </div>
                  {bad('contact') && <p className="flag-error">{t.errContact}</p>}
                </div>
              )}
            </fieldset>

            {/* left empty by people; a robot that fills it is ignored */}
            <div className="flag-trap" aria-hidden="true">
              <label>
                Website
                <input type="text" tabIndex={-1} autoComplete="off" value={v.website} onChange={(e) => v.setWebsite(e.target.value)} />
              </label>
            </div>

            {v.status === 'failed' && (
              <p className="flag-error" role="alert">
                {t.errSend}
              </p>
            )}

            <div className="flag-actions">
              <Link className="flag-back" href={v.backHref}>
                {t.back}
              </Link>
              <button type="submit" className="flag-send" disabled={v.status === 'sending'}>
                {v.status === 'sending' ? t.sending : t.submit}
              </button>
            </div>
          </form>
        )}
      </main>
    </div>
  );
};
