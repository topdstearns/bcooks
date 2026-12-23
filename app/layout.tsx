import type { Metadata } from 'next'
import './globals.css'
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
    images: [{ url: '/images/bobby-stearns.jpg', alt: 'Chef Bobby Stearns at the stove' }],
  },
  twitter: { card: 'summary_large_image' },
}
export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  )
}
