'use client';

/**
 * DailyFriends logic — plays the day's scene, and finds out whether a single
 * animal fits in the corner beside Daily's buttons.
 *
 * The drawings are fetched only when they are first needed, after the day's
 * texts, so the page never waits for them. A scene plays PLAYS times and then
 * rests. People who ask for less motion see it at rest from the start.
 */
import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { getLocaleInfo } from '@/i18n/config';
import type { DailyFriendsProps, DayFriends } from './DailyFriends.types';

/** The stage in pixels, for one animal and for two. */
export const STAGE = { one: 90, two: 170, height: 74 };
const PLAYS = 3;
/** How long the strip takes to close (DailyFriends.styles.css). */
const CLOSING = 300;
/** The room a single animal needs before the buttons, and the paw after them
    (the same widths as the row's ends in DailyFriends.styles.css). */
const CORNER = 87;
const PAW = 40;

/** The drawings, in files of their own; the sacred days' only on those days. */
const sceneOf = async ({ from, scene, kinds }: DayFriends) => {
  const many = kinds.length === 1 ? 'one' : 'two';
  if (from === 'all') return (await import('@/lib/daily-friends/scenes.mjs')).SCENES[scene]?.[many];
  const sacred = await import('@/lib/daily-friends/sacred-scenes.mjs');
  return from === 'holy' ? sacred.HOLY_SCENES[scene] : sacred.FAST_SCENES[scene]?.[many];
};

/** Turning, moving and stretching as CSS properties of their own: every browser since 2022. */
const canPlay = () => 'translate' in document.documentElement.style && 'animate' in Element.prototype;

/** Do the words of the Holy Day line above reach into the corner? */
const wordsInCorner = (holy: Element, row: DOMRect, rtl: boolean) => {
  const words = document.createTreeWalker(holy, NodeFilter.SHOW_TEXT);
  const floor = holy.getBoundingClientRect().bottom + parseFloat(getComputedStyle(holy).marginBottom);
  const line = document.createRange();
  while (words.nextNode()) {
    line.selectNodeContents(words.currentNode);
    for (const { left, right, bottom } of line.getClientRects()) {
      if (floor - bottom < STAGE.height && (rtl ? row.right - right : left - row.left) < CORNER) return true;
    }
  }
  return false;
};

export interface DailyFriendsLogic {
  stage: RefObject<SVGSVGElement | null>;
  /** In the strip above the card, not in the corner. */
  middle: boolean;
  /** Put away by the visitor (or not to be had): takes no room. */
  away: boolean;
  /** The paw was just used: the strip closes or opens in view, not at once. */
  sliding: boolean;
  slid: () => void;
}

export function useDailyFriendsLogic({ friends, locale, shown, bar }: DailyFriendsProps): DailyFriendsLogic {
  const stage = useRef<SVGSVGElement>(null);
  const scene = useRef<{ end: () => void } | null>(null);
  const [narrow, setNarrow] = useState(false);
  const [missing, setMissing] = useState(false);
  const [sliding, setSliding] = useState(false);
  const [before, setBefore] = useState(shown);
  if (before !== shown) {
    setBefore(shown);
    setSliding(true);
  }
  const single = friends.kinds.length === 1;
  const middle = !single || narrow;
  const flip = getLocaleInfo(locale).dir === 'rtl';

  /* is there room for a single animal beside the buttons, and below the Holy
     Day line? Asked again when the buttons change: another language, or
     "Today" joining the row */
  useLayoutEffect(() => {
    const row = bar.current;
    if (!row || !single) return;
    const ask = () => {
      const gap = parseFloat(getComputedStyle(row).columnGap) || 0;
      const buttons = [...row.children].reduce((sum, el) => sum + (el as HTMLElement).offsetWidth, 0) + gap * (row.children.length - 1);
      const holy = stage.current?.parentElement?.previousElementSibling;
      setNarrow(row.clientWidth - buttons < CORNER + PAW || (!!holy?.matches('.daily-holy') && wordsInCorner(holy, row.getBoundingClientRect(), flip)));
    };
    ask();
    const watch = new ResizeObserver(ask);
    [row, ...row.children].forEach((el) => watch.observe(el));
    return () => watch.disconnect();
  }, [bar, single, friends, flip]);

  /* the row makes room for the corner (DailyFriends.styles.css) */
  useLayoutEffect(() => {
    const row = bar.current;
    if (!row || middle || !shown) return;
    row.classList.add('has-friend');
    return () => row.classList.remove('has-friend');
  }, [bar, middle, shown]);

  /* another day, or leaving the page: its scene goes at once */
  useEffect(
    () => () => {
      scene.current?.end();
      scene.current = null;
    },
    [friends, flip],
  );

  useEffect(() => {
    const svg = stage.current;
    if (!svg) return;
    if (!shown) {
      // put away: still there while the strip closes over them
      const closing = window.setTimeout(() => {
        scene.current?.end();
        scene.current = null;
      }, CLOSING);
      return () => window.clearTimeout(closing);
    }
    if (!canPlay()) {
      setMissing(true);
      return;
    }
    let left = false;
    Promise.all([import('@/lib/daily-friends/stage.mjs'), sceneOf(friends)])
      .then(([{ play }, act]) => {
        if (left || !act) return;
        const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
        scene.current?.end();
        scene.current = play(svg, act, friends.kinds, { still, flip, plays: PLAYS, day: friends.day });
        setMissing(false);
      })
      // offline before they were ever fetched: no animals, and no empty strip
      .catch((error) => {
        if (process.env.NODE_ENV !== 'production') console.error(error);
        if (!left) setMissing(true);
      });
    return () => {
      left = true;
    };
  }, [friends, shown, flip]);

  return { stage, middle, away: !shown || missing, sliding, slid: () => setSliding(false) };
}
