import { pageMetadata } from '@/lib/seo'
import { loadPublicEdition } from '@/lib/data'
import { preview } from '@/lib/store'
import Portfolio from '../Portfolio'
export const dynamic = 'force-dynamic'
const pageInfo: import('next').Metadata = {
  title: 'Kitchen notes',
  openGraph: {
    type: 'website',
    siteName: 'Bcooks',
    images: [
      {
        url: '/images/share-notes.jpg',
        width: 1200,
        height: 630,
        alt: 'Kitchen Notes and an illustrated burger from Bobby Stearns',
      },
    ],
  },
  twitter: { card: 'summary_large_image', images: ['/images/share-notes.jpg'] },
  description: 'Illustrated stories of Bobby Stearns’ cooking, from green tomatoes to the bratwurst burger.',
}
export default async function NotesPage() {
  const { content, connected } = await loadPublicEdition()
  return <Portfolio connected={connected} content={content} preview={preview} notes />
}

export async function generateMetadata() {
  return { ...pageInfo, ...(await pageMetadata('/notes')) }
}
