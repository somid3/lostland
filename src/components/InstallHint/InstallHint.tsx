'use client';

/**
 * InstallHint — a footer that shows how to save Lostland as an app, or how to
 * make it the browser's start page.
 * A toggle on top picks between the two ("Install as app" / "Make start page");
 * under it the user picks their device with a sliding iPhone / Android / Laptop
 * toggle, and the steps for that device animate in one after another (a small,
 * calm reveal), bundled per browser under its logo. For the start page: on a
 * laptop, one card at a time for Chrome, Edge, Safari or Firefox (a third,
 * smaller toggle that opens on the visitor's own browser); on Android, Chrome's
 * Homepage setting; on iPhone and iPad, where Safari and Chrome can't be set to
 * open a page, a short note that points back to installing the app. Hidden once
 * already installed (standalone).
 *
 * Folded by default to one line ("Install Lostland as an app"), so it doesn't
 * take a screen at the foot of every page; the copy is in every site language
 * (src/i18n/install-copy.ts).
 */
import type { ReactElement } from 'react';
import { getLocaleInfo } from '@/i18n/config';
import type { Locale } from '@/i18n/config';
import { INSTALL_COPY } from '@/i18n/install-copy';
import type { InstallCopy, InstallStep } from '@/i18n/install-copy';
import { useInstallHintLogic } from './InstallHint.logic';
import type { Browser, Bundle, HintMode, InstallOs, StepIcon } from './InstallHint.types';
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

/** The glyph a step shows inside its chip. */
const GLYPHS: Record<StepIcon, ReactElement> = {
  share: <ShareIcon />,
  dots: <DotsIcon />,
  dotsH: <DotsHIcon />,
  menu: <MenuIcon />,
  install: <InstallIcon />,
};

/** Attach each step's glyph (by position) to the translated words. */
const withIcons = (steps: InstallStep[], icons: Array<StepIcon | undefined>) =>
  steps.map((step, i) => ({ ...step, icon: icons[i] }));

/** The install steps per device. */
const bundlesFor = (c: InstallCopy): Record<InstallOs, Bundle[]> => ({
  ios: [{ browser: 'safari', name: 'Safari', steps: withIcons(c.steps.iosSafari, ['share']) }],
  android: [{ browser: 'chrome', name: 'Chrome', steps: withIcons(c.steps.androidChrome, ['dots']) }],
  laptop: [
    { browser: 'chrome', name: c.chromeOrEdge, steps: withIcons(c.steps.laptopChrome, ['install']) },
    { browser: 'safari', name: c.safariMac, steps: withIcons(c.steps.laptopSafari, []) },
  ],
});

/**
 * Making lostland.com the page a laptop browser opens with. Each card follows
 * its maker's own help page, checked December 2026: Google Chrome Help "Set your
 * homepage and startup page", Microsoft Support "Change your browser home page",
 * Apple's Safari User Guide "Change your homepage in Safari on Mac" and Mozilla
 * Support "How to set the home page" (Firefox 152 and later).
 */
const startLaptopFor = (c: InstallCopy): Record<Browser, Bundle> => ({
  chrome: { browser: 'chrome', name: 'Chrome', steps: withIcons(c.steps.startChrome, ['dots']) },
  edge: { browser: 'edge', name: 'Edge', steps: withIcons(c.steps.startEdge, ['dotsH']) },
  safari: { browser: 'safari', name: c.safariMac, steps: withIcons(c.steps.startSafari, []) },
  firefox: { browser: 'firefox', name: 'Firefox', steps: withIcons(c.steps.startFirefox, ['menu']) },
});

/** Chrome on Android sets a homepage instead (Google Chrome Help, Android tab). */
const startAndroidFor = (c: InstallCopy): Bundle => ({
  browser: 'chrome',
  name: 'Chrome',
  steps: withIcons(c.steps.startAndroid, ['dots']),
});

/** The browser's own logo, so each bundle of steps is easy to spot. */
const BrowserLogo = ({ browser }: { browser: Browser }) => (
  // eslint-disable-next-line @next/next/no-img-element -- tiny SVG
  <img className="ih-logo" src={`/images/browsers/${browser}.svg`} alt="" aria-hidden="true" width={20} height={20} />
);

/** A step's closing words: punctuation sits right against the chip. */
const after = (post?: string) => (!post ? '' : /^[.,;:!?،؛।]/.test(post) ? post : ` ${post}`);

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
            {s.pre && `${s.pre} `}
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

const BROWSER_TABS: Array<{ id: Browser; label: string }> = [
  { id: 'chrome', label: 'Chrome' },
  { id: 'edge', label: 'Edge' },
  { id: 'safari', label: 'Safari' },
  { id: 'firefox', label: 'Firefox' },
];

const Chevron = () => (
  <svg className="ih-toggle-chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const InstallHint = ({ locale }: { locale: Locale }) => {
  const {
    mounted,
    standalone,
    open,
    toggleOpen,
    mode,
    selectMode,
    installTabRef,
    showInstall,
    os,
    selectOs,
    browser,
    selectBrowser,
  } = useInstallHintLogic();
  // Nothing to show before mount or once it's already installed.
  if (!mounted || standalone) return null;

  const c = INSTALL_COPY[locale] ?? INSTALL_COPY.en;
  const start = os === 'laptop' ? startLaptopFor(c)[browser] : os === 'android' ? startAndroidFor(c) : null;
  const modeTabs: Array<{ id: HintMode; label: string }> = [
    { id: 'install', label: c.modeInstall },
    { id: 'start', label: c.modeStart },
  ];
  const deviceTabs: Array<{ id: InstallOs; label: string }> = [
    { id: 'ios', label: 'iPhone / iPad' },
    { id: 'android', label: 'Android' },
    { id: 'laptop', label: c.laptop },
  ];

  return (
    <footer className="install-hint" dir={getLocaleInfo(locale).dir} lang={locale}>
      {/* folded: one line that opens the steps */}
      <div className={`ih-bar${open ? ' is-open' : ''}`}>
        <button
          type="button"
          className="ih-toggle"
          aria-expanded={open}
          aria-controls="ih-panel"
          onClick={toggleOpen}
        >
          {open ? c.hide : c.open}
          <Chevron />
        </button>
      </div>

      {open && (
        <div className="ih-panel" id="ih-panel">
          {/* what to set up: the app itself, or the browser's start page */}
          <div className="ih-seg ih-seg--mode" role="tablist" aria-label={c.chooseWhat}>
            <span className={`ih-seg-thumb ih-seg-thumb--${mode}`} aria-hidden="true" />
            {modeTabs.map((tab) => (
              <button
                key={tab.id}
                ref={tab.id === 'install' ? installTabRef : undefined}
                type="button"
                role="tab"
                aria-selected={mode === tab.id}
                className={`ih-seg-btn${mode === tab.id ? ' is-active' : ''}`}
                onClick={() => selectMode(tab.id)}
              >
                {tab.label}
              </button>
            ))}
          </div>

          <p className="ih-lead">{c.leads[mode][os]}</p>

          <div className="ih-seg" role="tablist" aria-label={c.chooseDevice}>
            <span className={`ih-seg-thumb ih-seg-thumb--${os}`} aria-hidden="true" />
            {deviceTabs.map((tab) => (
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

          {mode === 'install' ? (
            // the key remounts the cards, so the staggered reveal replays on a switch
            <div className="ih-bundles" key={`install-${os}`}>
              {bundlesFor(c)[os].map((bundle, g) => (
                <BundleCard bundle={bundle} delay={g * 160} key={bundle.browser} />
              ))}
            </div>
          ) : (
            // key: a device switch re-reveals this part; a browser switch, just its card
            <div className="ih-start" key={`start-${os}`}>
              {os === 'laptop' && (
                <div className="ih-seg ih-seg--browsers" role="tablist" aria-label={c.chooseBrowser}>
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
              {start ? (
                <div className="ih-bundles" key={start.browser}>
                  <BundleCard bundle={start} delay={0} />
                </div>
              ) : (
                <p className="ih-start-none">
                  {c.startNone}{' '}
                  <button type="button" className="ih-link" onClick={showInstall}>
                    {c.showMeHow}
                  </button>
                </p>
              )}
            </div>
          )}

          <p className="ih-note">{c.note}</p>
        </div>
      )}

      {/* Lostland wordmark — transparent PNG; black by default, inverts to
          white in dark mode (one image works on both themes) */}
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="ih-wordmark" src="/lostland-wordmark.png" alt="Lostland" width={100} height={22} />
    </footer>
  );
};
