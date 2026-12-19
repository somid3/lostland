/**
 * SaveLists types — the "Save to" panel at a passage's corner.
 */
import type { Locale } from '@/i18n/config';
import type { NewBookmark } from '@/lib/bookmarks';

export interface SaveListsProps {
  locale: Locale;
  /** The passage to save (with its first save time, when put back). */
  entry: NewBookmark & { savedAt?: number };
  /** On Saved, the list shown: ticked to begin with, not the default. */
  scope?: string;
  onClose: () => void;
  /** Save was pressed (the panel then closes). */
  onSaved: () => void;
}
