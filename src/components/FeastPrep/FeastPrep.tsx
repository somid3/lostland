'use client';

/**
 * FeastPrep — rendering only (dates, storage and drafts in FeastPrep.logic.ts).
 * A card on Daily: how many days until the next Nineteen-Day Feast, a
 * note that ideas can be things the visitor starts, a notepad for them, the
 * Local institution as a saved contact, where the visitor reads their own
 * email, and rows that open the ideas, ready-written, as an email, a WhatsApp
 * message or a text message in the visitor's own app (and an email offering
 * to host the Feast). A small gold ornament sits in the gap above it.
 */
import { Caveat } from 'next/font/google';
import Link from 'next/link';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { deckHref } from '@/lib/routes';
import { MAIL_APPS, useDrawWhenSeen, useFeastPrepLogic } from './FeastPrep.logic';
import type { FeastPrepProps } from './FeastPrep.types';
import './FeastPrep.styles.css';

/* handwriting for the notepad (self-hosted by next/font) */
const penFont = Caveat({ weight: ['500'], subsets: ['latin', 'latin-ext'], variable: '--font-pen', display: 'swap' });

/* The ornament between the day's passages and the panel: a dot with a
   flourish on each side, in the gold and line weights of the cards' gilt
   corners (stroke 1.35, hairline .75), centre (80, 12). Drawn for the right
   half and mirrored, so it is drawn outward from the dot once it is on
   screen. Decorative only. */
const SCROLL = 'M84 12C89.8 12 93.2 8.1 98.6 8.1 103.1 8.1 105.2 11.3 103.4 13.2 102 14.6 99.9 13.9 100 12.3';
const TAIL = 'M105.7 11.3C111.8 9.7 120.2 9.9 127.4 12';

const Ornament = () => {
  const { ref, seen } = useDrawWhenSeen<HTMLDivElement>();
  const half = (
    <>
      <path className="fprep-orn-scroll" d={SCROLL} pathLength={1} />
      <path className="fprep-orn-tail" d={TAIL} pathLength={1} />
      <circle className="fprep-orn-end" cx="129.7" cy="12" r="0.95" />
    </>
  );
  return (
    <div ref={ref} className={`fprep-orn${seen ? ' is-seen' : ''}`} aria-hidden="true">
      <svg viewBox="28 4 104 16" width="104" height="16" focusable="false">
        <defs>
          {/* gold catching the light at the centre, deeper towards the ends */}
          <linearGradient id="fprep-orn-gold" gradientUnits="userSpaceOnUse" x1="28" y1="0" x2="132" y2="0">
            <stop offset="0" className="is-shade" />
            <stop offset="0.25" className="is-leaf" />
            <stop offset="0.42" className="is-warm" />
            <stop offset="0.5" className="is-light" />
            <stop offset="0.58" className="is-warm" />
            <stop offset="0.75" className="is-leaf" />
            <stop offset="1" className="is-shade" />
          </linearGradient>
        </defs>
        <g fill="url(#fprep-orn-gold)" stroke="url(#fprep-orn-gold)">
          <circle className="fprep-orn-dot" cx="80" cy="12" r="1.9" />
          {half}
          <g transform="matrix(-1 0 0 1 160 0)">{half}</g>
        </g>
      </svg>
    </div>
  );
};

/* line icons on a 24px grid, sized and coloured by the stylesheet */
const ICON = {
  people:
    'M12.2 8.5a3.2 3.2 0 1 1-6.4 0a3.2 3.2 0 1 1 6.4 0ZM3 19.5c.6-3.2 3-5 6-5s5.4 1.8 6 5M19.5 9.5a2.5 2.5 0 1 1-5 0a2.5 2.5 0 1 1 5 0ZM16.5 14.6c2.3.2 4 1.7 4.5 4.4',
  mail: 'M5 5h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2ZM3.5 7.5 12 13l8.5-5.5',
  phone:
    'M6.5 3.5h3l1.5 4-2 1.5a12 12 0 0 0 6 6l1.5-2 4 1.5v3a2 2 0 0 1-2 2A16 16 0 0 1 4.5 5.5a2 2 0 0 1 2-2Z',
  whatsapp: 'M12 3.5a8.5 8.5 0 0 0-7.3 12.8L3.5 20.5l4.3-1.1A8.5 8.5 0 1 0 12 3.5Z',
  text: 'M5 4.5h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2h-7l-4.5 3.5v-3.5H5a2 2 0 0 1-2-2v-9a2 2 0 0 1 2-2Z',
  chevron: 'm9 5 7 7-7 7',
};

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <path d={d} />
  </svg>
);

const NEW_TAB = { target: '_blank', rel: 'noopener noreferrer' };

export const FeastPrep = (props: FeastPrepProps) => {
  const dict = getDictionary(props.locale).feastPrep;
  const logic = useFeastPrepLogic(props);
  const { feast } = logic;
  if (!feast) return null;
  const email = logic.assemblyEmail.trim();
  const phone = logic.phone.trim();

  return (
    <>
      <Ornament />
      <section className="fprep" aria-labelledby="fprep-title">
        {/* one heading, read as a whole ("Ideas to consult at the next:
            Feast of Sharaf"): the small line leads into the Feast's name.
            It names the notepad too. */}
        <h2 className="fprep-head" id="fprep-title">
          <span className="fprep-label">{dict.label}</span>{' '}
          <span className="fprep-name">{fillTemplate(props.locale, dict.feastOf, { name: feast.name })}</span>
        </h2>
        <p className="fprep-date">
          {/* the pill says it whole: "in 3 days" (or "tomorrow" / "today") */}
          <span className="fprep-days">
            {feast.count ? (
              <>
                {feast.count.before && <span>{feast.count.before}</span>}
                <span className="fprep-days-num">{feast.count.number}</span>
                {feast.count.after && <span>{feast.count.after}</span>}
              </>
            ) : (
              feast.relative
            )}
          </span>
          <span>{feast.dateLabel}</span>
        </p>
        <p className="fprep-cards">
          <Link href={deckHref(props.locale, feast.deckId)}>{dict.openCards}</Link>
        </p>

        {/* ideas can be the visitor's own to start, not only requests */}
        <button
          type="button"
          className="fprep-info"
          aria-expanded={logic.noteOpen}
          aria-controls="fprep-info-note"
          onClick={logic.toggleNote}
        >
          <span className="fprep-info-i" aria-hidden="true">
            i
          </span>
          {dict.startLabel}
        </button>
        <p className="fprep-info-note" id="fprep-info-note" hidden={!logic.noteOpen}>
          {dict.startNote}
        </p>

        <div className="fprep-pad">
          <textarea
            className={`fprep-notes ${penFont.variable}`}
            aria-labelledby="fprep-title"
            rows={5}
            dir="auto"
            value={logic.notes}
            placeholder={dict.notesPlaceholder}
            onChange={(e) => logic.setNotes(e.target.value)}
          />
        </div>

        <h3 className="fprep-title" id="fprep-to">
          {dict.sendTo}
        </h3>
        {logic.editing ? (
          <div className="fprep-edit" role="group" aria-labelledby="fprep-to">
            <label className="fprep-field-label" htmlFor="fprep-email">
              {dict.emailLabel}
            </label>
            <input
              ref={logic.emailRef}
              id="fprep-email"
              className="fprep-input"
              type="email"
              dir="ltr"
              inputMode="email"
              autoComplete="off"
              value={logic.assemblyEmail}
              placeholder="name@gmail.com"
              aria-describedby="fprep-email-hint"
              onChange={(e) => logic.setAssemblyEmail(e.target.value)}
            />
            <p className="fprep-hint" id="fprep-email-hint">
              {dict.emailHint}
            </p>
            <label className="fprep-field-label" htmlFor="fprep-phone">
              {dict.phoneLabel}
            </label>
            <input
              id="fprep-phone"
              className="fprep-input"
              type="tel"
              dir="ltr"
              inputMode="tel"
              autoComplete="off"
              value={logic.phone}
              placeholder="+1 555 010 2030"
              aria-describedby="fprep-phone-hint"
              onChange={(e) => logic.setPhone(e.target.value)}
            />
            <p className="fprep-hint" id="fprep-phone-hint">
              {dict.phoneHint}
            </p>
            <button type="button" className="fprep-btn fprep-btn--primary" onClick={logic.doneContact}>
              {dict.doneContact}
            </button>
          </div>
        ) : (
          <div className="fprep-contact" role="group" aria-labelledby="fprep-to">
            <span className="fprep-contact-icon">
              <Icon d={ICON.people} />
            </span>
            <div className="fprep-contact-text">
              <p className="fprep-contact-name">{dict.contactName}</p>
              <p className="fprep-contact-line">
                <Icon d={ICON.mail} />
                {email ? (
                  <span className="fprep-clip" dir="ltr">
                    {email}
                  </span>
                ) : (
                  <span>{dict.noEmail}</span>
                )}
              </p>
              <p className="fprep-contact-line">
                <Icon d={ICON.phone} />
                {phone ? (
                  <span className="fprep-clip" dir="ltr">
                    {phone}
                  </span>
                ) : (
                  <span>{dict.noPhone}</span>
                )}
              </p>
            </div>
            <button ref={logic.editRef} type="button" className="fprep-contact-edit" onClick={logic.editContact}>
              {email || phone ? dict.editContact : dict.addContact}
            </button>
          </div>
        )}

        <div className="fprep-mail">
          <label htmlFor="fprep-mail-app">{dict.mailLabel}</label>
          <select id="fprep-mail-app" value={logic.mailApp} onChange={(e) => logic.setMailApp(e.target.value)}>
            {MAIL_APPS.map((app) => (
              <option key={app} value={app}>
                {dict.mailOptions[app]}
              </option>
            ))}
          </select>
        </div>

        {/* the ideas, three ways: each row is a link once it can be sent */}
        <h3 className="fprep-title" id="fprep-send-label">
          {dict.sendLabel}
        </h3>
        <div className="fprep-rows" role="group" aria-labelledby="fprep-send-label">
          {(
            [
              ['mail', logic.emailHref, dict.viaEmail, logic.emailSub, logic.hasEmail, logic.mailInTab],
              ['whatsapp', logic.whatsappHref, dict.viaWhatsApp, logic.whatsappSub, logic.hasPhone, true],
              ['text', logic.textHref, dict.viaText, logic.textSub, logic.hasPhone, false],
            ] as const
          ).map(([way, href, label, sub, addressed, newTab]) => {
            const inside = (
              <>
                <span className={`fprep-row-icon fprep-row-icon--${way}`}>
                  <Icon d={ICON[way]} />
                </span>
                <span className="fprep-row-text">
                  <span className="fprep-row-title">{label}</span>{' '}
                  {/* a long address is cut short; plain words wrap */}
                  <span className={`fprep-row-sub${addressed ? ' fprep-clip' : ''}`}>{sub}</span>
                </span>
                <Icon className="fprep-row-chev" d={ICON.chevron} />
              </>
            );
            return href ? (
              <a key={way} className="fprep-row" href={href} {...(newTab ? NEW_TAB : {})}>
                {inside}
              </a>
            ) : (
              <button key={way} type="button" className="fprep-row" disabled aria-describedby="fprep-need">
                {inside}
              </button>
            );
          })}
        </div>
        {/* why a row waits: it needs notes, or someone to send to */}
        {(!logic.emailHref || !logic.whatsappHref) && (
          <p className="fprep-need" id="fprep-need">
            {dict.needNotes}
          </p>
        )}

        {logic.hostHref && (
          <a className="fprep-btn fprep-btn--host" href={logic.hostHref} {...(logic.mailInTab ? NEW_TAB : {})}>
            {dict.requestHost}
          </a>
        )}
        <p className="fprep-private">{dict.privateNote}</p>
      </section>
    </>
  );
};
