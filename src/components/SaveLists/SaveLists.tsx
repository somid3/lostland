'use client';

/**
 * SaveLists — "Save to": a small panel that hangs from a passage's folded
 * corner (inside its PassageCard), not a dialog over the page. It lists the
 * visitor's lists to tick, a field to make a new list, and Save. It floats
 * over the card, so nothing on the page moves. A tap outside or Escape
 * closes it unsaved. Daily, Themes and Saved all open it from PassageCard.
 * Rendering only (SaveLists.logic.ts).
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
      <h3 id={`${logic.uid}-title`} className="savelists-title">
        {dict.saveTo}
      </h3>
      <ul className="savelists-list">
        {logic.lists.map((list, i) => (
          <li key={list.id}>
            <label className="savelists-row">
              <input
                ref={i === 0 ? logic.first : undefined}
                type="checkbox"
                checked={logic.isOn(list.id)}
                onChange={(e) => logic.toggle(list.id, e.target.checked)}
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
      <div className="savelists-actions">
        <button type="button" className="savelists-cancel" onClick={props.onClose}>
          {dict.cancel}
        </button>
        <button type="button" className="savelists-save" disabled={!logic.canSave} onClick={logic.save}>
          {dict.saveName}
        </button>
      </div>
    </div>
  );
};
