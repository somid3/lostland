'use client';

/**
 * FreeInitial — rendering only (strokes, timing and placing in
 * FreeInitial.logic.ts). A Daily passage's first letter with no tile: it
 * stands in a square three lines of text tall, written by a broad pen
 * stroke by stroke once it is scrolled into view; then the ink settles, a
 * thin gold line is laid down each stroke, vines with leaves and small
 * flowers grow round the letter, a very light gold frame with a small
 * ornament is traced round the square and a gold sprig opens beside the
 * letter, all after the cards' gilt corners. It is a picture only
 * (aria-hidden): the real letter stays in the text beside it for reading
 * aloud, copying and sharing. Remount it (a new key) to write it again.
 * Reduced motion shows it finished.
 */
import { useId } from 'react';
import { BAND, glyphLetter, penLetter, SQUARE, useFitGlyph, useWriteWhenSeen } from './FreeInitial.logic';
import type { Vines } from '@/lib/initial-vines';
import type { FrameStyle, FreeInitialProps, GlyphLetter } from './FreeInitial.types';
import './FreeInitial.styles.css';

/* the corners' leaf: three petals and a dot, pointing up from 0 0 */
const Leaf = () => (
  <>
    <path d="M0 0C1.4-1.2 1.6-3 0-4.8-1.6-3-1.4-1.2 0 0Z" />
    <path d="M0 0C1.2-.2 2.4-.9 2.9-2.1 2-2 1.1-1.4 0 0Z" />
    <path d="M0 0C-1.2-.2-2.4-.9-2.9-2.1-2-2-1.1-1.4 0 0Z" />
    <circle cy="1.4" r=".8" />
  </>
);

/* a leaf pointing along +x, 1.2 long; a five-petalled flower of radius 1 */
const LEAF = 'M0 0C.3-.42.75-.42 1.2 0 .75.42.3.42 0 0Z';
const PETALS = [0, 72, 144, 216, 288].map((a) => {
  const r = (a * Math.PI) / 180;
  return [+(Math.cos(r) * 0.55).toFixed(3), +(Math.sin(r) * 0.55).toFixed(3)];
});

/* each frame's ornament, drawn for the top left corner (and the top edge)
   of the 160 square; the page turns it to the other three */
const ORNAMENT: Record<FrameStyle, React.ReactNode> = {
  // a second, finer rule inside, with a gold stud between the two
  studs: (
    <>
      <path className="free-initial-fine" d="M9 9H151" />
      <circle cx="6.5" cy="6.5" r="1.4" />
    </>
  ),
  // the corners' inner curve, ending in a curl, with a dot
  curls: (
    <>
      <path className="free-initial-fine" d="M4 26V18A14 14 0 0 1 18 4H26c2 0 3.3 1.2 3.3 2.8 0 1.2-.9 2-2 2-.9 0-1.5-.7-1.5-1.4" />
      <circle cx="12" cy="12" r="1.3" />
    </>
  ),
  // a small lozenge at the middle of each side, and a dot in each corner
  diamonds: (
    <>
      <path d="M80 0.5L83.5 4 80 7.5 76.5 4Z" />
      <circle cx="9" cy="9" r="1.2" />
    </>
  ),
  // the leaf in each corner, pointing out
  leaves: (
    <g transform="translate(13 13) rotate(-45) scale(1.9)">
      <Leaf />
    </g>
  ),
};

/* behind the letter: vines, leaves and flowers (kept clear of the letter
   by the mask `clear`), then the square's very light gold frame */
const Scrollwork = ({ vines, frame, gold, clear }: { vines: Vines; frame: FrameStyle; gold: string; clear: string }) => (
  <>
      {/* vines, leaves and flowers behind the letter */}
      <g className="free-initial-vines" mask={`url(#${clear})`}>
        <g className="free-initial-stems" stroke={`url(#${gold})`}>
          {vines.stems.map((stem, i) => (
            <path key={i} d={stem.d} pathLength={1} style={{ '--t': `${stem.at}s`, '--d': `${stem.time}s` } as React.CSSProperties} />
          ))}
        </g>
        {vines.leaves.map((leaf, i) => (
          <g key={i} transform={`translate(${leaf.x} ${leaf.y}) rotate(${leaf.angle}) scale(${leaf.size})`}>
            <path className="free-initial-leaf" d={LEAF} style={{ '--t': `${leaf.at}s` } as React.CSSProperties} />
          </g>
        ))}
        {vines.flowers.map((flower, i) => (
          <g key={i} transform={`translate(${flower.x} ${flower.y}) rotate(${flower.turn}) scale(${flower.r})`}>
            <g className="free-initial-flower" style={{ '--t': `${flower.at}s` } as React.CSSProperties}>
              {PETALS.map(([px, py], j) => (
                <circle key={j} cx={px} cy={py} r="0.42" />
              ))}
              <circle className="free-initial-flower-heart" r="0.26" />
            </g>
          </g>
        ))}
      </g>
    {/* the square's very light gold frame and its ornament */}
      <g className="free-initial-frame" stroke={`url(#${gold})`} fill={`url(#${gold})`}>
        <path className="free-initial-rule" d={`M4 4H${SQUARE - 4}V${SQUARE - 4}H4Z`} pathLength={1} />
        <g className="free-initial-ornament">
          {[0, 90, 180, 270].map((turn) => (
            <g key={turn} transform={turn ? `rotate(${turn} ${SQUARE / 2} ${SQUARE / 2})` : undefined}>
              {ORNAMENT[frame]}
            </g>
          ))}
        </g>
      </g>
  </>
);

/* gold leaf catching the light, as on the gilt corners */
const Gold = ({ id, box }: { id: string; box: [number, number, number, number] }) => (
  <linearGradient id={id} gradientUnits="userSpaceOnUse" x1={box[0]} y1={box[1]} x2={box[2]} y2={box[3]}>
    <stop offset="0" style={{ stopColor: 'var(--gold-700)' }} />
    <stop offset="0.25" style={{ stopColor: 'var(--gold-500)' }} />
    <stop offset="0.4" style={{ stopColor: 'var(--gold-300)' }} />
    <stop offset="0.55" style={{ stopColor: 'var(--gold-400)' }} />
    <stop offset="0.75" style={{ stopColor: 'var(--gold-500)' }} />
    <stop offset="1" style={{ stopColor: 'var(--gold-700)' }} />
  </linearGradient>
);

const timing = (l: { inkAt: number; frameAt: number; ornamentAt: number }, more: Record<string, string> = {}) =>
  ({ '--ink-at': `${l.inkAt}s`, '--frame-at': `${l.frameAt}s`, '--ornament-at': `${l.ornamentAt}s`, ...more }) as React.CSSProperties;

/*
 * A letter of a script we have no pen paths for, set in the visitor's own
 * font: a broad pen sweeps across it in the script's writing direction and
 * leaves the ink behind; then a gold edge shows just inside its outline.
 */
const GlyphInitial = ({ glyph, tint, still }: { glyph: GlyphLetter; tint: FreeInitialProps['tint']; still?: boolean }) => {
  const { ref, seen } = useWriteWhenSeen<SVGSVGElement>();
  useFitGlyph(ref, glyph.text);
  const id = useId().replace(/:/g, '');
  const frameGold = `free-initial-frame${id}`;
  const clear = `free-initial-clear${id}`;
  const reveal = `free-initial-reveal${id}`;
  const inside = `free-initial-inside${id}`;
  const text = (props: React.SVGProps<SVGTextElement>) => (
    <text className="free-initial-glyph-text" x="0" y="0" textAnchor="middle" direction={glyph.rtl ? 'rtl' : 'ltr'} fontSize="100" {...props}>
      {glyph.text}
    </text>
  );
  return (
    <svg
      ref={ref}
      className={`free-initial free-initial--${tint} free-initial--glyph free-initial--${glyph.script}${glyph.rtl ? ' free-initial--rtl' : ''}${seen ? ' is-writing' : ''}${still ? ' free-initial--still' : ''}`}
      viewBox={`0 0 ${SQUARE} ${SQUARE}`}
      style={timing(glyph, { '--sweep-time': `${glyph.sweepTime}s`, '--gilt-at': `${glyph.giltAt}s` })}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <Gold id={frameGold} box={[0, 0, SQUARE, SQUARE]} />
        <mask id={clear} maskUnits="userSpaceOnUse" x="0" y="0" width={SQUARE} height={SQUARE}>
          <rect width={SQUARE} height={SQUARE} fill="#fff" />
          <g data-fit="">{text({ className: 'free-initial-glyph-halo' })}</g>
        </mask>
        {/* the pen's sweep, laying the ink down as it goes */}
        <mask id={reveal} maskUnits="userSpaceOnUse" x="-20" y="-20" width={SQUARE + 40} height={SQUARE + 40}>
          <path className="free-initial-sweep" d={glyph.sweep} pathLength={1} strokeWidth={BAND} />
        </mask>
        <clipPath id={inside}>
          <g data-fit="">{text({})}</g>
        </clipPath>
      </defs>
      <Scrollwork vines={glyph.vines} frame={glyph.frame} gold={frameGold} clear={clear} />
      <g className="free-initial-glyph" mask={`url(#${reveal})`}>
        <g data-fit="">{text({ className: 'free-initial-glyph-text free-initial-glyph-ink', 'data-measure': '' } as React.SVGProps<SVGTextElement>)}</g>
      </g>
      <g className="free-initial-glyph-gilt" clipPath={`url(#${inside})`}>
        <g data-fit="">{text({ className: 'free-initial-glyph-text free-initial-glyph-edge', stroke: `url(#${frameGold})` })}</g>
      </g>
    </svg>
  );
};

const penData = (letter: string) => penLetter(letter) ?? penLetter(letter.normalize('NFD')[0]);

export const FreeInitial = ({ letter, tint, still }: FreeInitialProps) => {
  const glyph = penData(letter) ? null : glyphLetter(letter);
  return glyph ? <GlyphInitial key={letter} glyph={glyph} tint={tint} still={still} /> : <PenInitial letter={letter} tint={tint} still={still} />;
};

const PenInitial = ({ letter, tint, still }: FreeInitialProps) => {
  const { ref, seen } = useWriteWhenSeen<SVGSVGElement>();
  const id = useId().replace(/:/g, '');
  const gold = `free-initial-gold${id}`;
  const frameGold = `free-initial-frame${id}`;
  const clear = `free-initial-clear${id}`;
  const pen = penData(letter);
  if (!pen) return null;
  const [x, y, w, h] = pen.box;
  return (
    <svg
      ref={ref}
      className={`free-initial free-initial--${tint}${seen ? ' is-writing' : ''}${still ? ' free-initial--still' : ''}`}
      viewBox={`0 0 ${SQUARE} ${SQUARE}`}
      style={timing(pen, { '--sprig-at': `${pen.sprig.at}s` })}
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <Gold id={gold} box={[x, y, x + w, y + h]} />
        <Gold id={frameGold} box={[0, 0, SQUARE, SQUARE]} />
        {/* the vines keep clear of the letter: masked out round its strokes */}
        <mask id={clear} maskUnits="userSpaceOnUse" x="0" y="0" width={SQUARE} height={SQUARE}>
          <rect width={SQUARE} height={SQUARE} fill="#fff" />
          <g transform={pen.place} stroke="#000" strokeWidth={pen.halo} strokeLinecap="round" strokeLinejoin="round" fill="none">
            {pen.strokes.map((stroke, i) => (
              <path key={i} d={stroke.d} transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} />
            ))}
            <circle cx={pen.sprig.x + 5} cy={pen.sprig.y - 5} r="12" fill="#000" stroke="none" />
          </g>
        </mask>
      </defs>
      <Scrollwork vines={pen.vines} frame={pen.frame} gold={frameGold} clear={clear} />
      <g transform={pen.place}>
        {pen.strokes.map((stroke, i) => (
          <g key={i} className="free-initial-ink" transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} style={{ '--t': `${stroke.delay}s`, '--d': `${stroke.duration}s` } as React.CSSProperties}>
            {pen.nib.map(([dx, dy], j) => (
              <path key={j} d={stroke.d} transform={`translate(${dx} ${dy})`} pathLength={1} />
            ))}
          </g>
        ))}
        <g className="free-initial-gilt" stroke={`url(#${gold})`}>
          {pen.strokes.map((stroke, i) => (
            <path key={i} d={stroke.d} transform={stroke.dx || stroke.dy ? `translate(${stroke.dx} ${stroke.dy})` : undefined} pathLength={1} style={{ '--t': `${stroke.giltDelay}s`, '--d': `${stroke.giltDuration}s` } as React.CSSProperties} />
          ))}
        </g>
        {/* the sprig, leaning out to the top right */}
        <g transform={`translate(${pen.sprig.x} ${pen.sprig.y}) rotate(45) scale(3)`} fill={`url(#${gold})`}>
          <g className="free-initial-sprig">
            <Leaf />
          </g>
        </g>
      </g>
    </svg>
  );
};
