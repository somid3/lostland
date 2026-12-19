/**
 * SaveLists types — the list picker a bookmark opens.
 */
import type { Locale } from '@/i18n/config';
import type { NewBookmark } from '@/lib/bookmarks';

export interface SaveListsProps {
  locale: Locale;
  /** The passage being saved (already in the default list when it opens). */
  entry: NewBookmark;
  onClose: () => void;
}
