/**
 * WorldTopicView — a theme's or an event's page: its title (an event adds
 * its dates and its theme), then the theme's quotes, prayers and stories.
 * No commentary: the passages stand on their own. A small line above
 * the title names the force the theme belongs to (disintegration or
 * integration) and links to its column. Rendering only
 * (WorldTopicView.logic.ts); a server component whose cards are client
 * islands (WorldCard).
 */
import Link from 'next/link';
import { WorldCard } from '@/components/WorldCard';
import { ThemeEmblem } from '@/components/ThemeEmblem';
import { getDictionary } from '@/i18n/get-dictionary';
import { WORLD_ICON } from '@/lib/world-icons';
import { worldHref } from '@/lib/routes';
import { topicView } from './WorldTopicView.logic';
import type { WorldTopicViewProps } from './WorldTopicView.types';
import '@/components/Daily/Daily.styles.css';
import './WorldTopicView.styles.css';

const Icon = ({ d }: { d: string }) => (
  <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const WorldTopicView = ({ locale, topic }: WorldTopicViewProps) => {
  const full = getDictionary(locale);
  const dict = full.world;
  const view = topicView(locale, full, topic);

  return (
    <main className="daily-body wtopic">
      <div className="wtopic-bar">
        <Link className="daily-chip wtopic-back" href={worldHref(locale)}>
          <Icon d={WORLD_ICON.prev} />
          {dict.nav}
        </Link>
      </div>

      <header className="wtopic-header">
        <Link className={`wtopic-force wtopic-force-${topic.theme.force}`} href={view.force.href}>
          {view.force.label}
        </Link>
        {view.theme && (
          <Link className="wtopic-theme" href={view.theme.href}>
            {view.theme.title}
          </Link>
        )}
        {/* a theme (not an event) has its small animated picture */}
        {topic.kind === 'theme' && <ThemeEmblem slug={topic.theme.slug} className="wtopic-emblem" />}
        <h1 className="wtopic-title">{view.title}</h1>
        {view.dates && <p className="wtopic-dates">{view.dates}</p>}
        {view.events.length > 0 && (
          <ul className="wtopic-events" aria-label={dict.events}>
            {view.events.map((event) => (
              <li key={event.href}>
                <Link className="daily-chip" href={event.href}>
                  {event.title}
                </Link>
              </li>
            ))}
          </ul>
        )}
      </header>

      <nav className="wtopic-jump" aria-label={dict.jumpAria}>
        {view.groups.map((group) => (
          <a key={group.id} href={`#${group.id}`}>
            {group.title}
          </a>
        ))}
      </nav>

      {view.groups.map((group) => (
        <section key={group.id} id={group.id} className="wtopic-group" aria-labelledby={`${group.id}-title`}>
          <h2 id={`${group.id}-title`} className="wtopic-heading">
            <span className="rule" aria-hidden="true" />
            {group.title}
            <span className="rule" aria-hidden="true" />
          </h2>
          {group.cards.map((card) => (
            <WorldCard key={card.passage.id} locale={locale} passage={card.passage} songs={card.songs} />
          ))}
        </section>
      ))}


      <footer className="daily-foot wtopic-foot">
        {dict.englishNote && <p>{dict.englishNote}</p>}
        <p>{dict.sourceNote}</p>
        <p lang="en">Copyright © Bahá’í International Community</p>
      </footer>
    </main>
  );
};
