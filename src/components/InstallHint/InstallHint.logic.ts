'use client';

/**
 * InstallHint logic — keep which of the two footer buttons is open (install the
 * app, or make it the start page), pick the default device tab from the user agent
 * (they can switch it), pick the default browser for the start-page steps the
 * same way, and detect whether we're already installed (standalone → hide the
 * hint). All browser reads happen after mount so the server shell never
 * mismatches.
 */
import { useEffect, useRef, useState } from 'react';
import type { Browser, HintMode, InstallHintLogic, InstallOs } from './InstallHint.types';

/**
 * The visitor's browser, for the Laptop start-page card. Edge and Opera also
 * name Chrome and Safari in their user agent, and Chrome names Safari, so the
 * order of these tests matters. Anything Chromium-based we don't know gets
 * Chrome's steps.
 */
function detectBrowser(ua: string): Browser {
  if (/\bEdg(A|iOS)?\//.test(ua)) return 'edge';
  if (/\b(Firefox|FxiOS)\//.test(ua)) return 'firefox';
  if (/\b(Chrome|CriOS|Chromium)\//.test(ua)) return 'chrome';
  if (/\bSafari\//.test(ua)) return 'safari';
  return 'chrome';
}

export function useInstallHintLogic(): InstallHintLogic {
  const [mounted, setMounted] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState<HintMode>('install');
  const [os, setOs] = useState<InstallOs>('ios');
  const [browser, setBrowser] = useState<Browser>('chrome');
  const installTabRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const isIOS =
      /iphone|ipad|ipod/i.test(ua) ||
      // iPadOS 13+ reports as "MacIntel" — tell it apart by touch support
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(ua);
    // Default the tab to the user's device; anything else is a laptop/desktop.
    setOs(isAndroid ? 'android' : isIOS ? 'ios' : 'laptop');
    setBrowser(detectBrowser(ua));

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standaloneMq =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    setStandalone(Boolean(nav.standalone === true || standaloneMq));

    setMounted(true);
  }, []);

  return {
    mounted,
    standalone,
    open,
    mode,
    choose: (next: HintMode) => {
      // the open button again folds it; the other one switches to its steps
      if (open && mode === next) setOpen(false);
      else {
        setMode(next);
        setOpen(true);
      }
    },
    installTabRef,
    showInstall: () => {
      setMode('install');
      // the tab is always on screen, so focus can move before the re-render
      installTabRef.current?.focus();
    },
    os,
    selectOs: setOs,
    browser,
    selectBrowser: setBrowser,
  };
}
