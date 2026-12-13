/**
 * World icons — small line drawings on a 16px grid, drawn with
 * currentColor in the style of Daily's (bookmark, share and song are the
 * same drawings as Daily's, so a passage's tools look alike everywhere).
 * Plain data, safe in server and client components.
 */
export const WORLD_ICON = {
  bookmark: 'M4 2.5h8v11.5l-4-3-4 3z',
  share: 'M8 10V2.5M5 5l3-3 3 3M3 9v4.5h10V9',
  song: 'M6 12V3.5l7-1.5v8.5M6 12a2 2 0 11-4 0 2 2 0 014 0zM13 10.5a2 2 0 11-4 0 2 2 0 014 0z',
  prev: 'M10 3L5 8l5 5',
  next: 'M6 3l5 5-5 5',
  /** Add to the program, and the mark of a passage already in it. */
  add: 'M8 3v10M3 8h10',
  added: 'M3 8.5l3.2 3L13 4.5',
  /** The program: a numbered list. */
  program: 'M6 4h7.5M6 8h7.5M6 12h7.5M2.5 4h.5M2.5 8h.5M2.5 12h.5',
  up: 'M8 13V3M4 7l4-4 4 4',
  down: 'M8 3v10M4 9l4 4 4-4',
  remove: 'M4 4l8 8M12 4l-8 8',
  print: 'M4.5 6V2.5h7V6M4.5 11.5h-2V6h11v5.5h-2M4.5 9.5h7v4h-7z',
  link: 'M6.8 9.2l2.4-2.4M7.4 4.6l1-1a2.6 2.6 0 013.7 3.7l-1 1M8.6 11.4l-1 1a2.6 2.6 0 01-3.7-3.7l1-1',
  /** Opens outside Lostland (a source). */
  external: 'M9 2.5h4.5V7M13.5 2.5L7.5 8.5M11.5 9.5v4h-9v-9h4',
} as const;
