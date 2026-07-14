'use client';

/**
 * Not Found boundary for the whole [locale] tree (FR-10.1, FR-17.2):
 * unknown deckIds (notFound() in the deck page) and unknown paths (the
 * [...missing] catch-all) both render here.
 *
 * Client component on purpose: Next's not-found boundary receives no route
 * params, so we recover the locale from the URL itself — the [locale]
 * layout above us has already set the correct <html lang dir>.
 */
import { usePathname } from 'next/navigation';
import { NotFoundScreen } from '@/components/NotFoundScreen';
import { isLocale } from '@/i18n/config';

export default function LocaleNotFound() {
  const pathname = usePathname() ?? '/';
  const firstSegment = pathname.split('/')[1];
  const locale = isLocale(firstSegment) ? firstSegment : 'en';
  return <NotFoundScreen locale={locale} />;
}
