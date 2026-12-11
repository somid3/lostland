'use client';

/**
 * InstallHint — a footer that shows how to save Lostland to the home screen,
 * then how to make it the browser's start page.
 * The user picks their device with a sliding iPhone / Android / Laptop toggle and the steps
 * for that device animate in one after another (a small, calm reveal), bundled
 * per browser under its logo. The start-page steps sit behind one quiet button
 * and follow the same toggle: on a laptop, one card at a time for Chrome, Edge,
 * Safari or Firefox (a second, smaller toggle that opens on the visitor's own
 * browser); on Android, Chrome's Homepage setting; on iPhone and iPad, where
 * Safari and Chrome can't be set to open a page, a short note instead of the
 * button. Hidden once already installed (standalone). English copy for now.
 */
import type { ReactElement } from 'react';
import { useInstallHintLogic } from './InstallHint.logic';
import type { Browser, Bundle, InstallOs, StepIcon } from './InstallHint.types';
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

/** Chrome's menu glyph (three vertical dots). */
const DotsIcon = () => (
  <svg className="ih-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="12" cy="5" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="12" cy="19" r="1.7" />
  </svg>
);

/** Edge's "Settings and more" glyph (three dots in a row). */
const DotsHIcon = () => (
  <svg className="ih-ic" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <circle cx="5" cy="12" r="1.7" />
    <circle cx="12" cy="12" r="1.7" />
    <circle cx="19" cy="12" r="1.7" />
  </svg>
);

/** Firefox's menu glyph (three lines). */
const MenuIcon = () => (
  <svg className="ih-ic" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true">
    <path d="M5 7h14" />
    <path d="M5 12h14" />
    <path d="M5 17h14" />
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

/** The start-page button's chevron (turns over when the steps are open). */
const ChevronIcon = () => (
  <svg className="ih-chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

/** The glyph a step shows inside its chip. */
const GLYPHS: Record<StepIcon, ReactElement> = {
  share: <ShareIcon />,
  dots: <DotsIcon />,
  dotsH: <DotsHIcon />,
  menu: <MenuIcon />,
  install: <InstallIcon />,
};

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

/**
 * Making lostland.com the page a laptop browser opens with. Each card follows
 * its maker's own help page, checked December 2026: Google Chrome Help "Set your
 * homepage and startup page", Microsoft Support "Change your browser home page",
 * Apple's Safari User Guide "Change your homepage in Safari on Mac" and Mozilla
 * Support "How to set the home page" (Firefox 152 and later).
 */
const START_LAPTOP: Record<Browser, Bundle> = {
  chrome: {
    browser: 'chrome',
    name: 'Chrome',
    steps: [
      { icon: 'dots', pre: 'Click the', strong: 'menu', post: 'at the top right, then Settings.' },
      { pre: 'Under', strong: 'On startup', post: ', choose “Open a specific page or set of pages”.' },
      { pre: 'Click “Add a new page”, enter', strong: 'lostland.com', post: 'and click “Add”.' },
    ],
  },
  edge: {
    browser: 'edge',
    name: 'Edge',
    steps: [
      { icon: 'dotsH', pre: 'Click', strong: 'Settings and more', post: 'at the top right, then Settings.' },
      { pre: 'Choose', strong: 'Start, home, and new tab page', post: '.' },
      { pre: 'Under “On startup”, choose “Open custom sites” and add', strong: 'lostland.com', post: '.' },
    ],
  },
  safari: {
    browser: 'safari',
    name: 'Safari on a Mac',
    steps: [
      { pre: 'Choose', strong: 'Safari → Settings', post: ', then click General.' },
      { pre: 'In the Homepage field, enter', strong: 'lostland.com', post: '.' },
      { pre: 'Set “New windows open with” to', strong: 'Homepage', post: '.' },
    ],
  },
  firefox: {
    browser: 'firefox',
    name: 'Firefox',
    steps: [
      { icon: 'menu', pre: 'Click the', strong: 'menu', post: 'at the top right, then Settings.' },
      { pre: 'In', strong: 'Home and startup', post: ', set “New windows” to “Custom URLs…”.' },
      { pre: 'Click “Choose a specific site” and enter', strong: 'lostland.com', post: '.' },
    ],
  },
};

/** Chrome on Android sets a homepage instead (Google Chrome Help, Android tab). */
const START_ANDROID: Bundle = {
  browser: 'chrome',
  name: 'Chrome',
  steps: [
    { icon: 'dots', pre: 'Tap the', strong: 'menu', post: 'at the top right, then Settings.' },
    { pre: 'Under “Advanced”, tap', strong: 'Homepage', post: '.' },
    { pre: 'Choose a custom page and enter', strong: 'lostland.com', post: '.' },
  ],
};

/** The browser's own logo, so each bundle of steps is easy to spot. */
const BrowserLogo = ({ browser }: { browser: Browser }) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
  <img className="ih-logo" src={`/images/browsers/${browser}.svg`} alt="" aria-hidden="true" width={20} height={20} />
);

/** A step's closing words: punctuation sits right against the chip. */
const after = (post?: string) => (!post ? '' : /^[.,;:!?]/.test(post) ? post : ` ${post}`);

/** One browser's card: its logo and name, then its numbered steps rising in turn. */
const BundleCard = ({ bundle, delay }: { bundle: Bundle; delay: number }) => (
  <div className="ih-bundle" style={{ animationDelay: `${delay}ms` }}>
    <p className="ih-browser">
      <BrowserLogo browser={bundle.browser} />
      {bundle.name}
    </p>
    <ol className="ih-steps" aria-label={bundle.name}>
      {bundle.steps.map((s, i) => (
        <li className="ih-step" style={{ animationDelay: `${delay + 80 + i * 90}ms` }} key={i}>
          <span className="ih-badge">{i + 1}</span>
          <span className="ih-text">
            {s.pre}{' '}
            <span className="ih-chip">
              {s.icon && GLYPHS[s.icon]}
              {s.strong}
            </span>
            {after(s.post)}
          </span>
        </li>
      ))}
    </ol>
  </div>
);

const TABS: Array<{ id: InstallOs; label: string }> = [
  { id: 'ios', label: 'iPhone / iPad' },
  { id: 'android', label: 'Android' },
  { id: 'laptop', label: 'Laptop' },
];

const BROWSER_TABS: Array<{ id: Browser; label: string }> = [
  { id: 'chrome', label: 'Chrome' },
  { id: 'edge', label: 'Edge' },
  { id: 'safari', label: 'Safari' },
  { id: 'firefox', label: 'Firefox' },
];

export const InstallHint = () => {
  const { mounted, standalone, os, selectOs, startOpen, toggleStart, browser, selectBrowser } = useInstallHintLogic();
  // Nothing to show before mount or once it's already installed.
  if (!mounted || standalone) return null;

  const bundles = BUNDLES[os];
  const start = os === 'laptop' ? START_LAPTOP[browser] : os === 'android' ? START_ANDROID : null;

  return (
    // The copy is English on every locale, so it reads left to right even on
    // the right-to-left pages (fa, ar): otherwise full stops jump to the start
    // of the line and the logos and numbers swap sides.
    <footer className="install-hint" dir="ltr" lang="en">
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
          {bundles.map((bundle, g) => (
            <BundleCard bundle={bundle} delay={g * 160} key={bundle.browser} />
          ))}
        </div>

        {/* Start page: one quiet button that opens its steps, so the footer
            stays short. key: on a device switch this part rises after the
            install cards; a browser switch re-reveals just its card */}
        <div className="ih-start" style={{ animationDelay: `${bundles.length * 160}ms` }} key={`start-${os}`}>
          {start ? (
            <>
              <button
                type="button"
                className="ih-start-btn"
                aria-expanded={startOpen}
                aria-controls="ih-start-steps"
                onClick={toggleStart}
              >
                {os === 'android' ? 'Make Lostland your homepage' : 'Make Lostland your start page'}
                <ChevronIcon />
              </button>
              <div className="ih-start-steps" id="ih-start-steps" hidden={!startOpen}>
                {os === 'laptop' && (
                  <div className="ih-seg ih-seg--browsers" role="tablist" aria-label="Choose your browser">
                    <span className={`ih-seg-thumb ih-seg-thumb--${browser}`} aria-hidden="true" />
                    {BROWSER_TABS.map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={browser === tab.id}
                        className={`ih-seg-btn${browser === tab.id ? ' is-active' : ''}`}
                        onClick={() => selectBrowser(tab.id)}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>
                )}
                <div className="ih-bundles" key={start.browser}>
                  <BundleCard bundle={start} delay={0} />
                </div>
              </div>
            </>
          ) : (
            <p className="ih-start-none">
              Safari and Chrome on iPhone and iPad can’t open to a page you pick — use the home-screen icon instead.
            </p>
          )}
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
