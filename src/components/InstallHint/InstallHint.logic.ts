'use client';

/**
 * InstallHint logic — detect the platform (for the right "Add to Home Screen"
 * wording), whether we're already installed (standalone → hide the hint), and
 * whether we're on the dark counter route (→ dark footer). All browser reads
 * happen after mount so the static-exported server shell never mismatches.
 */
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';
import type { InstallHintLogic, InstallPlatform } from './InstallHint.types';

export function useInstallHintLogic(): InstallHintLogic {
  const pathname = usePathname();
  const [mounted, setMounted] = useState(false);
  const [platform, setPlatform] = useState<InstallPlatform>('other');
  const [standalone, setStandalone] = useState(false);

  useEffect(() => {
    const ua = navigator.userAgent || '';
    const isIOS =
      /iphone|ipad|ipod/i.test(ua) ||
      // iPadOS 13+ reports as "MacIntel" — tell it apart by touch support
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const isAndroid = /android/i.test(ua);
    setPlatform(isIOS ? 'ios' : isAndroid ? 'android' : 'other');

    const nav = window.navigator as Navigator & { standalone?: boolean };
    const standaloneMq =
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(display-mode: standalone)').matches;
    setStandalone(Boolean(nav.standalone === true || standaloneMq));

    setMounted(true);
  }, []);

  return {
    mounted,
    platform,
    standalone,
    dark: (pathname ?? '').includes('/transcendental'),
  };
}
