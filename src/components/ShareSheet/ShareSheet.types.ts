import type { Locale } from '@/i18n/config';
import type { ShareContent } from '@/lib/share-card';

export interface ShareSheetProps {
  locale: Locale;
  /** What to share. */
  content: ShareContent;
  /** File name without extension, e.g. "lostland-daily". */
  filename: string;
  onClose: () => void;
}
