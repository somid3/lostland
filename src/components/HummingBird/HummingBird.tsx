'use client';

/**
 * HummingBird — rendering only (the tour and the flight in
 * HummingBird.logic.ts). A small hummingbird, our own drawing, that comes
 * to a branch on the left of the About page's letter once the branches
 * have grown, then flies to 20 places round it: branches on either side,
 * the open air where it hovers with its wings a blur, close to the
 * viewer, and deep among the branches behind them. A picture only
 * (aria-hidden). Reduced motion: it sits on its first branch.
 */
import { BIRD, useHummingBird } from './HummingBird.logic';
import type { HummingBirdProps } from './HummingBird.types';
import './HummingBird.styles.css';

export const HummingBird = ({ perches, arriveAt }: HummingBirdProps) => {
  const ref = useHummingBird(perches, arriveAt);
  return (
    <div ref={ref} className="hummingbird" aria-hidden="true" style={{ transformOrigin: `${BIRD.footX}px ${BIRD.footY}px` }}>
      <svg viewBox={`0 0 ${BIRD.w} ${BIRD.h}`} width={BIRD.w} height={BIRD.h} focusable="false">
        {/* the far wing, behind the body, beating */}
        <path className="hb-wing hb-wing--far" d="M23 14C22 6 19 1.5 12.5 0 15 4.5 18 9.5 21 15Z" />
        {/* the tail, a small fan */}
        <path className="hb-tail" d="M13.5 19.5 3.2 24.4c-.6.3-.4 1.1.3 1.1l3.3-.3-2 2.4c-.4.5.1 1.1.7.8l4.2-2.6-.5 2.6c-.1.6.6.9 1 .5l5.5-6.5Z" />
        {/* the body: back and crown iridescent green, a pale breast */}
        <path className="hb-body" d="M12.2 20.3C13.8 14.8 21 11.3 27 11.8c4.2.4 6 3.9 4.4 7.4-2.4 4.9-12.2 6.4-19.2 1.1Z" />
        <path className="hb-breast" d="M15.5 21.6c4.8 2 11.6 1.3 15.1-2.2-3.6 1.7-9.5 2.6-15.1 2.2Z" />
        <circle className="hb-body" cx="30" cy="11.7" r="4.3" />
        <path className="hb-sheen" d="M17 15.8c3.2-2.3 7.2-3.3 10.6-2.8-3.6.2-7.2 1.2-10.6 2.8Z" />
        {/* the ruby throat */}
        <path className="hb-throat" d="M27.2 13.6c1.6 3.6 5.4 3.9 7.1.6-1.9 1-4.6 1.1-7.1-.6Z" />
        {/* the long, fine beak, the eye */}
        <path className="hb-beak" d="M33.8 11.2 43.4 10" />
        <circle className="hb-eye" cx="31.3" cy="10.9" r="1" />
        <circle className="hb-glint" cx="31.6" cy="10.6" r=".32" />
        {/* the feet, shown only when it sits */}
        <path className="hb-feet" d="M19.4 24.2 19 31M22.6 23.9 22.3 31M17.2 31h4M20.4 31h4" />
        {/* the near wing: folded along its back when it sits, beating when it flies */}
        <path className="hb-fold" d="M22.5 14.2C18.4 15.9 12.6 19.6 6.5 22.6c6.3-.6 13-2.8 18.2-6.4Z" />
        <path className="hb-wing hb-wing--near" d="M23.4 14.4C21.8 6.4 18 1.6 10.6.5 13.6 4.8 17.6 10 21.6 15.6Z" />
      </svg>
    </div>
  );
};
