'use client';

/**
 * SaveLists — "Save to": the visitor's lists, each with a tick if the
 * passage is in it, and a field to make a new list (the passage goes into
 * it at once). A bookmark saves to the default list straight away and then
 * opens this, so it is only needed for the other lists; untick every list
 * and the passage is no longer saved. Rendering only (SaveLists.logic.ts).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { LIST_NAME_MAX } from '@/lib/bookmarks';
import { useSaveListsLogic } from './SaveLists.logic';
import type { SaveListsProps } from './SaveLists.types';
import '@/components/Daily/Daily.styles.css';
import './SaveLists.styles.css';

export const SaveLists = (props: SaveListsProps) => {
  const dict = getDictionary(props.locale).daily;
  const logic = useSaveListsLogic(props);

  return (
    <div className="daily-tips-scrim" onClick={props.onClose}>
      <div className="daily-tips savelists" role="dialog" aria-modal="true" aria-labelledby="savelists-title" onClick={(e) => e.stopPropagation()}>
        <h2 id="savelists-title">{dict.saveTo}</h2>
        <ul className="savelists-list">
          {logic.lists.map((list, i) => (
            <li key={list.id}>
              <label className="savelists-row">
                <input
                  ref={i === 0 ? logic.first : undefined}
                  type="checkbox"
                  checked={logic.isIn(list.id)}
                  onChange={(e) => logic.setIn(list.id, e.target.checked)}
                />
                <span className="savelists-name" dir="auto">
                  {list.name ?? dict.saved}
                </span>
              </label>
            </li>
          ))}
        </ul>
        <form className="savelists-new" onSubmit={logic.addList}>
          <input
            type="text"
            className="savelists-field"
            aria-label={dict.listName}
            placeholder={dict.newList}
            maxLength={LIST_NAME_MAX}
            dir="auto"
            value={logic.newName}
            onChange={(e) => logic.setNewName(e.target.value)}
          />
          <button type="submit" className="daily-chip" disabled={!logic.newName.trim()}>
            {dict.addList}
          </button>
        </form>
        <button type="button" className="daily-chip savelists-done" onClick={props.onClose}>
          {dict.done}
        </button>
      </div>
    </div>
  );
};
