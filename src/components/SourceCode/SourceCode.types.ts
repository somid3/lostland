/** SourceCode — types for the "Download source code" page (/[locale]/source). */
import type { Locale } from '@/i18n/config';
import type { Dictionary } from '@/i18n/types';

export interface SourceCodeProps {
  /** The page's language. */
  locale: Locale;
}

/** A piece of a sentence: plain words, or a value set apart as code
 *  (a version or an address), which reads left to right in every language. */
export interface SentencePart {
  text: string;
  code: boolean;
}

/** One numbered step of "Host your own copy". */
export interface HostStep {
  id: 'need' | 'install' | 'run' | 'deploy';
  /** The step's number in the page's digits ("1", "۱", "١"). */
  number: string;
  /** What to do. */
  text: SentencePart[];
  /** Commands to type, one per line (English, left to right). */
  commands: string[];
  /** A line after the commands ("Then open … in your browser."), if any. */
  after: SentencePart[] | null;
}

/** Everything the page shows, worked out ahead of rendering. */
export interface SourceCodeView {
  /** The page's words. */
  t: Dictionary['source'];
  repoUrl: string;
  /** The repository address as text ("github.com/…"). */
  repoLabel: string;
  zipUrl: string;
  licenseUrl: string;
  steps: HostStep[];
}
