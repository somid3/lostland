'use client';

/**
 * MusicBirds logic — which songs sit on the branch, and what a press does.
 *
 * Six songs picked at random from the 300 with the most views, likes and
 * comments (the page's `top`), new ones each time the branch comes up.
 * Five are round songbirds whose size follows how often each was heard,
 * in the colours of Daily's month scenes. The most heard sits in the
 * middle, the others out from it by turns, the birds on each side facing
 * it. Every 5 seconds one of them flutters its wings, each in turn. Two
 * friends keep them company, neither a bird: a hummingbird hovering above,
 * and a monkey hanging by its tail from the branch after the third bird
 * (three birds, the monkey, two birds), who holds the least heard of the
 * six on a card.
 *
 * The page is prerendered, so the songs are picked after it wakes in the
 * browser; until then the first six keep the room and only the branch
 * shows, so no song is seen changing into another. The 300 come with the
 * page, made on the server when it is built; the catalog never does.
 *
 * Pressing a bird sends it flying off; then the filters empty, its title
 * is searched with the song itself asked for first, and its card is
 * brought into view and marked (Music's logic does that once it arrives).
 * With reduced motion the song is shown at once.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import type { CSSProperties } from 'react';
import { compact } from '@/components/MusicSong/MusicSong.logic';
import type { TopSong } from '@/components/Music/Music.types';
import { getDictionary } from '@/i18n/get-dictionary';
import type { Locale } from '@/i18n/config';
import type { Bird, Monkey, MusicBirdsLogic } from './MusicBirds.types';

/** Five birds, and the monkey's card. */
const COUNT = 6;
const BIRDS = 5;
/** The monkey's place along the branch: after the third bird. */
const MONKEY_AT = 3;
/** A bird's width in pixels: the least heard of the five, and the most. */
const SMALLEST = 60;
const LARGEST = 90;
/** How long the flight shows before the song does. */
const FLIGHT_MS = 520;
/** Along the branch, by rank (0 = most heard): the most heard in the
 *  middle, the others out from it by turns. One branch, phones too. */
const ORDER = [3, 1, 0, 2, 4];
/** Seconds between two flutters; each bird's turn comes round once in
 *  FLUTTER_EVERY × the number of birds. */
const FLUTTER_EVERY = 5;
/** Whose turn it is, by place on the branch: never two neighbours in a row. */
const FLUTTER_TURN = [1, 3, 0, 4, 2];

/**
 * The colours of Daily's month scenes (public/images/decks/feast-*.svg):
 * coral, sun, leaf, sky, blossom, apricot, lilac — one per bird.
 */
const COLOURS = ['#f2685f', '#f7d56e', '#6dbb86', '#7cc4f2', '#f39fbd', '#f9a65a', '#a98be6'];

/* ---------- the branch ----------
   Each bird draws its own stretch of the branch (an SVG 100 wide, 24 high,
   stretched to the bird's width), cut from one curve along the whole row,
   so the stretches join into one branch. The curve rises gently toward
   the middle with a slow wobble; it is thicker at the start, where it
   would grow from, and thins and rounds off at its tips. */
const MID = 12;
/** Height of the branch's centre line along the row (0 to 1), in px from the svg's top. */
const lineAt = (x: number, seed: number) => MID + 3.2 - 5.2 * Math.sin(Math.PI * x) + 1.4 * Math.sin(7.1 * x + seed);
const thickAt = (x: number, seed: number) => 9.5 - 3 * x + 0.7 * Math.sin(11 * x + seed * 2);
const r1 = (n: number) => Math.round(n * 10) / 10;

/** One bird's stretch: the svg path, and where its bird stands (px from the svg's top). */
function stretch(k: number, n: number, seed: number, start: boolean, end: boolean) {
  const x0 = k / n;
  const x1 = (k + 1) / n;
  const xm = (x0 + x1) / 2;
  const edge = (x: number, side: -1 | 1) => lineAt(x, seed) + (side * thickAt(x, seed)) / 2;
  /* a quadratic through the middle point: its control is 2·mid − (a+b)/2 */
  const ctrl = (side: -1 | 1) => 2 * edge(xm, side) - (edge(x0, side) + edge(x1, side)) / 2;
  const sx = start ? 7 : -0.5;
  const ex = end ? 93 : 100.5;
  const d = [
    `M${sx} ${r1(edge(x0, -1))}`,
    `Q50 ${r1(ctrl(-1))} ${ex} ${r1(edge(x1, -1))}`,
    end ? `Q${ex + 6} ${r1(lineAt(x1, seed))} ${ex} ${r1(edge(x1, 1))}` : `L${ex} ${r1(edge(x1, 1))}`,
    `Q50 ${r1(ctrl(1))} ${sx} ${r1(edge(x0, 1))}`,
    start ? `Q${sx - 6} ${r1(lineAt(x0, seed))} ${sx} ${r1(edge(x0, -1))}` : '',
    'Z',
  ].join(' ');
  return { d, top: r1(edge(xm, -1)) };
}

/** `n` of the songs, each as likely as any other, none twice. */
function pickAny(songs: TopSong[], n: number): TopSong[] {
  const left = [...songs];
  const picked: TopSong[] = [];
  while (picked.length < n && left.length) picked.push(...left.splice(Math.floor(Math.random() * left.length), 1));
  return picked;
}

export function useMusicBirdsLogic(
  locale: Locale,
  songs: TopSong[],
  onShow: (title: string, id: string) => void,
): MusicBirdsLogic {
  const dict = getDictionary(locale).music;
  const [flying, setFlying] = useState<string | null>(null);
  const [picked, setPicked] = useState<TopSong[] | null>(null);
  useEffect(() => setPicked(pickAny(songs, COUNT)), [songs]);

  const scene = useMemo<{ birds: Bird[]; monkey: Monkey | null }>(() => {
    const top = [...(picked ?? songs.slice(0, COUNT))].sort((a, b) => b.popularity - a.popularity);
    if (!top.length) return { birds: [], monkey: null };
    const most = Math.sqrt(top[0].popularity ?? 1);
    /* sizes run over the birds only (the monkey's song is not a bird) */
    const least = Math.sqrt(top[Math.min(top.length, BIRDS) - 1].popularity ?? 1);
    const ranks = ORDER.filter((rank) => rank < Math.min(top.length, BIRDS));
    const held = top[BIRDS];
    /* one more stretch of branch among the birds, for the monkey: after
       the third (or after them all, if there are fewer) */
    const stretches = ranks.length + 1;
    const at = Math.min(MONKEY_AT, ranks.length);
    /* a bird's place along the branch, the monkey's stretch skipped */
    const placeOf = (i: number) => (i < at ? i : i + 1);
    const middle = (ranks.length - 1) / 2;
    const hang = stretch(at, stretches, 0.4, at === 0, at === ranks.length);
    const monkey: Monkey = {
      at,
      branch: hang.d,
      style: { '--top': `${hang.top}px` } as CSSProperties,
      song: held
        ? {
            id: held.id,
            title: held.title,
            artist: held.artist,
            heard: compact(locale, held.popularity ?? 0),
            label: dict.balloonLabel.replace('{title}', held.title).replace('{artist}', held.artist),
          }
        : null,
    };
    const birds = ranks.map((rank, i) => {
      const place = placeOf(i);
      const branch = stretch(place, stretches, 0.4, place === 0, place === stretches - 1);
      const turn = FLUTTER_TURN.indexOf(i);
      const song = top[rank];
      const share = most === least ? 1 : (Math.sqrt(song.popularity ?? 0) - least) / (most - least);
      const style = {
        '--size': `${Math.round(SMALLEST + share * (LARGEST - SMALLEST))}px`,
        '--hue': COLOURS[rank % COLOURS.length],
        /* each bobs and looks about at its own moment */
        '--delay': `${-((i * 1.3) % 3)}s`,
        '--look': `${-((i * 2.9) % 11)}s`,
        '--enter': `${i * 70}ms`,
        /* where the branch's top is under this bird, so it stands on it */
        '--top': `${branch.top}px`,
        /* its turn to flutter: once every FLUTTER_EVERY × count seconds */
        '--flutter-cycle': `${FLUTTER_EVERY * ranks.length}s`,
        '--flutter-at': `${2 + (turn < 0 ? i : turn) * FLUTTER_EVERY}s`,
        /* which way it faces: those on each side look toward the middle
           (1 = the way the text reads, -1 = back) */
        '--face': i > middle ? -1 : 1,
      } as CSSProperties;
      return {
        id: song.id,
        title: song.title,
        artist: song.artist,
        heard: compact(locale, song.popularity ?? 0),
        label: dict.balloonLabel.replace('{title}', song.title).replace('{artist}', song.artist),
        style,
        branch: branch.d,
        facesBack: i > middle,
      };
    });
    return { birds, monkey };
  }, [locale, dict, songs, picked]);

  const pick = useCallback(
    (id: string) => {
      const song = songs.find((s) => s.id === id);
      if (!song) return;
      const show = () => onShow(song.title, id);
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return show();
      setFlying(id);
      /* the birds leave once the list shows; this plain timer outlives them */
      window.setTimeout(show, FLIGHT_MS);
    },
    [onShow, songs],
  );

  return { birds: scene.birds, monkey: scene.monkey, waiting: !picked, flying, pick };
}
