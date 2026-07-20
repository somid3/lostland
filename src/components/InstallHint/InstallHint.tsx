'use client';

/**
 * InstallHint — a small footer telling the user how to save Feast Cards to
 * their home screen (iOS Safari / Android / other). Hidden once the app is
 * already installed (standalone). Copy is English for now (not yet localized).
 */
import { useInstallHintLogic } from './InstallHint.logic';
import type { InstallPlatform } from './InstallHint.types';
import './InstallHint.styles.css';

const STEP: Record<InstallPlatform, string> = {
  ios: 'On iPhone or iPad (Safari): tap the Share button, then “Add to Home Screen.”',
  android: 'On Android (Chrome): open the ⋮ menu, then “Add to Home Screen” / “Install app.”',
  other: 'In your browser menu, choose “Add to Home Screen” or “Install.”',
};

export const InstallHint = () => {
  const { mounted, platform, standalone, dark } = useInstallHintLogic();
  // Nothing to show before mount or once it's already installed.
  if (!mounted || standalone) return null;

  return (
    <footer className={`install-hint${dark ? ' install-hint--dark' : ''}`}>
      <p className="ih-lead">Save this app to your home screen</p>
      <p className="ih-step">{STEP[platform]}</p>
      <p className="ih-note">Your progress and settings are saved on this device.</p>
    </footer>
  );
};
