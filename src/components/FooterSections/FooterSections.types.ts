/** FooterSections — types for the footer's two lines of sections. */

/** One section link, translated on the server and handed to the row. */
export interface FooterSection {
  id: string;
  href: string;
  label: string;
}

export interface FooterSectionsProps {
  /** The first line: Daily, Meditation, Feast Cards, Saved — the top bar's four, in its order. */
  sections: FooterSection[];
  /** The second line: Music and Themes, which only the footer links to. */
  more: FooterSection[];
  /** The row's accessible name ("Sections"), in the page's language. */
  label: string;
}
