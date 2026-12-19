/**
 * SectionNav — rendering only (helpers in SectionNav.logic.ts).
 * The v4 cross-section chrome (FR-41.2/41.3/41.4), one component, three
 * placements (design-spec-v4 §1.2):
 *
 *   'full' — the slim grayscale bar on the HUB: wordmark → hub, the two
 *            section links (active = ink-fill pill, the v3 collection-
 *            switch language), and the seven-locale switcher at the end.
 *   'min'  — the COUNTER's especially quiet bar: wordmark → hub is the
 *            single home affordance + the switcher; no section pills
 *            compete with the circle (FR-41.3). The dark-field inversion
 *            is applied contextually by TranscendentalCounter.styles.css
 *            (documented seam there).
 *   'fold' — GALLERY: ONLY the two section links (never a second bar);
 *            GalleryView composes this row under its existing tagline.
 *
 * Server component: the active section arrives as a prop (each page knows
 * where it is), so no usePathname is needed. The LanguageSwitcher child
 * stays the app's one client island for locale switching (FR-40.5).
 */
import Link from 'next/link';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { SavedCount } from '@/components/SavedCount';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getDictionary } from '@/i18n/get-dictionary';
import { hubHref } from '@/lib/routes';
import { savedLink, sectionLinks } from './SectionNav.logic';
import type { SectionNavProps } from './SectionNav.types';
import './SectionNav.styles.css';

export const SectionNav = ({ locale, active, variant }: SectionNavProps) => {
  const dict = getDictionary(locale);
  const links = sectionLinks(locale, active, dict);
  const saved = savedLink(locale, active, dict);

  /* the links row is shared by 'full' (in the bar) and 'fold' (in the
     gallery header) — identical markup, so the chrome reads the same */
  const linksRow = (
    <nav
      className={`snav-mid${variant === 'fold' ? ' snav-fold' : ''}`}
      aria-label={dict.nav.sectionsAria}
    >
      {links.map((link) => (
        <Link
          key={link.id}
          className={`snav-link${link.isActive ? ' is-active' : ''}`}
          href={link.href}
          aria-current={link.isActive ? 'page' : undefined}
        >
          {link.label}
        </Link>
      ))}
    </nav>
  );

  /* gallery placement: just the row — the shelf header owns everything else */
  if (variant === 'fold') {
    return linksRow;
  }

  return (
    <header className={`section-nav${variant === 'min' ? ' section-nav--min' : ''}`}>
      {/* the wordmark doubles as the "home / hub" affordance (FR-41.2) */}
      <Link className="snav-brand" href={hubHref(locale)} aria-label={dict.nav.homeAria}>
        {/* the wordmark is the site brand — it does not translate */}
        <span className="snav-mark">Lostland</span>
      </Link>

      {/* 'min' keeps the middle empty so the bar stays whisper-quiet */}
      {variant === 'full' ? linksRow : <span className="snav-mid snav-mid--min" />}

      <div className="snav-end">
        {/* Saved: the visitor's own section, beside their other choices */}
        <Link
          className={`snav-saved${saved.isActive ? ' is-active' : ''}`}
          href={saved.href}
          aria-current={saved.isActive ? 'page' : undefined}
          title={saved.label}
        >
          <svg viewBox="0 0 16 16" fill={saved.isActive ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M4 2.5h8v11.5l-4-3-4 3z" />
          </svg>
          <span className="snav-saved-label">{saved.label}</span>
          {/* how many are saved: a client island, read after mount */}
          <SavedCount />
        </Link>
        <ThemeToggle label={dict.nav.themeToggle} />
        <LanguageSwitcher locale={locale} label={dict.gallery.langLabel} recentLabel={dict.gallery.langRecent} allLabel={dict.gallery.langAll} />
      </div>
    </header>
  );
};
