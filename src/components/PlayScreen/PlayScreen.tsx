'use client';

/**
 * PlayScreen — rendering only (state machine in PlayScreen.logic.ts).
 * The Game Table (FR-12/13/14/15/16): playbar with back link + language
 * switcher, DeckHeader (+ ModeToggle), the table panel with pile/dealt
 * card (tilted "as it landed"), score slider in sorted mode, restore
 * note, nudge, end recap, and the reading overlay. Pure composition —
 * zero inline logic (cleaner M-2; v2 also lifts the last view-string
 * derivations into the hook per R-3: hint, caption, showDealAnimation).
 *
 * v2 (FR-25): the Enlarge trigger is the higher-contrast `--v2` button;
 * on the first flip of a session it expands into a labeled pill
 * ("⤢ Make it big", localized) and the flip-hint teaches once — both
 * driven by `logic.enlargeFirst`, retired after one enlarge or a second
 * flip. The reading overlay itself is unchanged (FR-15).
 *
 * v4 (FR-40.2/41.2): the back link now returns to the relocated gallery
 * (/[locale]/feast-cards) and a quiet Home affordance beside the switcher
 * reaches the hub — the minimal top-corner treatment (design-spec-v4
 * §1.2 placement 2) so the table keeps breathing.
 */
import Link from 'next/link';
import { DeckHeader } from '@/components/DeckHeader';
import { DrawPile } from '@/components/DrawPile';
import { EndScene } from '@/components/EndScene';
import { FlipCard } from '@/components/FlipCard';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { ModeToggle } from '@/components/ModeToggle';
import { PlayControls } from '@/components/PlayControls';
import { ReadingOverlay } from '@/components/ReadingOverlay';
import { ScoreSlider } from '@/components/ScoreSlider';
import { ThemeToggle } from '@/components/ThemeToggle';
import { getDictionary } from '@/i18n/get-dictionary';
import { feastCardsHref, hubHref } from '@/lib/routes';
import { usePlayScreenLogic } from './PlayScreen.logic';
import type { PlayScreenProps } from './PlayScreen.types';
import './PlayScreen.styles.css';

export const PlayScreen = (props: PlayScreenProps) => {
  const { locale, deck, sortedCards } = props;
  const logic = usePlayScreenLogic(props);
  const dict = getDictionary(locale);

  return (
    <div className="play-wrap">
      <nav className="playbar">
        {/* back to the gallery it came from — now under /feast-cards */}
        <Link className="back-link" href={feastCardsHref(locale)}>
          {dict.play.backToDecks}
        </Link>
        <span className="playbar-end">
          {/* the quiet hub affordance (FR-41.2) + the locale switcher */}
          <Link className="playbar-home" href={hubHref(locale)}>
            {dict.nav.home}
          </Link>
          <ThemeToggle label={dict.nav.themeToggle} />
          <LanguageSwitcher locale={locale} label={dict.gallery.langLabel} recentLabel={dict.gallery.langRecent} allLabel={dict.gallery.langAll} />
        </span>
      </nav>

      <DeckHeader deck={deck} cardCount={logic.total} locale={locale}>
        <ModeToggle
          mode={logic.mode}
          scoreNoun={deck.scoreNoun}
          locale={locale}
          onChange={logic.changeMode}
        />
      </DeckHeader>

      {/* the table: one active card, ever (FR-2.8); draws announced (a11y) */}
      <section className="table-panel" ref={logic.panelRef}>
        {/* restore notice: absolutely placed → zero layout shift (FR-14.4) */}
        {logic.showRestoreNote && (
          <p className="restore-note">{dict.play.restoreNote}</p>
        )}

        {/* side arrows: previous / next card (←/→ keys do the same).
            Logical sides + a CSS-mirrored chevron, so RTL reads naturally. */}
        {!logic.ended && (
          <>
            <button
              type="button"
              className="card-nav card-nav--prev"
              aria-label={dict.play.prevCardAria}
              disabled={!logic.canGoBack}
              onClick={logic.goBack}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M10 3L5 8l5 5" />
            </svg>
            </button>
            <button
              type="button"
              className="card-nav card-nav--next"
              aria-label={dict.play.nextCardAria}
              onClick={logic.goForward}
            >
              <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M6 3l5 5-5 5" />
            </svg>
            </button>
          </>
        )}

        <div aria-live="polite">
          {logic.ended ? (
            <EndScene
              total={logic.total}
              playedPrompts={logic.recapPrompts}
              locale={locale}
              onShuffle={logic.shuffle}
            />
          ) : (
            <div className={`stage-flex ${logic.active ? 'has-active' : 'pre-draw'}`}>
              {logic.mode === 'random' && (
                <DrawPile
                  deck={deck}
                  remaining={logic.remaining}
                  total={logic.total}
                  onDraw={logic.draw}
                  locale={locale}
                />
              )}

              <div className={`slot-zone${logic.flipped ? ' is-flipped' : ''}`}>
                {logic.active ? (
                  <>
                    <FlipCard
                      /* key change remounts → deal-in replays on gestures only */
                      key={`${logic.active.cardId}-${logic.dealSeq}`}
                      deck={deck}
                      card={logic.active}
                      flipped={logic.flipped}
                      onToggle={logic.toggleFlip}
                      locale={locale}
                      dealt={logic.showDealAnimation}
                      /* the card turns itself face-up once it lands */
                      onLanded={logic.onCardLanded}
                      number={logic.cardNumber}
                      tilted
                      answerShown={logic.answerShown}
                      onShowAnswer={logic.showAnswer}
                    />

                    {/* Enlarge — a SIBLING of the card scene (FR-15.1);
                        visible/focusable only while flipped. v2 (FR-25):
                        higher contrast, and a labeled pill on the first
                        flip of the session. */}
                    <div className="card-attach">
                      <button
                        ref={logic.enlargeRef}
                        type="button"
                        className={`enlarge-btn enlarge-btn--v2${
                          logic.enlargeFirst ? ' is-first' : ''
                        }`}
                        aria-label={dict.card.enlargeAria}
                        aria-hidden={!logic.flipped}
                        tabIndex={logic.flipped ? 0 : -1}
                        onClick={logic.openOverlay}
                      >
                        <svg
                          viewBox="0 0 16 16"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.7"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          aria-hidden="true"
                        >
                          <path d="M9.5 2.5h4v4M6.5 13.5h-4v-4M13.5 2.5L9 7M2.5 13.5L7 9" />
                        </svg>
                        <span className="enlarge-label">
                          {dict.card.enlargeLabel}
                        </span>
                      </button>
                    </div>

                    <p
                      className={`flip-hint${logic.isNudge ? ' is-nudge' : ''}${
                        logic.enlargeFirst ? ' is-teach' : ''
                      }`}
                    >
                      {logic.hint}
                    </p>

                    {/* sorted mode 2.0: the interactive score slider (FR-13);
                        random mode gets NO slider (FR-13.8) */}
                    {logic.mode === 'sorted' && (
                      <ScoreSlider
                        sortedCards={sortedCards}
                        currentIndex={logic.sortedIndex}
                        scoreNoun={deck.scoreNoun}
                        locale={locale}
                        onJump={logic.jumpTo}
                        onPreview={logic.setPreview}
                      />
                    )}
                  </>
                ) : (
                  <div className="slot-empty">{dict.play.drawToBegin}</div>
                )}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* controls under the table; sticky action bar on phones (FR-12.4) */}
      <div className="stage-controls">
        {logic.ended ? null : logic.mode === 'random' ? (
          <PlayControls
            mode="random"
            locale={locale}
            drawnCount={logic.drawnCount}
            remaining={logic.remaining}
            onDraw={logic.draw}
          />
        ) : (
          <PlayControls
            mode="sorted"
            locale={locale}
            index={logic.sortedIndex}
            displayIndex={logic.displayIndex}
            total={logic.total}
            onStep={logic.stepBy}
          />
        )}
      </div>

      {/* reading mode (FR-15): re-renders the SAME face at reading size */}
      {logic.overlayOpen && logic.active && (
        <ReadingOverlay
          deck={deck}
          card={logic.active}
          locale={locale}
          answerShown={logic.answerShown}
          onShowAnswer={logic.showAnswer}
          caption={logic.caption}
          onClose={logic.closeOverlay}
        />
      )}
    </div>
  );
};
