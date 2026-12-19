/**
 * SaveLists types — the lists panel at a passage's folded corner.
 */
import type { Locale } from '@/i18n/config';
import type { NewBookmark } from '@/lib/bookmarks';

export interface SaveListsProps {
  locale: Locale;
  /** The passage whose lists are shown. */
  entry: NewBookmark;
  onClose: () => void;
}
