/**
 * FlagForm types — the form a flag opens.
 */
import type { Locale } from '@/i18n/config';
import type { FlagProblem, FlagReason, FlagTarget } from '@/lib/flag';

export interface FlagFormProps {
  locale: Locale;
}

/** idle: filling in; sending; sent: thanked; failed: the network said no. */
export type FlagStatus = 'idle' | 'sending' | 'sent' | 'failed';

export interface ReasonOption {
  value: FlagReason;
  label: string;
}

export interface FlagFormView {
  /** undefined until the address is read (after mount); null: nothing named. */
  target: FlagTarget | null | undefined;
  /** "Passage" / "Song" / "Card". */
  typeLabel: string;
  reasons: ReasonOption[];
  reason: FlagReason | '';
  setReason: (r: FlagReason) => void;
  message: string;
  setMessage: (m: string) => void;
  /** The message may be left empty (every reason but "Other"). */
  messageOptional: boolean;
  charsLeft: string;
  anonymous: boolean;
  setAnonymous: (a: boolean) => void;
  name: string;
  setName: (v: string) => void;
  email: string;
  setEmail: (v: string) => void;
  phone: string;
  setPhone: (v: string) => void;
  website: string;
  setWebsite: (v: string) => void;
  /** Shown once the visitor has tried to send. */
  problems: FlagProblem[];
  status: FlagStatus;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  /** Where Back leads: the page it was flagged on, or Daily. */
  backHref: string;
}
