/**
 * Feast Cards — Next.js configuration.
 * Kept minimal on purpose: no runtime services, no image CDN — deck covers are
 * static PNGs under /public/images/decks (FR-7.3) with CSS-gradient fallbacks.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,

  /**
   * The section was first called News (/news); it is The World Today
   * (/world). Every old address — a theme or an event page, the program
   * page and a program link (?p=…, the query is kept) — redirects for good
   * to its new one, with or without the language in front, so a link that
   * was shared keeps working. The one theme that changed its slug comes
   * first.
   */
  async redirects() {
    const renamed = [['prejudice-and-unity', 'prejudice-and-racism']];
    return [
      ...renamed.flatMap(([from, to]) => [
        { source: `/:locale/news/${from}`, destination: `/:locale/world/${to}`, permanent: true },
        { source: `/news/${from}`, destination: `/world/${to}`, permanent: true },
      ]),
      { source: '/:locale/news/:path*', destination: '/:locale/world/:path*', permanent: true },
      { source: '/:locale/news', destination: '/:locale/world', permanent: true },
      { source: '/news/:path*', destination: '/world/:path*', permanent: true },
      { source: '/news', destination: '/world', permanent: true },
    ];
  },
};

export default nextConfig;
