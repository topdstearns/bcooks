import type { NextConfig } from 'next'

const config: NextConfig = {
  poweredByHeader: false,
  async redirects() {
    return [
      ...['en', 'id', 'gallery', 'work', 'about'].map((prefix) => ({
        source: '/' + prefix + '/:path*',
        destination: '/',
        permanent: false,
      })),
      { source: '/assets/:filename.jpg', destination: '/images/:filename.jpg', permanent: true },
      { source: '/blog/:path*', destination: '/media', permanent: false },
      {
        source: '/assets/Bobby-Stearns-Press.pdf',
        destination: '/press/Bobby-Stearns-Press.pdf',
        permanent: true,
      },
    ]
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'X-Content-Type-Options', value: 'nosniff' },
          { key: 'Referrer-Policy', value: 'strict-origin-when-cross-origin' },
          {
            key: 'Content-Security-Policy',
            value: "base-uri 'self'; object-src 'none'; frame-ancestors 'none'",
          },
          { key: 'Permissions-Policy', value: 'camera=(), microphone=(), geolocation=()' },
        ],
      },
      {
        source: '/:scope(studio|api)/:path*',
        headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }],
      },
    ]
  },
}
export default config
