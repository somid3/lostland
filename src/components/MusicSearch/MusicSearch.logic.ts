'use client';

/**
 * MusicSearch logic — what is open in the one search box, and its keyboard.
 *
 * The box holds three things: the chosen filters (chips), the typed words
 * (a plain search, live, as before), and the Filters button. Two lists can
 * hang under it, never both:
 *
 * - Suggestions, while words are typed: every filter choice whose name
 *   holds them. ↓/↑ highlight one and Enter adds it; with none highlighted
 *   Enter does nothing, so typing alone never turns into a filter.
 * - The Filters list: every filter on one side and the choices of the one
 *   pointed at on the other. Narrow screens show one side at a time.
 *   ↑/↓ move within a side, →/← cross between them (mirrored in
 *   right-to-left languages), Escape closes and returns to the button.
 *
 * The text a song sings is not in the list: there are too many to tick, so
 * it is found by typing (the words search it, and a matching text is
 * offered as a filter). Other long lists (artist, channel …) show only
 * their commonest choices, as /api/music sends them, and say how many more
 * the search box can find. The Language list starts with the visitor's own
 * languages: the site's, Daily's reading language, and any picked before.
 *
 * Motion says where a choice went. A ticked choice's chip flies from its
 * row into the box; the chips already there (and the typing place) slide to
 * make room, and the box changes height smoothly; a removed chip shrinks
 * away first. All of it is skipped with reduced motion.
 *
 * Backspace in the empty box removes the last chip. A press outside closes
 * whatever is open.
 *
 * While nothing is chosen or typed, a row of a few filters to try hangs
 * under the box: the commonest choice of each of a few filters (the
 * visitor's own language first, when songs are sung in it). Pressing one
 * adds it, flying in like a ticked choice.
 */
import { useCallback, useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import type { ChangeEvent, KeyboardEvent, PointerEvent, RefObject } from 'react';
import { fold } from '@/components/Music/Music.logic';
import type { FilterField, FilterOption, FilterSection, MusicLogic } from '@/components/Music/Music.types';
import type { Locale } from '@/i18n/config';
import { readingLanguage } from '@/lib/daily-reading';
import { useRecentLanguages } from '@/lib/recent-languages';
import type { MusicSearchLogic, TryChoice } from './MusicSearch.types';

const SECTIONS: FilterSection[] = ['sound', 'words', 'recording'];
/** Filters found by typing only, never listed with checkboxes. */
const TYPED_ONLY: FilterField[] = ['text'];
/** A list longer than this gets a field to narrow it. */
const NARROW_FROM = 10;
/** The filters the "Try" row offers one choice of, in its order. */
const TRY_FIELDS: FilterField[] = ['kind', 'author', 'text', 'lang', 'artist'];
/** From this width the Filters list shows both sides at once (as the CSS does). */
const WIDE = '(min-width: 640px)';

const EASE_OUT = 'cubic-bezier(0.16, 1, 0.3, 1)';
/** How long a removed chip takes to shrink away. */
const LEAVE_MS = 130;
const stillMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const chipKey = (field: FilterField, value: string) => `${field}:${value}`;

/**
 * Chips and the typing place move to where they now are from where they
 * were (FLIP). A new chip comes from the row that was just ticked
 * (`origin`), or grows in place when nothing says where it came from.
 * Nothing moves on the first paint, or when the box itself changed width.
 */
type Origin = { key: string; rect: DOMRect } | null;

function useChipMotion(wrapRef: RefObject<HTMLDivElement | null>, chipsKey: string): (next: Origin) => void {
  /* the row a choice was just ticked on: its chip flies from there */
  const origin = useRef<Origin>(null);
  const last = useRef<{ rects: Map<string, DOMRect>; width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const box = wrap?.querySelector<HTMLElement>('.msearch-box');
    if (!wrap || !box) return;
    const els = [...wrap.querySelectorAll<HTMLElement>('[data-flip]')];
    /* measure where things rest, not where a running move has them */
    for (const el of [box, ...els]) for (const a of el.getAnimations?.() ?? []) a.cancel();
    const rects = new Map(els.map((el) => [el.dataset.flip ?? '', el.getBoundingClientRect()]));
    const was = last.current;
    const now = { rects, width: box.offsetWidth, height: box.offsetHeight };
    last.current = now;
    const from = origin.current;
    origin.current = null;
    if (!was || was.width !== now.width || stillMotion() || !box.animate) return;

    const rtl = getComputedStyle(box).direction === 'rtl';
    for (const el of els) {
      const key = el.dataset.flip ?? '';
      const rect = rects.get(key);
      const before = was.rects.get(key);
      if (!rect) continue;
      if (before) {
        const dx = before.left - rect.left;
        const dy = before.top - rect.top;
        if (dx || dy) el.animate([{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'none' }], { duration: 260, easing: EASE_OUT });
      } else if (from && from.key === key) {
        /* from the ticked row: start edges aligned, centred on its height */
        const dx = rtl ? from.rect.right - rect.right : from.rect.left - rect.left;
        const dy = from.rect.top + (from.rect.height - rect.height) / 2 - rect.top;
        el.style.position = 'relative';
        el.style.zIndex = '40';
        const flight = el.animate(
          [
            { transform: `translate(${dx}px, ${dy}px) scale(0.96)`, opacity: 0.35 },
            { opacity: 1, offset: 0.5 },
            { transform: 'none', opacity: 1 },
          ],
          { duration: 380, easing: EASE_OUT },
        );
        const land = () => {
          el.style.position = '';
          el.style.zIndex = '';
        };
        flight.onfinish = land;
        flight.oncancel = land;
      } else {
        el.animate([{ transform: 'scale(0.85)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 200, easing: EASE_OUT });
      }
    }
    if (was.height !== now.height) {
      box.animate([{ height: `${was.height}px` }, { height: `${now.height}px` }], { duration: 220, easing: EASE_OUT });
    }
  }, [wrapRef, chipsKey]);
  return useCallback((next: Origin) => {
    origin.current = next;
  }, []);
}

export function useMusicSearchLogic(music: MusicLogic, locale: Locale): MusicSearchLogic {
  const id = useId();
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const buttonRef = useRef<HTMLButtonElement | null>(null);
  const panelRef = useRef<HTMLDivElement | null>(null);

  const [open, setOpen] = useState(false);
  const [drilled, setDrilled] = useState(false);
  const [field, setField] = useState<FilterField>('kind');
  const [narrow, setNarrowText] = useState('');
  const [focused, setFocused] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [highlighted, setHighlighted] = useState(-1);
  /* narrow screens: the list of filters was come back to (it slides in) */
  const [returned, setReturned] = useState(false);

  const { groups, suggestions, chips, searchText, setSearch, toggle, pick } = music;

  const sections = useMemo(
    () =>
      SECTIONS.map((section) => ({
        section,
        groups: groups.filter((g) => g.section === section && !TYPED_ONLY.includes(g.field)),
      })),
    [groups],
  );
  const active = groups.find((g) => g.field === field) ?? groups[0];

  /* the visitor's own languages, known only in the browser: the site's,
     the one Daily is read in, then any they picked before */
  const recentUi = useRecentLanguages('ui');
  const recentReading = useRecentLanguages('reading');
  const [reading, setReading] = useState<string | null>(null);
  useEffect(() => setReading(readingLanguage(locale)), [locale]);
  const mine = useMemo(
    () => [locale, ...(reading ? [reading] : []), ...recentUi, ...recentReading].map((c) => c.toLowerCase()),
    [locale, reading, recentUi, recentReading],
  );
  /* the "Try" row: the commonest real choice of each of a few filters */
  const tries = useMemo<TryChoice[]>(() => {
    const out: TryChoice[] = [];
    for (const f of TRY_FIELDS) {
      const group = music.groups.find((g) => g.field === f);
      const usable = (group?.options ?? []).filter((o) => !o.unknown && !o.disabled && o.count > 0);
      const best =
        /* language: the first of the visitor's own that songs are sung in */
        (f === 'lang'
          ? mine
              .map((c) => usable.find((o) => o.value.toLowerCase() === c || o.value.toLowerCase().split('-')[0] === c.split('-')[0]))
              .find(Boolean)
          : undefined) ??
        [...usable].sort((a, b) => b.count - a.count)[0];
      if (group && best) out.push({ field: f, value: best.value, label: best.label, fieldLabel: group.label });
    }
    return out;
  }, [music.groups, mine]);
  const showTries = tries.length > 0 && music.chips.length === 0 && !music.searchText && !open;

  const canNarrow = active.options.length > NARROW_FROM;
  const options = useMemo(() => {
    const words = fold(narrow).split(/\s+/).filter(Boolean);
    if (!canNarrow || !words.length) return active.options;
    return active.options.filter((o) => words.every((w) => fold(o.label).includes(w)));
  }, [active.options, canNarrow, narrow]);

  /* Language: the visitor's own first, in their order, then the rest. A
     sung language matches by its whole code, else by its language alone
     ("zh-Hans" reads, "zh" is sung). */
  const [pinned, rest] = useMemo<[FilterOption[], FilterOption[]]>(() => {
    if (active.field !== 'lang') return [[], options];
    const top: FilterOption[] = [];
    for (const code of mine) {
      const hit =
        options.find((o) => o.value.toLowerCase() === code) ??
        options.find((o) => o.value.toLowerCase() === code.split('-')[0]);
      if (hit && !top.includes(hit)) top.push(hit);
    }
    const others = options.filter((o) => !top.includes(o));
    return others.length ? [top, others] : [[], options];
  }, [active.field, options, mine]);

  const suggesting = !open && focused && !dismissed && suggestions.length > 0;

  const setOrigin = useChipMotion(wrapRef, chips.map((c) => chipKey(c.field, c.value)).join('|'));

  /* a chip shrinks away, then its filter goes (at once with reduced motion) */
  const removeChip = useCallback(
    (chipField: FilterField, value: string) => {
      const key = chipKey(chipField, value);
      const el = [...(wrapRef.current?.querySelectorAll<HTMLElement>('.msearch-chip') ?? [])].find((c) => c.dataset.flip === key);
      if (!el || !el.animate || stillMotion()) return toggle(chipField, value);
      if (el.dataset.leaving) return;
      el.dataset.leaving = 'true';
      el.animate([{ opacity: 1, transform: 'none' }, { opacity: 0, transform: 'scale(0.85)' }], {
        duration: LEAVE_MS,
        easing: 'ease-in',
        fill: 'forwards',
      });
      /* on a timer, not the animation's end: a page that paints no frames
         (a tab in the background) pauses animations, and the chip must
         still go */
      window.setTimeout(() => toggle(chipField, value), LEAVE_MS);
    },
    [toggle],
  );

  /* a choice ticked in the list: remember its row, so its chip flies from it */
  const tickOption = useCallback(
    (row: HTMLElement | null, optionField: FilterField, value: string, adding: boolean) => {
      setOrigin(adding && row ? { key: chipKey(optionField, value), rect: row.getBoundingClientRect() } : null);
      toggle(optionField, value);
    },
    [toggle, setOrigin],
  );

  const closePanel = useCallback(() => {
    setOpen(false);
    setDrilled(false);
    setReturned(false);
    setNarrowText('');
  }, []);

  const openPanel = useCallback(() => {
    setOpen(true);
    setDrilled(false);
    setReturned(false);
    setNarrowText('');
  }, []);

  /* a press anywhere outside closes whatever hangs under the box */
  useEffect(() => {
    const onDown = (e: globalThis.PointerEvent) => {
      if (wrapRef.current?.contains(e.target as Node)) return;
      closePanel();
      setFocused(false);
    };
    document.addEventListener('pointerdown', onDown);
    return () => document.removeEventListener('pointerdown', onDown);
  }, [closePanel]);

  const showField = useCallback((next: FilterField) => {
    setField((was) => {
      if (was !== next) setNarrowText('');
      return next;
    });
  }, []);

  const onFieldPointer = useCallback(
    (e: PointerEvent<HTMLButtonElement>, next: FilterField) => {
      /* a finger that lands on a row is a press, not pointing */
      if (e.pointerType === 'mouse') showField(next);
    },
    [showField],
  );

  const openField = useCallback(
    (next: FilterField) => {
      showField(next);
      setDrilled(true);
    },
    [showField],
  );

  const back = useCallback(() => {
    setDrilled(false);
    setReturned(true);
    setNarrowText('');
  }, []);

  const focusInput = useCallback(() => inputRef.current?.focus(), []);

  const togglePanel = useCallback(() => {
    if (open) closePanel();
    else openPanel();
  }, [open, openPanel, closePanel]);

  const onInputChange = useCallback(
    (e: ChangeEvent<HTMLInputElement>) => {
      setSearch(e.target.value);
      setHighlighted(-1);
      setDismissed(false);
      /* typing takes over from the list: its suggestions show instead */
      if (open) closePanel();
    },
    [setSearch, open, closePanel],
  );

  const pickSuggestion = useCallback(
    (index: number) => {
      const s = suggestions[index];
      if (!s) return;
      const row = document.getElementById(`${id}-opt-${index}`);
      setOrigin(row ? { key: chipKey(s.field, s.value), rect: row.getBoundingClientRect() } : null);
      pick(s.field, s.value);
      setHighlighted(-1);
      inputRef.current?.focus();
    },
    [suggestions, pick, id, setOrigin],
  );

  const onInputKey = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'Escape') {
        if (open) closePanel();
        else if (suggesting) setDismissed(true);
        else return;
        e.preventDefault();
        return;
      }
      if (suggesting && (e.key === 'ArrowDown' || e.key === 'ArrowUp')) {
        e.preventDefault();
        const n = suggestions.length;
        setHighlighted((at) => (e.key === 'ArrowDown' ? (at + 1) % n : (at <= 0 ? n : at) - 1));
        return;
      }
      if (suggesting && e.key === 'Enter' && highlighted >= 0) {
        e.preventDefault();
        pickSuggestion(highlighted);
        return;
      }
      if (e.key === 'ArrowDown' && !open && !searchText) {
        e.preventDefault();
        openPanel();
        return;
      }
      if (e.key === 'Backspace' && !searchText && chips.length) {
        const last = chips[chips.length - 1];
        removeChip(last.field, last.value);
      }
    },
    [open, suggesting, suggestions.length, highlighted, searchText, chips, closePanel, openPanel, pickSuggestion, removeChip],
  );

  const onInputFocus = useCallback(() => {
    setFocused(true);
    setDismissed(false);
  }, []);

  /* a press on the box's own paper lands in the input; on a wide screen a
     press in the still-empty box also opens the list (a phone gets the
     keyboard instead, and the button for the list) */
  const onBoxPointerDown = useCallback(
    (e: PointerEvent<HTMLDivElement>) => {
      const target = e.target as HTMLElement;
      if (target.closest('button')) return;
      if (target !== inputRef.current) {
        e.preventDefault();
        inputRef.current?.focus();
      }
      if (!open && !searchText && window.matchMedia(WIDE).matches) openPanel();
    },
    [open, searchText, openPanel],
  );

  const onPanelKey = useCallback(
    (e: KeyboardEvent<HTMLDivElement>) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closePanel();
        buttonRef.current?.focus();
        return;
      }
      const panel = panelRef.current;
      const here = (document.activeElement as HTMLElement | null)?.closest<HTMLElement>('[data-col]');
      if (!panel || !here) return;
      const typing = (e.target as HTMLElement).matches('input[type="text"]');
      const rtl = getComputedStyle(panel).direction === 'rtl';
      const forward = rtl ? 'ArrowLeft' : 'ArrowRight';
      const backward = rtl ? 'ArrowRight' : 'ArrowLeft';
      if (e.key === forward && here.dataset.col === 'fields') {
        e.preventDefault();
        setDrilled(true);
        /* after the choices are shown (narrow screens hide them until then) */
        requestAnimationFrame(() =>
          panel.querySelector<HTMLElement>('[data-col="options"] input:not(:disabled)')?.focus(),
        );
        return;
      }
      if (e.key === backward && here.dataset.col === 'options' && !typing) {
        e.preventDefault();
        setDrilled(false);
        requestAnimationFrame(() => panel.querySelector<HTMLElement>('[data-col="fields"] [aria-current="true"]')?.focus());
        return;
      }
      if (!['ArrowDown', 'ArrowUp', 'Home', 'End'].includes(e.key) || (typing && (e.key === 'Home' || e.key === 'End'))) return;
      const items = [...here.querySelectorAll<HTMLElement>('input:not(:disabled), button')].filter(
        (el) => el.getClientRects().length > 0,
      );
      if (!items.length) return;
      e.preventDefault();
      const at = items.indexOf(document.activeElement as HTMLElement);
      const next =
        e.key === 'Home'
          ? 0
          : e.key === 'End'
            ? items.length - 1
            : e.key === 'ArrowDown'
              ? (at + 1) % items.length
              : (at - 1 + items.length) % items.length;
      items[next].focus();
    },
    [closePanel],
  );

  return {
    wrapRef,
    inputRef,
    buttonRef,
    panelRef,
    panelId: `${id}-panel`,
    listId: `${id}-list`,
    optionId: (index: number) => `${id}-opt-${index}`,
    engaged: open || focused,
    open,
    drilled,
    returned,
    sections,
    active,
    pinned,
    options: rest,
    canNarrow,
    narrow,
    setNarrow: useCallback((e: ChangeEvent<HTMLInputElement>) => setNarrowText(e.target.value), []),
    suggesting,
    highlighted,
    focusInput,
    onInputChange,
    onInputKey,
    onInputFocus,
    onBoxPointerDown,
    togglePanel,
    closePanel,
    showField,
    onFieldPointer,
    openField,
    back,
    onPanelKey,
    pickSuggestion,
    setHighlighted,
    removeChip,
    tickOption,
    tries: showTries ? tries : [],
  };
}
