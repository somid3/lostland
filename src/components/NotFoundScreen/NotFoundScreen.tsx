'use client';

/**
 * NotFoundScreen — the localized Not Found state (FR-10.1, FR-17.2).
 * Grayscale and playful: the shared CardFace as a static face-up joke
 * card whose corner reads "Lost: 10" (localized), plus the language
 * switcher so even a dead end can change language (AC-12).
 *
 * v4 (FR-40.2): /[locale] is now the section HUB, so the primary button
 * leads "Back home" (label re-verified per the link audit) via the
 * central route builder.
 */
import Link from 'next/link';
import { CardFace } from '@/components/CardFace';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { getDictionary } from '@/i18n/get-dictionary';
import { formatScoreCorner } from '@/i18n/format';
import { hubHref } from '@/lib/routes';
import { LOST_SCORE } from './NotFoundScreen.logic';
import type { NotFoundScreenProps } from './NotFoundScreen.types';
import './NotFoundScreen.styles.css';

export const NotFoundScreen = ({ locale }: NotFoundScreenProps) => {
  const dict = getDictionary(locale);

  return (
    <main className="nf">
      {/* switcher rides the top end corner, playbar-style (chrome §4.1) */}
      <nav className="nf-bar">
        <LanguageSwitcher locale={locale} label={dict.gallery.langLabel} recentLabel={dict.gallery.langRecent} allLabel={dict.gallery.langAll} removeLabel={dict.music.removeFilter} />
      </nav>

      <p className="nf-eyebrow">{dict.notFound.eyebrow}</p>
      <h1>{dict.notFound.title}</h1>
      <p className="nf-copy">{dict.notFound.copy}</p>

      {/* the joke card: the SHARED face, real anatomy (cleaner H-3) */}
      <div className="nf-frame">
        <CardFace
          title="Feast Cards"
          prompt={dict.notFound.cardPrompt}
          scoreText={formatScoreCorner(locale, dict, dict.notFound.lostNoun, LOST_SCORE)}
        />
      </div>

      {/* v4: home = the hub (app home) — FR-40.2 link audit */}
      <Link className="btn btn-primary" href={hubHref(locale)}>
        {dict.notFound.backHome}
      </Link>
    </main>
  );
};
