/**
 * MeditationRecordings — one quiet link under the Meditation counter to
 * Music's Alláh-u-Abhá recordings (/music?kind=meditation), so someone
 * who wants to say the 95 with a recording finds them all at once.
 * Render only: no behaviour, so no logic hook.
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { musicMeditationHref } from '@/lib/routes';
import type { MeditationRecordingsProps } from './MeditationRecordings.types';
import './MeditationRecordings.styles.css';

export function MeditationRecordings({ locale }: MeditationRecordingsProps) {
  return (
    <p className="medrec">
      <a className="medrec-link" href={musicMeditationHref(locale)}>
        <svg className="medrec-icon" viewBox="0 0 16 16" aria-hidden="true">
          <path d="M6 12.5V3.6l7-1.6v8.9" />
          <circle cx="4.2" cy="12.5" r="1.8" />
          <circle cx="11.2" cy="10.9" r="1.8" />
        </svg>
        {getDictionary(locale).music.meditationRecordings}
      </a>
    </p>
  );
}
