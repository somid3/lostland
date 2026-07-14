'use client';

/**
 * EndScene — rendering only (copy in EndScene.logic.ts).
 * Shown when every card has been played (FR-2.6). v1 adds the
 * "Tonight's cards" RECAP (FR-20.4): the session's prompts in play order,
 * quiet type, scrollable past ~8 rows with mask fades — the evening
 * replayed as a shared memory (Peak–End). One action: shuffle & restart
 * (current mode only, FR-14.3).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { formatNumber } from '@/i18n/format';
import { FAN_ROTATIONS, endCopy } from './EndScene.logic';
import type { EndSceneProps } from './EndScene.types';
import './EndScene.styles.css';

export const EndScene = ({ total, playedPrompts, locale, onShuffle }: EndSceneProps) => {
  const dict = getDictionary(locale);

  return (
    <div className="end-scene">
      <div className="end-fan" aria-hidden="true">
        {FAN_ROTATIONS.map((deg) => (
          <span
            key={deg}
            className="card-blank"
            style={{ transform: `rotate(${deg}deg)` }}
          />
        ))}
      </div>
      <h2 className="end-title">{dict.end.title}</h2>
      <p className="end-copy">{endCopy(locale, dict, total)}</p>

      {/* recap (FR-20.4) — render-only off the session's played array */}
      {playedPrompts.length > 0 && (
        <div className="recap">
          <span className="recap-title">{dict.end.recapTitle}</span>
          <ol className="recap-list">
            {playedPrompts.map((prompt, index) => (
              <li key={`${index}-${prompt.slice(0, 24)}`}>
                <span className="n">{formatNumber(locale, index + 1)}</span>
                <span>{prompt}</span>
              </li>
            ))}
          </ol>
        </div>
      )}

      <button type="button" className="btn btn-primary" onClick={onShuffle}>
        {dict.end.shuffle}
      </button>
    </div>
  );
};
