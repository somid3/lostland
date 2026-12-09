/** InstallHint — types for the interactive "add to home screen" footer. */

export type InstallOs = 'ios' | 'android' | 'laptop';

export interface InstallHintLogic {
  /** True only after client mount (avoids SSR/hydration mismatch). */
  mounted: boolean;
  /** Already running as an installed standalone app → hide the hint. */
  standalone: boolean;
  /** Which device tab is selected (defaults to the detected device). */
  os: InstallOs;
  /** Switch the selected device tab. */
  selectOs: (os: InstallOs) => void;
}
