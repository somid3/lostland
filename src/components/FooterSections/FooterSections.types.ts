/** FooterSections — types for the footer's row of the six sections. */

/** One section link, translated on the server and handed to the row. */
export interface FooterSection {
  id: string;
  href: string;
  label: string;
}

export interface FooterSectionsProps {
  /** Daily, Themes, Feast Cards, Meditation, Music, Saved — in the top bar's order. */
  sections: FooterSection[];
  /** The row's accessible name ("Sections"), in the page's language. */
  label: string;
}
