'use client';

/**
 * SaveLists — "Save to": a small panel that hangs from a passage's folded
 * corner (inside its PassageCard), not a dialog over the page. It lists the
 * visitor's lists, each ticked if the passage is in it, with a field to make
 * a new list (the passage goes into it at once). A tap outside, Escape or
 * Done closes it. Rendering only (SaveLists.logic.ts).
 */
import { getDictionary } from '@/i18n/get-dictionary';
import { LIST_NAME_MAX } from '@/lib/bookmarks';
import { useSaveListsLogic } from './SaveLists.logic';
import type { SaveListsProps } from './SaveLists.types';
import './SaveLists.styles.css';

export const SaveLists = (props: SaveListsProps) => {
  const dict = getDictionary(props.locale).daily;
  const logic = useSaveListsLogic(props);

  return (
    <div ref={logic.panel} className="savelists" role="dialog" aria-labelledby={`${logic.uid}-title`}>
      <div className="savelists-head">
        <h3 id={`${logic.uid}-title`} className="savelists-title">
          {dict.saveTo}
        </h3>
        <button type="button" className="savelists-done" onClick={props.onClose}>
          {dict.done}
        </button>
      </div>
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
        <button type="submit" className="savelists-add" disabled={!logic.newName.trim()}>
          {dict.addList}
        </button>
      </form>
    </div>
  );
};
