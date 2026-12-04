import path from "path";
import type { NextConfig } from "next";
import withBundleAnalyzerInit from "@next/bundle-analyzer";

const withBundleAnalyzer = withBundleAnalyzerInit({
  enabled: process.env.ANALYZE === "true",
  openAnalyzer: false,
});

const nextConfig: NextConfig = {
  compress: true,
  poweredByHeader: false,
  // Dev only: let the dev server be opened through an ngrok tunnel (used to test the Mappls map SDK on a real domain).
  allowedDevOrigins: ["*.ngrok-free.app", "*.ngrok-free.dev", "*.ngrok.app", "*.ngrok.io"],
  outputFileTracingRoot: path.join(__dirname),
  images: {
    formats: ["image/avif", "image/webp"],
    // Qualities used by <Image quality={...}> (MapGuide uses 100). Required from Next.js 16.
    qualities: [75, 100],
    // Some listing covers are SVG logos (NDTV, HT, NIIT ...); Next refuses SVG unless this is on. The CSP +
    // attachment disposition are the ones Next recommends so an SVG can never run scripts.
    dangerouslyAllowSVG: true,
    contentDispositionType: "attachment",
    contentSecurityPolicy: "default-src 'self'; script-src 'none'; sandbox;",
    // Next's default deviceSizes starts at 640px, so any responsive
    // (vw-based `sizes`) image displayed smaller than that — e.g. the
    // ~270-300px business photo gallery cards — gets forced up to the 640
    // bucket regardless of how accurate its `sizes` hint is, since that's
    // the smallest candidate available. Adding smaller buckets below 640
    // lets those genuinely small slots get genuinely small files; every
    // image that already needed 640+ is unaffected, same as before.
    deviceSizes: [256, 384, 480, 640, 750, 828, 1080, 1200, 1920, 2048, 3840],
    // Next's default imageSizes jumps 128 -> 256, so anything needing more
    // than 128px (e.g. the 163px navbar/footer logo) gets bumped all the way
    // to 256 even at 1x. These extra buckets between 128-384 give small
    // fixed-size elements (logos) and small card/thumbnail grids (which pull
    // from imageSizes+deviceSizes combined) a much closer-fitting size
    // instead of jumping straight to 256/384/480.
    imageSizes: [16, 32, 48, 64, 96, 128, 160, 180, 200, 220, 256, 270, 320, 384],
    remotePatterns: [
      {
        protocol: "http",
        hostname: "localhost",
        port: "5001",
        pathname: "/uploads/**",
      },
      {
        protocol: "https",
        hostname: "**",
      },
    ],
  },
  async headers() {
    const securityHeaders = [
      {
        key: "Strict-Transport-Security",
        value: "max-age=63072000; includeSubDomains; preload",
      },
      { key: "X-Content-Type-Options", value: "nosniff" },
      { key: "X-Frame-Options", value: "SAMEORIGIN" },
      {
        key: "Referrer-Policy",
        value: "strict-origin-when-cross-origin",
      },
      {
        key: "Permissions-Policy",
        value:
          "camera=(self), microphone=(self), geolocation=(self), interest-cohort=()",
      },
      // Report-only for now: site loads Mapbox, Firebase, Google OAuth and
      // three.js — enforce only after checking report data for false positives.
      {
        key: "Content-Security-Policy-Report-Only",
        value: [
          "default-src 'self'",
          "script-src 'self' 'unsafe-inline' 'unsafe-eval' https://www.googletagmanager.com https://www.google-analytics.com https://accounts.google.com https://apis.google.com",
          "style-src 'self' 'unsafe-inline'",
          "img-src 'self' data: blob: https:",
          "font-src 'self' data:",
          "connect-src 'self' https: wss:",
          "frame-src 'self' https://accounts.google.com",
          "worker-src 'self' blob:",
        ].join("; "),
      },
    ];

    return [
      {
        source: "/:path*",
        headers: securityHeaders,
      },
    ];
  },
  async redirects() {
    return [
      // /about is a normal Next.js page (app/about, with the site navbar and footer);
      // the old /about-us URL points to it.
      // removed marketing and solution pages
      { source: '/instant-customer-connection', destination: '/features', permanent: true },
      { source: '/brand-protection-and-anti-fraud', destination: '/features', permanent: true },
      { source: '/customer-trust-and-reputation', destination: '/features', permanent: true },
      { source: '/franchise-and-multi-location-management', destination: '/features', permanent: true },
      { source: '/local-visibility-solution', destination: '/features', permanent: true },
      { source: '/bulk-listing-management', destination: '/features', permanent: true },
      { source: '/ai-lead-scoring', destination: '/features', permanent: true },
      { source: '/ai-lead-scoring-2', destination: '/features', permanent: true },
      { source: '/category-takeovers', destination: '/features', permanent: true },
      { source: '/review-booster', destination: '/features', permanent: true },
      { source: '/featured-priority-placement', destination: '/features', permanent: true },
      { source: '/real-time-sync-hub', destination: '/features', permanent: true },
      { source: '/elite-visibility-tier', destination: '/features', permanent: true },
      { source: '/professional-growth-suites', destination: '/features', permanent: true },
      { source: '/badge-listings', destination: '/features', permanent: true },
      { source: '/verified-listings-basic', destination: '/features', permanent: true },
      { source: '/the-accuracy-shield', destination: '/features', permanent: true },
      { source: '/background-check-verification', destination: '/features', permanent: true },
      { source: '/voice-search-optimization', destination: '/features', permanent: true },
      { source: '/sentiment-insights', destination: '/features', permanent: true },
      { source: '/competitive-conquetting', destination: '/features', permanent: true },
      { source: '/instant-booking-appointment-integration', destination: '/features', permanent: true },
      { source: '/lead-capture-chatbots', destination: '/features', permanent: true },
      { source: '/directory-api-access', destination: '/features', permanent: true },
      { source: '/business-core-listings-dominos-pizza', destination: '/features', permanent: true },
      { source: '/business-core-listings-haldirams', destination: '/features', permanent: true },
      { source: '/business-core-listings-sagar-ratna', destination: '/features', permanent: true },
      { source: '/details/:id', destination: '/features', permanent: true },
      {
        source: '/about-us',
        destination: '/about',
        permanent: true,
      },
      {
        source: '/why-dbi',
        destination: '/why-logistics',
        permanent: true,
      },
      {
        source: '/index.php',
        destination: '/',
        permanent: true,
      },
      {
        source: '/verified_listing.php',
        destination: '/explore-categories',
        permanent: true,
      },
      {
        source: '/login.php',
        destination: '/login',
        permanent: true,
      },
      {
        source: '/business-listing.php',
        destination: '/explore-categories',
        permanent: true,
      },
      {
        source: '/bussiness-registration.php',
        destination: '/how-to-register',
        permanent: true,
      },
      {
        source: '/details.php',
        destination: '/explore-categories',
        permanent: true,
      },
      {
        source: '/mapping/map.php',
        destination: '/nearby-map',
        permanent: true,
      },
      {
        source: '/mini.php',
        destination: '/mapping-plans',
        permanent: true,
      },
      {
        source: '/coming-soon.php',
        destination: '/',
        permanent: true,
      },
      {
        source: '/why-dbi.php',
        destination: '/why-dbi',
        permanent: true,
      },
      {
        source: '/mapping_plan.php',
        destination: '/mapping-plans',
        permanent: true,
      },
      {
        source: '/become-a-part-dbi.php',
        destination: '/community/register',
        permanent: true,
      },
      // The old "become a part" membership form was removed; business registration is the one entry point
      {
        source: '/become-a-part',
        destination: '/community/register',
        permanent: true,
      },
      {
        source: '/place.php',
        destination: '/explore-categories',
        permanent: true,
      },
      {
        source: '/community-leader-area.php',
        destination: '/community',
        permanent: true,
      },

      // ── Non-.php legacy / mistyped clean URLs that still 404 in GSC ──
      // (verified live: each of these currently returns a hard 404). Mapped to
      // the closest live page so link equity + crawl budget aren't wasted.
      { source: '/blog', destination: '/', permanent: true },
      { source: '/blog/:path*', destination: '/', permanent: true },
      { source: '/pricing', destination: '/mapping-plans', permanent: true },
      { source: '/plans', destination: '/mapping-plans', permanent: true },
      // The old plan pages (Mini, Pro, Growth) and Business Suites are hidden: only the plans on /mapping-plans are for sale.
      // Visitors and search engines are sent there, so the old prices cannot show or rank.
      { source: '/mini-plan', destination: '/mapping-plans', permanent: true },
      // Old marketing pages nothing linked to any more; send their URLs to the live pages
      { source: '/advertising', destination: '/mapping-plans', permanent: true },
      { source: '/enterprise', destination: '/mapping-plans', permanent: true },
      { source: '/comprehensive-information', destination: '/why-dbi', permanent: true },
      { source: '/customer-connectivity', destination: '/why-dbi', permanent: true },
      { source: '/impact', destination: '/why-dbi', permanent: true },
      { source: '/reliable-source', destination: '/why-dbi', permanent: true },
      { source: '/success-stories', destination: '/why-dbi', permanent: true },
      { source: '/write-a-review', destination: '/why-dbi', permanent: true },
      { source: '/press', destination: '/about', permanent: true },
      { source: '/pro-plan', destination: '/mapping-plans', permanent: true },
      { source: '/growth-plan', destination: '/mapping-plans', permanent: true },
      { source: '/business-suites', destination: '/mapping-plans', permanent: true },
      { source: '/categories', destination: '/explore-categories', permanent: true },
      { source: '/category/:path*', destination: '/explore-categories', permanent: true },
      { source: '/faq', destination: '/support', permanent: true },
      { source: '/faqs', destination: '/support', permanent: true },
      { source: '/sign-up', destination: '/register', permanent: true },
      { source: '/signup', destination: '/register', permanent: true },
      { source: '/privacy-policy', destination: '/privacy', permanent: true },
      { source: '/terms-and-conditions', destination: '/terms', permanent: true },
      { source: '/refund-policy', destination: '/terms', permanent: true },
      { source: '/disclaimer', destination: '/terms', permanent: true },
      { source: '/sitemap', destination: '/sitemap.xml', permanent: true },
      // /upcoming has no page (only /upcoming/[id] and /upcoming-board exist) —
      // it was 404ing while listed in the sitemap.
      { source: '/upcoming', destination: '/upcoming-board', permanent: true },

      // Catch-all safety net: any other old .php URL still floating around
      // in Google's index (past or future) falls back to the homepage
      // instead of 404/403ing, so links like /mapping/map.php?id=458 or
      // /details.php?scat=6 (any query string) also resolve correctly.
      {
        source: '/:slug(.*)\\.php',
        destination: '/',
        permanent: true,
      }
    ];
  },
};

module.exports = withBundleAnalyzer(nextConfig);
