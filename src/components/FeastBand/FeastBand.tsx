'use client';

/**
 * FeastBand — rendering only (date logic in FeastBand.logic.ts).
 * The v3 "This Feast / Next Feast" hero (FR-35): a calm, reverent two-up
 * band near the top of the landing page featuring the CURRENT and NEXT
 * Nineteen-Day Feast decks, computed live from today's date (FR-34).
 * Grayscale chrome; the compact 5:8 covers are the only color. Each
 * feature links to that feast deck's play screen. The pre-hydration
 * default renders at IDENTICAL dimensions as a quiet skeleton, so the
 * post-mount swap never shifts the shelf below (FR-35.3); an out-of-range
 * date omits the band entirely (FR-35.5).
 */
import Link from 'next/link';
import { DeckCover } from '@/components/DeckCover';
import { getDictionary } from '@/i18n/get-dictionary';
import { formatCardCount } from '@/i18n/format';
import { useFeastBandLogic } from './FeastBand.logic';
import type { FeastBandProps } from './FeastBand.types';
import './FeastBand.styles.css';

export const FeastBand = (props: FeastBandProps) => {
  const dict = getDictionary(props.locale);
  const logic = useFeastBandLogic(props);

  // Absent (out-of-range date / no feast data): render nothing (FR-35.5).
  if (!logic.features) return null;

  return (
    <section
      className={`feast-band${logic.skeleton ? ' is-skeleton' : ''}`}
      aria-label={logic.bandAria}
    >
      <p className="feast-band-title">{logic.title}</p>
      <div className="feast-band-row">
        {logic.features.map((feature) => (
          <div className="feast-feature" key={feature.eyebrow}>
            <span className="feat-eyebrow">{feature.eyebrow}</span>
            <Link className="feat-link" href={feature.href}>
              {/* compact cover — no ghost stack in the band (it is a
                  feature, not the browsing deck; keeps the hero calm) */}
              <span className="feat-cover">
                <DeckCover deck={feature.item.deck} kenBurns="off" motion />
              </span>
              <span className="feat-text">
                <span className="feat-name">{feature.item.deck.name}</span>
                <span className="feat-meaning">{feature.item.deck.description}</span>
                <span className="feat-count">
                  {formatCardCount(props.locale, dict, feature.item.cardCount)}
                </span>
              </span>
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
};
