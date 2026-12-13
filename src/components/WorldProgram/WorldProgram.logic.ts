'use client';

/**
 * WorldProgram logic — the program kept on this device (lib/world-program),
 * or the one a link carries (?p=w-q1.w-p2): its passages in order, moving
 * and removing them, keeping a shared one, printing, and sharing the link.
 */
import { useCallback, useEffect, useMemo, useState } from 'react';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { parseProgram, useWorldProgram } from '@/lib/world-program';
import { worldProgramHref } from '@/lib/routes';
import type { WorldProgramProps, ProgramItem } from './WorldProgram.types';

export interface WorldProgramLogic {
  /** False until the program has been read; nothing is listed before. */
  ready: boolean;
  /** True while showing a program opened from someone's link. */
  shared: boolean;
  items: ProgramItem[];
  /** The link named passages that are no longer on Lostland. */
  unknown: boolean;
  /** Keeping the shared program would replace a different one here. */
  replaces: boolean;
  keep: () => void;
  move: (id: string, by: -1 | 1) => void;
  remove: (id: string) => void;
  print: () => void;
  shareLink: () => void;
  /** The program's link once made, shown so it can be copied by hand. */
  link: string | null;
  copied: boolean;
}

const sameList = (a: string[], b: string[]) => a.length === b.length && a.every((id, i) => id === b[i]);

/** Once the list is redrawn, focus the first of these controls that is
 *  there and enabled (a moved or removed passage's button disappears). */
function focusSoon(ids: string[]): void {
  requestAnimationFrame(() => {
    for (const id of ids) {
      const el = document.getElementById(id) as HTMLButtonElement | null;
      if (el && !el.disabled) {
        el.focus();
        return;
      }
    }
  });
}

export function useWorldProgramLogic({ locale, passages }: WorldProgramProps): WorldProgramLogic {
  const program = useWorldProgram();
  const dict = getDictionary(locale).world;
  const [sharedIds, setSharedIds] = useState<string[] | null>(null);
  const [link, setLink] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  // a program link opens that program; the address is read once mounted,
  // since the page itself is built ahead of time
  useEffect(() => {
    const value = new URLSearchParams(window.location.search).get('p');
    if (value !== null) setSharedIds(parseProgram(value));
  }, []);

  const byId = useMemo(() => new Map(passages.map((p) => [p.id, p])), [passages]);
  const known = useMemo(
    () => (sharedIds ?? program.ids).filter((id) => byId.has(id)),
    [sharedIds, program.ids, byId],
  );
  const knownKey = known.join('.');

  const forget = useCallback(() => {
    setSharedIds(null);
    window.history.replaceState(null, '', worldProgramHref(locale));
  }, [locale]);

  // a link to the very program this device holds simply opens it
  useEffect(() => {
    if (sharedIds && program.ready && known.length > 0 && sameList(known, program.ids)) forget();
  }, [sharedIds, program.ready, program.ids, known, forget]);

  // a link made earlier no longer matches once the program changes
  useEffect(() => {
    setLink(null);
    setCopied(false);
  }, [knownKey]);

  const labels = { quote: dict.quoteLabel, prayer: dict.prayerLabel, story: dict.storyLabel };
  const items: ProgramItem[] = known.map((id, i) => {
    const passage = byId.get(id)!;
    return {
      passage,
      label: `${formatNumber(locale, i + 1)} · ${labels[passage.kind]}`,
      first: i === 0,
      last: i === known.length - 1,
    };
  });

  const copy = (url: string) =>
    navigator.clipboard?.writeText(url).then(
      () => setCopied(true),
      () => undefined, // not allowed here: the link stays on screen to copy
    );

  return {
    ready: program.ready,
    shared: sharedIds !== null,
    items,
    unknown: sharedIds !== null && known.length < sharedIds.length,
    replaces: sharedIds !== null && program.ids.length > 0 && !sameList(known, program.ids),
    keep: () => {
      program.replace(known);
      forget();
      focusSoon(['wprogram-print']); // the kept button is gone
    },
    move: (id, by) => {
      program.move(id, by);
      // keep the focus on the button pressed, or its partner at either end
      const [same, other] = by < 0 ? ['up', 'down'] : ['down', 'up'];
      focusSoon([`${id}-${same}`, `${id}-${other}`]);
    },
    remove: (id) => {
      const at = known.indexOf(id);
      program.remove(id);
      const next = known[at + 1] ?? known[at - 1];
      focusSoon(next ? [`${next}-remove`] : ['wprogram-find']);
    },
    print: () => window.print(),
    shareLink: () => {
      const url = `${window.location.origin}${worldProgramHref(locale, known)}`;
      setLink(url);
      setCopied(false);
      // phones: the system share sheet; elsewhere: copy the link
      if (typeof navigator.share === 'function' && window.matchMedia('(pointer: coarse)').matches) {
        navigator.share({ title: dict.programMetaTitle, url }).catch((err: Error) => {
          if (err.name !== 'AbortError') void copy(url);
        });
      } else void copy(url);
    },
    link,
    copied,
  };
}
