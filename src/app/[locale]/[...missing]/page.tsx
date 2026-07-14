/**
 * Catch-all under /[locale] — any path that no real route claimed lands
 * here and becomes the localized Not Found state (FR-10.1, FR-17.2).
 * Because middleware prepends a locale to EVERY page path (including
 * unknown-locale prefixes like /de/…), this catch-all is also how
 * "unknown locale → Not Found" is fulfilled.
 */
import { notFound } from 'next/navigation';

export default function MissingPage(): never {
  notFound(); // renders src/app/[locale]/not-found.tsx
}
