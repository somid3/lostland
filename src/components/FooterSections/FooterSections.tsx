'use client';

/**
 * FooterSections — rendering only (FooterSections.logic.ts). The footer's
 * sections in two centred lines, set like the top bar: first the top bar's
 * four (Daily, Meditation, Feast Cards, Saved), then Music and Themes on a
 * line of their own, the only place the site's chrome links to them. The
 * section the visitor is on is the ink-filled pill, and Saved carries the
 * same count.
 */
import Link from 'next/link';
import { SavedCount } from '@/components/SavedCount';
import { useFooterSectionsLogic } from './FooterSections.logic';
import type { FooterSection, FooterSectionsProps } from './FooterSections.types';
import './FooterSections.styles.css';

const Line = ({ links }: { links: (FooterSection & { isActive: boolean })[] }) => (
  <div className="footer-sections-line">
    {links.map((link) => (
      <Link
        key={link.id}
        className={`footer-sections-link${link.isActive ? ' is-active' : ''}`}
        href={link.href}
        aria-current={link.isActive ? 'page' : undefined}
      >
        {link.label}
        {/* how many are saved, as in the top bar, read after mount */}
        {link.id === 'saved' && <SavedCount />}
      </Link>
    ))}
  </div>
);

export const FooterSections = ({ sections, more, label }: FooterSectionsProps) => {
  const { links, moreLinks } = useFooterSectionsLogic(sections, more);
  return (
    <nav className="footer-sections" aria-label={label}>
      <Line links={links} />
      <Line links={moreLinks} />
    </nav>
  );
};
