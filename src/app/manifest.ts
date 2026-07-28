import type { MetadataRoute } from 'next';

/**
 * Web app manifest (served at /manifest.webmanifest — the middleware matcher
 * skips dotted paths, so it is NOT locale-redirected). Lets "Add to Home
 * Screen" install a real standalone app (Android install + iOS standalone).
 * Static-export-safe: a plain constant, no request-time data.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Lostland',
    short_name: 'Lostland',
    description: 'Card decks for gatherings, plus a devotional counter.',
    start_url: '/',
    scope: '/',
    display: 'standalone',
    orientation: 'portrait', // installed app stays portrait (honored on Android)
    background_color: '#0b0b0f',
    theme_color: '#0b0b0f',
    icons: [
      { src: '/pwa-icon.png', sizes: 'any', type: 'image/png', purpose: 'any' },
      { src: '/pwa-icon.png', sizes: 'any', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
