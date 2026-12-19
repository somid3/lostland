'use client';

/**
 * SavedCount logic — how many passages the visitor has saved, in any list
 * (lib/bookmarks; it follows saves in this tab and in others). Zero until
 * the store is read after mount, so the server render stays the same.
 */
import { useBookmarks } from '@/lib/bookmarks';

export function useSavedCountLogic(): { count: number } {
  return { count: useBookmarks().items.length };
}
