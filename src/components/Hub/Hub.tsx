/**
 * Hub — rendering only (view models in Hub.logic.ts).
 * The v4 section landing at /[locale] (FR-41.1, design-spec-v4 §1.1):
 * a calm, uncrowded home on the light paper palette. One short localized
 * welcome line, then THREE large entry cards — Daily (a page with a few
 * quiet lines), Feast Cards (hints a small
 * stacked-deck edge, echoing the shelf tile) and Transcendental (hints a
 * single quiet ring + one settled dot, previewing the counter circle,
 * with the disambiguating kicker above the name).
 *
 * Each whole card is a real <Link> (Fitts's Law: the card IS the target),
 * keyboard-focusable with the app's one focus ring. Art is abstract,
 * grayscale, symbol-free (content rule 10 — no sacred symbols, no color).
 * Server component: purely static content (FR-41.6).
 */
import Link from 'next/link';
import { getDictionary } from '@/i18n/get-dictionary';
import { hubCards } from './Hub.logic';
import type { HubProps } from './Hub.types';
import './Hub.styles.css';

/** Which abstract art (and card tone) each section uses. */
const ART = { 'feast-cards': 'deck', meditation: 'ring', daily: 'page' } as const;

export const Hub = ({ locale }: HubProps) => {
  const dict = getDictionary(locale);
  const cards = hubCards(locale, dict);

  return (
    <main className="hub-wrap">
      <div className="hub-head">
        <span className="hub-sub">{dict.hub.welcome}</span>
      </div>

      <div className="hub-grid">
        {cards.map((card) => (
          <Link
            key={card.id}
            className={`hub-card hub-card--${ART[card.id]}`}
            href={card.href}
          >
            {/* abstract grayscale art — decorative only (aria-hidden) */}
            {card.id === 'feast-cards' ? (
              <span className="hub-art hub-art--deck" aria-hidden="true">
                <span className="hcd hcd-3" />
                <span className="hcd hcd-2" />
                <span className="hcd hcd-1" />
              </span>
            ) : card.id === 'meditation' ? (
              <span className="hub-art hub-art--ring" aria-hidden="true">
                <span className="hring" />
                <span className="hring-dot" />
              </span>
            ) : (
              /* Daily: one page with a few quiet lines of text */
              <span className="hub-art hub-art--page" aria-hidden="true">
                <span className="hpage">
                  <span className="hline hline--short" />
                  <span className="hline" />
                  <span className="hline" />
                  <span className="hline hline--mid" />
                </span>
              </span>
            )}

            {card.kicker && <span className="hub-kicker">{card.kicker}</span>}
            <span className="hub-title">{card.title}</span>
            <span className="hub-desc">{card.description}</span>
            <span className="hub-enter">
              {card.enter}{' '}
              <span aria-hidden="true" className="hub-arrow">
                →
              </span>
            </span>
          </Link>
        ))}
      </div>
    </main>
  );
};
