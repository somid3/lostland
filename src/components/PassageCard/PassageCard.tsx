'use client';

/**
 * PassageCard — one passage of the writings as Daily first set it: a page
 * of an old book with gilt corners, the first letter illuminated, the
 * credit row (the tools and the (i) at the start, the author at the end,
 * and under it, once the (i) is tapped, the source and the tiny flag — the
 * same on all three), and the
 * top right corner dog-eared while the passage is saved — the corner is
 * the Save button. Daily, Themes and Saved all render their passages with
 * it, so the three can never drift apart. The corner saves through the
 * same "Save to" panel everywhere (PassageCard.logic.ts); what the other
 * tools do belongs to each section.
 *
 * The styles are Daily's (daily-* in Daily.styles.css), where the card
 * began; PassageCard.styles.css adds only the linked source line.
 */
import { FlagButton } from '@/components/FlagButton';
import { FreeInitial } from '@/components/FreeInitial';
import { SaveLists } from '@/components/SaveLists';
import { SourceBox } from '@/components/SourceBox';
import { INITIAL_STYLE, freeLetterOf, initialOf, initialSrc, splitFree, splitInitial, tintFor } from '@/lib/initials';
import { usePassageCardLogic } from './PassageCard.logic';
import type { PassageCardProps } from './PassageCard.types';
import '@/components/Daily/Daily.styles.css';
import './PassageCard.styles.css';

const BOOKMARK = 'M4 2.5h8v11.5l-4-3-4 3z';
const INFO = 'M8 1.8a6.2 6.2 0 100 12.4A6.2 6.2 0 008 1.8zM8 7.2v3.6M8 5v.2';

/** The card's gilt corners: one drawing, mirrored into each corner. */
const GILT = ['tl', 'tr', 'bl', 'br'] as const;

export const PassageCard = (props: PassageCardProps) => {
  const { id, kind, paras, lang, dir, initialStyle = INITIAL_STYLE } = props;
  const logic = usePassageCardLogic(props);
  const { saved } = logic;
  const look = kind === 'prayer' ? 'prayer' : 'quote';
  const tint = tintFor(look);
  const free = initialStyle === 'free';
  const words = (i: number, s: string) => (props.paraWords ? props.paraWords(i, s) : s);
  const { className: textClass, ...textRest } = props.textProps ?? {};

  return (
    // top right in every language and reading direction
    <div id={id} className={`daily-leaf passage${saved ? ' is-folded' : ''}${logic.turning ? ' is-turning' : ''}${logic.panelEntry || logic.note ? ' has-lists' : ''}`}>
      {/* the corner that folds is the Save button; it comes before the
          card, so the keyboard meets it first, as the eye does */}
      <button
        type="button"
        className="daily-save"
        aria-pressed={saved}
        aria-expanded={!!logic.panelEntry}
        aria-label={logic.saveLabel}
        aria-describedby={`${id}-label`}
        title={logic.saveLabel}
        onClick={logic.onCorner}
      >
        <svg viewBox="0 0 16 16" fill={saved ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={BOOKMARK} />
        </svg>
      </button>
      {/* the "Save to" panel and the fading note float from the corner */}
      {logic.panelEntry && <SaveLists locale={props.locale} entry={logic.panelEntry} scope={logic.scope} onClose={logic.closePanel} onSaved={logic.onSaved} />}
      <p className="passage-note" role="status">
        {logic.note && <span key={logic.note.key}>{logic.note.text}</span>}
      </p>
      <section className={`daily-card daily-card--${look}`} aria-labelledby={`${id}-label`}>
        {GILT.map((corner) => (
          <span key={corner} className={`daily-gilt daily-gilt--${corner}`} aria-hidden="true" />
        ))}
        <h2 className="daily-label" id={`${id}-label`}>
          {props.label}
        </h2>
        {props.beforeText}
        {kind === 'quote' && (
          <span className="daily-mark" aria-hidden="true">
            “
          </span>
        )}
        <div className={`daily-text${textClass ? ` ${textClass}` : ''}`} lang={lang} dir={dir} {...textRest}>
          {paras.map((para, i) => {
            // the first letter of the text, and only a capital (a saved
            // selection that starts mid-sentence keeps its own words)
            const capital = i === 0 && /^[\p{P}\s]*\p{Lu}/u.test(para);
            const initial = capital ? (free ? freeLetterOf(para) : initialOf(para)) : null;
            if (!initial)
              return (
                <p key={i}>
                  {props.paraStart?.(i)}
                  {words(i, para)}
                </p>
              );
            // the letter stays in the text, unseen, for copy and share
            const [lead, rest] = (free && splitFree(para)) || splitInitial(para);
            return (
              <p key={i}>
                {props.paraStart?.(i)}
                {free ? (
                  // written by a pen, afresh for each new text
                  <FreeInitial key={para} letter={initial} tint={tint} />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
                  <img className="daily-initial" src={initialSrc(initial, tint)} alt="" aria-hidden="true" />
                )}
                <span className="daily-initial-letter">{lead}</span>
                {words(i, rest)}
              </p>
            );
          })}
        </div>
        <div className="daily-cite">
          <div className="daily-tools">
            {props.tools}
            {/* the source stays tucked behind an (i) until asked for */}
            <button
              type="button"
              className={`daily-tool${logic.sourceOpen ? ' is-on' : ''}`}
              aria-expanded={logic.sourceOpen}
              aria-controls={`${id}-source`}
              aria-label={logic.sourceLabel}
              title={logic.sourceLabel}
              onClick={logic.toggleSource}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d={INFO} />
              </svg>
            </button>
          </div>
          <p className="daily-credit">
            <span className="daily-author" lang={lang} dir={dir}>
              {props.author}
            </span>
          </p>
        </div>
        {props.panel}
        {/* shown once the (i) is tapped, as Music shows a song's, with the
            tiny flag: something about this passage is wrong */}
        {logic.sourceOpen && (
          <SourceBox
            id={`${id}-source`}
            title={logic.sourceLabel}
            rows={props.sources}
            flag={<FlagButton locale={props.locale} target={logic.flagTarget} anchor={id} className="passage-flag" />}
          />
        )}
      </section>
      {/* the corner that turns over when the passage is saved: its front is
          the card's own corner (paper, edge and gilt), its back the back of
          the page. The card's corner is cut away while it is folded. */}
      <span className="daily-fold" aria-hidden="true">
        <span className="daily-fold-front">
          <span className="daily-gilt daily-gilt--tr" />
        </span>
        <span className="daily-fold-back" />
      </span>
      {props.children}
    </div>
  );
};
