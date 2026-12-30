/**
 * SourceBox — where a song's or a passage's words and facts come from,
 * shown once its (i) is tapped: a small titled box, the tiny flag at the
 * end of the title's line, then one line per source (what it gives, in
 * bold; quiet words before the link, if any; a link; a note). Music,
 * Daily, Themes and Saved all use it, so sources look the same everywhere.
 */
import { shortenUrl } from './SourceBox.logic';
import type { SourceBoxProps } from './SourceBox.types';
import './SourceBox.styles.css';

export const SourceBox = ({ id, title, rows, flag, className }: SourceBoxProps) => (
  <div className={`source-box${className ? ` ${className}` : ''}`} id={id}>
    <div className="source-box-head">
      <h3 className="source-box-title">{title}</h3>
      {flag}
    </div>
    <ul>
      {rows.map((r) => (
        <li key={r.key} lang={r.lang} dir={r.dir}>
          {r.uses && <span className="source-box-use">{r.uses}</span>}
          {r.lead && <span className="source-box-note">{r.lead}</span>}
          {r.url && (
            <a href={r.url} target="_blank" rel="noopener noreferrer" dir={r.shown ? undefined : 'ltr'}>
              {r.shown ?? shortenUrl(r.url)}
            </a>
          )}
          {r.note && <span className="source-box-note">{r.note}</span>}
        </li>
      ))}
    </ul>
  </div>
);
