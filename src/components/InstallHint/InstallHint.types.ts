/** InstallHint — types for the "add to home screen" footer. */

export type InstallPlatform = 'ios' | 'android' | 'other';

export interface InstallHintLogic {
  /** True only after client mount (avoids SSR/hydration mismatch). */
  mounted: boolean;
  /** Detected platform → which install instruction to show. */
  platform: InstallPlatform;
  /** Already running as an installed standalone app → hide the hint. */
  standalone: boolean;
  /** On the dark counter route → invert the footer to dark. */
  dark: boolean;
}
