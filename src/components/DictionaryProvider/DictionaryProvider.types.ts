import type { ReactNode } from 'react';
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';

export interface DictionaryProviderProps {
  locale: Locale;
  /** The interface text of `locale`. */
  dictionary: Dictionary;
  children: ReactNode;
}
