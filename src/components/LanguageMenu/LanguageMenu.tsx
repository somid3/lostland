'use client';

/**
 * LanguageMenu — rendering only (logic in LanguageMenu.logic.ts). A compact
 * <details> popover listing languages by their own names. Grayscale, the
 * current one bolded with a ✓. Each row carries its own lang+dir so every
 * script (Latin, Arabic, Devanagari, Chinese…) renders and aligns natively in
 * the system stacks. The list is capped at about seven and a half rows: a
 * longer one scrolls, with a "more" bar under it that says so.
 *
 * Languages the visitor has picked before come first, most recent first,
 * each with a small × that takes it out of what this browser keeps; then a
 * thin rule and the rest in their usual order. Each part is a labelled group
 * for screen readers. With none picked before: the plain list.
 */
import Link from 'next/link';
import { useLanguageMenuLogic } from './LanguageMenu.logic';
import type { LanguageMenuEntry, LanguageMenuProps } from './LanguageMenu.types';
import './LanguageMenu.styles.css';

const Row = ({ entry }: { entry: LanguageMenuEntry }) => {
  const inside = (
    <>
      <span>{entry.label}</span>
      {entry.isCurrent && <span aria-hidden="true">✓</span>}
    </>
  );
  const current = entry.isCurrent ? 'true' : undefined;
  // a middle click opens a link's language in a new tab: it is a pick too
  return entry.href ? (
    <Link className="lang-item" href={entry.href} lang={entry.code} dir={entry.dir} aria-current={current} onClick={entry.onPick} onAuxClick={entry.onPick}>
      {inside}
    </Link>
  ) : (
    <button type="button" className="lang-item" lang={entry.code} dir={entry.dir} aria-current={current} onClick={entry.onPick}>
      {inside}
    </button>
  );
};

/** A language picked before: its row, and a small × before its name that forgets it. */
const SavedRow = ({ entry, removeLabel }: { entry: LanguageMenuEntry; removeLabel: string }) => (
  <div className="lang-row">
    <Row entry={entry} />
    {/* after the row for the keyboard, shown before it (CSS order) */}
    <button type="button" className="lang-forget" aria-label={removeLabel.replace('{name}', entry.label)} onClick={entry.onForget}>
      <svg viewBox="0 0 12 12" width="9" height="9" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" aria-hidden="true">
        <path d="M2.5 2.5l7 7M9.5 2.5l-7 7" />
      </svg>
    </button>
  </div>
);

export const LanguageMenu = ({ summary, summaryLabel, summaryClassName, className, recent, rest, recentLabel, allLabel, removeLabel }: LanguageMenuProps) => {
  const logic = useLanguageMenuLogic(recent, rest);

  return (
    <details className={`lang-switch${className ? ` ${className}` : ''}`} ref={logic.detailsRef}>
      <summary className={summaryClassName} aria-label={summaryLabel}>
        {summary}
      </summary>
      <div className={`lang-menu${logic.overflows ? ' lang-menu--scroll' : ''}`}>
        <div className="lang-list" ref={logic.listRef} onScroll={logic.onMeasure}>
          {logic.recent.length ? (
            <>
              <div role="group" aria-label={recentLabel}>
                {logic.recent.map((entry) => (
                  <SavedRow key={entry.code} entry={entry} removeLabel={removeLabel} />
                ))}
              </div>
              <hr className="lang-divider" />
              <div role="group" className="lang-rest" aria-label={allLabel}>
                {logic.rest.map((entry) => (
                  <Row key={entry.code} entry={entry} />
                ))}
              </div>
            </>
          ) : (
            logic.rest.map((entry) => <Row key={entry.code} entry={entry} />)
          )}
        </div>
        {/* for the eye and the pointer only: the keyboard and screen readers
            reach every language through the rows themselves */}
        {logic.overflows && (
          <button type="button" className="lang-more" aria-hidden="true" tabIndex={-1} disabled={logic.atEnd} onClick={logic.onMore}>
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
              <path d="M4 6l4 4 4-4" />
            </svg>
          </button>
        )}
      </div>
    </details>
  );
};
