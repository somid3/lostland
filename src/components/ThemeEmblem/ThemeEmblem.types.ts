/**
 * ThemeEmblem types — the small animated picture of a Themes theme.
 */
export interface ThemeEmblemProps {
  /** The theme's slug (src/data/world/themes.json). Unknown slugs draw nothing. */
  slug: string;
  className?: string;
}
