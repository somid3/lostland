/**
 * WorldIndex — the World page (/[locale]/world): quotes, prayers and
 * stories from the Bahá’í writings for the events of our time, set in two
 * columns, the writings' own pair of processes: forces of disintegration
 * and forces of integration. Each column lists its themes, and under a
 * theme its events; every link opens that theme's or event's page.
 * Rendering only (WorldIndex.logic.ts); a server component with one client
 * island, the link to the program.
 *
 * Wide screens set the columns side by side, the first at the reading side
 * (the right in fa and ar). On phones they stack, and a two-button bar at
 * the top (plain anchors, no script) takes the eye to either at once, so
 * neither sits unseen below the other.
 */
import Link from 'next/link';
import { WorldProgramChip } from '@/components/WorldProgramChip';
import { getDictionary } from '@/i18n/get-dictionary';
import { WORLD_ICON } from '@/lib/world-icons';
import { indexView } from './WorldIndex.logic';
import type { WorldIndexProps, WorldIndexTheme } from './WorldIndex.types';
import '@/components/Daily/Daily.styles.css';
import './WorldIndex.styles.css';

const Go = () => (
  <svg className="windex-go" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={WORLD_ICON.next} />
  </svg>
);

const Theme = ({ theme, eventsLabel }: { theme: WorldIndexTheme; eventsLabel: string }) => (
  <li className="windex-theme">
    <Link className="windex-row" href={theme.href}>
      <span className="windex-row-title">{theme.title}</span>
      <Go />
    </Link>
    {theme.events.length > 0 && (
      <ul className="windex-events" aria-label={eventsLabel}>
        {theme.events.map((event) => (
          <li key={event.href}>
            <Link className="windex-event" href={event.href}>
              <span className="windex-event-title">{event.title}</span>
              <span className="windex-event-dates">{event.dates}</span>
            </Link>
          </li>
        ))}
      </ul>
    )}
  </li>
);

export const WorldIndex = ({ locale }: WorldIndexProps) => {
  const full = getDictionary(locale);
  const dict = full.world;
  const view = indexView(locale, full);

  return (
    <main className="daily-body windex">
      <header className="daily-header">
        <div className="daily-wordmark-row">
          <span className="rule" aria-hidden="true" />
          <h1 className="daily-wordmark">{dict.title}</h1>
          <span className="rule" aria-hidden="true" />
        </div>
        <p className="daily-tagline">{dict.tagline}</p>
      </header>

      <div className="windex-bar">
        <WorldProgramChip locale={locale} />
      </div>

      {/* phones: both columns' names at once, each a jump to its column */}
      <nav className="windex-jump" aria-label={dict.forcesAria}>
        {view.columns.map((col) => (
          <a key={col.force} className={`windex-jump-${col.force}`} href={`#windex-${col.force}`}>
            {col.heading}
          </a>
        ))}
      </nav>

      <div className="windex-columns" role="group" aria-label={dict.forcesAria}>
        {view.columns.map((col) => (
          <section key={col.force} className={`windex-col windex-col-${col.force}`} aria-labelledby={`windex-${col.force}`}>
            <header className="windex-col-head">
              <h2 id={`windex-${col.force}`} className="windex-col-title">
                {col.heading}
              </h2>
              <p className="windex-col-note">{col.note}</p>
            </header>
            <ul className="windex-themes">
              {col.themes.map((theme) => (
                <Theme key={theme.href} theme={theme} eventsLabel={dict.events} />
              ))}
            </ul>
          </section>
        ))}
      </div>

      <footer className="daily-foot windex-foot">
        {dict.englishNote && <p>{dict.englishNote}</p>}
        <p>{dict.sourceNote}</p>
        <p lang="en">Copyright © Bahá’í International Community</p>
      </footer>
    </main>
  );
};
