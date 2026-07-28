'use client';

/**
 * FeastBand logic — the live Gregorian→Bahá'í featuring (FR-34/FR-35).
 *
 * STATIC-EXPORT SAFETY (FR-35.3): the gallery is prebuilt, so "today's
 * Feast" can never be baked at build time. The server (and the client's
 * FIRST render — identical, so no hydration mismatch) shows a stable
 * DEFAULT: the first two feast decks as a neutral skeleton at the exact
 * final dimensions. After mount, useEffect reads the visitor's clock and
 * swaps in the date-correct pair from feastForDate() — the same pure
 * module the FR-34.4 unit test exercises. Local civil date (midnight
 * boundary) is the documented "today"; sunset precision is out of scope
 * (FR-34.5). An out-of-range date resolves to null → the band unmounts
 * entirely — never an error, never a blank frame (FR-35.5).
 */
import { useEffect, useState } from 'react';
import { feastForDate } from '@/lib/bahai-calendar.mjs';
import { getDictionary } from '@/i18n/get-dictionary';
import { deckHref } from '@/lib/routes';
import type { FeastBandItem, FeastBandProps, FeastFeatureView } from './FeastBand.types';

/** Resolver outcome: pre-mount default, resolved pair, or hide-the-band. */
type BandMode =
  | { kind: 'default' }
  | { kind: 'loaded'; currentMonth: number; nextMonth: number }
  | { kind: 'absent' };

export interface FeastBandLogic {
  /** Localized small title ("By today's date"). */
  title: string;
  /** aria-label for the band section. */
  bandAria: string;
  /** True while the stable pre-hydration default is showing. */
  skeleton: boolean;
  /** The two features to render, or null → render nothing (FR-35.5). */
  features: FeastFeatureView[] | null;
}

/** items lookup by Bahá'í month number (1–19). */
function byMonth(items: FeastBandItem[], month: number): FeastBandItem | undefined {
  return items.find((i) => i.deck.feastMonth === month);
}

export function useFeastBandLogic(props: FeastBandProps): FeastBandLogic {
  const { locale, items } = props;
  const dict = getDictionary(locale);
  // First render (server AND client) = 'default' → hydration-identical.
  const [mode, setMode] = useState<BandMode>({ kind: 'default' });

  // After mount: resolve against the visitor's local date — live, no
  // rebuild needed as the calendar advances (FR-35.2).
  useEffect(() => {
    const resolved = feastForDate(new Date());
    setMode(
      resolved
        ? {
            kind: 'loaded',
            currentMonth: resolved.current.feastMonth,
            nextMonth: resolved.next.feastMonth,
          }
        : { kind: 'absent' },
    );
  }, []);

  // Pick the pair: default = months 1+2 (skeleton), loaded = the real pair.
  let pair: [FeastBandItem, FeastBandItem] | null = null;
  if (mode.kind !== 'absent') {
    const a = mode.kind === 'loaded' ? byMonth(items, mode.currentMonth) : byMonth(items, 1);
    const b = mode.kind === 'loaded' ? byMonth(items, mode.nextMonth) : byMonth(items, 2);
    if (a && b) pair = [a, b];
  }

  // v4 (FR-40.2): hrefs come from the shared lib/routes builder — the
  // play screen moved under /[locale]/feast-cards/deck/[deckId].
  const features: FeastFeatureView[] | null = pair
    ? [
        {
          eyebrow: dict.feast.thisFeast,
          item: pair[0],
          href: deckHref(locale, pair[0].deck.deckId),
        },
        {
          eyebrow: dict.feast.nextFeast,
          item: pair[1],
          href: deckHref(locale, pair[1].deck.deckId),
        },
      ]
    : null; // absent / missing data → the band is simply omitted

  return {
    title: dict.feast.byDate,
    bandAria: `${dict.feast.thisFeast} / ${dict.feast.nextFeast}`,
    skeleton: mode.kind === 'default',
    features,
  };
}
