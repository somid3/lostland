'use client';

/**
 * The World program is gone; a program a visitor had gathered becomes a
 * saved list of its own ("Program"), once. The old keys are left as they
 * were (never renamed or emptied); a marker says the move is done.
 */
import { WORLD_PASSAGES } from '@/data/world';
import { createList, setInList } from '@/lib/bookmarks';
import { worldBookmark } from '@/lib/world-bookmark';

/** Where the program was kept, and before that, when World was "News". */
const PROGRAM_KEY = 'lostland:world-program';
const OLD_KEY = 'lostland:news-program';
const MOVED_KEY = 'lostland:world-program-moved';

let checked = false;

/** Moves the old program into a new list called `name`, if there is one. */
export function moveProgramToList(name: string): void {
  if (checked) return;
  checked = true;
  try {
    if (window.localStorage.getItem(MOVED_KEY)) return;
    const raw = window.localStorage.getItem(PROGRAM_KEY) ?? window.localStorage.getItem(OLD_KEY);
    const ids: unknown = raw ? JSON.parse(raw) : [];
    const passages = Array.isArray(ids) ? ids.map((id) => WORLD_PASSAGES.find((p) => p.id === id)).filter((p) => !!p) : [];
    if (passages.length) {
      const list = createList(name);
      // newest first in Saved: the program's first passage ends on top
      for (const passage of [...passages].reverse()) setInList(worldBookmark(passage), list, true);
    }
    window.localStorage.setItem(MOVED_KEY, '1');
  } catch {
    /* private mode / corrupt value: nothing to move */
  }
}
