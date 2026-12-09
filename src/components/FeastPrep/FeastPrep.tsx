'use client';

/**
 * FeastPrep — rendering only (dates, storage and drafts in FeastPrep.logic.ts).
 * A card on Daily: how many days until the next Nineteen-Day Feast, a
 * notepad for ideas and consultation topics, and two buttons that open a
 * ready-written email to the Local Spiritual Assembly in the visitor's own
 * mail app.
 */
import { Caveat } from 'next/font/google';
import Link from 'next/link';
import { getDictionary } from '@/i18n/get-dictionary';
import { fillTemplate } from '@/i18n/format';
import { deckHref } from '@/lib/routes';
import { useFeastPrepLogic } from './FeastPrep.logic';
import type { FeastPrepProps } from './FeastPrep.types';
import './FeastPrep.styles.css';

/* handwriting for the notepad (self-hosted by next/font) */
const penFont = Caveat({ weight: ['500'], subsets: ['latin', 'latin-ext'], variable: '--font-pen', display: 'swap' });

export const FeastPrep = (props: FeastPrepProps) => {
  const dict = getDictionary(props.locale).feastPrep;
  const logic = useFeastPrepLogic(props);
  const { feast } = logic;
  if (!feast) return null;

  return (
    <section className="fprep" aria-labelledby="fprep-title">
      <h2 className="fprep-label">{dict.label}</h2>

      <div className="fprep-count">
        <p className="fprep-name" id="fprep-title">
          {fillTemplate(props.locale, dict.feastOf, { name: feast.name })}
        </p>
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
      </div>
      <p className="fprep-eve">
        {dict.eveNote}{' '}
        <Link href={deckHref(props.locale, feast.deckId)}>{dict.openCards}</Link>
      </p>

      <label className="fprep-field">
        <span className="fprep-field-label">{dict.notesLabel}</span>
        <textarea
          className={`fprep-notes ${penFont.variable}`}
          rows={5}
          dir="auto"
          value={logic.notes}
          placeholder={dict.notesPlaceholder}
          onChange={(e) => logic.setNotes(e.target.value)}
        />
      </label>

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

      <div className="fprep-actions">
        {logic.ideasHref ? (
          <a className="fprep-btn fprep-btn--primary" href={logic.ideasHref}>
            {dict.emailIdeas}
          </a>
        ) : (
          <button type="button" className="fprep-btn fprep-btn--primary" disabled>
            {dict.emailIdeas}
          </button>
        )}
        {logic.hostHref && (
          <a className="fprep-btn" href={logic.hostHref}>
            {dict.requestHost}
          </a>
        )}
      </div>
      <p className="fprep-private">{dict.privateNote}</p>
    </section>
  );
};
