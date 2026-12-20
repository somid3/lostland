'use client';

/**
 * FlagButton logic — the form's address for what is flagged, with the
 * page it is on (and the element's #id) so the form can lead back to it.
 */
import { usePathname } from 'next/navigation';
import { getDictionary } from '@/i18n/get-dictionary';
import { flagHref } from '@/lib/routes';
import type { FlagButtonProps } from './FlagButton.types';

export function useFlagButtonLogic({ locale, target, anchor }: FlagButtonProps) {
  const pathname = usePathname();
  const from = pathname ? `${pathname}${anchor ? `#${anchor}` : ''}` : undefined;
  return {
    href: flagHref(locale, { ...target, from }),
    label: getDictionary(locale).flag.button,
  };
}
