'use client';

/**
 * InstallHint logic — pick the default device tab from the user agent (they can
 * switch it), detect whether we're already installed (standalone → hide the
 * hint). All
 * browser reads happen after mount so the server shell never mismatches.
 */
import { useEffect, useState } from 'react';
import type { InstallHintLogic, InstallOs } from './InstallHint.types';

export function useInstallHintLogic(): InstallHintLogic {
  const [mounted, setMounted] = useState(false);
  const [standalone, setStandalone] = useState(false);
  const [os, setOs] = useState<InstallOs>('ios');

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const isIOS =
      /iphone|ipad|ipod/i.test(ua) ||
      // iPadOS 13+ reports as "MacIntel" — tell it apart by touch support
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(ua);
    // Default the tab to the user's device; anything else is a laptop/desktop.
    setOs(isAndroid ? 'android' : isIOS ? 'ios' : 'laptop');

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
    os,
    selectOs: setOs,
  };
}
