'use client';

/**
 * Saved logic — the visitor's bookmarked passages (lib/bookmarks, kept on
 * this device) plus the share sheet for any one of them.
 */
import { useCallback, useState } from 'react';
import { useBookmarks } from '@/lib/bookmarks';
import type { Bookmark } from '@/lib/bookmarks';
import { tintFor } from '@/lib/initials';
import type { ShareContent } from '@/lib/share-card';

export interface SavedLogic {
  items: Bookmark[];
  remove: (id: string) => void;
  sharing: ShareContent | null;
  share: (item: Bookmark) => void;
  closeShare: () => void;
}

/** The notice of passages saved before it was kept with them (all English). */
const NOTICE = '© Bahá’í International Community · bahai.org/library · lostland.com';

export function useSavedLogic(): SavedLogic {
  const { items, remove } = useBookmarks();
  const [sharing, setSharing] = useState<ShareContent | null>(null);
  return {
    items,
    remove,
    sharing,
    share: (item) =>
      setSharing({
        text: item.text,
        author: item.author,
        source: item.source,
        art: item.art,
        notice: item.notice ?? NOTICE,
        // a World story is drawn like a quote
        tint: tintFor(item.kind === 'prayer' ? 'prayer' : 'quote'),
      }),
    closeShare: useCallback(() => setSharing(null), []),
  };
}
