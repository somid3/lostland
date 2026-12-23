'use client';

/**
 * MusicBirds — popular songs as songbirds on a branch: in place of
 * the list while nothing is chosen, and in the empty list when nothing
 * matches. Each bird has a paper tag hanging under the branch with its
 * title, artist and plays; a monkey hanging from the branch's far end
 * holds one more on a card. A hummingbird hovers above, only for the eye.
 * Rendering only (logic in MusicBirds.logic.ts).
 */
import { Fragment } from 'react';
import { useMusicBirdsLogic } from './MusicBirds.logic';
import type { MusicBirdsProps } from './MusicBirds.types';
import './MusicBirds.styles.css';

/** A round songbird facing the reading direction's end; its head turns on its own. */
const BirdArt = () => (
  <svg className="mbird-art" viewBox="0 0 64 64" aria-hidden="true">
    <path className="mbird-tail" d="M12 36 L1 30 L4 40 Z" />
    <ellipse className="mbird-body" cx="30" cy="35" rx="21" ry="19" />
    <ellipse className="mbird-belly" cx="34" cy="42" rx="12" ry="9" />
    <path className="mbird-wing" d="M14 33 C 18 24, 32 26, 34 36 C 28 42, 18 42, 14 33 Z" />
    <g className="mbird-head">
      <circle className="mbird-eye" cx="40" cy="27" r="2.4" />
      <circle className="mbird-cheek" cx="43" cy="33" r="2.8" />
      <path className="mbird-beak" d="M49 29 L57 31.5 L49 34 Z" />
    </g>
    <path className="mbird-feet" d="M26 53 L24 60 M34 53 L36 60" />
  </svg>
);

/** The monkey's tail where it curls over the branch. */
const MonkeyHook = () => (
  <svg className="mbird-monkey-hook" viewBox="0 0 60 16" aria-hidden="true">
    <path className="mbird-monkey-tail" d="M30 16 L30 10 C 30 2, 40 1, 40 8 C 40 13, 34 14, 33 10" />
  </svg>
);

/** The monkey, upside down, its arms reaching down to hold the card. */
const MonkeyArt = () => (
  <svg className="mbird-monkey-art" viewBox="0 0 60 96" aria-hidden="true">
    <path className="mbird-monkey-tail" d="M30 33 L30 0" />
    <path className="mbird-monkey-legs" d="M24 34 C 18 28, 14 24, 17 18 M36 34 C 42 28, 46 24, 43 18" />
    <path className="mbird-monkey-arms" d="M19 50 C 13 62, 12 74, 15 86 M41 50 C 47 62, 48 74, 45 86" />
    <circle className="mbird-monkey-fur" cx="15" cy="87" r="3.4" />
    <circle className="mbird-monkey-fur" cx="45" cy="87" r="3.4" />
    <ellipse className="mbird-monkey-fur" cx="30" cy="46" rx="13" ry="15" />
    <ellipse className="mbird-monkey-belly" cx="30" cy="47" rx="7.5" ry="10" />
    <circle className="mbird-monkey-fur" cx="17.5" cy="70" r="5" />
    <circle className="mbird-monkey-fur" cx="42.5" cy="70" r="5" />
    <circle className="mbird-monkey-face" cx="17.5" cy="70" r="2.6" />
    <circle className="mbird-monkey-face" cx="42.5" cy="70" r="2.6" />
    <circle className="mbird-monkey-fur" cx="30" cy="70" r="12.5" />
    <path
      className="mbird-monkey-face"
      d="M20 72 C 20 64, 26 62, 30 66 C 34 62, 40 64, 40 72 C 40 79, 35 82, 30 82 C 25 82, 20 79, 20 72 Z"
    />
    {/* upside down: the smile above the eyes */}
    <path className="mbird-monkey-line" d="M26 68 Q 30 65 34 68" />
    <circle className="mbird-monkey-eye" cx="25.5" cy="75" r="1.9" />
    <circle className="mbird-monkey-eye" cx="34.5" cy="75" r="1.9" />
  </svg>
);

/** A hummingbird, wings a blur, beak to the front. */
const HummingbirdArt = () => (
  <svg className="mbird-humming-art" viewBox="0 0 50 34" aria-hidden="true">
    <path className="mbird-humming-tail" d="M12 21 L1 26 L4 19 L1 14 Z" />
    <ellipse className="mbird-humming-body" cx="20" cy="20" rx="10" ry="6.5" transform="rotate(-12 20 20)" />
    <circle className="mbird-humming-body" cx="30" cy="14" r="5.4" />
    <circle className="mbird-humming-throat" cx="31" cy="18" r="3" />
    <circle className="mbird-humming-eye" cx="32" cy="12.6" r="1.2" />
    <path className="mbird-humming-beak" d="M35 13.5 L49 11.5" />
    <g className="mbird-humming-wings">
      <ellipse cx="18" cy="9" rx="10" ry="3.4" transform="rotate(-24 18 9)" />
      <ellipse cx="21" cy="8" rx="8" ry="2.6" transform="rotate(-48 21 8)" />
    </g>
  </svg>
);

/** A song's paper tag: its title, artist and plays. */
const Tag = ({ title, artist, heard, held }: { title: string; artist: string; heard: string; held?: boolean }) => (
  <span className={`mbird-tag${held ? ' is-held' : ''}`}>
    <span className="mbird-name" dir="auto">
      {title}
    </span>
    <span className="mbird-by" dir="auto">
      {artist}
    </span>
    <span className="mbird-heard">
      <svg viewBox="0 0 10 10" aria-hidden="true">
        <path d="M2.5 1.5v7l6-3.5z" />
      </svg>
      {heard}
    </span>
  </span>
);

export const MusicBirds = ({ locale, title, hideTitle, top, onShow }: MusicBirdsProps) => {
  const logic = useMusicBirdsLogic(locale, top, onShow);
  if (!logic.birds.length) return null;
  const monkey = logic.monkey;
  // a monkey hanging from the branch by its tail, holding one more song on a card
  const monkeyEl = monkey && (
    <li
      className={`mbird-end${monkey.song && logic.flying === monkey.song.id ? ' is-flying' : ''}`}
      style={monkey.style}
      aria-hidden={monkey.song ? undefined : true}
    >
      <svg className="mbird-branch" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
        <path d={monkey.branch} />
      </svg>
      <span className="mbird-monkey">
        <MonkeyHook />
        <span className="mbird-monkey-reach" aria-hidden="true" />
        {monkey.song ? (
          <button
            type="button"
            className="mbird-monkey-btn"
            aria-label={monkey.song.label}
            onClick={() => monkey.song && logic.pick(monkey.song.id)}
          >
            <MonkeyArt />
            <Tag title={monkey.song.title} artist={monkey.song.artist} heard={monkey.song.heard} held />
          </button>
        ) : (
          <MonkeyArt />
        )}
      </span>
    </li>
  );

  return (
    <section className={`mbirds${logic.waiting ? ' is-waiting' : ''}`} aria-label={title}>
      {/* the line shows only when nothing matched; with nothing chosen yet the
          birds speak for themselves, and the line names them for screen readers */}
      {!hideTitle && <p className="mbirds-title">{title}</p>}
      <div className="mbirds-stage">
        {/* a hummingbird hovering about above them; only for the eye */}
        <span className="mbird-humming" aria-hidden="true">
          <span className="mbird-humming-turn">
            <HummingbirdArt />
          </span>
        </span>
        <ul className="mbirds-branch">
          {/* three birds, the monkey, then two birds */}
          {logic.birds.map((b, i) => (
            <Fragment key={b.id}>
              {monkey && i === monkey.at && monkeyEl}
              <li
                className={`mbird${b.facesBack ? ' faces-back' : ''}${logic.flying === b.id ? ' is-flying' : ''}`}
                style={b.style}
              >
                <svg className="mbird-branch" viewBox="0 0 100 24" preserveAspectRatio="none" aria-hidden="true">
                  <path d={b.branch} />
                </svg>
                <button type="button" className="mbird-btn" aria-label={b.label} onClick={() => logic.pick(b.id)}>
                  <span className="mbird-perch">
                    {/* it sings while pointed at or focused */}
                    <span className="mbird-notes" aria-hidden="true">
                      <span>♪</span>
                      <span>♫</span>
                      <span>♪</span>
                    </span>
                    <span className="mbird-bob">
                      <BirdArt />
                    </span>
                  </span>
                  <Tag title={b.title} artist={b.artist} heard={b.heard} />
                </button>
              </li>
            </Fragment>
          ))}
          {/* fewer birds than its place: it hangs after them all */}
          {monkey && monkey.at >= logic.birds.length && monkeyEl}
        </ul>
      </div>
    </section>
  );
};
