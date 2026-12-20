'use client';

/**
 * FooterSections — rendering only (FooterSections.logic.ts). The footer's
 * centred row of the six sections, set like the top bar: the section the
 * visitor is on is the ink-filled pill, and Saved carries the same count.
 */
import Link from 'next/link';
import { SavedCount } from '@/components/SavedCount';
import { useFooterSectionsLogic } from './FooterSections.logic';
import type { FooterSectionsProps } from './FooterSections.types';
import './FooterSections.styles.css';

export const FooterSections = ({ sections, label }: FooterSectionsProps) => {
  const { links } = useFooterSectionsLogic(sections);
  return (
    <nav className="footer-sections" aria-label={label}>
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
    </nav>
  );
};
