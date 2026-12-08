'use client';

/**
 * ShareSheet — a preview of the share card with "Share image" and (where
 * the browser can record one) "Share video". Rendering only.
 */
import { createPortal } from 'react-dom';
import { getDictionary } from '@/i18n/get-dictionary';
import { useShareSheetLogic } from './ShareSheet.logic';
import type { ShareSheetProps } from './ShareSheet.types';
import './ShareSheet.styles.css';

export const ShareSheet = (props: ShareSheetProps) => {
  const dict = getDictionary(props.locale).daily;
  const logic = useShareSheetLogic(props);

  return createPortal(
    <div className="share-scrim" role="dialog" aria-modal="true" aria-label={dict.shareTitle} onClick={logic.onScrimClick}>
      <div className="share-sheet">
        <div className="share-head">
          <h2 className="share-title">{dict.shareTitle}</h2>
          <button type="button" className="share-close" aria-label={dict.close} onClick={props.onClose}>
            ✕
          </button>
        </div>
        <div className={`share-preview${logic.ready ? ' is-ready' : ''}`} ref={logic.previewRef} aria-hidden="true" />
        <p className="share-status" aria-live="polite">
          {!logic.ready || logic.busy ? dict.preparing : ' '}
        </p>
        <div className="share-actions">
          <button type="button" className="btn-primary share-btn" disabled={!logic.ready || logic.busy} onClick={logic.shareImage}>
            {dict.shareImage}
          </button>
          {logic.canVideo && (
            <button type="button" className="share-btn share-btn--ghost" disabled={!logic.ready || logic.busy} onClick={logic.shareVideo}>
              {dict.shareVideo}
            </button>
          )}
        </div>
      </div>
    </div>,
    document.body,
  );
};
