'use client';

/**
 * FlagButton — rendering only (logic in FlagButton.logic.ts). A tiny flag
 * beside a passage, song or card: it opens the form (/[locale]/flag) where
 * a visitor says what is wrong with it. Quiet on purpose: it is there for
 * the few who need it, and should never draw the eye from the words.
 */
import Link from 'next/link';
import { useFlagButtonLogic } from './FlagButton.logic';
import type { FlagButtonProps } from './FlagButton.types';
import './FlagButton.styles.css';

/** A pole and a notched pennant. */
const FLAG = 'M4 14.5V2M4 2.5h8.5l-2 3 2 3H4';

export const FlagButton = (props: FlagButtonProps) => {
  const { href, label } = useFlagButtonLogic(props);
  return (
    <Link className={`flag-btn${props.className ? ` ${props.className}` : ''}`} href={href} aria-label={label} title={label} rel="nofollow" prefetch={false}>
      <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={FLAG} />
      </svg>
    </Link>
  );
};
