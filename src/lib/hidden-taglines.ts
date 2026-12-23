/**
 * Hidden taglines — a visitor can close a section's one-line description
 * (the X at its end, see SectionInfo), and it stays closed on this device.
 *
 * The closed sections are kept in localStorage as a JSON list of ids, and
 * mirrored on <html data-hidden-taglines="daily music"> so the stylesheet
 * hides them (SectionInfo.styles.css). The layout writes that attribute
 * before first paint with HIDDEN_TAGLINES_INIT, so a closed line never
 * flashes on the way in; the server render always has the line.
 */

/** Never rename: it holds visitors' choices. */
const STORAGE_KEY = 'lostland:hidden-taglines';

/** The sections whose description can be closed. A new one also needs its
 *  line in SectionInfo.styles.css. */
export type TaglineId = 'daily' | 'meditation' | 'themes' | 'feast' | 'music' | 'saved';

/** Runs in <head>, before first paint. Only plain lowercase ids are copied
 *  to the attribute, whatever the stored value holds. */
export const HIDDEN_TAGLINES_INIT = `(function(){try{var a=JSON.parse(localStorage.getItem('${STORAGE_KEY}')||'[]');if(Array.isArray(a)){a=a.filter(function(s){return typeof s==='string'&&/^[a-z-]+$/.test(s)});if(a.length)document.documentElement.dataset.hiddenTaglines=a.join(' ')}}catch(e){}})()`;

function readHidden(): string[] {
  try {
    const stored: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? '[]');
    return Array.isArray(stored) ? stored.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

/** Closes a section's description: now, and on every later visit. If storage
 *  is blocked it is still closed until the page is loaded again. */
export function hideTagline(id: TaglineId): void {
  const hidden = readHidden();
  if (!hidden.includes(id)) hidden.push(id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(hidden));
  } catch {
    /* private mode or a full store: the attribute below still hides it */
  }
  const onPage = new Set((document.documentElement.dataset.hiddenTaglines ?? '').split(' ').filter(Boolean));
  onPage.add(id);
  document.documentElement.dataset.hiddenTaglines = [...onPage].join(' ');
}
