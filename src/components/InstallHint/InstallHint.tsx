'use client';

/**
 * InstallHint — a footer that shows how to save Feast Cards to the home screen.
 * The user picks their device with a sliding iPhone / Android / Laptop toggle and the steps
 * for that device animate in one after another (a small, calm reveal), bundled
 * per browser under its logo (Chrome, Safari). Hidden once already installed
 * (standalone). English copy for now.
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

/** Desktop "install app" glyph (a screen with a down arrow). */
const InstallIcon = () => (
  <svg className="ih-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M8 4H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1V5a1 1 0 0 0-1-1h-3" />
    <path d="M12 3v8" />
    <path d="M9 8.5l3 3 3-3" />
    <path d="M8 20h8" />
  </svg>
);

interface Step {
  icon?: 'share' | 'dots' | 'install';
  pre: string;
  strong: string;
  post?: string;
}

type Browser = 'chrome' | 'safari';

/** One browser's steps, shown together under its logo. */
interface Bundle {
  browser: Browser;
  name: string;
  steps: Step[];
}

const BUNDLES: Record<InstallOs, Bundle[]> = {
  ios: [
    {
      browser: 'safari',
      name: 'Safari',
      steps: [
        { icon: 'share', pre: 'Tap', strong: 'Share', post: 'in the toolbar.' },
        { pre: 'Scroll down and choose', strong: 'Add to Home Screen', post: '.' },
        { pre: 'Tap', strong: 'Add', post: '— Lostland lands on your home screen.' },
      ],
    },
  ],
  android: [
    {
      browser: 'chrome',
      name: 'Chrome',
      steps: [
        { icon: 'dots', pre: 'Tap the', strong: 'menu', post: 'at the top right.' },
        { pre: 'Choose', strong: 'Add to Home screen', post: '(or “Install app”).' },
        { pre: 'Tap', strong: 'Install', post: '— Lostland lands on your home screen.' },
      ],
    },
  ],
  laptop: [
    {
      browser: 'chrome',
      name: 'Chrome or Edge',
      steps: [
        { icon: 'install', pre: 'Click', strong: 'Install', post: 'at the right end of the address bar.' },
        { pre: 'Click', strong: 'Install', post: '— Lostland opens in its own window, like an app.' },
      ],
    },
    {
      browser: 'safari',
      name: 'Safari on a Mac',
      steps: [
        { pre: 'Choose', strong: 'File → Add to Dock', post: '.' },
        { pre: 'Click', strong: 'Add', post: '— Lostland opens from your Dock, like an app.' },
      ],
    },
  ],
};

/** The browser's own logo, so each bundle of steps is easy to spot. */
const BrowserLogo = ({ browser }: { browser: Browser }) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
  <img className="ih-logo" src={`/images/browsers/${browser}.svg`} alt="" aria-hidden="true" width={20} height={20} />
);

/** A step's closing words: punctuation sits right against the chip. */
const after = (post?: string) => (!post ? '' : /^[.,;:!?]/.test(post) ? post : ` ${post}`);

const TABS: Array<{ id: InstallOs; label: string }> = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android' },
  { id: 'laptop', label: 'Laptop' },
];

export const InstallHint = () => {
  const { mounted, standalone, os, selectOs } = useInstallHintLogic();
  // Nothing to show before mount or once it's already installed.
  if (!mounted || standalone) return null;

  return (
    <footer className="install-hint">
      {/* the instructions sit together on their own off-white band;
          the wordmark rests below it on the page */}
      <div className="ih-panel">
        <p className="ih-lead">{os === 'laptop' ? 'Save this app to your laptop' : 'Save this app to your home screen'}</p>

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

        {/* key={os} remounts the bundles so the staggered reveal replays on switch */}
        <div className="ih-bundles" key={os}>
          {BUNDLES[os].map((bundle, g) => (
            <div className="ih-bundle" style={{ animationDelay: `${g * 160}ms` }} key={bundle.browser}>
              <p className="ih-browser">
                <BrowserLogo browser={bundle.browser} />
                {bundle.name}
              </p>
              <ol className="ih-steps" aria-label={bundle.name}>
                {bundle.steps.map((s, i) => (
                  <li className="ih-step" style={{ animationDelay: `${g * 160 + 80 + i * 90}ms` }} key={i}>
                    <span className="ih-badge">{i + 1}</span>
                    <span className="ih-text">
                      {s.pre}{' '}
                      <span className="ih-chip">
                        {s.icon === 'share' && <ShareIcon />}
                        {s.icon === 'dots' && <DotsIcon />}
                        {s.icon === 'install' && <InstallIcon />}
                        {s.strong}
                      </span>
                      {after(s.post)}
                    </span>
                  </li>
                ))}
              </ol>
            </div>
          ))}
        </div>

        <p className="ih-note">Your progress and settings are saved on this device.</p>
      </div>

      {/* Lostland wordmark — transparent PNG; black by default, inverts to
          white in dark mode (one image works on both themes) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ih-wordmark" src="/lostland-wordmark.png" alt="Lostland" width={100} height={22} />
    </footer>
  );
};
