/** InstallHint — types for the interactive "add to home screen" footer. */
import type { RefObject } from 'react';

/** What the footer explains: saving the app, or making it the browser's start page. */
export type HintMode = 'install' | 'start';

export type InstallOs = 'ios' | 'android' | 'laptop';

/** A browser with its own logo (public/images/browsers/<id>.svg) and steps. */
export type Browser = 'chrome' | 'edge' | 'safari' | 'firefox';

/** The small glyphs a step can show inside its highlighted chip. */
export type StepIcon = 'share' | 'dots' | 'dotsH' | 'menu' | 'install';

/** One numbered step: plain words, the highlighted button or setting, then the rest. */
export interface Step {
  icon?: StepIcon;
  pre: string;
  strong: string;
  post?: string;
}

/** One browser's steps, shown together on a card under its logo. */
export interface Bundle {
  browser: Browser;
  name: string;
  steps: Step[];
}

export interface InstallHintLogic {
  /** True only after client mount (avoids SSR/hydration mismatch). */
  mounted: boolean;
  /** Already running as an installed standalone app → hide the hint. */
  standalone: boolean;
  /** Whether the steps are unfolded (folded to two buttons by default). */
  open: boolean;
  /** Which button's steps show: install the app or make it the start page. */
  mode: HintMode;
  /** A button was clicked: open its steps, or fold them if they're already open. */
  choose: (mode: HintMode) => void;
  /** The "Install as an app" button, so focus can land on it after "Show me how". */
  installTabRef: RefObject<HTMLButtonElement | null>;
  /**
   * The iPhone note's "Show me how": switch to installing the app and move
   * focus to its tab, since the link itself disappears with the note.
   */
  showInstall: () => void;
  /** Which device tab is selected (defaults to the detected device). */
  os: InstallOs;
  /** Switch the selected device tab. */
  selectOs: (os: InstallOs) => void;
  /** Which browser's start-page steps the Laptop tab shows (defaults to the detected browser). */
  browser: Browser;
  /** Switch the start-page browser. */
  selectBrowser: (browser: Browser) => void;
}
