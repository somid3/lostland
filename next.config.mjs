/**
 * Feast Cards — Next.js configuration.
 * Kept minimal on purpose: no runtime services, no image CDN — deck covers are
 * static PNGs under /public/images/decks (FR-7.3) with CSS-gradient fallbacks.
 */
/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
};

export default nextConfig;
