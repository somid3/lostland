/**
 * GalleryView — rendering only (policy in GalleryView.logic.ts).
 * The Living Shelf (FR-11/12) + v3 landing structure (FR-30/32/35):
 * wordmark header with the language switcher alone at its END corner
 * (the v2 calm toggle is DELETED — FR-30.1; the inline-start corner is
 * free), the date-aware "This Feast / Next Feast" band (FR-35), the
 * top-level collection switch (FR-32.3), the category-chip row (scoped
 * to the game collection), and TWO server-rendered deck grids — game and
 * feast — of which exactly one is visible at a time.
 *
 * The server renders every tile of BOTH collections; CollectionSwitch
 * (client) toggles the sections' `hidden` flags, and CategoryChips
 * (client) filters [data-cat] tiles WITHIN the game grid only — both are
 * navigation chrome, never game state (FR-22.6/FR-32.6). v3 removed the
 * one-shot entrance ceremony: the shelf simply IS there, calm (FR-30.2).
 *
 * v4 (FR-40.1/41.2): the gallery MOVED verbatim to /[locale]/feast-cards;
 * the cross-section nav FOLDS INTO this existing header (never a second
 * bar — design-spec-v4 §1.2 placement 1): the wordmark links home to the
 * hub, the section links sit under the tagline with Feast Cards active,
 * and the switcher stays at its corner. Nothing else changed.
 */
import { CategoryChips } from '@/components/CategoryChips';
import { CollectionSwitch } from '@/components/CollectionSwitch';
import { DeckTile } from '@/components/DeckTile';
import { FeastBand } from '@/components/FeastBand';
import { SectionNav } from '@/components/SectionNav';
import { getDictionary } from '@/i18n/get-dictionary';
import { isBelowFold } from './GalleryView.logic';
import type { GalleryViewProps } from './GalleryView.types';
import './GalleryView.styles.css';
import { INFO_ICON, SectionInfo } from '@/components/SectionInfo';

export const GalleryView = ({ gameItems, feastItems, locale }: GalleryViewProps) => {
  const dict = getDictionary(locale);

  return (
    <div className="gallery has-chips">
      {/* the STANDARD cross-section bar (same on both sub-apps): Lostland
          wordmark → hub, section links, and the locale switcher */}
      <SectionNav locale={locale} active="feast-cards" variant="full" />

      <header className="site-header">
        {/* the menu already names the section: the heading is for screen readers */}
        <h1 className="visually-hidden">{dict.hub.ffTitle}</h1>
        <SectionInfo
          className="tagline"
          tagline={dict.gallery.tagline}
          label={dict.hub.infoLabel}
          title={dict.sectionInfo.feastTitle}
          intro={dict.sectionInfo.feastIntro}
          tips={[
            { icon: INFO_ICON.deck, text: dict.sectionInfo.feastPick },
            { icon: INFO_ICON.reveal, text: dict.sectionInfo.feastReveal },
            { icon: INFO_ICON.enlarge, text: dict.sectionInfo.feastEnlarge },
            { icon: INFO_ICON.shuffle, text: dict.sectionInfo.feastMode },
            { icon: INFO_ICON.resume, text: dict.sectionInfo.feastResume },
          ]}
          closeLabel={dict.sectionInfo.close}
          hideId="feast"
          hideLabel={dict.sectionInfo.hide}
        />
      </header>

      {/* FR-35: the date-aware hero — current + next Feast, computed live
          on the client; stable skeleton before mount; omitted when the
          date is out of the encoded range */}
      <FeastBand locale={locale} items={feastItems} />

      {/* FR-32.3: Game Decks · Nineteen-Day Feasts, above the chips */}
      <CollectionSwitch locale={locale} />

      {/* FR-22: category chips — counts derived from the GAME items only
          (they filter within the game collection; hidden under feasts) */}
      <CategoryChips
        locale={locale}
        categories={gameItems.map((item) => item.deck.category)}
      />

      {/* both collections server-rendered; one visible at a time (FR-32.6) */}
      <main aria-label={dict.gallery.gridAria}>
        <section
          className="deck-grid"
          data-collection="game"
          aria-label={dict.feast.collectionGame}
        >
          {gameItems.map((item, index) => (
            <DeckTile
              key={item.deck.deckId}
              deck={item.deck}
              cardCount={item.cardCount}
              locale={locale}
              lazy={isBelowFold(index)}
            />
          ))}
        </section>
        <section
          className="deck-grid"
          data-collection="feast"
          aria-label={dict.feast.collectionFeasts}
          hidden
        >
          {feastItems.map((item) => (
            /* feast covers are gradient+motif (no <img>), so the eager/lazy
               fold is moot here; lazy keeps any future PNGs polite */
            <DeckTile
              key={item.deck.deckId}
              deck={item.deck}
              cardCount={item.cardCount}
              locale={locale}
              lazy
            />
          ))}
        </section>
      </main>

      {/* the STANDARD footer is global (InstallHint in the layout): install
          steps + the Lostland wordmark — identical on both sub-apps */}
    </div>
  );
};
