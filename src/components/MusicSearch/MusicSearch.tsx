'use client';

/**
 * MusicSearch — the Music page's one search box. It holds the chosen
 * filters as chips, the typed words, and a Filters button that opens every
 * filter with each one's choices. Rendering only (logic in
 * MusicSearch.logic.ts; what is chosen lives in the page's own logic).
 */
import type { FilterOption } from '@/components/Music/Music.types';
import { formatNumber } from '@/i18n/format';
import { getDictionary } from '@/i18n/get-dictionary';
import { useMusicSearchLogic } from './MusicSearch.logic';
import type { MusicSearchProps } from './MusicSearch.types';
import './MusicSearch.styles.css';

const ICON = {
  search: 'M7 2.4a4.6 4.6 0 100 9.2 4.6 4.6 0 000-9.2zM10.5 10.5L14 14',
  close: 'M3.5 3.5l9 9M12.5 3.5l-9 9',
  filters: 'M2.5 4.5h11M4.5 8h7M6.5 11.5h3',
  chevron: 'M6 3.5L10.5 8 6 12.5',
};

const Icon = ({ d, className }: { d: string; className?: string }) => (
  <svg className={className} viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);

export const MusicSearch = ({ locale, music }: MusicSearchProps) => {
  const dict = getDictionary(locale).music;
  const logic = useMusicSearchLogic(music, locale);
  const n = (value: number) => formatNumber(locale, value);
  const sectionName = { sound: dict.groupSound, words: dict.groupWords, recording: dict.groupRecording };
  const { active } = logic;

  const option = (o: FilterOption) => (
    <li key={o.value}>
      <label className={`msearch-opt${o.unknown ? ' is-unknown' : ''}${o.disabled ? ' is-disabled' : ''}`}>
        <input
          type="checkbox"
          checked={o.selected}
          disabled={o.disabled}
          onChange={(e) => logic.tickOption(e.currentTarget.closest('label'), active.field, o.value, e.currentTarget.checked)}
        />
        <span className="msearch-opt-name" dir="auto">
          {o.label}
        </span>
        <span className="msearch-n">{n(o.count)}</span>
      </label>
    </li>
  );

  return (
    <div className="msearch" ref={logic.wrapRef}>
      <div className={`msearch-box${logic.engaged ? ' is-on' : ''}`} onPointerDown={logic.onBoxPointerDown}>
        <Icon d={ICON.search} className="msearch-glass" />
        <div className="msearch-toks">
          {music.chips.map((c) => (
            <span key={`${c.field}:${c.value}`} className="msearch-chip" data-flip={`${c.field}:${c.value}`}>
              <span className="msearch-chip-field">{c.fieldLabel}</span>
              <span className="msearch-chip-value" dir="auto">
                {c.label}
              </span>
              <button
                type="button"
                className="msearch-chip-x"
                aria-label={dict.removeFilter.replace('{name}', `${c.fieldLabel}: ${c.label}`)}
                onClick={() => logic.removeChip(c.field, c.value)}
              >
                <Icon d={ICON.close} />
              </button>
            </span>
          ))}
          <input
            ref={logic.inputRef}
            type="text"
            className="msearch-input"
            data-flip="input"
            role="combobox"
            aria-label={dict.search}
            aria-autocomplete="list"
            aria-expanded={logic.suggesting}
            aria-controls={logic.listId}
            aria-activedescendant={logic.suggesting && logic.highlighted >= 0 ? logic.optionId(logic.highlighted) : undefined}
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            enterKeyHint="search"
            value={music.searchText}
            placeholder={music.chips.length ? '' : dict.searchOrFilter}
            onChange={logic.onInputChange}
            onKeyDown={logic.onInputKey}
            onFocus={logic.onInputFocus}
          />
        </div>
        <button
          type="button"
          ref={logic.buttonRef}
          className={`msearch-btn${logic.open ? ' is-on' : ''}`}
          aria-expanded={logic.open}
          aria-controls={logic.panelId}
          aria-label={dict.filters}
          onClick={logic.togglePanel}
        >
          <Icon d={ICON.filters} />
          <span className="msearch-btn-text">{dict.filters}</span>
          {music.chips.length > 0 && (
            /* keyed by the number, so it pops each time the number changes */
            <span key={music.chips.length} className="msearch-btn-n">
              {n(music.chips.length)}
            </span>
          )}
        </button>
      </div>

      {/* what is typed, offered as filters */}
      <div id={logic.listId} role="listbox" aria-label={dict.addFilter} className="msearch-sug" hidden={!logic.suggesting}>
        {logic.suggesting && (
          <>
            <p className="msearch-sug-head" aria-hidden="true">
              {dict.addFilter}
            </p>
            {music.suggestions.map((s, i) => (
              <button
                key={`${s.field}:${s.value}`}
                type="button"
                id={logic.optionId(i)}
                role="option"
                aria-selected={i === logic.highlighted}
                tabIndex={-1}
                className={`msearch-sug-row${i === logic.highlighted ? ' is-on' : ''}`}
                onPointerMove={() => logic.setHighlighted(i)}
                onClick={() => logic.pickSuggestion(i)}
              >
                <span className="msearch-sug-field">{s.fieldLabel}</span>
                <span className="msearch-sug-value" dir="auto">
                  {s.label}
                </span>
                <span className="msearch-n">{n(s.count)}</span>
              </button>
            ))}
          </>
        )}
      </div>

      {logic.tries.length > 0 && (
        <div className="msearch-try" role="group" aria-label={dict.tryLabel}>
          <span className="msearch-try-word" aria-hidden="true">
            {dict.tryWord}
          </span>
          {logic.tries.map((t) => (
            <button
              key={`${t.field}:${t.value}`}
              type="button"
              className="msearch-try-chip"
              title={`${t.fieldLabel}: ${t.label}`}
              aria-label={`${t.fieldLabel}: ${t.label}`}
              onClick={(e) => logic.tickOption(e.currentTarget, t.field, t.value, true)}
            >
              <span className="msearch-try-name" dir="auto">
                {t.label}
              </span>
            </button>
          ))}
        </div>
      )}

      {logic.open && (
        <div
          id={logic.panelId}
          ref={logic.panelRef}
          className={`msearch-panel${logic.drilled ? ' is-drilled' : ''}${logic.returned ? ' is-returned' : ''}`}
          role="group"
          aria-label={dict.filtersAria}
          onKeyDown={logic.onPanelKey}
        >
          <div className="msearch-fields" data-col="fields">
            {logic.sections.map((sec) => (
              <div key={sec.section} role="group" aria-label={sectionName[sec.section]}>
                <p className="msearch-sec" aria-hidden="true">
                  {sectionName[sec.section]}
                </p>
                {sec.groups.map((g) => (
                  <button
                    key={g.field}
                    type="button"
                    className={`msearch-field${g.field === active.field ? ' is-active' : ''}${g.summary ? ' has-value' : ''}`}
                    aria-current={g.field === active.field ? 'true' : undefined}
                    onPointerEnter={(e) => logic.onFieldPointer(e, g.field)}
                    onFocus={() => logic.showField(g.field)}
                    onClick={() => logic.openField(g.field)}
                  >
                    <span className="msearch-field-name">
                      {g.label}
                      {g.summary && (
                        <span className="msearch-field-sum" dir="auto">
                          {g.summary}
                        </span>
                      )}
                    </span>
                    <Icon d={ICON.chevron} className="msearch-chev" />
                  </button>
                ))}
              </div>
            ))}
          </div>

          {/* keyed by the filter: its choices arrive fresh, scrolled to the top */}
          <div key={active.field} className="msearch-options" data-col="options" role="group" aria-label={active.label}>
            <div className="msearch-options-head">
              <button type="button" className="msearch-back" onClick={logic.back}>
                <Icon d={ICON.chevron} className="msearch-chev" />
                {dict.allFilters}
              </button>
              <span className="msearch-options-title">{active.label}</span>
              {active.summary && (
                <button type="button" className="msearch-clear" onClick={() => music.clearField(active.field)}>
                  {dict.clearOne}
                </button>
              )}
            </div>
            {logic.canNarrow && (
              <label className="msearch-narrow">
                <Icon d={ICON.search} />
                <input
                  type="text"
                  value={logic.narrow}
                  placeholder={dict.narrow}
                  aria-label={dict.narrow}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={logic.setNarrow}
                />
              </label>
            )}
            <ul className="msearch-list">
              {logic.pinned.map(option)}
              {logic.pinned.length > 0 && <li className="msearch-divider" role="separator" />}
              {logic.options.map(option)}
            </ul>
            {logic.options.length + logic.pinned.length === 0 && <p className="msearch-none">{dict.noMatch}</p>}
            {active.more > 0 && <p className="msearch-none">{dict.moreChoices.replace('{n}', n(active.more))}</p>}
          </div>

          <div className="msearch-foot">
            <p aria-live="polite">{dict.count.replace('{n}', n(music.matched)).replace('{total}', n(music.total))}</p>
            <button type="button" className="msearch-done" onClick={logic.closePanel}>
              {dict.done}
            </button>
          </div>
        </div>
      )}
    </div>
  );
};
