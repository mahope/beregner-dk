import type { NextConfig } from 'next';

const securityHeaders = [
  {
    key: 'Strict-Transport-Security',
    value: 'max-age=31536000; includeSubDomains; preload',
  },
  {
    key: 'X-Frame-Options',
    value: 'SAMEORIGIN',
  },
  {
    key: 'X-Content-Type-Options',
    value: 'nosniff',
  },
  {
    key: 'Referrer-Policy',
    value: 'strict-origin-when-cross-origin',
  },
  {
    key: 'Permissions-Policy',
    value: 'camera=(), microphone=(), geolocation=()',
  },
  {
    key: 'X-DNS-Prefetch-Control',
    value: 'on',
  },
];

// The rate year (`src/lib/satser`) follows this date. Inline it into both the
// server and browser bundles so they agree; set SATS_DATO=YYYY-MM-DD to build
// the site as of another day. Defaults to the build date in Denmark.
const SATS_DATO =
  process.env.SATS_DATO ||
  new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Copenhagen' }).format(new Date());

const nextConfig: NextConfig = {
  output: 'standalone',
  env: { SATS_DATO },
  // CI and the Docker builder require TypeScript checks with generated route types.
  typescript: { ignoreBuildErrors: true },
  reactStrictMode: true,
  poweredByHeader: false,
  skipTrailingSlashRedirect: true,
  compress: true,
  // Pages are prerendered per domain and revalidated (ISR). Next sends them
  // with `s-maxage=<revalidate>, stale-while-revalidate=<expireTime -
  // revalidate>`. Two hours caps how stale a cached copy of a daily page can be
  // served while it refreshes (the default is a year). See README, "Rendering
  // and caching".
  expireTime: 7200,
  allowedDevOrigins: ['beregner.no', 'beraknare.se', 'minberegner.dk'],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 86400,
  },
  experimental: {
    optimizePackageImports: ['lucide-react'],
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: securityHeaders,
      },
      {
        source: '/boligstoette',
        headers: [
          {
            key: 'Referrer-Policy',
            value: 'no-referrer',
          },
        ],
      },
      {
        source: '/embed/:path*',
        headers: [
          ...securityHeaders.filter((h) => h.key !== 'X-Frame-Options'),
        ],
      },
      {
        source: '/_next/static/:path*',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=31536000, immutable',
          },
        ],
      },
      {
        source: '/favicon.ico',
        headers: [
          {
            key: 'Cache-Control',
            value: 'public, max-age=86400',
          },
        ],
      },
    ];
  },
  async rewrites() {
    return [
      {
        source: '/:key.txt',
        destination: '/api/indexnow-key/:key',
      },
    ];
  },
};

export default nextConfig;
