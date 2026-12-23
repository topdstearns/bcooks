import type { Metadata } from 'next'
import './globals.css'
import './edition.css'
import './notes.css'
import './burger.css'
import './media3.css'
import './features.css'
export const metadata: Metadata = {
  metadataBase: new URL('https://www.bcooks.com'),
  title: { default: 'Bobby Stearns | Kansas City Executive Chef', template: '%s | Bobby Stearns' },
  description:
    'Inside Bobby Stearns’ kitchen at Ophelia’s on Independence Square. Explore the dishes, the stories, and the chef behind them.',
  robots: { index: false, follow: false },
  icons: { icon: '/favicon.svg' },
  openGraph: {
    type: 'website',
    siteName: 'Bcooks',
    images: [
      {
        url: '/images/share-home.jpg',
        width: 1200,
        height: 630,
        alt: 'Kansas City chef Bobby Stearns smiling across the kitchen counter',
      },
    ],
  },
  twitter: { card: 'summary_large_image', images: ['/images/share-home.jpg'] },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        <link rel="preload" href="/fonts/face.woff2" as="font" type="font/woff2" crossOrigin="anonymous" />
      </head>
      <body>{children}</body>
    </html>
  )
}
