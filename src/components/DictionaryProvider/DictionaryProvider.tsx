'use client';

/**
 * DictionaryProvider — hands the page's language to the browser.
 *
 * The layout (server) passes this page's interface text; registering it
 * here, during render, makes it ready for every client component below,
 * both when the server pre-renders them and in the browser. Only this one
 * language travels with the page (see src/i18n/get-dictionary.ts).
 */
import { registerDictionary } from '@/i18n/get-dictionary';
import type { DictionaryProviderProps } from './DictionaryProvider.types';

export const DictionaryProvider = ({ locale, dictionary, children }: DictionaryProviderProps) => {
  registerDictionary(locale, dictionary);
  return children;
};
