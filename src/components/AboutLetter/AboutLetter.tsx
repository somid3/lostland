/**
 * AboutLetter — rendering only (words and branches in AboutLetter.logic.ts).
 * The About page: one short letter from the family to the world, in the
 * site's serif, framed by branches that grow from the four corners when
 * the page opens, after an old illuminated border: olive acanthus stems
 * drawn on, their lobed leaves unfolding and curling blue at the ends,
 * thin green twigs bearing ruffled peach flowers, pink blossoms and buds,
 * and a few gold dots. The branches are a picture only
 * (aria-hidden), placed absolutely so they never move the text. A server
 * component: CSS grows the branches, once; reduced motion shows them grown.
 * Then thin vines (SlowVines) creep from the corners along the edges for
 * two and a half minutes until they join, and a hummingbird (HummingBird) comes to a
 * branch on the left and flies round the letter.
 */
import { Fragment } from 'react';
import { HummingBird } from '@/components/HummingBird';
import { SectionNav } from '@/components/SectionNav';
import { SlowVines } from '@/components/SlowVines';
import { CORNER_H, CORNER_W, type BranchFlower, type BranchPart } from '@/lib/about-branches';
import { aboutLetterView } from './AboutLetter.logic';
import type { AboutLetterProps, PlacedCorner } from './AboutLetter.types';
import './AboutLetter.styles.css';

/* the shapes, each pointing along +x from 0 0, one unit long */
/* an olive acanthus leaf: lobed along its upper edge, its tip lifting */
const LOBE = 'M0 0C.14-.12.28-.3.42-.33.39-.23.43-.17.5-.2.56-.37.71-.45.84-.41.79-.31.81-.25.87-.25.97-.32 1.07-.2 1-.07.9 0 .7.05.5.07.3.08.15.06 0 0Z';
const LOBE_VEIN = 'M.06 0C.35-.03.66-.1.93-.15';
/* a blue acanthus leaf whose tip curls right back over itself */
const CURL = 'M0 0C.18-.32.52-.58.84-.52 1.08-.47 1.16-.22 1.02-.08.92.02.77-.03.77-.14.77-.23.87-.26.92-.19.86-.33.64-.36.53-.24.47-.16.5-.07.56.01.38.07.18.07 0 0Z';
const CURL_VEIN = 'M.08-.01C.28-.17.55-.36.82-.38';
/* a small pointed leaf on a twig, with its midrib */
const LEAF = 'M0 0C.25-.24.66-.26 1 0 .66.26.25.24 0 0Z';
const RIB = 'M.08 0H.86';
/* a bud, closed, with its green cup */
const BUD = 'M.15 0C.3-.42.82-.46 1 0 .82.46.3.42.15 0Z';
const CUP = 'M0 0C.12-.05.28-.3.42-.34M0 0C.12.05.28.3.42.34';

/** A ruffled ring of `n` scallops, radius 1 (the peach flower's petals). */
const scallop = (n: number, r: number, turn = 0) => {
  const pt = (a: number, k: number) => `${(Math.cos(a) * k).toFixed(3)} ${(Math.sin(a) * k).toFixed(3)}`;
  let d = `M${pt(turn, r * 0.82)}`;
  for (let i = 0; i < n; i++) {
    const a0 = turn + (i / n) * 2 * Math.PI;
    const a1 = turn + ((i + 1) / n) * 2 * Math.PI;
    d += `C${pt(a0 + 0.08, r * 1.08)} ${pt(a1 - 0.08, r * 1.08)} ${pt(a1, r * 0.82)}`;
  }
  return d + 'Z';
};
const ROSE = [scallop(11, 1), scallop(9, 0.74, 0.3), scallop(7, 0.5, 0.1)];
const ROSE_RIDGES = Array.from({ length: 11 }, (_, i) => {
  const a = (i / 11) * 2 * Math.PI + 0.28;
  return `M${(Math.cos(a) * 0.6).toFixed(2)} ${(Math.sin(a) * 0.6).toFixed(2)}L${(Math.cos(a) * 0.86).toFixed(2)} ${(Math.sin(a) * 0.86).toFixed(2)}`;
}).join('');
/* a five-petalled blossom */
const PETALS = [0, 72, 144, 216, 288].map((a) => {
  const r = (a * Math.PI) / 180;
  return [+(Math.cos(r) * 0.55).toFixed(3), +(Math.sin(r) * 0.55).toFixed(3)];
});

const at = (t: number, d?: number) => ({ '--t': `${t}s`, ...(d === undefined ? {} : { '--d': `${d}s` }) }) as React.CSSProperties;
const place = (p: BranchPart, flip = false) => `translate(${p.x} ${p.y}) rotate(${p.angle}) scale(${p.size} ${flip ? -p.size : p.size})`;

const Flower = ({ flower }: { flower: BranchFlower }) => {
  if (flower.kind === 'rose')
    return (
      <g className="about-rose">
        {ROSE.map((d, i) => (
          <path key={i} className={`about-rose-${i}`} d={d} />
        ))}
        <path className="about-rose-ridges" d={ROSE_RIDGES} />
        <circle className="about-rose-heart" r="0.2" />
      </g>
    );
  if (flower.kind === 'blossom')
    return (
      <g className="about-blossom">
        {PETALS.map(([px, py], j) => (
          <circle key={j} cx={px} cy={py} r="0.45" />
        ))}
        <circle className="about-blossom-heart" r="0.26" />
      </g>
    );
  return (
    <g className="about-bud">
      <path className="about-bud-body" d={BUD} />
      <path className="about-bud-cup" d={CUP} />
    </g>
  );
};

const Corner = ({ place: where, branches }: PlacedCorner) => {
  const id = `about-${where}`;
  return (
    <svg className={`about-corner about-corner--${where}`} viewBox={`0 0 ${CORNER_W} ${CORNER_H}`} aria-hidden="true" focusable="false">
      <defs>
        {/* each acanthus stem is drawn on by a pen running along it */}
        {branches.stems.map((stem, i) =>
          stem.ribbon ? (
            <mask key={i} id={`${id}-m${i}`} maskUnits="userSpaceOnUse" x="0" y="0" width={CORNER_W} height={CORNER_H}>
              <path className="about-pen" d={stem.d} pathLength={1} strokeWidth={stem.width + 4} style={at(stem.at, stem.time)} />
            </mask>
          ) : null,
        )}
      </defs>
      {branches.stems.map((stem, i) =>
        stem.ribbon ? (
          <path key={i} className="about-acanthus" d={stem.ribbon} mask={`url(#${id}-m${i})`} />
        ) : (
          <path key={i} className="about-twig" d={stem.d} pathLength={1} style={at(stem.at, stem.time)} />
        ),
      )}
      {branches.leaves.map((leaf, i) => (
        <g key={i} transform={place(leaf)}>
          <g className="about-leaf about-grows" style={at(leaf.at)}>
            <path d={LEAF} />
            <path className="about-rib" d={RIB} />
          </g>
        </g>
      ))}
      {branches.lobes.map((lobe, i) => (
        <g key={i} transform={place(lobe, lobe.flip)}>
          <g className={`about-lobe about-grows${lobe.blue ? ' is-blue' : ''}`} style={at(lobe.at)}>
            <path d={lobe.blue ? CURL : LOBE} />
            <path className="about-lobe-vein" d={lobe.blue ? CURL_VEIN : LOBE_VEIN} />
          </g>
        </g>
      ))}
      {branches.dots.map((dot, i) => (
        <circle key={i} className="about-dot" cx={dot.x} cy={dot.y} r={dot.size} style={at(dot.at)} />
      ))}
      {branches.flowers.map((flower, i) => (
        <g key={i} transform={place(flower)}>
          <g className={`about-flower${flower.kind === 'bud' ? ' about-grows' : ''}`} style={at(flower.at)}>
            <Flower flower={flower} />
          </g>
        </g>
      ))}
    </svg>
  );
};

export const AboutLetter = ({ locale }: AboutLetterProps) => {
  const view = aboutLetterView(locale);
  return (
    <div className="about">
      <SectionNav locale={locale} active="hub" variant="full" />
      <main className="about-body">
        <section className="about-frame" aria-labelledby="about-title">
          {view.corners.map((corner) => (
            <Corner key={corner.place} {...corner} />
          ))}
          <h1 id="about-title" className="visually-hidden">
            {view.title}
          </h1>
          <p className="about-letter">
            {view.letter.map((part, i) =>
              part.name ? (
                <bdi className="about-name" dir="ltr" key={i}>
                  {part.text}
                </bdi>
              ) : (
                <Fragment key={i}>{part.text}</Fragment>
              ),
            )}
          </p>
          <p className="about-hope">{view.hope}</p>
          <SlowVines startAt={view.grownAt} />
          <HummingBird perches={view.perches} arriveAt={view.grownAt} />
        </section>
      </main>
    </div>
  );
};
