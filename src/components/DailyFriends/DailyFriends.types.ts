/** DailyFriends types — the day's one or two animals on top of the quote. */
import type { RefObject } from 'react';
import type { Locale } from '@/i18n/config';
import type { friendsFor } from '@/lib/daily-friends/year.mjs';

/** The scene of a day: what is played, and by whom. */
export type DayFriends = NonNullable<ReturnType<typeof friendsFor>>;

export interface DailyFriendsProps {
  friends: DayFriends;
  locale: Locale;
  /** The visitor's choice: false puts the animals away and gives their room back. */
  shown: boolean;
  /** Daily's row of buttons: a single animal stands in the corner beside it. */
  bar: RefObject<HTMLDivElement | null>;
}

export interface PawButtonProps {
  shown: boolean;
  onToggle: () => void;
  /** What a tap does: "Hide the animals" / "Show the animals". */
  label: string;
}
