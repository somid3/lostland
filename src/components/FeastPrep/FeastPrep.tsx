'use client';

/**
 * FeastPrep — rendering only (dates, storage and drafts in FeastPrep.logic.ts).
 * A card on Daily: how many days until the next Nineteen-Day Feast, a
 * notepad for ideas and consultation topics, the Local institution's email
 * and its secretary's phone, and buttons that open the ideas, ready-written,
 * as an email, a WhatsApp message or a text message in the visitor's own
 * app (and an email offering to host the Feast). A small gold ornament sits in the gap above it.
 */
import { Caveat } from 'next/font/google';
import Link from 'next/link';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { deckHref } from '@/lib/routes';
import { useDrawWhenSeen, useFeastPrepLogic } from './FeastPrep.logic';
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

export const FeastPrep = (props: FeastPrepProps) => {
  const dict = getDictionary(props.locale).feastPrep;
  const logic = useFeastPrepLogic(props);
  const { feast } = logic;
  if (!feast) return null;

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

        <div className="fprep-field">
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

        <label className="fprep-field">
          <span className="fprep-field-label">{dict.assemblyLabel}</span>
          <input
            className="fprep-email"
            type="email"
            dir="ltr"
            inputMode="email"
            autoComplete="off"
            value={logic.assemblyEmail}
            placeholder="lsa@example.org"
            onChange={(e) => logic.setAssemblyEmail(e.target.value)}
          />
        </label>

        <label className="fprep-field">
          <span className="fprep-field-label">{dict.phoneLabel}</span>
          <input
            className="fprep-email"
            type="tel"
            dir="ltr"
            inputMode="tel"
            autoComplete="off"
            value={logic.phone}
            placeholder="+1 555 010 2030"
            aria-describedby="fprep-phone-hint"
            onChange={(e) => logic.setPhone(e.target.value)}
          />
          <span className="fprep-hint" id="fprep-phone-hint">
            {dict.phoneHint}
          </span>
        </label>

        {/* the ideas, three ways: each turns solid once it can be sent */}
        <div className="fprep-send" role="group" aria-labelledby="fprep-send-label">
          <p className="fprep-send-label" id="fprep-send-label">
            {dict.sendLabel}
          </p>
          <div className="fprep-actions fprep-actions--send">
            {(
              [
                [logic.emailHref, dict.viaEmail, false],
                [logic.whatsappHref, dict.viaWhatsApp, true],
                [logic.textHref, dict.viaText, false],
              ] as const
            ).map(([href, label, external]) =>
              href ? (
                <a
                  key={label}
                  className="fprep-btn fprep-btn--primary"
                  href={href}
                  {...(external ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
                >
                  {label}
                </a>
              ) : (
                <button key={label} type="button" className="fprep-btn fprep-btn--primary" disabled aria-describedby="fprep-need">
                  {label}
                </button>
              ),
            )}
          </div>
        </div>
        {/* why the buttons wait: they need notes, or someone to send to */}
        {!logic.emailHref && !logic.whatsappHref && (
          <p className="fprep-need" id="fprep-need">
            {dict.needNotes}
          </p>
        )}

        {logic.hostHref && (
          <div className="fprep-actions">
            <a className="fprep-btn" href={logic.hostHref}>
              {dict.requestHost}
            </a>
          </div>
        )}
        <p className="fprep-private">{dict.privateNote}</p>
      </section>
    </>
  );
};
