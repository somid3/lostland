'use client';

/**
 * InstallHint — a footer that shows how to save Feast Cards to the home screen.
 * The user picks their device with a sliding iOS/Android toggle and the steps
 * for that device animate in one after another (a small, calm reveal). Hidden
 * once already installed (standalone). English copy for now.
 */
import { useInstallHintLogic } from './InstallHint.logic';
import type { InstallOs } from './InstallHint.types';
import './InstallHint.styles.css';

/** iOS share glyph (box + up arrow). */
const ShareIcon = () => (
  <svg
    className="ih-ic"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M12 3v12" />
    <path d="M8.5 6.5 12 3l3.5 3.5" />
    <path d="M7 11H6a1 1 0 0 0-1 1v7a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-7a1 1 0 0 0-1-1h-1" />
  </svg>
);

/** Android overflow-menu glyph (three vertical dots). */
const DotsIcon = () => (
  <svg className="ih-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="12" cy="19" r="1.7" />
  </svg>
);

interface Step {
  icon?: 'share' | 'dots';
  pre: string;
  strong: string;
  post?: string;
}

const STEPS: Record<InstallOs, Step[]> = {
  ios: [
    { icon: 'share', pre: 'Tap', strong: 'Share', post: 'in the Safari toolbar.' },
    { pre: 'Scroll down and choose', strong: 'Add to Home Screen', post: '.' },
    { pre: 'Tap', strong: 'Add', post: '— Lostland lands on your home screen.' },
  ],
  android: [
    { icon: 'dots', pre: 'Tap the', strong: 'menu', post: '(top-right in Chrome).' },
    { pre: 'Choose', strong: 'Add to Home screen', post: '(or “Install app”).' },
    { pre: 'Tap', strong: 'Install', post: '— Lostland lands on your home screen.' },
  ],
};

const TABS: Array<{ id: InstallOs; label: string }> = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android' },
];

export const InstallHint = () => {
  const { mounted, standalone, dark, os, selectOs } = useInstallHintLogic();
  // Nothing to show before mount or once it's already installed.
  if (!mounted || standalone) return null;

  return (
    <footer className={`install-hint${dark ? ' install-hint--dark' : ''}`}>
      <p className="ih-lead">Save this app to your home screen</p>

      <div className="ih-seg" role="tablist" aria-label="Choose your device">
        <span className={`ih-seg-thumb ih-seg-thumb--${os}`} aria-hidden="true" />
        {TABS.map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={os === tab.id}
            className={`ih-seg-btn${os === tab.id ? ' is-active' : ''}`}
            onClick={() => selectOs(tab.id)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* key={os} remounts the list so the staggered reveal replays on switch */}
      <ol className="ih-steps" key={os}>
        {STEPS[os].map((s, i) => (
          <li className="ih-step" style={{ animationDelay: `${i * 90}ms` }} key={i}>
            <span className="ih-badge">{i + 1}</span>
            <span className="ih-text">
              {s.pre}{' '}
              <span className="ih-chip">
                {s.icon === 'share' && <ShareIcon />}
                {s.icon === 'dots' && <DotsIcon />}
                {s.strong}
              </span>
              {s.post ? ` ${s.post}` : ''}
            </span>
          </li>
        ))}
      </ol>

      <p className="ih-note">Your progress and settings are saved on this device.</p>

      {/* Lostland wordmark — transparent PNG; black by default, inverts to
          white on the dark counter route (one image works on both fields) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ih-wordmark" src="/lostland-wordmark.png" alt="Lostland" width={100} height={22} />
    </footer>
  );
};
