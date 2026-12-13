/**
 * SourceFooter — rendering only (helpers in SourceFooter.logic.ts).
 * One quiet line under the install panel, on every page: "Download source
 * code", leading to /[locale]/source. A server component placed by the
 * root layout, so unlike the install panel (which hides once Lostland is
 * installed) it also shows inside the installed app.
 */
import Link from 'next/link';
import { sourceFooterLink } from './SourceFooter.logic';
import type { SourceFooterProps } from './SourceFooter.types';
import './SourceFooter.styles.css';

/** A small "</>" code mark. */
const CodeIcon = () => (
  <svg
    className="sf-ic"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M8.5 7 3.5 12l5 5" />
    <path d="M15.5 7l5 5-5 5" />
    <path d="M13.5 4.5l-3 15" />
  </svg>
);

export const SourceFooter = ({ locale }: SourceFooterProps) => {
  const link = sourceFooterLink(locale);
  return (
    <div className="source-footer">
      <Link className="sf-link" href={link.href}>
        <CodeIcon />
        {link.label}
      </Link>
    </div>
  );
};
