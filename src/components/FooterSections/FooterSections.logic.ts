/**
 * FooterSections logic — which section the visitor is on. The footer is
 * placed once by the root layout, which never knows the page, so the row
 * reads the path itself (usePathname: the same value on the server render
 * and in the browser, so the highlight never flickers).
 */
import { usePathname } from 'next/navigation';
import type { FooterSection } from './FooterSections.types';

/** "/en/themes/" → "/en/themes" (the trailing slash never decides a match). */
function trimSlash(path: string): string {
  return path.length > 1 ? path.replace(/\/+$/, '') : path;
}

/** True when `pathname` is inside the section `section` leads to. Daily is
 *  the home page, so it matches only "/en" itself and the "/en/daily"
 *  alias, never every page below "/en". */
export function isSectionActive(section: FooterSection, pathname: string): boolean {
  const path = trimSlash(pathname);
  const href = trimSlash(section.href);
  if (section.id === 'daily') return path === href || path === `${href}/daily`;
  return path === href || path.startsWith(`${href}/`);
}

export function useFooterSectionsLogic(sections: FooterSection[], more: FooterSection[]) {
  const pathname = usePathname() ?? '';
  const marked = (list: FooterSection[]) => list.map((section) => ({ ...section, isActive: isSectionActive(section, pathname) }));
  return { links: marked(sections), moreLinks: marked(more) };
}
