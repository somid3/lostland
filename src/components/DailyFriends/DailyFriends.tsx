'use client';

/**
 * DailyFriends — one or two small animals standing on the day's quote, in a
 * scene of their own for every day of the year (rendering only; the scene is
 * played in DailyFriends.logic.ts). One animal stands in the empty corner
 * beside Daily's buttons and takes no room; two stand in the middle, in a
 * strip above the card, and so does one when the corner is too narrow.
 * They are decoration: nothing here is read out or can be tapped.
 */
import { STAGE, useDailyFriendsLogic } from './DailyFriends.logic';
import type { DailyFriendsProps } from './DailyFriends.types';
import './DailyFriends.styles.css';

export const DailyFriends = (props: DailyFriendsProps) => {
  const { stage, middle, away, sliding, slid } = useDailyFriendsLogic(props);
  const width = props.friends.kinds.length === 1 ? STAGE.one : STAGE.two;
  return (
    <div className={`daily-friends daily-friends--${middle ? 'middle' : 'corner'}${away ? ' is-away' : ''}${sliding ? ' is-sliding' : ''}`} aria-hidden="true" onTransitionEnd={slid}>
      <svg ref={stage} viewBox={`${-width / 2} ${-STAGE.height} ${width} ${STAGE.height}`} width={width} height={STAGE.height} />
    </div>
  );
};
