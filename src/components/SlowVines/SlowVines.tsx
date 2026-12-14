'use client';

/**
 * SlowVines — rendering only (measuring and timing in SlowVines.logic.ts,
 * the drawing in src/lib/slow-vines.ts). Once the About page's corner
 * branches have grown, thin olive stems creep from each corner along the
 * four edges of the frame. Over two and a half minutes they meet in the middle of
 * each side, curl in and a blossom opens there, joining the corners into
 * one frame round the letter; on the way tiny leaves unfurl, buds show,
 * tendrils curl off and gold dots appear. Then everything rests. A picture
 * only (aria-hidden), placed over the frame so it never moves the text.
 */
import { useSlowVines } from './SlowVines.logic';
import type { SlowVinesProps } from './SlowVines.types';
import './SlowVines.styles.css';

/* the corner branches' own shapes, pointing along +x, one unit long */
const LEAF = 'M0 0C.25-.24.66-.26 1 0 .66.26.25.24 0 0Z';
const BUD = 'M.15 0C.3-.42.82-.46 1 0 .82.46.3.42.15 0Z';
const CUP = 'M0 0C.12-.05.28-.3.42-.34M0 0C.12.05.28.3.42.34';
const PETALS = [0, 72, 144, 216, 288].map((a) => {
  const r = (a * Math.PI) / 180;
  return [+(Math.cos(r) * 0.55).toFixed(3), +(Math.sin(r) * 0.55).toFixed(3)];
});

const place = (p: { x: number; y: number; angle: number; size: number }) => `translate(${p.x} ${p.y}) rotate(${p.angle}) scale(${p.size})`;

export const SlowVines = ({ startAt }: SlowVinesProps) => {
  const { svgRef, frame, vines } = useSlowVines(startAt);
  return (
    <svg ref={svgRef} className="slow-vines" viewBox={frame ? `0 0 ${frame.w} ${frame.h}` : undefined} aria-hidden="true" focusable="false">
      {vines && (
        <>
          {vines.stems.map((stem, i) => (
            <path key={`s${i}`} className={`slow-stem slow-stem--${stem.kind}`} d={stem.d} pathLength={1} strokeWidth={stem.width} data-stem={i} />
          ))}
          {vines.leaves.map((leaf, i) => (
            <g key={`l${i}`} transform={place(leaf)}>
              <path className={`slow-leaf${leaf.blue ? ' is-blue' : ''}`} d={LEAF} data-at={leaf.at} data-kind="leaf" />
            </g>
          ))}
          {vines.buds.map((bud, i) => (
            <g key={`b${i}`} transform={place(bud)}>
              <g className={`slow-bud slow-bud--${bud.tint}`} data-at={bud.at} data-kind="leaf">
                <path className="slow-bud-body" d={BUD} />
                <path className="slow-bud-cup" d={CUP} />
              </g>
            </g>
          ))}
          {vines.dots.map((dot, i) => (
            <circle key={`d${i}`} className="slow-dot" cx={dot.x} cy={dot.y} r={dot.size} data-at={dot.at} data-kind="dot" />
          ))}
          {vines.blossoms.map((blossom, i) => (
            <g key={`f${i}`} transform={place(blossom)}>
              <g className="slow-blossom" data-at={blossom.at} data-kind="bloom">
                {PETALS.map(([px, py], j) => (
                  <circle key={j} cx={px} cy={py} r="0.45" />
                ))}
                <circle className="slow-blossom-heart" r="0.26" />
              </g>
            </g>
          ))}
          {/* places the hummingbird may visit, once grown */}
          {vines.visits.map((visit, i) => (
            <circle key={`v${i}`} className="slow-visit" cx={visit.x} cy={visit.y} r="0" data-visit={visit.at} />
          ))}
        </>
      )}
    </svg>
  );
};
