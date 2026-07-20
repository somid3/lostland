/**
 * Feast Cards — reverent abstract cover motifs for the feast decks (v3,
 * FR-32.5 / content rule 10 — HARD).
 *
 * SVG inner markup (paths/circles only), lifted VERBATIM from the designer's
 * canonical ff-v3-data.js §2 and rendered by <DeckCover> as soft white
 * strokes over the deck's gradient (viewBox "0 0 100 104", stroke set by the
 * component). Each mark evokes the month's attribute of God ABSTRACTLY —
 * symbolic scenes / landscapes / objects only. Explicitly NONE of: the
 * nine-pointed star, the Greatest Name, the ringstone symbol, any depiction
 * of the central Figures, or any baked-in text. The deck name/meaning live
 * in the tile CHROME (and the aria-label), never on the art itself.
 *
 * Static trusted constants (authored here, no user input) — the component
 * injects them with dangerouslySetInnerHTML, which is safe for this fixed
 * catalog and keeps 17 motifs from becoming 17 JSX components.
 */

export const FEAST_MOTIFS: Record<string, string> = {
  /* dawn: a rising sun-arc with rays over a horizon (Bahá / Splendour) */
  dawn: '<path d="M14 74 H86"/><path d="M32 74a18 18 0 0 1 36 0"/><path d="M50 40V28M63 46l7-8M37 46l-7-8M72 60l9-4M28 60l-9-4"/>',
  /* rays: a full radiant burst (Jalál / Glory) */
  rays: '<circle cx="50" cy="52" r="11"/><path d="M50 30V18M50 86V74M28 52H16M84 52H72M35 37l-8-8M73 75l-8-8M65 37l8-8M35 67l-8 8"/>',
  /* bloom: overlapping petal arcs (Jamál / Beauty) */
  bloom: '<path d="M50 58c-14-4-14-24 0-30 14 6 14 26 0 30Z"/><path d="M50 58c10-10 28-6 30 8-16 8-28-2-30-8Z"/><path d="M50 58c-10-10-28-6-30 8 16 8 28-2 30-8Z"/>',
  /* peaks: still mountain summits (Grandeur / Loftiness) */
  peaks: '<path d="M12 76 L38 40 L54 60 L70 34 L88 76 Z"/><path d="M38 40l6 9M70 34l7 12"/>',
  /* light: soft rays streaming from a high point (Núr / Light) */
  light: '<path d="M50 22 L34 78M50 22 L50 80M50 22 L66 78M50 22 L22 72M50 22 L78 72"/><circle cx="50" cy="22" r="4"/>',
  /* rain: gentle diagonal fall over open land (Raḥmat / Mercy) */
  rain: '<path d="M20 66 H80"/><path d="M30 30l-7 16M46 28l-7 18M62 30l-7 16M78 32l-7 14"/>',
  /* ripple: concentric arcs, like a spoken word spreading (Kalimát / Qawl) */
  ripple: '<path d="M50 66a10 10 0 0 1 0-20"/><path d="M50 74a18 18 0 0 1 0-36"/><path d="M50 82a26 26 0 0 1 0-52"/>',
  /* ring: a single complete circle — wholeness (Kamál / Perfection) */
  ring: '<circle cx="50" cy="52" r="22"/><circle cx="50" cy="52" r="10"/>',
  /* dots: a quiet scattering of points — many names (Asmá') — round dots
     only, never a nine-pointed star */
  dots: '<circle cx="34" cy="40" r="3"/><circle cx="58" cy="32" r="3"/><circle cx="70" cy="54" r="3"/><circle cx="44" cy="60" r="3"/><circle cx="60" cy="70" r="3"/><circle cx="28" cy="62" r="3"/>',
  /* stone: settled solid forms — might held steady ('Izzat) */
  stone: '<path d="M24 76 L40 52 L56 76 Z"/><path d="M50 76 L66 44 L82 76 Z"/>',
  /* wind: directional curved streams — will in motion (Mashíyyat) */
  wind: '<path d="M18 40c20-8 44-8 58 2M16 54c24-6 46-4 62 6M22 68c18-4 40-2 54 6"/>',
  /* depth: nested arcs receding — understanding ('Ilm) */
  depth: '<path d="M20 40h60"/><path d="M28 54h44"/><path d="M36 66h28"/><path d="M46 76h8"/>',
  /* surge: restrained upward strokes — power for good (Qudrat) */
  surge: '<path d="M30 78 L38 40 L46 62 L54 30 L62 58 L70 78"/>',
  /* mist: soft horizontal bands — open questions (Masá'il) */
  mist: '<path d="M18 42h64M26 54h48M20 66h58"/>',
  /* crest: an upward chevron over a horizon — honour (Sharaf) */
  crest: '<path d="M20 70 H80"/><path d="M30 56 L50 34 L70 56"/>',
  /* summit: a tall peak touched by light — sovereignty (Sulṭán) */
  summit: '<path d="M16 78 L50 26 L84 78 Z"/><path d="M50 26 V14M40 22l-8-6M60 22l8-6"/>',
  /* horizon: land meeting sky — the earthly realm (Mulk) */
  horizon: '<path d="M14 58 H86"/><path d="M14 58c14-8 26-8 36 0s22 8 36 0"/><path d="M50 58 V40"/>',
};
