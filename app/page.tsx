import { pageMetadata } from '@/lib/seo'
import { loadPublicEdition } from '@/lib/data'
import { preview } from '@/lib/store'
import { ig } from '@/lib/model'
import Portfolio from './Portfolio'
export const dynamic = 'force-dynamic'
export default async function Home() {
  const { content, connected } = await loadPublicEdition()
  const schema = {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: 'https://www.bcooks.com/',
    mainEntity: {
      '@type': 'Person',
      name: 'Bobby Stearns',
      alternateName: ['Robert Stearns', 'Chef Bobby'],
      jobTitle: 'Executive Chef',
      sameAs: [ig],
      url: 'https://www.bcooks.com/',
      image: 'https://www.bcooks.com/images/bobby-stearns.jpg',
      worksFor: {
        '@type': 'Restaurant',
        name: 'Ophelia’s Restaurant & Inn',
        url: 'https://opheliasrestaurant.com/',
      },
      alumniOf: { '@type': 'CollegeOrUniversity', name: 'Johnson County Community College' },
      description: content.shortBio,
      subjectOf: content.press
        .filter((p) => p.categories.includes('Features'))
        .slice(0, 6)
        .map((p) => ({ '@type': 'Article', url: p.url, headline: p.title })),
    },
  }
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema).replace(/</g, '\\u003c') }}
      />
      <Portfolio connected={connected} content={content} preview={preview} />
    </>
  )
}

export async function generateMetadata() {
  return pageMetadata('/')
}
