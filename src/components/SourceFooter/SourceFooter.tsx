/**
 * SourceFooter — rendering only (helpers in SourceFooter.logic.ts).
 * One quiet line under the install panel, on every page, at the start
 * (left in left-to-right languages): the "Lostland" wordmark, leading home;
 * "About", leading to /[locale]/about (its only link); and "Download code",
 * leading to /[locale]/source. A server component placed by the
 * root layout, so unlike the install panel (which hides once Lostland is
 * installed) it also shows inside the installed app.
 */
import Link from 'next/link';
import { footerLinks } from './SourceFooter.logic';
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

/** A small leaf on a stem (the About page's branches). */
const LeafIcon = () => (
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
    <path d="M5 19c3-6 7-10 14-14" />
    <path d="M19 5c.6 6-2.7 10.4-8.6 10.6" />
    <path d="M19 5c-6-.4-10.2 2.6-10.8 8.4" />
  </svg>
);

export const SourceFooter = ({ locale }: SourceFooterProps) => {
  const links = footerLinks(locale);
  return (
    <div className="source-footer">
      {/* the wordmark is the site brand — it does not translate */}
      <Link className="sf-brand" href={links.home.href}>
        Lostland
      </Link>
      <Link className="sf-link" href={links.about.href}>
        <LeafIcon />
        {links.about.label}
      </Link>
      <Link className="sf-link" href={links.source.href}>
        <CodeIcon />
        {links.source.label}
      </Link>
    </div>
  );
};
