/**
 * SiteFooter — rendering only (helpers in SiteFooter.logic.ts).
 * The one footer at the bottom of every page, placed once by the root
 * layout: the sections in two centred lines (FooterSections: the top bar's four, then Music and Themes), then the install buttons
 * (InstallHint), then the quiet line with the wordmark, "About" and
 * "Download code" (SourceFooter).
 */
import { FooterSections } from '@/components/FooterSections';
import { InstallHint } from '@/components/InstallHint';
import { INSTALL_COPY } from '@/i18n/install-copy';
import { SourceFooter } from '@/components/SourceFooter';
import { footerMoreSections, footerSections, footerSectionsLabel } from './SiteFooter.logic';
import type { SiteFooterProps } from './SiteFooter.types';
import './SiteFooter.styles.css';

export const SiteFooter = ({ locale }: SiteFooterProps) => {
  return (
    <footer className="site-footer">
      {/* a client island: it highlights the page's section and shows
          how many are saved */}
      <FooterSections sections={footerSections(locale)} more={footerMoreSections(locale)} label={footerSectionsLabel(locale)} />
      <InstallHint locale={locale} copy={INSTALL_COPY[locale] ?? INSTALL_COPY.en} />
      {/* server-rendered, so it stays when the install panel hides
          inside the installed app */}
      <SourceFooter locale={locale} />
    </footer>
  );
};
